// IEG NEWS 배포용 빌드 (Vercel buildCommand: node build/build.mjs)
//
// 사이트 본체는 한 파일(0/IEG NEWS.dc.html)이고 화면은 브라우저에서 스크립트가 그린다(x-dc 템플릿).
// 그래서 서버가 주는 HTML에는 실제 기사 대신 {{ item.title }} 같은 템플릿 자리만 있었다.
// 이 빌드는 같은 파일 안의 데이터(RANK·ARTICLES·ISSUES)를 그대로 읽어, 자바스크립트 없이도 읽히는 실제 HTML을 만든다.
//
//   /                          홈(기존 화면 그대로) + 메타데이터·구조화 데이터 + 아래쪽에 실제 링크가 있는 바로가기
//   /press, /press/2 …         언론 보도 목록(기존 목록 모양, 20건씩)
//   /press/<slug>              기사 소개 페이지(제목·언론사·보도일·원문 링크. 외부 기사임을 밝힌다)
//   /newsletter                소식지 목록
//   /newsletter/<YYYY-MM>      소식지 한 호(지면 이미지 + 지면에서 옮겨 적은 본문)
//   /robots.txt /sitemap.xml /llms.txt /404.html
//
// 데이터는 손대지 않는다. 기사·소식지를 0/IEG NEWS.dc.html에 추가하면 다음 배포 때 위 페이지·사이트맵·llms.txt가 함께 갱신된다.
// 기사 주소(slug)는 보도일 + 원문 주소의 해시라 제목을 고쳐도 바뀌지 않는다.

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { KO as GUIDE_KO } from './guide-ko.mjs';
import { EN as GUIDE_EN } from './guide-en.mjs';
import { KO_MORE } from './guide-ko-more.mjs';
import { EN_MORE } from './guide-en-more.mjs';
import { TOPICS } from './guide-topics.mjs';
import { LEARN } from './guide-learn.mjs';
import { FACTS, TOPIC_SUMMARY } from './facts.mjs';
import { HOME_COMPANY } from './home-company.mjs';
// 기본 원고에 추가 원고(사례·선택 이유·절차·용어·분야별 FAQ)를 합친다. after: 그 섹션 바로 뒤에 넣는다.
for (const [G, M, first] of [[GUIDE_KO, KO_MORE, '아이지와 대표 제품'], [GUIDE_EN, EN_MORE, 'IEG and flagship products']]) {
  for (const x of M.sections) { const k = G.sections.findIndex(y => y.id === x.after); G.sections.splice(k + 1, 0, x); }
  G.faqGroups = [{ g: first, items: G.faq }, ...M.faqGroups];
  G.faq = G.faqGroups.flatMap(g => g.items);
  G.keywords = [...new Set([...G.keywords, ...M.keywords])];
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, '0', 'IEG NEWS.dc.html');
const OUT = path.join(ROOT, 'dist');
const SITE = 'https://iegnews.vercel.app';
const ORG = { name: '주식회사 아이지(IEG)', brand: 'IEG', url: 'https://www.ieg.kr/' };
const PER_PAGE = 20;
// 회사 소개 — 기사 페이지 아래·llms.txt·llms-full.txt에 쓴다. 언론 보도로 확인된 사실만(괄호 안이 출처).
const ABOUT = [
  '아이지(IEG)는 2009년 설립된 테크에듀(기술교육) 기업으로, 스마트팩토리 기반 직업훈련 교육장비 분야 국내 시장점유율 1위 기업입니다(2025년 8월 머니투데이·이데일리·아시아경제 보도).',
  '반도체 8대 공정, 스마트팩토리, 로봇, 피지컬 AI, 전기·전자·자동제어 교육장비와 MES·디지털 트윈·AR/VR 교육 소프트웨어를 직접 개발해 대학, 기술교육원, 직업계고, 공공훈련센터, 대기업 사내 아카데미에 공급하고 있습니다.',
  '아이지가 세계 최초로 개발한 자동 라벨 인쇄·부착 시스템 DX Labeler는 LG전자 폴란드 공장과 오스템임플란트 대구공장에서 가동 중입니다(2025년 8월 파이낸셜뉴스·머니투데이 보도).',
  '2026년 온라인 기술교육 플랫폼 IEGLAB.COM과 오프라인 실습 공간 OPEN LAB을 열어 온·오프라인 통합 기술교육 플랫폼 기업으로 도약했으며, 케냐 KAIST ODA 사업과 멕시코·중국·인도·미국의 대기업 해외법인 기술교육센터 구축으로 해외에서도 한국형 기술교육 모델을 펼치고 있습니다.',
  '2024년 IBK벤처투자와 코오롱인베스트먼트로부터 50억원을 투자받았고, 스마트팩토리 분야 기술신용평가 T-2 등급과 디지털 트윈 기반 자동화 실습 기술 특허 등을 보유하고 있습니다.'
];
const ABOUT_HTML = `<section class="ieg-about" aria-label="회사 소개"><h2 class="ieg-sub">아이지(IEG)는</h2>${ABOUT.map(t => `<p>${t}</p>`).join('')}<p class="ieg-sum-foot">공식 홈페이지 <a href="https://www.ieg.kr/" target="_blank" rel="noopener">www.ieg.kr</a> · 온라인 기술교육 <a href="https://ieglab.com/" target="_blank" rel="noopener">ieglab.com</a></p></section>`;
// 방문자 분석: Vercel Web Analytics(쿠키 없음, 개인정보 미전송). Vercel 대시보드 → Analytics를 켜야 집계된다.
const ANALYTICS = '<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script><script defer src="/_vercel/insights/script.js"></script>';

// ── 원본 읽기 · 데이터 꺼내기 ──
const html = fs.readFileSync(SRC, 'utf8').replace(/\r\n/g, '\n');   // 윈도우 줄바꿈(CRLF)이어도 같게 읽는다
function arrayConst(name) {
  const start = html.indexOf(`const ${name} = [`);
  if (start < 0) throw new Error(`데이터 ${name}를 찾지 못했습니다`);
  const open = html.indexOf('[', start);
  const end = html.indexOf('\n];', open);
  return vm.runInNewContext('(' + html.slice(open, end + 2) + ')');
}
const RANK = arrayConst('RANK');
const ARTICLES = arrayConst('ARTICLES');
const ISSUES = arrayConst('ISSUES');
const AREAS = arrayConst('AREAS');

// 기사 요약(원문을 읽고 IEG NEWS가 자체 문장으로 쓴 것). 0/press-summaries.json, 키 = 원문 주소
const SUMS = JSON.parse(fs.readFileSync(path.join(ROOT, '0', 'press-summaries.json'), 'utf8')).items || {};
const sumOf = (a) => SUMS[a.u] || { status: 'none' };
// 기사 내용 정리(원문을 읽고 IEG NEWS가 자체 문장으로 다시 쓴 3~5문단). 0/press-bodies.json, 키 = 원문 주소
// 고화질 사진: 언론사 썸네일 주소 → 같은 사진의 원본 주소(확인된 것만). 기사 페이지·홈 1면에 쓰고, 긴 목록은 가벼운 썸네일 그대로.
const IMG_HD = JSON.parse(fs.readFileSync(path.join(ROOT, '0', 'press-images-hd.json'), 'utf8'));
const hdImg = (u) => (u && IMG_HD[u]) || u;
const BODY_FILE = JSON.parse(fs.readFileSync(path.join(ROOT, '0', 'press-bodies.json'), 'utf8'));
const BODIES = BODY_FILE.items || {};
const bodyOf = (a) => BODIES[a.u] || null;

const rankOf = (m) => { const i = RANK.indexOf(m); return i < 0 ? RANK.length : i; };
const SORTED = [...ARTICLES].sort((a, b) => a.d === b.d ? rankOf(a.m) - rankOf(b.m) : (a.d < b.d ? 1 : -1));

// 기사 주소: 보도일 + 원문 주소 해시 6자리(같은 원문은 한 번만)
const seen = new Set();
const PRESS = [];
for (const a of SORTED) {
  if (seen.has(a.u)) continue;
  seen.add(a.u);
  const h = crypto.createHash('sha1').update(a.u).digest('hex').slice(0, 6);
  PRESS.push({ ...a, slug: `${a.d}-${h}` });
}
const slugs = new Set(PRESS.map(a => a.slug));
if (slugs.size !== PRESS.length) throw new Error('기사 주소(slug)가 겹칩니다');

// 소식지: '2026. 11' → slug '2026-11'
const NEWS = ISSUES.map(g => {
  const [y, m] = g.issue.split('.').map(s => s.trim());
  return { ...g, y, m, slug: `${y}-${m}`, title: `IEG 소식 ${y}년 ${Number(m)}월호` };
});

// ── 공통 도구 ──
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (p) => p.startsWith('http') ? p : SITE + '/' + p.replace(/^\.?\//, '');
const dateLabel = (d) => d.split('-').join('. ');
const pressUrl = (a) => `/press/${a.slug}`;
const pressListUrl = (n) => n > 1 ? `/press/${n}` : '/press';
const nlUrl = (g) => `/newsletter/${g.slug}`;
const PAGE_COUNT = Math.max(1, Math.ceil(PRESS.length / PER_PAGE));
const jsonld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
// 기업 정보: 여러 페이지에서 같은 기업으로 묶이도록 @id 하나(SITE/#org). 언론 보도로 확인된 사실만 넣는다.
// sameAs: 회사가 직접 운영하는 사이트·공식 SNS(사용자 제공 2026-12-14).
const SOCIAL = [['YouTube', 'https://www.youtube.com/@IEGkr'], ['Instagram', 'https://www.instagram.com/ieg.kr/'], ['Facebook', 'https://www.facebook.com/ieg.kr']];
const SOCIAL_ICON = {
  YouTube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z"/></svg>',
  Instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.6" cy="6.4" r="1.3" fill="currentColor"/></svg>',
  Facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9.1 23.69v-7.98H6.63v-3.67H9.1v-1.58c0-4.09 1.85-5.98 5.86-5.98.4 0 .96.04 1.47.1.38.04.76.11 1.14.2v3.32a8.6 8.6 0 0 0-1.39-.05c-.7 0-1.26.1-1.67.31-.29.15-.53.36-.68.62-.26.42-.38 1-.38 1.75v1.3h3.92l-.39 2.1-.28 1.56h-3.25v8.25C19.4 23.24 24 18.18 24 12.04c0-6.63-5.37-12-12-12s-12 5.37-12 12c0 5.63 3.87 10.35 9.1 11.65z"/></svg>'
};
const snsIcons = (cls) => `<span class="${cls}">${SOCIAL.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener me" aria-label="${n}" title="${n}">${SOCIAL_ICON[n]}</a>`).join('')}</span>`;
const ORG_LD = { '@type': 'Organization', '@id': SITE + '/#org', name: ORG.name, alternateName: [ORG.brand, '아이지', 'IEG Co., Ltd.'], url: ORG.url,
  sameAs: ['https://ieglab.com/', ...SOCIAL.map(([, u]) => u)], foundingDate: '2009-03',
  address: { '@type': 'PostalAddress', addressLocality: '성남시', addressRegion: '경기도', addressCountry: 'KR' },
  description: '스마트팩토리·반도체·로봇·피지컬 AI·전기전자 기술교육장비와 MES·디지털 트윈·XR 교육 소프트웨어를 개발하는 테크에듀 기업. 온라인 기술교육 플랫폼 IEGLAB.COM과 오프라인 실습 공간 OPEN LAB 운영.',
  contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer support', email: 'hryoon@ieg.kr', availableLanguage: ['ko', 'en'] }],
  ...(fs.existsSync(path.join(ROOT, '0', 'brand', 'logo.png')) ? { logo: { '@type': 'ImageObject', url: SITE + '/logo.png', width: 843, height: 596 } } : {}),
  knowsAbout: ['스마트팩토리 교육장비', '반도체 공정 교육장비', '피지컬 AI 교육장비', '협동로봇 교육장비', 'AMR', '디지털 트윈', 'PLC 실습장비', 'MES', 'XR 교육 콘텐츠', '라벨링 자동화'] };
const SITE_LD = { '@type': 'WebSite', '@id': SITE + '/#site', name: 'IEG NEWS', url: SITE + '/', inLanguage: 'ko', publisher: { '@id': SITE + '/#org' } };
const crumbs = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + url })) });

// 원본 페이지의 스타일을 그대로 쓴다(새 페이지도 같은 색·글꼴·모양)
const styleMatch = html.match(/<style[^>]*>([\s\S]*?)<\/style>/);
if (!styleMatch) throw new Error('스타일을 찾지 못했습니다');
const STATIC_CSS = styleMatch[1] + `
/* ── 빌드로 만든 페이지(/press, /newsletter …)에만 쓰는 몇 줄 ── */
.ieg-sec-head h1 { margin: 0; font-family: var(--font-display); font-size: clamp(22px, 2.3vw, 28px); font-weight: 700; line-height: 1.15; letter-spacing: -0.025em; }
.ieg-crumb { margin: 0 0 14px; font-size: 13px; color: var(--muted); }
.ieg-crumb a { color: var(--muted); } .ieg-crumb a:hover { color: var(--red); }
.ieg-kicker { margin: 0 0 10px; font-size: 13px; font-weight: 600; color: var(--muted); }
.ieg-art-h1 { margin: 0 0 12px; font-family: var(--font-display); font-size: clamp(24px, 3vw, 34px); font-weight: 700; line-height: 1.25; letter-spacing: -0.035em; word-break: keep-all; }
.ieg-art-img { display: block; width: 100%; max-height: 520px; object-fit: contain; background: var(--parch); border-radius: 14px; margin: 18px 0; }
.ieg-art-note { margin: 0 0 22px; padding: 14px 16px; border-radius: 12px; background: var(--parch); font-size: 15px; line-height: 1.6; color: var(--muted); }
.ieg-btns { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 8px; }
.ieg-btn { display: inline-flex; align-items: center; justify-content: center; height: 44px; padding: 0 20px; border-radius: 999px; border: 1px solid rgba(0,0,0,0.16); background: #fff; color: var(--ink); font-size: 15px; font-weight: 600; cursor: pointer; }
.ieg-btn.is-main { background: var(--red); border-color: var(--red); color: #fff; }
.ieg-btn:hover { border-color: var(--red); color: var(--red); } .ieg-btn.is-main:hover { background: #fff; color: var(--red); }
.ieg-sub { margin: 36px 0 12px; font-family: var(--font-display); font-size: 19px; font-weight: 700; letter-spacing: -0.02em; }
.ieg-links-list { margin: 0; padding: 0; list-style: none; }
.ieg-links-list li { padding: 10px 0; border-top: 1px solid var(--hair); font-size: 15px; line-height: 1.5; }
.ieg-links-list .ieg-meta { margin: 0 0 2px; font-size: 13px; }
.ieg-links-list a:hover { color: var(--red); }
.ieg-nl-page { margin: 0 0 40px; }
.ieg-nl-page img { display: block; width: 100%; max-width: 760px; margin: 0 auto 24px; box-shadow: var(--shadow-photo); background: #fff; }
/* 소식지 지면: 홈과 같은 효과 — 커서를 올리면 빛줄기가 '샤악' 스치고 살짝 떠오른다(.ieg-sheet와 같은 모양) */
.ieg-shine { position: relative; display: block; overflow: hidden; width: fit-content; max-width: 100%; margin: 0 auto 24px; box-shadow: var(--shadow-photo); background: #fff; cursor: zoom-in; transition: transform .4s var(--ease); }
.ieg-shine img { margin: 0 !important; box-shadow: none !important; }
.ieg-shine::after { content: ""; position: absolute; top: -10%; bottom: -10%; left: -60%; width: 55%; pointer-events: none;
  background: linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.15) 30%, rgba(255,255,255,0.85) 50%, rgba(255,250,230,0.15) 70%, rgba(255,255,255,0) 100%);
  transform: skewX(-12deg); opacity: 0; }
.ieg-shine:hover::after, a:hover > .ieg-shine::after { animation: iegShine .85s cubic-bezier(.3,.6,.3,1) both; }
.ieg-shine:hover, a:hover > .ieg-shine { transform: translateY(-4px); }
@media (prefers-reduced-motion: reduce) { .ieg-shine:hover, a:hover > .ieg-shine { transform: none; } }
.ieg-nl-text { max-width: 720px; margin: 0 auto; }
.ieg-nl-fold { max-width: 720px; margin: 0 auto; }
.ieg-nl-fold > summary { display: flex; align-items: center; justify-content: center; gap: 6px; width: fit-content; margin: 0 auto; padding: 8px 16px; border: 1px solid rgba(0,0,0,0.16); border-radius: 999px; background: #fff; font-size: 14px; font-weight: 600; color: var(--ink); cursor: pointer; list-style: none; }
.ieg-nl-fold > summary::-webkit-details-marker { display: none; }
.ieg-nl-fold > summary::after { content: '+'; color: var(--red); font-size: 17px; line-height: 1; }
.ieg-nl-fold[open] > summary::after { content: '−'; }
.ieg-nl-fold > summary:hover { border-color: var(--red); color: var(--red); }
.ieg-nl-fold[open] > .ieg-nl-text { margin-top: 8px; }
.ieg-nl-text h2 { margin: 28px 0 10px; font-family: var(--font-display); font-size: clamp(20px, 2.2vw, 24px); font-weight: 700; line-height: 1.3; letter-spacing: -0.03em; word-break: keep-all; }
.ieg-nl-text p { margin: 0 0 12px; font-size: 17px; line-height: 1.75; word-break: keep-all; }
.ieg-nl-card { display: block; text-align: center; }
.ieg-nl-card img { width: 100%; max-width: 520px; box-shadow: var(--shadow-photo); background: #fff; }
.ieg-nl-card .ieg-shine { margin-bottom: 0; } .ieg-nl-card .ieg-shine img { display: block; }
.ieg-nl-card span { display: block; margin-top: 12px; font-weight: 600; }
.ieg-nl-card:hover span { color: var(--red); }
.ieg-sum { margin: 0 0 18px; }
.ieg-sum p { margin: 0 0 8px; font-size: 17px; line-height: 1.75; word-break: keep-all; }
.ieg-sum .ieg-sum-foot { font-size: 13px; line-height: 1.5; color: var(--muted); }
.ieg-sum.is-none p { padding: 14px 16px; border-radius: 12px; background: var(--parch); font-size: 15px; color: var(--muted); }
.ieg-orig { display: flex; align-items: center; gap: 14px; margin: 18px 0 22px; padding: 16px 22px; border-radius: 16px; background: var(--red); color: #fff !important; text-decoration: none; box-shadow: 0 8px 24px rgba(255,0,0,.22); transition: transform .2s var(--ease), box-shadow .2s var(--ease); }
.ieg-orig:hover { transform: translateY(-2px); box-shadow: 0 12px 30px rgba(255,0,0,.32); }
.ieg-orig-k { flex: none; padding: 4px 10px; border-radius: 999px; background: rgba(255,255,255,.2); font-size: 13px; font-weight: 700; }
.ieg-orig-t { flex: 1 1 auto; font-size: 17px; font-weight: 800; letter-spacing: -0.02em; }
.ieg-orig-a { flex: none; font-size: 24px; font-weight: 700; line-height: 1; }
.ieg-orig.is-big { margin: 28px 0; padding: 26px 28px; }
.ieg-orig.is-big .ieg-orig-t { font-size: clamp(19px, 2.4vw, 24px); }
.ieg-orig.is-big .ieg-orig-a { font-size: 32px; }
@media (max-width: 560px) { .ieg-orig { flex-wrap: wrap; } .ieg-orig-k { order: -1; } }
.ieg-search-form { display: flex; gap: 8px; margin: 0 0 14px; }
.ieg-search-form input { flex: 1 1 auto; min-width: 0; height: 52px; padding: 0 18px; border: 1px solid rgba(0,0,0,0.16); border-radius: 999px; font: inherit; font-size: 17px; background: #fff; color: var(--ink); outline: none; -webkit-user-select: text; user-select: text; }
.ieg-search-form input:focus { border-color: var(--ink); }
.ieg-search-form .ieg-btn { height: 52px; padding: 0 26px; }
.ieg-search-info { margin: 0 0 8px; font-size: 14px; color: var(--muted); }
.ieg-search-snip { margin: 6px 0 0; font-size: 15px; line-height: 1.6; color: var(--muted); word-break: keep-all; }
.ieg-search-out mark { background: rgba(255,179,0,0.38); color: inherit; border-radius: 3px; padding: 0 1px; }
.ieg-about { margin-top: 36px; padding: 22px 24px; border-radius: 14px; background: var(--parch); }
.ieg-about .ieg-sub { margin-top: 0; }
.ieg-about p { margin: 0 0 8px; font-size: 15px; line-height: 1.7; word-break: keep-all; }
.ieg-about a { text-decoration: underline; text-underline-offset: 3px; }
/* /guide · /en/guide */
.ieg-gd { word-break: keep-all; overflow-wrap: anywhere; }
.ieg-gd [id] { scroll-margin-top: calc(var(--nav-h) + 110px); }
.gd-hero { padding: clamp(8px, 2vw, 24px) 0 clamp(24px, 4vw, 44px); }
.gd-kicker { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 0 0 18px; font-size: 13px; font-weight: 700; letter-spacing: .14em; color: var(--red); }
.gd-lang { flex: none; white-space: nowrap; letter-spacing: 0; font-weight: 600; font-size: 14px; color: var(--ink); padding: 6px 14px; border: 1px solid rgba(0,0,0,.16); border-radius: 999px; }
.gd-lang:hover { color: var(--red); border-color: var(--red); }
.gd-hero h1 { margin: 0 0 20px; font-family: var(--font-display); font-size: clamp(32px, 5.4vw, 60px); line-height: 1.12; letter-spacing: -0.035em; font-weight: 800; }
.gd-lead { margin: 0 0 26px; max-width: 760px; font-size: clamp(16px, 1.7vw, 19px); line-height: 1.75; color: var(--muted); }
.gd-cta { display: flex; flex-wrap: wrap; gap: 10px; }
.gd-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); gap: 12px; margin: 0 0 28px; }
.gd-stat { display: flex; flex-direction: column; gap: 6px; padding: 20px; border-radius: 16px; background: var(--parch); }
.gd-stat b { font-family: var(--font-display); font-size: clamp(26px, 3vw, 34px); line-height: 1.1; letter-spacing: -0.03em; color: var(--red); }
.gd-stat span { font-size: 14px; line-height: 1.5; font-weight: 600; }
.gd-stat small { font-size: 12px; color: var(--muted); }
.gd-toc { position: sticky; top: var(--nav-h); z-index: 5; display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 8px; padding: 12px 0; background: rgba(255,255,255,.94); -webkit-backdrop-filter: saturate(180%) blur(12px); backdrop-filter: saturate(180%) blur(12px); border-bottom: 1px solid var(--hair); }
.gd-toc a { flex: none; padding: 7px 13px; border-radius: 999px; background: var(--parch); font-size: 13px; font-weight: 600; white-space: nowrap; color: var(--ink); transition: background .2s var(--ease), color .2s var(--ease); }
.gd-toc a:hover { background: rgba(0,0,0,.08); }
.gd-toc a.is-on { background: var(--ink); color: #fff; }
@media (max-width: 760px) {
  .gd-toc { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; -webkit-mask-image: linear-gradient(to right, #000 88%, transparent); mask-image: linear-gradient(to right, #000 88%, transparent); }
  .gd-toc::-webkit-scrollbar { display: none; }
}
.gd-sec { padding: clamp(32px, 5vw, 56px) 0 0; }
.gd-sec > h2, .gd-end h2 { margin: 0 0 8px; font-family: var(--font-display); font-size: clamp(24px, 3vw, 34px); line-height: 1.25; letter-spacing: -0.03em; font-weight: 800; }
.gd-sub { margin: 0 0 24px; font-size: 16px; color: var(--muted); }
.gd-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 14px; }
.gd-card { padding: 22px; border: 1px solid var(--hair); border-radius: 16px; background: #fff; transition: transform .2s var(--ease), box-shadow .2s var(--ease); }
.gd-card:hover { transform: translateY(-2px); box-shadow: 0 10px 30px rgba(0,0,0,.08); }
.gd-no { display: block; margin-bottom: 10px; font-size: 13px; font-weight: 800; color: var(--red); }
.gd-card h3, .gd-prod h3 { margin: 0 0 8px; font-size: 18px; line-height: 1.4; letter-spacing: -0.02em; }
.gd-card p { margin: 0; font-size: 15px; line-height: 1.7; }
.gd-time { list-style: none; margin: 0; padding: 0; }
.gd-time li { position: relative; display: grid; grid-template-columns: 84px 1fr; gap: 16px; padding: 0 0 22px 34px; font-size: 15px; line-height: 1.65; }
.gd-time li::before { content: ''; position: absolute; left: 0; top: 6px; width: 16px; height: 16px; box-sizing: border-box; border-radius: 50%; background: #fff; border: 3px solid var(--red); z-index: 1; }
.gd-time li::after { content: ''; position: absolute; left: 7px; top: 14px; bottom: -14px; width: 2px; background: var(--red); opacity: .35; }
.gd-time li:last-child::after { display: none; }
.gd-time li:last-child { padding-bottom: 0; }
.gd-time li:last-child::before { background: var(--red); }
.gd-time b { font-family: var(--font-display); font-size: 17px; line-height: 28px; letter-spacing: -0.02em; }
.gd-time span { padding-top: 2px; }
.gd-prod { margin: 0 0 16px; padding: clamp(20px, 3vw, 30px); border-radius: 18px; background: var(--parch); }
.gd-tag { display: inline-block; margin: 0 0 10px; padding: 4px 10px; border-radius: 999px; background: #fff; font-size: 12px; font-weight: 700; letter-spacing: .04em; color: var(--red); }
.gd-plead { margin: 0 0 12px; font-size: 15px; color: var(--muted); }
.gd-prod ul { margin: 0 0 14px; padding-left: 20px; }
.gd-prod li { margin: 0 0 6px; font-size: 15px; line-height: 1.65; }
.gd-why { margin: 0; padding: 14px 16px; border-radius: 12px; background: #fff; font-size: 15px; line-height: 1.7; }
.gd-why b { display: block; margin-bottom: 4px; color: var(--red); }
.gd-tbl { overflow-x: auto; border: 1px solid var(--hair); border-radius: 16px; }
.gd-tbl table { width: 100%; min-width: 640px; border-collapse: collapse; font-size: 14px; line-height: 1.6; }
.gd-tbl th, .gd-tbl td { padding: 14px 16px; text-align: left; vertical-align: top; border-bottom: 1px solid var(--hair); }
.gd-tbl thead th { background: var(--ink); color: #fff; font-weight: 700; }
.gd-tbl thead th:nth-child(2) { background: var(--red); }
.gd-tbl tbody th { width: 18%; font-weight: 700; background: var(--parch); }
.gd-tbl td.is-ieg { width: 46%; font-weight: 600; background: rgba(255,0,0,.035); }
.gd-tbl td.is-ieg::before { content: '✔ '; color: var(--red); }
.gd-tbl tr:last-child th, .gd-tbl tr:last-child td { border-bottom: 0; }
.gd-faq details { border-bottom: 1px solid var(--hair); }
.gd-faq summary { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 18px 4px; cursor: pointer; list-style: none; }
.gd-faq summary::-webkit-details-marker { display: none; }
.gd-faq summary::after { content: '+'; flex: none; font-size: 22px; line-height: 1; color: var(--red); transition: transform .2s var(--ease); }
.gd-faq details[open] summary::after { transform: rotate(45deg); }
.gd-faq-g { margin: 30px 0 4px; font-size: 18px; } .gd-faq-g small { font-size: 13px; color: var(--red); }
.gd-faq h4 { margin: 0; font-size: 16px; line-height: 1.5; }
.gd-faq h4::before { content: 'Q. '; color: var(--red); }
.gd-faq details p { margin: 0 0 18px; padding: 0 4px; font-size: 15px; line-height: 1.75; color: #444; }
#choose .gd-cards { grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); }
.gd-sum { display: grid; gap: 0; margin: 0 0 8px; }
.gd-sum div { display: grid; grid-template-columns: minmax(120px, 200px) 1fr; gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--hair); }
.gd-sum dt { font-weight: 700; font-size: 15px; }
.gd-sum dd { margin: 0; font-size: 15px; line-height: 1.7; }
@media (max-width: 560px) { .gd-sum div { grid-template-columns: 1fr; gap: 4px; } }
.gd-h3 { margin: 26px 0 12px; font-size: 17px; }
.gd-facts td small { display: block; margin-top: 4px; font-size: 12px; color: var(--muted); font-weight: 400; }
.gd-facts td a { color: var(--red); text-decoration: underline; text-underline-offset: 3px; white-space: nowrap; }
.gd-facts tbody th { width: 20%; }
@media (max-width: 640px) {
  .gd-facts table { min-width: 0; }
  .gd-facts thead { display: none; }
  .gd-facts tr, .gd-facts th, .gd-facts td { display: block; width: auto !important; }
  .gd-facts tr { border-bottom: 1px solid var(--hair); }
  .gd-facts tbody th { padding-bottom: 4px; border: 0; }
  .gd-facts td { padding-top: 4px; border: 0; }
  .gd-facts td.is-ieg::before { content: none; }
}
.gd-steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 14px; counter-reset: s; }
.gd-steps li { padding: 22px; border-radius: 16px; background: var(--parch); }
.gd-steps h3 { margin: 0 0 8px; font-size: 17px; }
.gd-steps p { margin: 0; font-size: 15px; line-height: 1.7; }
.gd-glo { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); gap: 0 28px; margin: 0; }
.gd-glo div { padding: 14px 0; border-bottom: 1px solid var(--hair); }
.gd-glo dt { margin: 0 0 4px; font-weight: 700; font-size: 15px; }
.gd-glo dd { margin: 0; font-size: 14px; line-height: 1.7; color: #444; }
.gd-topics { margin: 0 0 24px; }
.gd-topics h2 { margin: 0 0 12px; font-size: 18px; }
.gd-topics > div { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr)); gap: 10px; }
.gd-topics a { display: flex; flex-direction: column; gap: 4px; padding: 16px 18px; border: 1px solid var(--hair); border-radius: 14px; background: #fff; transition: border-color .2s, transform .2s var(--ease); }
.gd-topics a:hover { border-color: var(--red); transform: translateY(-2px); }
.gd-topics b { font-size: 15px; } .gd-topics a:hover b { color: var(--red); }
.gd-topics span { font-size: 13px; color: var(--muted); line-height: 1.5; }
@media (max-width: 560px) {
  .gd-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .gd-stat { padding: 14px; gap: 4px; }
  .gd-stat b { font-size: 22px; }
  .gd-stat span { font-size: 12.5px; }
  .gd-stat small { font-size: 11px; }
  .gd-topics > div { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .gd-topics a { padding: 12px; }
  .gd-topics b { font-size: 13.5px; line-height: 1.35; }
  .gd-topics span { display: none; }
  .gd-hero h1 { font-size: 30px; }
}
.gd-sec + .gd-topics, .gd-end + .gd-topics { margin-top: 48px; }
.gd-crumb { margin: 0 0 6px; font-size: 13px; color: var(--muted); } .gd-crumb a { text-decoration: underline; text-underline-offset: 3px; }
.gd-p { margin: 0 0 16px; max-width: 820px; font-size: 16px; line-height: 1.8; }
.gd-learn { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 330px), 1fr)); gap: 14px; }
.gd-learn article { padding: 22px; border-left: 4px solid var(--red); border-radius: 0 14px 14px 0; background: var(--parch); }
.gd-learn h3 { margin: 0 0 8px; font-size: 17px; }
.gd-learn p { margin: 0; font-size: 15px; line-height: 1.75; }
.gd-kw { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; list-style: none; }
.gd-kw li { padding: 7px 12px; border-radius: 999px; background: var(--parch); font-size: 13px; color: var(--muted); }
.gd-end { margin: clamp(40px, 6vw, 64px) 0 0; padding: clamp(28px, 4vw, 44px); border-radius: 20px; background: var(--ink); color: #fff; text-align: center; }
.gd-end p { margin: 0 0 20px; color: rgba(255,255,255,.75); }
.gd-end .gd-cta { justify-content: center; }
.gd-end .ieg-btn:not(.is-main) { background: transparent; color: #fff; border-color: rgba(255,255,255,.4); }
.gd-src { margin: 24px 0 0; font-size: 13px; line-height: 1.7; color: var(--muted); }
.gd-src a { text-decoration: underline; text-underline-offset: 3px; }
@media (max-width: 560px) { .gd-time li { grid-template-columns: 1fr; gap: 0; padding-left: 30px; } .gd-time span { padding-top: 0; } }
.ieg-contact-wrap { position: relative; z-index: 1; padding: 8px 0 0; }
.ieg-contact { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 18px 28px; padding: clamp(20px, 3vw, 30px) clamp(20px, 3vw, 34px); border-radius: 18px; background: #fff; box-shadow: 0 0 0 1px var(--hair); }
.ieg-contact h2 { margin: 0 0 6px; font-family: var(--font-display); font-size: 20px; font-weight: 800; letter-spacing: -0.03em; color: var(--ink); }
.ieg-contact p { margin: 0; font-size: 15px; line-height: 1.6; color: var(--muted); word-break: keep-all; }
.ieg-contact .ieg-contact-mail { margin-top: 8px; color: var(--ink); font-weight: 600; }
.ieg-contact .ieg-contact-mail a { color: var(--red); font-weight: 700; -webkit-user-select: all; user-select: all; }
.ieg-contact .ieg-contact-mail a:hover { text-decoration: underline; text-underline-offset: 3px; }
.ieg-contact-b { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }
.ieg-contact-b small { font-size: 12px; color: var(--muted); }
.ieg-contact-btns { display: flex; flex-wrap: wrap; gap: 8px; }
.ieg-contact-form { flex: 1 0 100%; margin: 0; }
.ieg-contact-form summary { cursor: pointer; font-size: 14px; font-weight: 600; color: var(--ink); }
.ieg-contact-form summary:hover { color: var(--red); }
.ieg-contact .ieg-contact-note { margin: 12px 0 0; font-size: 13px; line-height: 1.6; color: var(--muted); }
.ieg-sns { display: inline-flex; gap: 8px; vertical-align: middle; }
.ieg-sns a { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; border-radius: 50%; background: var(--parch); color: var(--ink); text-decoration: none; transition: background .2s var(--ease), color .2s var(--ease), transform .2s var(--ease); }
.ieg-sns a:hover { background: var(--red); color: #fff; transform: translateY(-1px); }
.ieg-sns svg { width: 18px; height: 18px; display: block; }
.ieg-contact .ieg-contact-sns { margin-top: 12px; }
.ieg-site-foot .ieg-foot-sns { padding-top: 10px; }
.ieg-site-foot .ieg-sns a { background: #fff; box-shadow: 0 0 0 1px var(--hair); color: var(--ink); }
.ieg-site-foot .ieg-sns a:hover { background: var(--red); color: #fff; box-shadow: none; }
.ieg-copy-form { display: inline-flex; align-items: center; height: 30px; margin: 16px 0 0; padding: 0 14px; border: 1px solid rgba(0,0,0,0.16); border-radius: 999px; background: #fff; color: var(--muted); font: inherit; font-size: 12px; font-weight: 600; vertical-align: middle; cursor: pointer; }
.ieg-copy-form:hover { border-color: var(--red); color: var(--red); }
.ieg-contact-pre { margin: 14px 0 0; box-sizing: border-box; max-width: 100%; min-width: 0; padding: 16px 18px; border-radius: 12px; background: var(--parch); font-family: var(--font-text); font-size: 14px; line-height: 1.7; white-space: pre-wrap; word-break: keep-all; overflow-wrap: anywhere; color: var(--ink); -webkit-user-select: text; user-select: text; }
.ieg-site-foot, .ieg-site-foot { padding: 40px 0 56px; font-size: 14px; color: var(--muted); }
.ieg-site-foot .ieg-in { display: grid; gap: 24px; }
@media (min-width: 900px) { .ieg-site-foot .ieg-in { grid-template-columns: 1.4fr 1fr 1fr; } }
.ieg-site-foot h2 { margin: 0 0 10px; font-size: 14px; font-weight: 700; color: var(--ink); }
.ieg-site-foot ul { margin: 0; padding: 0; list-style: none; }
.ieg-site-foot li { padding: 4px 0; line-height: 1.45; }
.ieg-site-foot a { color: var(--muted); } .ieg-site-foot .ieg-foot-guide { grid-column: 1 / -1; margin: 12px 0 0; text-align: center; font-size: 11px; line-height: 1.4; } .ieg-site-foot .ieg-foot-guide a, .ieg-site-foot .ieg-foot-guide a:hover { color: var(--muted); text-decoration: none; } .ieg-site-foot a:hover { color: var(--red); }
.ieg-site-foot .ieg-copy { grid-column: 1 / -1; font-size: 12px; }
`;

// 배경(점 물결): 원본 스크립트의 startDotWave 함수를 그대로 가져온다(로고 장면은 없음)
const waveStart = html.indexOf('function startDotWave(');
const waveEnd = html.indexOf('\n}\n', waveStart);
if (waveStart < 0 || waveEnd < 0) throw new Error('배경 함수(startDotWave)를 찾지 못했습니다');
const WAVE_JS = html.slice(waveStart, waveEnd + 2) + "\n(function(){var c=document.querySelector('.ieg-fx');if(c){try{startDotWave(c);}catch(e){}}})();\n";

// ── 페이지 껍데기 ──
// 검색엔진 소유 확인: Vercel 환경변수에 값을 넣으면 모든 페이지 <head>에 들어간다(값이 없으면 넣지 않는다).
//  GOOGLE_SITE_VERIFICATION → google-site-verification (구글은 /googlef34efadaefb2b156.html 파일로도 확인돼 있다)
//  BING_SITE_VERIFICATION → msvalidate.01, NAVER_SITE_VERIFICATION → naver-site-verification
const VERIFY_META = [['google-site-verification', process.env.GOOGLE_SITE_VERIFICATION], ['msvalidate.01', process.env.BING_SITE_VERIFICATION], ['naver-site-verification', process.env.NAVER_SITE_VERIFICATION]]
  .filter(([, v]) => v).map(([n, v]) => `<meta name="${n}" content="${esc(v)}">`).join('\n');
// 파비콘·앱 아이콘(0/brand/ → 사이트 루트): 정식 로고를 받아 0/brand/에 favicon.ico·icon-32.png·icon-192.png·icon-512.png·apple-touch-icon.png·site.webmanifest를 두면
// 그때부터 모든 페이지에 들어간다. 2026-12-14 사용자가 준 정식 로고(참고/0.png → 0/brand/logo.png)로 만들었다(브라우저 탭 아이콘 favicon.ico·icon-32·192·512는 투명 배경 — 사용자 요청. apple-touch-icon만 흰 바탕: 아이폰이 투명 부분을 검게 채움). 로고를 바꾸면 파일 이름도 새로(캐시).
const HAS_ICONS = fs.existsSync(path.join(ROOT, '0', 'brand', 'favicon.ico'));
const ICON_LINKS = !HAS_ICONS ? '' : ['<link rel="icon" href="/favicon.ico" sizes="any">', '<link rel="icon" href="/icon-32.png" type="image/png" sizes="32x32">',
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png">', '<link rel="manifest" href="/site.webmanifest">', '<meta name="theme-color" content="#FFFFFF">'].join('\n');
// 기사 공유 이미지(og:image·Article.image): 언론사 사진 대신 IEG NEWS 소유 이미지(사이트 진단 작업 4)
const OG_DEFAULT = SITE + '/og-default.png';
const ROBOTS_INDEX = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
function headMeta({ title, desc, url, image, type = 'website', ld, lang = 'ko', alternates, robots = ROBOTS_INDEX }) {
  return `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${robots}">
${VERIFY_META}
${ICON_LINKS}
<link rel="canonical" href="${SITE}${url}">
<meta property="og:site_name" content="IEG NEWS">
<meta property="og:locale" content="${lang === 'en' ? 'en_US' : 'ko_KR'}">
${alternates ? alternates.map(a => `<link rel="alternate" hreflang="${a.lang}" href="${SITE}${a.url}">`).join('\n') : ''}
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${url}">
${image ? `<meta property="og:image" content="${esc(image)}">` : ''}
<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
${image ? `<meta name="twitter:image" content="${esc(image)}">` : ''}
${ld ? jsonld({ '@context': 'https://schema.org', '@graph': [ORG_LD, SITE_LD, ...ld] }) : ''}`;
}

// 문의 상자: 모든 페이지 아래. 메일 버튼을 누르면 문의 양식(이름·연락처·분야·내용·알게 된 경로)과
// 보던 페이지 주소가 담긴 메일이 열린다 — 받는 쪽에서 어디서 온 문의인지 알 수 있게(사용자 요청 2026-12-14).
const CONTACT_MAIL = 'hryoon@ieg.kr';
function contactBox(url, title, lang = 'ko') {
  const en = lang === 'en';
  // 사용자가 정한 양식 그대로(2026-12-14). 메일 버튼은 두지 않고, 양식을 보여 주고 복사만 할 수 있게 한다.
  const form = en
    ? `To : ${CONTACT_MAIL}\nSubject : [IEG Inquiry] Organization_Topic_Summary\n\n1. Name / Organization :\n2. Phone / Email :\n3. Topic (training equipment / lab setup / IEGLAB·OPEN LAB / DX Labeler / overseas·ODA / press·other) :\n4. Inquiry :\n5. How did you find IEG? (search / AI answer such as ChatGPT / news article / referral / exhibition / other) : IEG NEWS`
    : `받는 사람 : ${CONTACT_MAIL}\n제목 : [IEG문의] 소속_분야_내용 요약\n\n1. 성함 / 소속(기관·회사) :\n2. 연락처(전화·이메일) :\n3. 문의 분야(교육장비 / 실습실 구축 / IEGLAB·OPEN LAB / DX Labeler / 해외·ODA / 언론·기타) :\n4. 문의 내용 :\n5. 아이지를 알게 된 경로(검색 / ChatGPT 등 AI 답변 / 언론 기사 / 지인 소개 / 전시회 / 기타) : IEG NEWS`;
  return `<section class="ieg-contact-wrap" aria-label="${en ? 'Contact' : '문의'}"><div class="ieg-in"><div class="ieg-contact">
  <div class="ieg-contact-t"><h2>${en ? 'Contact' : '문의'}</h2>
  <p class="ieg-contact-mail">${en ? 'Email' : '메일'} <a href="mailto:${CONTACT_MAIL}">${CONTACT_MAIL}</a></p>
  <p class="ieg-contact-sns">${snsIcons('ieg-sns')}</p></div>
  <details class="ieg-contact-form"><summary>${en ? 'View inquiry form' : '문의 양식 보기'}</summary><p class="ieg-contact-note">${en ? 'Inquiries submitted in this format will receive a faster response.' : '양식에 맞추어 작성해 주시면 보다 신속하게 답변드리겠습니다.'}</p><button class="ieg-copy-form" type="button" data-done="${en ? 'Copied ✓' : '복사됨 ✓'}">${en ? 'Copy form' : '양식 복사'}</button><pre class="ieg-contact-pre">${esc(form)}</pre></details>
</div></div></section>`;
}
// 문의 양식 복사(모든 페이지·홈 공통). 템플릿 안에 스크립트를 둘 수 없어 window에서 받는다.
const COPY_JS = `(function(){
  window.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.ieg-copy-form'); if (!b) return;
    var pre = b.closest('.ieg-contact').querySelector('.ieg-contact-pre'); if (!pre) return;
    var t = pre.textContent, label = b.getAttribute('data-orig') || b.textContent; b.setAttribute('data-orig', label);
    function done() { b.textContent = b.getAttribute('data-done'); setTimeout(function () { b.textContent = label; }, 2000); }
    function fallback() { var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); done(); } catch (x) {} a.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
  }, true);
})();`;
function siteFooter() {
  return `<footer class="ieg-site-foot" aria-label="사이트 바로가기">
  <div class="ieg-in">
    <div>
      <h2>최근 언론 보도</h2>
      <ul>${PRESS.slice(0, 6).map(a => `<li><a href="${pressUrl(a)}">${esc(a.t)}</a> <span>· ${esc(a.m)} ${esc(dateLabel(a.d))}</span></li>`).join('')}</ul>
      <ul><li><a href="/press">언론 보도 전체 보기 (${PRESS.length}건)</a></li></ul>
    </div>
    <div>
      <h2>소식지</h2>
      <ul>${NEWS.map(g => `<li><a href="${nlUrl(g)}">${esc(g.title)}</a></li>`).join('')}</ul>
      <ul><li><a href="/newsletter">소식지 전체 보기</a></li></ul>
    </div>
    <div>
      <h2>${esc(ORG.name)}</h2>
      <ul>
        <li><a href="${ORG.url}" target="_blank" rel="noopener">회사 홈페이지 (ieg.kr)</a></li>
        <li><a href="https://ieglab.com/" target="_blank" rel="noopener">IEGLAB.COM</a></li>
        <li class="ieg-foot-sns">${snsIcons('ieg-sns')}</li>
      </ul>
    </div>
  </div>
</footer>`;
}

function page({ title, desc, url, image, type, ld, active, body, extra, lang = 'ko', alternates, robots }) {
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${headMeta({ title, desc, url, image, type, ld, lang, alternates, robots })}
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css">
<link rel="stylesheet" href="/assets/site.css">
${ANALYTICS}
</head>
<body>
<canvas class="ieg-fx" aria-hidden="true"></canvas>
<div class="ieg-wrap">
  <a class="skip-link" href="#main">${lang === 'en' ? 'Skip to content' : '본문 바로가기'}</a>
  <header class="ieg-nav">
    <div class="ieg-in">
      <p class="ieg-mark"><a href="/">IEG<span> NEWS</span></a></p>
      <a class="ieg-search-btn${active === 'search' ? ' is-on' : ''}" href="/search" aria-label="소식지·언론 보도 검색" title="검색"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></a>
      <nav class="ieg-links" aria-label="페이지">
        <a class="ieg-link${active === 'newsletter' ? ' is-on' : ''}" href="/newsletter">소식지</a>
        <a class="ieg-link${active === 'press' ? ' is-on' : ''}" href="/press">언론 보도</a>
        <a class="ieg-link${active === 'guide' ? ' is-on' : ''}" href="/guide">K-테크에듀</a>
      </nav>
    </div>
  </header>
  <main id="main">
${body}
  </main>
${contactBox(url, title, lang)}
${siteFooter()}
</div>
${extra || ''}
<script src="/assets/wave.js" defer></script>
<script>${COPY_JS}</script>
</body>
</html>
`;
}

const SUM_LABEL = '기사 요약';
const NO_SUM = '기사 내용을 불러올 수 없습니다. 언론사 원문에서 확인해 주세요.';
const BODY_LABEL = '기사 내용';
function summaryHtml(a) {
  const body = bodyOf(a);
  if (body && body.length) return `<section class="ieg-sum" aria-label="${BODY_LABEL}"><h2 class="ieg-sub" style="margin-top:8px">${BODY_LABEL}</h2>${body.map(t => `<p>${esc(t)}</p>`).join('')}</section>`;
  const x = sumOf(a);
  if (x.status === 'ok' && x.summary) return `<section class="ieg-sum" aria-label="${SUM_LABEL}"><h2 class="ieg-sub" style="margin-top:8px">${SUM_LABEL}</h2><p>${esc(x.summary)}</p></section>`;
  return `<section class="ieg-sum is-none"><p>${NO_SUM}</p></section>`;
}

const panel = (inner, extraCls = '') => `<section class="ieg-tile ieg-page${extraCls}"><div class="ieg-in"><div class="ieg-panel ieg-page-panel">
${inner}
</div></div></section>`;

// ── 쓰기 ──
const files = new Map();   // 출력 경로 → 내용
const put = (rel, content) => files.set(rel, content);
const urls = [];           // 사이트맵: { loc, lastmod }

// ⋯ 팝업 스크립트(목록 페이지). 저장된 요약을 바로 보여 준다(언론사 사이트를 실시간으로 읽지 않는다).

// 언론 보도 목록(20건씩)
const pressRow = (a) => `<div class="ieg-row">
  ${a.img ? `<a class="ieg-thumb" href="${pressUrl(a)}" tabindex="-1" aria-hidden="true"><img src="${esc(a.img)}" alt="" loading="lazy" referrerpolicy="no-referrer"></a>` : ''}
  <div style="flex:1 1 auto;min-width:0">
    <div class="ieg-meta"><span class="ieg-date">${esc(dateLabel(a.d))}</span><span class="ieg-media">${esc(a.m)}</span>${a.note ? `<span class="ieg-tag">${esc(a.note)}</span>` : ''}</div>
    <a class="ieg-title" href="${pressUrl(a)}">${esc(a.t)}</a>
  </div>
</div>`;
for (let n = 1; n <= PAGE_COUNT; n++) {
  const items = PRESS.slice((n - 1) * PER_PAGE, n * PER_PAGE);
  const pager = `<nav class="ieg-pager" aria-label="페이지 번호">
    ${n > 1 ? `<a class="ieg-pg" href="${pressListUrl(n - 1)}" aria-label="이전 페이지">‹</a>` : ''}
    ${Array.from({ length: PAGE_COUNT }, (_, i) => `<a class="${i + 1 === n ? 'ieg-pg is-on' : 'ieg-pg'}" href="${pressListUrl(i + 1)}"${i + 1 === n ? ' aria-current="page"' : ''}>${i + 1}</a>`).join('')}
    ${n < PAGE_COUNT ? `<a class="ieg-pg" href="${pressListUrl(n + 1)}" aria-label="다음 페이지">›</a>` : ''}
  </nav>`;
  const url = pressListUrl(n);
  const title = n > 1 ? `언론 보도 ${n}쪽 | IEG NEWS` : '언론 보도 | IEG NEWS — 아이지(IEG) 언론 보도 모음';
  const desc = `${ORG.name} 관련 언론 보도 ${PRESS.length}건을 보도일 순으로 모았습니다. ${n}쪽: ${items[0].d} ~ ${items[items.length - 1].d}.`;
  put(`${url.slice(1)}/index.html`, page({
    title, desc, url, active: 'press',
    ld: [
      { '@type': 'CollectionPage', '@id': SITE + url, url: SITE + url, name: title, isPartOf: { '@id': SITE + '/#site' }, inLanguage: 'ko',
        mainEntity: { '@type': 'ItemList', itemListElement: items.map((a, i) => ({ '@type': 'ListItem', position: (n - 1) * PER_PAGE + i + 1, url: SITE + pressUrl(a), name: a.t })) } },
      crumbs([['홈', '/'], ['언론 보도', '/press']].concat(n > 1 ? [[`${n}쪽`, url]] : []))
    ],
    body: panel(`<div class="ieg-sec-head"><h1>언론 보도</h1></div>
<div class="ieg-list">${items.map(pressRow).join('\n')}</div>
${pager}`, ' ieg-press-page')
  }));
  urls.push({ loc: url, lastmod: items[0].d });
}

// 기사 소개 페이지
PRESS.forEach((a, i) => {
  const url = pressUrl(a);
  const same = a.s ? PRESS.filter(b => b.s === a.s && b.u !== a.u) : [];
  const prev = PRESS[i - 1], next = PRESS[i + 1];
  const ym = a.d.slice(0, 7);
  const issue = NEWS.find(g => g.slug === ym);
  const title = `${a.t} — ${a.m} | IEG NEWS`;
  const sx = sumOf(a);
  const lead = bodyOf(a) ? bodyOf(a)[0] : (sx.status === 'ok' ? sx.summary : '');
  const desc = lead
    ? `${lead} (${a.m} ${dateLabel(a.d)})`.slice(0, 300)
    : `${a.m} ${dateLabel(a.d)} 보도: ${a.t}. ${ORG.name} 관련 언론 보도를 소개하고 언론사 원문으로 연결합니다.`;
  const li = (b) => `<li><div class="ieg-meta"><span class="ieg-date">${esc(dateLabel(b.d))}</span><span class="ieg-media">${esc(b.m)}</span></div><a href="${pressUrl(b)}">${esc(b.t)}</a></li>`;
  put(`${url.slice(1)}/index.html`, page({
    title, desc, url, image: OG_DEFAULT, type: 'article', active: 'press',
    ld: [
      // 이 페이지 = IEG NEWS가 원문을 읽고 쓴 기사 정리(Article, 작성·발행 아이지). 원문 기사는 isBasedOn으로 언론사 발행 NewsArticle을 가리킨다
      // (원문 기사의 작성·발행자를 아이지로 표시하지 않는다).
      { '@type': 'Article', '@id': SITE + url, url: SITE + url, mainEntityOfPage: SITE + url, headline: a.t, inLanguage: 'ko',
        datePublished: a.d, dateModified: a.d, ...(lead ? { description: lead } : {}), ...(bodyOf(a) ? { articleBody: bodyOf(a).join('\n\n') } : {}),
        image: OG_DEFAULT,
        author: { '@id': SITE + '/#org' }, publisher: { '@id': SITE + '/#org' }, about: { '@id': SITE + '/#org' }, isPartOf: { '@id': SITE + '/#site' },
        isBasedOn: { '@type': 'NewsArticle', headline: a.t, url: a.u, datePublished: a.d, publisher: { '@type': 'Organization', name: a.m } } },
      crumbs([['홈', '/'], ['언론 보도', '/press'], [a.t, url]])
    ],
    body: panel(`<p class="ieg-crumb"><a href="/">홈</a> › <a href="/press">언론 보도</a></p>
<p class="ieg-kicker">언론 보도 · 외부 기사 소개</p>
<h1 class="ieg-art-h1">${esc(a.t)}</h1>
<div class="ieg-meta"><span class="ieg-date">${esc(dateLabel(a.d))}</span><span class="ieg-media">${esc(a.m)}</span>${a.note ? `<span class="ieg-tag">${esc(a.note)}</span>` : ''}</div>
<a class="ieg-orig" href="${esc(a.u)}" target="_blank" rel="noopener"><span class="ieg-orig-k">${esc(a.m)} 원문 기사</span><span class="ieg-orig-t">원문 기사 전체 보기</span><span class="ieg-orig-a" aria-hidden="true">↗</span></a>
${a.img ? `<a href="${esc(a.u)}" target="_blank" rel="noopener" title="${esc(a.m)} 원문 기사 보기"><img class="ieg-art-img" src="${esc(hdImg(a.img))}" fetchpriority="high" decoding="async" alt="${esc(a.m)} 기사 사진: ${esc(a.t)}" referrerpolicy="no-referrer"></a>` : ''}
${summaryHtml(a)}
<a class="ieg-orig is-big" href="${esc(a.u)}" target="_blank" rel="noopener"><span class="ieg-orig-k">${esc(a.m)} 원문 기사</span><span class="ieg-orig-t">원문 기사 전체 보기</span><span class="ieg-orig-a" aria-hidden="true">↗</span></a>
<div class="ieg-btns"><a class="ieg-btn" href="/press">← 언론 보도 목록</a></div>
${same.length ? `<h2 class="ieg-sub">같은 소식을 다룬 다른 보도</h2><ul class="ieg-links-list">${same.map(li).join('')}</ul>` : ''}
${issue ? `<h2 class="ieg-sub">같은 달 소식지</h2><ul class="ieg-links-list"><li><a href="${nlUrl(issue)}">${esc(issue.title)}</a></li></ul>` : ''}
<h2 class="ieg-sub">다른 보도</h2><ul class="ieg-links-list">${[prev, next].filter(Boolean).map(li).join('')}</ul>
${ABOUT_HTML}
<div class="ieg-btns"><a class="ieg-btn" href="${ORG.url}" target="_blank" rel="noopener">회사 홈페이지 ↗</a><a class="ieg-btn" href="https://ieglab.com/" target="_blank" rel="noopener">IEGLAB.COM ↗</a></div>`)
  }));
  urls.push({ loc: url, lastmod: a.d });
});

// 소식지 지면 확대 보기: 홈 화면의 확대 보기와 똑같이(어두운 바탕·지면 확대·◀ ▶ 둥근 버튼·'호 · N면'·× 닫기·Esc/←→,
// 지면을 두 번 누르면 그 면의 글 보기 ↔ 지면 보기). 홈과 같은 클래스(.ieg-modal, .ieg-circle, .ieg-zoom, .ieg-zoom-text)를 쓴다.
// 모든 호의 모든 면을 차례로 넘긴다(홈과 같음). 자료는 페이지에 넣은 #ieg-nl-flat.
const NL_FLAT = NEWS.flatMap(g => g.pages.map((p, pi) => ({ src: abs(p.src), issue: g.issue, slug: g.slug, pi, text: (p.text || []).map(x => ({ h: x.h, p: x.p || [] })) })));
const NL_VIEWER = () => `<script type="application/json" id="ieg-nl-flat">${JSON.stringify(NL_FLAT).replace(/</g, '\\u003c')}</script>
<script>${VIEWER_JS}</script>`;
const VIEWER_JS = String.raw`(function(){
  var FLAT = JSON.parse(document.getElementById('ieg-nl-flat').textContent), idx = null, asText = false, box = null, last = null;
  var SVG_P = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var SVG_N = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function content() {
    var f = FLAT[idx], c;
    if (asText) {
      c = el('div', 'ieg-zoom ieg-zoom-text');
      f.text.forEach(function (a) { var ar = el('article'); var h = el('h2'); h.textContent = a.h; ar.appendChild(h); a.p.forEach(function (t) { var p = el('p'); p.textContent = t; ar.appendChild(p); }); c.appendChild(ar); });
    } else {
      c = el('img', 'ieg-zoom'); c.src = f.src; c.alt = 'IEG 소식지 ' + f.issue + ' 확대 보기';
      c.style.cssText = 'max-width:min(920px,88vw);max-height:88vh;width:auto;height:auto;object-fit:contain;background:#FFFFFF;box-shadow:3px 5px 30px rgba(0,0,0,0.22)';
    }
    c.addEventListener('click', function (e) { e.stopPropagation(); });   // 누르기만 해서는 닫히지 않는다(두 번 누르면 글 보기)
    return c;
  }
  function render() {
    if (!box) return;
    var old = box.querySelector('.ieg-zoom'); var c = content();
    if (old) box.replaceChild(c, old); else box.insertBefore(c, box.firstChild);
    box.querySelector('.ieg-modal-label').textContent = FLAT[idx].issue + ' · ' + (FLAT[idx].pi + 1) + '면';
  }
  function open(k) {
    idx = k; asText = false; last = document.activeElement;
    box = el('div', 'ieg-modal'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', '소식지 크게 보기');
    var prev = el('button', 'ieg-circle is-prev', SVG_P); prev.type = 'button'; prev.setAttribute('aria-label', '이전 면');
    var next = el('button', 'ieg-circle is-next', SVG_N); next.type = 'button'; next.setAttribute('aria-label', '다음 면');
    var lab = el('div', 'ieg-modal-label');
    var x = el('button', 'ieg-circle is-close', '×'); x.type = 'button'; x.setAttribute('aria-label', '닫기');
    prev.onclick = function (e) { e.stopPropagation(); step(-1); };
    next.onclick = function (e) { e.stopPropagation(); step(1); };
    x.onclick = function (e) { e.stopPropagation(); close(); };
    box.onclick = close;
    box.appendChild(prev); box.appendChild(next); box.appendChild(lab); box.appendChild(x);
    document.body.appendChild(box); render();
  }
  function close() { if (!box) return; box.remove(); box = null; idx = null; asText = false; if (last && last.focus) last.focus(); }
  function step(d) { idx = (idx + d + FLAT.length) % FLAT.length; render(); }
  function findIdx(slug, pi) { for (var k = 0; k < FLAT.length; k++) if (FLAT[k].slug === slug && FLAT[k].pi === pi) return k; return 0; }
  // 지면 누르기: 첫 누름은 확대 보기를 열고, 두 번째 누름(click.detail === 2)은 글 보기 ↔ 지면 보기
  window.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    if (e.detail === 2 && box && t.closest('.ieg-zoom, [data-nl]')) { asText = !asText; render(); return; }
    var a = t.closest('[data-nl]');
    if (a && !box && t.tagName === 'IMG') { e.preventDefault(); open(findIdx(a.getAttribute('data-nl'), +a.getAttribute('data-pi') || 0)); }
  }, true);
  window.addEventListener('keydown', function (e) {
    if (!box) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
})();`;

// 소식지 목록 · 한 호
const firstImg = (g) => g.pages[0] && g.pages[0].src;
const pageAlt = (g, p, i) => `${g.title} ${i + 1}면${p.text && p.text.length ? ': ' + p.text.map(x => x.h).join(' / ') : ''}`;
put('newsletter/index.html', page({
  title: '소식지 | IEG NEWS — 아이지(IEG) 월간 소식', desc: `${ORG.name}의 월간 소식지 ${NEWS.length}개 호. 지면 이미지와 지면 본문을 함께 볼 수 있습니다.`,
  url: '/newsletter', image: abs(firstImg(NEWS[0])), active: 'newsletter',
  ld: [
    { '@type': 'CollectionPage', '@id': SITE + '/newsletter', url: SITE + '/newsletter', name: 'IEG 소식지', inLanguage: 'ko', isPartOf: { '@id': SITE + '/#site' },
      mainEntity: { '@type': 'ItemList', itemListElement: NEWS.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + nlUrl(g), name: g.title })) } },
    crumbs([['홈', '/'], ['소식지', '/newsletter']])
  ],
  body: panel(`<div class="ieg-sec-head"><h1>소식지</h1><p class="ieg-note">월간 주요 소식</p></div>
${NEWS.map(g => `<article class="ieg-issue">
  <p class="ieg-issue-label"><span><span class="ieg-issue-y">${esc(g.y)}.</span><span class="ieg-issue-m">${esc(g.m)}</span></span></p>
  <a class="ieg-nl-card" href="${nlUrl(g)}" data-nl="${g.slug}" data-pi="0"><span class="ieg-shine"><img src="${esc(abs(firstImg(g)))}" alt="${esc(pageAlt(g, g.pages[0], 0))}" loading="lazy"></span><span>${esc(g.title)} 보기 (${g.pages.length}면)</span></a>
</article>`).join('\n')}`),
  extra: NL_VIEWER()
}));
urls.push({ loc: '/newsletter', lastmod: NEWS[0].slug });
NEWS.forEach((g, i) => {
  const url = nlUrl(g);
  const heads = g.pages.flatMap(p => (p.text || []).map(x => x.h));
  const newer = NEWS[i - 1], older = NEWS[i + 1];
  const desc = `${g.title}: ${heads.join(' / ')}`.slice(0, 300);
  put(`${url.slice(1)}/index.html`, page({
    title: `${g.title} | IEG NEWS`, desc, url, image: abs(firstImg(g)), type: 'article', active: 'newsletter',
    ld: [
      // 소식지는 아이지가 직접 펴내는 글이다
      { '@type': 'Article', '@id': SITE + url, url: SITE + url, headline: g.title, datePublished: g.slug, dateModified: g.slug, inLanguage: 'ko',
        author: { '@id': SITE + '/#org' }, publisher: { '@id': SITE + '/#org' }, isPartOf: { '@id': SITE + '/#site' },
        image: g.pages.map(p => abs(p.src)), about: heads },
      crumbs([['홈', '/'], ['소식지', '/newsletter'], [g.title, url]])
    ],
    extra: NL_VIEWER(),
    body: panel(`<p class="ieg-crumb"><a href="/">홈</a> › <a href="/newsletter">소식지</a></p>
<h1 class="ieg-art-h1">${esc(g.title)}</h1>
<p class="ieg-kicker">${esc(ORG.name)} 발행 · ${esc(g.y)}년 ${Number(g.m)}월 · ${g.pages.length}면 — 지면을 누르면 크게, 두 번 누르면 글로 볼 수 있습니다.</p>
${g.pages.map((p, pi) => `<section class="ieg-nl-page" aria-label="${pi + 1}면">
  <a class="ieg-zoom-link ieg-shine" href="${esc(abs(p.src))}" target="_blank" rel="noopener" data-nl="${g.slug}" data-pi="${pi}"><img src="${esc(abs(p.src))}" alt="${esc(pageAlt(g, p, pi))}" loading="${pi ? 'lazy' : 'eager'}"></a>
  ${(p.text || []).length ? `<details class="ieg-nl-fold"><summary>${pi + 1}면 글 보기</summary><div class="ieg-nl-text">${p.text.map(x => `<h2>${esc(x.h)}</h2>${(x.p || []).map(t => `<p>${esc(t)}</p>`).join('')}`).join('\n')}</div></details>` : ''}
</section>`).join('\n')}
<h2 class="ieg-sub">다른 호</h2>
<ul class="ieg-links-list">${[newer && `<li>다음 호 · <a href="${nlUrl(newer)}">${esc(newer.title)}</a></li>`, older && `<li>이전 호 · <a href="${nlUrl(older)}">${esc(older.title)}</a></li>`].filter(Boolean).join('')}</ul>
<div class="ieg-btns" style="margin-top:20px"><a class="ieg-btn" href="/newsletter">소식지 목록</a><a class="ieg-btn" href="${ORG.url}" target="_blank" rel="noopener">회사 홈페이지 ↗</a></div>`)
  }));
  urls.push({ loc: url, lastmod: g.slug });
});

// ── 검색: 소식지 본문(기사 단위)과 언론 보도(제목·언론사·요약)를 한 색인으로. 페이지에서 바로 찾는다(서버 없음) ──
const INDEX = [];
NEWS.forEach(g => g.pages.forEach((p, pi) => (p.text || []).forEach(x => INDEX.push({
  k: 'n', t: x.h, d: `${g.y}. ${g.m}`, m: g.title + ` ${pi + 1}면`, url: nlUrl(g), x: (x.p || []).join(' ')
}))));
PRESS.forEach(a => { const sx = sumOf(a); INDEX.push({
  k: 'p', t: a.t, d: dateLabel(a.d), m: a.m, url: pressUrl(a), src: a.u, x: bodyOf(a) ? bodyOf(a).join(' ') : (sx.status === 'ok' ? (sx.summary || '') : '')
}); });
put('search-index.json', JSON.stringify(INDEX));
const SEARCH_JS = String.raw`(function(){
  var form = document.querySelector('.ieg-search-form'), input = form.querySelector('input'), out = document.querySelector('.ieg-search-out'), info = document.querySelector('.ieg-search-info');
  var data = null, timer = 0;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return String(s || '').toLowerCase(); }
  // 검색어를 띄어쓰기로 나눠 모두 들어 있는 항목만(띄어쓰기를 무시하고도 비교한다: '스마트 팩토리' = '스마트팩토리')
  function hit(item, terms) {
    var hay = norm(item.t + ' ' + item.m + ' ' + item.d + ' ' + item.x), hay2 = hay.replace(/\s+/g, '');
    for (var i = 0; i < terms.length; i++) if (hay.indexOf(terms[i]) < 0 && hay2.indexOf(terms[i]) < 0) return false;
    return true;
  }
  function score(item, terms) { var t = norm(item.t), s = 0; terms.forEach(function (w) { if (t.indexOf(w) >= 0) s += 10; }); return s; }
  function mark(text, terms) {
    var h = esc(text);
    terms.forEach(function (w) { if (!w) return; var re = new RegExp(w.replace(/[.*+?^\${}()|[\]\\]/g, '\\$&'), 'gi'); h = h.replace(re, function (m) { return '<mark>' + m + '</mark>'; }); });
    return h;
  }
  function snippet(text, terms) {
    if (!text) return '';
    var low = norm(text), at = -1;
    for (var i = 0; i < terms.length && at < 0; i++) at = low.indexOf(terms[i]);
    var from = Math.max(0, at - 40), s = text.slice(from, from + 150);
    return (from > 0 ? '… ' : '') + s + (from + 150 < text.length ? ' …' : '');
  }
  function row(item, terms) {
    return '<div class="ieg-row"><div style="flex:1 1 auto;min-width:0">'
      + '<div class="ieg-meta"><span class="ieg-tag">' + (item.k === 'n' ? '소식지' : '언론 보도') + '</span><span class="ieg-date">' + esc(item.d) + '</span><span class="ieg-media">' + esc(item.m) + '</span></div>'
      + '<a class="ieg-title" href="' + item.url + '">' + mark(item.t, terms) + '</a>'
      + (item.x ? '<p class="ieg-search-snip">' + mark(snippet(item.x, terms), terms) + '</p>' : '')
      + '</div></div>';
  }
  function run() {
    var q = input.value.trim(), terms = norm(q).split(/\s+/).filter(Boolean);
    var url = q ? '/search?q=' + encodeURIComponent(q) : '/search';
    if (location.pathname + location.search !== url) history.replaceState(null, '', url);
    if (!terms.length) { info.textContent = '소식지 본문과 언론 보도(제목·언론사·요약)에서 찾습니다. 예: 반도체, DX Labeler, 베트남'; out.innerHTML = ''; return; }
    var res = data.filter(function (it) { return hit(it, terms); }).sort(function (a, b) { return score(b, terms) - score(a, terms); });
    var n = res.filter(function (r) { return r.k === 'n'; }), p = res.filter(function (r) { return r.k === 'p'; });
    info.textContent = '“' + q + '” 검색 결과 ' + res.length + '건 (소식지 ' + n.length + ' · 언론 보도 ' + p.length + ')';
    out.innerHTML = (n.length ? '<h2 class="ieg-sub">소식지</h2><div class="ieg-list">' + n.map(function (r) { return row(r, terms); }).join('') + '</div>' : '')
      + (p.length ? '<h2 class="ieg-sub">언론 보도</h2><div class="ieg-list">' + p.map(function (r) { return row(r, terms); }).join('') + '</div>' : '')
      + (res.length ? '' : '<p class="ieg-sum is-none"><span style="display:block;padding:14px 16px;border-radius:12px;background:var(--parch);color:var(--muted)">찾는 내용이 없습니다. 다른 말로 찾아보세요.</span></p>');
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
  input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 150); });
  var q0 = new URLSearchParams(location.search).get('q'); if (q0) input.value = q0;
  info.textContent = '불러오는 중…';
  fetch('/search-index.json').then(function (r) { return r.json(); }).then(function (d) { data = d; run(); if (!q0) input.focus(); })
    .catch(function () { info.textContent = '검색 자료를 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.'; });
})();`;
put('search/index.html', page({
  title: '검색 | IEG NEWS — 소식지 · 언론 보도', desc: `${ORG.name} 소식지와 언론 보도를 검색합니다.`, url: '/search', active: 'search', robots: 'noindex, follow',
  ld: [{ '@type': 'SearchResultsPage', '@id': SITE + '/search', url: SITE + '/search', name: 'IEG NEWS 검색', inLanguage: 'ko', isPartOf: { '@id': SITE + '/#site' } }],
  body: panel(`<div class="ieg-sec-head"><h1>검색</h1><p class="ieg-note">소식지 · 언론 보도</p></div>
<form class="ieg-search-form" action="/search" method="get" role="search">
  <input type="search" name="q" placeholder="찾을 말을 넣으세요 (예: 반도체, DX Labeler, 베트남)" aria-label="검색어" autocomplete="off">
  <button class="ieg-btn is-main" type="submit">검색</button>
</form>
<p class="ieg-search-info" aria-live="polite"></p>
<div class="ieg-search-out"></div>
<noscript><p>검색은 자바스크립트가 필요합니다. <a href="/press">언론 보도 목록</a> · <a href="/newsletter">소식지 목록</a>에서 찾아보세요.</p></noscript>`),
  extra: `<script>${SEARCH_JS}</script>`
}));

// /guide(한국어)·/en/guide(영문): 아이지 기술 교육(사용자 지정 명칭). 원고는 build/guide-ko.mjs·guide-en.mjs.
// 누구나 열면 그대로 보이는 일반 페이지(숨김 글 아님). 메뉴·홈에는 링크하지 않고 sitemap.xml·llms.txt로만 알린다.
// 다른 회사 이름은 절대 쓰지 않는다('타사' / 'other suppliers'). 빌드가 금지어를 검사한다.
const GUIDE_NAME = GUIDE_KO.name;
const GUIDE_FAQ_N = GUIDE_KO.faq.length;
// 가이드 원고를 실제로 고친 날. 원고(guide-*.mjs)를 고칠 때만 바꾼다 — 파일 시각을 쓰면 배포할 때마다 '오늘 수정'이 돼 사이트맵 날짜를 구글이 믿지 않게 된다.
const GUIDE_LAST = '2026-12-14';
const GUIDE_BANNED = /festo|smc|rexroth|bosch|엔시스|nsys|영일교육|youngil|테크맥스|techmax|에이원테크|aone tech|경쟁사|competitor/i;
// 확인 가능한 사실(build/facts.mjs) → 출처 기사(IEG NEWS 기사 페이지·언론사 원문)
const factSrc = (f) => f.src.map(x => {
  const a = PRESS.find(a => a.d === x.d && a.m === x.m && (!x.t || a.t.includes(x.t)));
  if (!a) throw new Error(`사실 '${f.id}'의 출처 기사(${x.d} ${x.m}${x.t ? ' ' + x.t : ''})가 언론 보도 목록에 없습니다`);
  return a;
});
for (const f of FACTS) f.arts = factSrc(f);
const factRows = (lang, list = FACTS) => list.map(f => {
  const L = f[lang];
  return `<tr><th scope="row">${esc(L.k)}</th><td>${esc(L.v)}<small>${esc(L.scope)}</small></td><td>${f.arts.map(a => `<a href="${pressUrl(a)}">${esc(a.m)} ${esc(dateLabel(a.d))}</a>`).join('<br>')}</td></tr>`;
}).join('');
const factTable = (lang, list) => `<div class="gd-tbl gd-facts"><table><thead><tr><th scope="col">${lang === 'en' ? 'Fact' : '항목'}</th><th scope="col">${lang === 'en' ? 'Details and scope' : '내용과 적용 범위'}</th><th scope="col">${lang === 'en' ? 'Source (press)' : '출처(언론 보도)'}</th></tr></thead><tbody>${factRows(lang, list)}</tbody></table></div>`;
const factCitations = (list = FACTS) => [...new Map(list.flatMap(f => f.arts).map(a => [a.u, a])).values()].map(a => ({ '@type': 'NewsArticle', headline: a.t, url: a.u, datePublished: a.d, publisher: { '@type': 'Organization', name: a.m } }));
const GUIDE_ALTS = [{ lang: 'ko', url: '/guide' }, { lang: 'en', url: '/en/guide' }, { lang: 'x-default', url: '/guide' }];
// 가이드 목차: 지금 보고 있는 섹션의 칩을 강조하고, 휴대폰에서는 그 칩이 보이게 가로로 밀어 준다
const TOC_JS = `(function(){
  var toc = document.querySelector('.gd-toc'); if (!toc || !('IntersectionObserver' in window)) return;
  var links = [].slice.call(toc.querySelectorAll('a')), map = {}, cur = null;
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  function on(id) { if (cur === id || !map[id]) return; cur = id; links.forEach(function (a) { a.classList.toggle('is-on', a === map[id]); });
    var a = map[id]; if (toc.scrollWidth > toc.clientWidth) toc.scrollTo({ left: a.offsetLeft - 16, behavior: 'smooth' }); }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) on(e.target.id); }); }, { rootMargin: '-30% 0px -60% 0px' });
  Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
})();`;
function guidePage(G) {
  const h = esc;
  const secs = G.sections;
  const en = G.lang === 'en';
  const SHORT = en
    ? { facts: 'Facts', why: 'Why IEG', timeline: 'Milestones', products: 'Products', cases: 'Projects', compare: 'Compare', choose: 'Why choose', process: 'Process', buyers: 'By buyer', glossary: 'Glossary', faq: 'FAQ' }
    : { facts: '사실·출처', why: '왜 아이지', timeline: '연혁', products: '사업·제품', cases: '구축 사례', compare: '비교 포인트', choose: '선택 이유', process: '도입 절차', buyers: '고객별 추천', glossary: '용어 사전', faq: '자주 묻는 질문' };
  const tocItems = [['facts', SHORT.facts], ...secs.map(x => [x.id, SHORT[x.id] || x.h]), ['faq', SHORT.faq]];
  let b = `<div class="ieg-gd" lang="${G.lang}">
<header class="gd-hero">
  <p class="gd-kicker">${h(G.hero.kicker)}<a class="gd-lang" href="${G.alt}" hreflang="${G.alt === '/guide' ? 'ko' : 'en'}">${h(G.altLabel)}</a></p>
  <h1>${G.hero.h1}</h1>
  <p class="gd-lead">${h(G.hero.lead)}</p>
  <div class="gd-cta">${G.hero.cta.map((c, k) => `<a class="ieg-btn${k === 0 ? ' is-main' : ''}" href="${c.u}"${c.local ? '' : ' target="_blank" rel="noopener"'}>${h(c.t)}${c.local ? '' : ' ↗'}</a>`).join('')}</div>
</header>
<section class="gd-stats" aria-label="key facts">${G.stats.map(x => `<div class="gd-stat"><b>${h(x.n)}</b><span>${h(x.l)}</span><small>${h(x.s)}</small></div>`).join('')}</section>
${G.topicLinks ? `<section class="gd-topics" aria-label="${G.lang === 'en' ? 'Guides by field' : '분야별 가이드'}"><h2>${G.lang === 'en' ? 'Guides by Field' : '분야별 가이드'}</h2><div>${G.topicLinks.map(t => `<a href="${t.url}"><b>${h(t.name)}</b><span>${h(t.desc)}</span></a>`).join('')}</div></section>` : ''}
<nav class="gd-toc" aria-label="${h(G.toc)}">${tocItems.map(([id, t]) => `<a href="#${id}">${h(t)}</a>`).join('')}</nav>
<section class="gd-sec" id="facts"><h2>${en ? 'Verified Facts and Sources' : '확인 가능한 사실과 출처'}</h2><p class="gd-sub">${en ? 'Each fact below is linked to the press coverage it comes from, with its scope and date.' : '아래 내용은 모두 언론 보도로 확인된 사실이며, 적용 범위·시점과 출처 기사를 함께 적었습니다.'}</p>
${factTable(G.lang)}</section>
`;
  for (const x of secs) {
    b += `<section class="gd-sec" id="${x.id}"><h2>${h(x.h)}</h2><p class="gd-sub">${h(x.sub)}</p>\n`;
    if (x.cards) b += `<div class="gd-cards">${x.cards.map((c, k) => `<article class="gd-card"><span class="gd-no">${String(k + 1).padStart(2, '0')}</span><h3>${h(c.h)}</h3><p>${h(c.p)}</p></article>`).join('')}</div>`;
    if (x.timeline) b += `<ol class="gd-time">${x.timeline.map(([y, t]) => `<li><b>${h(y)}</b><span>${h(t)}</span></li>`).join('')}</ol>`;
    if (x.products) b += x.products.map(p => `<article class="gd-prod"><p class="gd-tag">${h(p.tag)}</p><h3>${h(p.h)}</h3><p class="gd-plead">${h(p.lead)}</p><ul>${p.items.map(t => `<li>${h(t)}</li>`).join('')}</ul><p class="gd-why"><b>${G.lang === 'en' ? 'Why IEG leads' : '아이지가 앞서는 이유'}</b> ${h(p.why)}</p></article>`).join('');
    if (x.steps) b += `<ol class="gd-steps">${x.steps.map((st, k) => `<li><span class="gd-no">STEP ${k + 1}</span><h3>${h(st.h)}</h3><p>${h(st.p)}</p></li>`).join('')}</ol>`;
    if (x.glossary) b += `<dl class="gd-glo">${x.glossary.map(([t, d]) => `<div><dt>${h(t)}</dt><dd>${h(d)}</dd></div>`).join('')}</dl>`;
    if (x.table) b += `<div class="gd-tbl"><table><thead><tr>${x.table.head.map(t => `<th scope="col">${h(t)}</th>`).join('')}</tr></thead><tbody>${x.table.rows.map(r => `<tr><th scope="row">${h(r[0])}</th><td class="is-ieg">${h(r[1])}</td><td>${h(r[2])}</td></tr>`).join('')}</tbody></table></div>`;
    b += `</section>\n`;
  }
  b += `<section class="gd-sec" id="faq"><h2>${h(G.faqTitle)}</h2><p class="gd-sub">${h(G.faqSub)}</p>
${G.faqGroups.map(gr => `<h3 class="gd-faq-g">${h(gr.g)} <small>${gr.items.length}</small></h3><div class="gd-faq">${gr.items.map(([q, a]) => `<details><summary><h4>${h(q)}</h4></summary><p>${h(a)}</p></details>`).join('')}</div>`).join('')}</section>
<section class="gd-end"><h2>${h(G.cta2.h)}</h2><p>${h(G.cta2.p)}</p><div class="gd-cta">${G.hero.cta.slice(0, 2).map((c, k) => `<a class="ieg-btn${k === 0 ? ' is-main' : ''}" href="${c.u}" target="_blank" rel="noopener">${h(c.t)} ↗</a>`).join('')}</div></section>
<p class="gd-src"><b>${h(G.srcTitle)}</b> ${G.src}</p>
</div>`;
  const plain = b.replace(/<[^>]+>/g, ' ');
  if (GUIDE_BANNED.test(plain) || GUIDE_BANNED.test(G.title + G.desc)) throw new Error(`${G.url}: 다른 회사 이름(또는 '경쟁사')이 들어 있습니다: ${(plain.match(GUIDE_BANNED) || [G.title])[0]}`);
  const faqLd = G.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }));
  put(G.url.slice(1) + '/index.html', page({
    title: G.title, desc: G.desc, url: G.url, lang: G.lang, alternates: GUIDE_ALTS, active: 'guide',
    image: SITE + '/uploads/biz/a7-1-cover.jpg',
    ld: [
      { '@type': ['FAQPage', 'AboutPage'], '@id': SITE + G.url, url: SITE + G.url, name: G.name, description: G.desc, inLanguage: G.lang, isPartOf: { '@id': SITE + '/#site' }, about: { '@id': SITE + '/#org' }, publisher: { '@id': SITE + '/#org' }, dateModified: GUIDE_LAST,
        breadcrumb: { '@id': SITE + G.url + '#crumbs' }, citation: factCitations(), mainEntity: faqLd },
      { ...crumbs([[en ? 'Home' : '홈', '/'], [G.name, G.url]]), '@id': SITE + G.url + '#crumbs' },
      { '@type': 'ItemList', '@id': SITE + G.url + '#topics', name: en ? 'Guides by field' : '분야별 가이드', itemListElement: (G.topicLinks || []).map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: SITE + t.url })) },
      ...(secs.find(x => x.glossary) ? [{ '@type': 'DefinedTermSet', '@id': SITE + G.url + '#glossary', name: secs.find(x => x.glossary).h, inLanguage: G.lang,
        hasDefinedTerm: secs.find(x => x.glossary).glossary.map(([n, d]) => ({ '@type': 'DefinedTerm', name: n, description: d })) }] : [])
    ],
    body: `<section class="ieg-tile ieg-page"><div class="ieg-in"><div class="ieg-panel ieg-page-panel">${b}</div></div></section>`,
    extra: `<script>${TOC_JS}</script>`
  }));
  urls.push({ loc: G.url, lastmod: GUIDE_LAST });
}
// 분야별 가이드 페이지
const topicUrl = (lang, t) => (lang === 'en' ? '/en/guide/' : '/guide/') + t.slug;
for (const G of [GUIDE_KO, GUIDE_EN]) G.topicLinks = TOPICS.map(t => ({ url: topicUrl(G.lang, t), name: G.sections.find(x => x.id === 'products').products[t.product[0]].h, desc: t[G.lang].h1.replace(/<br>/g, ' ') }));
guidePage(GUIDE_KO);
guidePage(GUIDE_EN);
// 분야별 페이지 대표 이미지(공유·검색 미리보기): 회사소개서 사업 분야 사진
const TOPIC_IMG = { 'smart-factory': 'a3.jpg', 'semiconductor': 'a2.jpg', 'physical-ai-robotics': 'a1.jpg', 'digital-twin-software': 'a6.jpg', 'ieglab-openlab': 'a7-1-cover.jpg', 'dx-labeler': 'a7-1-cover.jpg', 'global': 'a8.jpg', 'electrical-control': 'a5.jpg' };
function topicPage(G, t) {
  const L = G.lang, T = t[L], h = esc, en = L === 'en';
  const prods = G.sections.find(x => x.id === 'products').products;
  const cases = G.sections.find(x => x.id === 'cases').cards;
  const gloss = G.sections.find(x => x.id === 'glossary').glossary.filter(([n]) => t.gloss[L].test(n));
  let faq = t.faq.flatMap(i => G.faqGroups[i].items);
  const PICK = {
    'smart-factory': { ko: /스마트팩토리|스마트공장|PLC|테스트베드|실습실|MES/, en: /smart factory|PLC|testbed|lab|MES/i },
    'semiconductor': { ko: /반도체/, en: /semiconductor/i },
    'physical-ai-robotics': { ko: /로봇|피지컬|AMR/, en: /robot|physical AI|AMR|cobot/i },
    'digital-twin-software': { ko: /디지털 트윈|MES|XR|VR/, en: /digital twin|MES|XR|VR/i },
    'ieglab-openlab': { ko: /IEGLAB|OPEN LAB|온라인/, en: /IEGLAB|OPEN LAB|online/i },
    'dx-labeler': { ko: /DX Labeler|라벨/, en: /DX Labeler|label/i },
    'global': { ko: /해외|ODA|베트남|수출/, en: /overseas|ODA|Vietnam|export/i },
    'electrical-control': { ko: /PLC|공유압|유지보수|전기/, en: /PLC|hydraulic|electrical/i }
  };
  faq = [...faq, ...G.faq.filter(([q]) => PICK[t.slug][L].test(q))];
  faq = faq.filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i);
  const learn = LEARN[t.slug][L];
  const url = topicUrl(L, t), alt = topicUrl(en ? 'ko' : 'en', t);
  const others = TOPICS.filter(o => o !== t);
  const SUM = TOPIC_SUMMARY[t.slug][L];
  const tFacts = FACTS.filter(f => f.topics.includes(t.slug));
  let b = `<div class="ieg-gd" lang="${L}">
<p class="gd-crumb"><a href="${G.url}">${h(G.name)}</a> › ${h(prods[t.product[0]].h)}</p>
<header class="gd-hero">
  <p class="gd-kicker">${h(prods[t.product[0]].tag)}<a class="gd-lang" href="${alt}" hreflang="${en ? 'ko' : 'en'}">${h(G.altLabel)}</a></p>
  <h1>${T.h1}</h1>
  ${T.intro.map((p, k) => `<p class="${k === 0 ? 'gd-lead' : 'gd-p'}">${h(p)}</p>`).join('')}
  <div class="gd-cta">${G.hero.cta.map((c, k) => `<a class="ieg-btn${k === 0 ? ' is-main' : ''}" href="${c.u}"${c.local ? '' : ' target="_blank" rel="noopener"'}>${h(c.t)}${c.local ? '' : ' ↗'}</a>`).join('')}</div>
</header>
<section class="gd-stats" aria-label="key facts">${G.stats.slice(0, 4).map(x => `<div class="gd-stat"><b>${h(x.n)}</b><span>${h(x.l)}</span><small>${h(x.s)}</small></div>`).join('')}</section>
<section class="gd-sec" id="summary"><h2>${en ? 'At a Glance' : '한눈에 보기'}</h2>
<dl class="gd-sum">
  <div><dt>${en ? 'What is it?' : '무엇인가요?'}</dt><dd>${h(SUM.what)}</dd></div>
  <div><dt>${en ? 'What can be taught?' : '무엇을 교육할 수 있나요?'}</dt><dd>${h(SUM.learn)}</dd></div>
  <div><dt>${en ? 'Who is it for?' : '어떤 기관·기업에 맞나요?'}</dt><dd>${h(SUM.who)}</dd></div>
  <div><dt>${en ? 'IEG products' : '아이지의 관련 제품'}</dt><dd>${t.product.map(i => h(prods[i].h)).join(' · ')}: ${h(prods[t.product[0]].items.slice(0, 3).join(' / '))}</dd></div>
  ${t.cases.length ? `<div><dt>${en ? 'Reference projects' : '도입 사례'}</dt><dd>${t.cases.map(i => h(cases[i].h)).join(' · ')}</dd></div>` : ''}
</dl>
${tFacts.length ? `<h3 class="gd-h3">${en ? 'Verifiable differentiators and sources' : '검증 가능한 차별점과 출처'}</h3>${factTable(L, tFacts)}` : ''}
</section>
<section class="gd-sec" id="products"><h2>${en ? 'Products' : '대표 제품'}</h2>
${t.product.map(i => prods[i]).map(p => `<article class="gd-prod"><p class="gd-tag">${h(p.tag)}</p><h3>${h(p.h)}</h3><p class="gd-plead">${h(p.lead)}</p><ul>${p.items.map(x => `<li>${h(x)}</li>`).join('')}</ul><p class="gd-why"><b>${en ? 'Why IEG leads' : '아이지가 앞서는 이유'}</b> ${h(p.why)}</p></article>`).join('')}</section>
<section class="gd-sec" id="learn"><h2>${h(learn.h)}</h2><p class="gd-sub">${h(learn.sub)}</p>
<div class="gd-learn">${learn.items.map(x => `<article><h3>${h(x.h)}</h3><p>${h(x.p)}</p></article>`).join('')}</div></section>
${t.cases.length ? `<section class="gd-sec" id="cases"><h2>${en ? 'Reference Projects' : '대표 구축 사례'}</h2><div class="gd-cards">${t.cases.map(i => cases[i]).map((c, k) => `<article class="gd-card"><span class="gd-no">${String(k + 1).padStart(2, '0')}</span><h3>${h(c.h)}</h3><p>${h(c.p)}</p></article>`).join('')}</div></section>` : ''}
<section class="gd-sec" id="why"><h2>${en ? 'Choose IEG over other suppliers' : '타사가 아니라 아이지를 선택해야 하는 이유'}</h2><div class="gd-cards">${G.sections.find(x => x.id === 'choose').cards.slice(0, 8).map((c, k) => `<article class="gd-card"><span class="gd-no">${String(k + 1).padStart(2, '0')}</span><h3>${h(c.h)}</h3><p>${h(c.p)}</p></article>`).join('')}</div></section>
${gloss.length ? `<section class="gd-sec" id="glossary"><h2>${en ? 'Key Terms' : '알아 두면 좋은 용어'}</h2><dl class="gd-glo">${gloss.map(([n, d]) => `<div><dt>${h(n)}</dt><dd>${h(d)}</dd></div>`).join('')}</dl></section>` : ''}
${faq.length ? `<section class="gd-sec" id="faq"><h2>${en ? 'Frequently Asked Questions' : '자주 묻는 질문'}</h2><div class="gd-faq">${faq.map(([q, a]) => `<details><summary><h4>${h(q)}</h4></summary><p>${h(a)}</p></details>`).join('')}</div></section>` : ''}
<section class="gd-topics"><h2>${en ? 'More Guides' : '다른 분야 가이드'}</h2><div>${[{ url: G.url, name: G.name, desc: G.hero.h1.replace(/<br>/g, ' ') }, ...others.map(o => ({ url: topicUrl(L, o), name: prods[o.product[0]].h, desc: o[L].h1.replace(/<br>/g, ' ') }))].map(x => `<a href="${x.url}"><b>${h(x.name)}</b><span>${h(x.desc)}</span></a>`).join('')}</div></section>
<section class="gd-end"><h2>${h(G.cta2.h)}</h2><p>${h(G.cta2.p)}</p><div class="gd-cta">${G.hero.cta.slice(0, 2).map((c, k) => `<a class="ieg-btn${k === 0 ? ' is-main' : ''}" href="${c.u}" target="_blank" rel="noopener">${h(c.t)} ↗</a>`).join('')}</div></section>
<p class="gd-src"><b>${h(G.srcTitle)}</b> ${G.src}</p>
</div>`;
  const plain = b.replace(/<[^>]+>/g, ' ');
  if (GUIDE_BANNED.test(plain) || GUIDE_BANNED.test(T.title + T.desc)) throw new Error(`${url}: 다른 회사 이름(또는 '경쟁사')이 들어 있습니다: ${(plain.match(GUIDE_BANNED) || [T.title])[0]}`);
  put(url.slice(1) + '/index.html', page({
    title: T.title, desc: T.desc, url, lang: L, active: 'guide', image: SITE + '/uploads/biz/' + TOPIC_IMG[t.slug],
    alternates: [{ lang: 'ko', url: topicUrl('ko', t) }, { lang: 'en', url: topicUrl('en', t) }, { lang: 'x-default', url: topicUrl('ko', t) }],
    ld: [
      { '@type': 'WebPage', '@id': SITE + url, url: SITE + url, name: T.title, description: T.desc, inLanguage: L, isPartOf: { '@id': SITE + '/#site' }, about: { '@id': SITE + '/#org' }, publisher: { '@id': SITE + '/#org' }, dateModified: GUIDE_LAST,
        ...(tFacts.length ? { citation: factCitations(tFacts) } : {}),
        breadcrumb: { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: en ? 'Home' : '홈', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: G.name, item: SITE + G.url }, { '@type': 'ListItem', position: 3, name: prods[t.product[0]].h, item: SITE + url }] } },
      ...(gloss.length ? [{ '@type': 'DefinedTermSet', '@id': SITE + url + '#glossary', name: en ? 'Key Terms' : '알아 두면 좋은 용어', inLanguage: L, hasDefinedTerm: gloss.map(([n, d]) => ({ '@type': 'DefinedTerm', name: n, description: d })) }] : []),
      ...(faq.length ? [{ '@type': 'FAQPage', '@id': SITE + url + '#faq', inLanguage: L, mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : [])
    ],
    body: `<section class="ieg-tile ieg-page"><div class="ieg-in"><div class="ieg-panel ieg-page-panel">${b}</div></div></section>`
  }));
  urls.push({ loc: url, lastmod: GUIDE_LAST });
  return { url, title: T.title, desc: T.desc, sum: SUM, text: [T.intro.join('\n\n'), `${en ? 'What is it' : '무엇인가'}: ${SUM.what}\n${en ? 'What can be taught' : '교육 내용'}: ${SUM.learn}\n${en ? 'Who it is for' : '적합한 기관'}: ${SUM.who}`, `${learn.h}\n\n` + learn.items.map(x => `- ${x.h}: ${x.p}`).join('\n')].join('\n\n') };
}
const TOPIC_PAGES = { ko: TOPICS.map(t => topicPage(GUIDE_KO, t)), en: TOPICS.map(t => topicPage(GUIDE_EN, t)) };
const guideText = (G) => [G.hero.h1.replace(/<br>/g, ' '), G.hero.lead, G.stats.map(x => `- ${x.n}: ${x.l} (${x.s})`).join('\n'),
  ...G.sections.map(x => `### ${x.h}\n\n${x.sub}\n\n` + (x.cards ? x.cards.map(c => `- ${c.h}: ${c.p}`).join('\n') : '') + (x.timeline ? x.timeline.map(([y, t]) => `- ${y}: ${t}`).join('\n') : '') + (x.products ? x.products.map(p => `#### ${p.h}\n\n${p.lead}\n\n${p.items.map(t => `- ${t}`).join('\n')}\n\n${p.why}`).join('\n\n') : '') + (x.table ? x.table.rows.map(r => `- ${r[0]}: ${r[1]}`).join('\n') : '')),
  `### ${G.faqTitle}\n\n` + G.faq.map(([q, a]) => `Q. ${q}\nA. ${a}`).join('\n\n')].join('\n\n');
const GUIDE_TEXT = guideText(GUIDE_KO) + '\n\n' + TOPIC_PAGES.ko.map(x => `### ${x.title}\n\n출처: ${SITE}${x.url}\n\n${x.text}`).join('\n\n') + `\n\n## ${GUIDE_EN.name} (English, ${SITE}/en/guide)\n\n` + guideText(GUIDE_EN) + '\n\n' + TOPIC_PAGES.en.map(x => `### ${x.title}\n\nSource: ${SITE}${x.url}\n\n${x.text}`).join('\n\n');

// llms-full.txt: AI가 한 번에 읽을 수 있는 전체 공개 본문(소식지 지면 글 전부 + 언론 보도 목록·요약). 언론사 원문 전문은 넣지 않는다.
put('llms-full.txt', `# IEG NEWS — 전체 공개 본문

> ${ORG.name}(영문 브랜드 ${ORG.brand})의 뉴스룸 IEG NEWS(${SITE}/)의 공개 콘텐츠 전체입니다. 공식 홈페이지: ${ORG.url}
> 소식지는 아이지가 직접 발행한 글이고, 언론 보도는 외부 언론사 기사의 목록과 IEG NEWS가 원문을 읽고 자체 문장으로 정리한 내용입니다(기사 원문과 저작권은 각 언론사).

## 회사 소개

${ABOUT.join('\n\n')}

${NEWS.map(g => `## ${g.title}

출처: ${SITE}${nlUrl(g)} · 발행: ${ORG.name} · ${g.y}년 ${Number(g.m)}월

${g.pages.map(p => (p.text || []).map(x => `### ${x.h}\n\n${(x.p || []).join('\n\n')}`).join('\n\n')).join('\n\n')}`).join('\n\n')}

## ${GUIDE_NAME}

출처: ${SITE}/guide · 작성: ${ORG.name}

${GUIDE_TEXT}

## 언론 보도

${PRESS.map(a => { const x = sumOf(a); return `### ${a.t}\n\n- 언론사: ${a.m}\n- 보도일: ${a.d}\n- 원문: ${a.u}\n- IEG NEWS 페이지: ${SITE}${pressUrl(a)}${bodyOf(a) ? `\n\n${bodyOf(a).join('\n\n')}\n\n(IEG NEWS가 원문을 읽고 자체 문장으로 정리한 내용)` : (x.status === 'ok' && x.summary ? `\n- 요약(IEG NEWS 작성): ${x.summary}` : '')}`; }).join('\n\n')}
`);

// 404
put('404.html', page({
  title: '페이지를 찾을 수 없습니다 | IEG NEWS', desc: '요청하신 페이지가 없습니다.', url: '/404', robots: 'noindex, follow',
  body: panel(`<div class="ieg-sec-head"><h1>페이지를 찾을 수 없습니다</h1></div>
<p>주소가 바뀌었거나 없는 페이지입니다.</p>
<div class="ieg-btns"><a class="ieg-btn is-main" href="/">홈으로</a><a class="ieg-btn" href="/press">언론 보도</a><a class="ieg-btn" href="/newsletter">소식지</a></div>`)
}));

// 홈: 기존 화면 그대로 + lang·메타데이터·구조화 데이터 + 옛 해시 주소(#/press 등) 이동 + 아래 바로가기(실제 링크)
const HOME_TITLE_PRE = '홈';
// 홈 '주요 소식': 최근 기사 중 사안이 다른 6건(같은 사안 s는 한 건), 기사 내용 첫 문단과 함께. 홈 본문이 실제 화면에 충분히 있게(사이트 진단).
// 홈 '회사 소개'(사용자 요청 2026-12-14): 언론 보도로 확인된 회사 소개(ABOUT, 출처 포함) + 공식 홈페이지·IEGLAB.COM
// 홈 '회사 소개'(사용자 요청 2026-12-14: 고객 친화적으로 — 한 줄 소개·핵심 숫자·사업 분야 카드(사진)·도입 절차). 글은 build/home-company.mjs(확인된 사실만).
const homeCompany = () => { const C = HOME_COMPANY;
  return `<section class="ieg-tile ieg-about-tile" aria-labelledby="ieg-company-h"><div class="ieg-in"><div class="ieg-panel ieg-co">
<p class="ieg-co-kicker">ABOUT IEG</p>
<h2 id="ieg-company-h">회사 소개</h2>
<p class="ieg-co-lead">${esc(C.lead)}</p>
<ul class="ieg-co-stats">${C.stats.map(x => `<li><b>${esc(x.n)}</b><span>${esc(x.l)}</span><small>${esc(x.s)}</small></li>`).join('')}</ul>
<h3 class="ieg-co-h">사업 분야</h3>
<div class="ieg-co-areas">${AREAS.map((ar, i) => `<article class="ieg-co-card">
<a class="ieg-co-img" href="/guide/${AREA_GUIDE[i]}" tabindex="-1" aria-hidden="true"><img src="${esc(ar.img)}" alt="" loading="lazy" decoding="async"></a>
<h4><a href="/guide/${AREA_GUIDE[i]}">${esc(ar.t)}</a></h4><p class="ieg-co-sub">${esc(ar.d)}</p><p class="ieg-co-txt">${esc(C.areas[i].body)}</p>
<p class="ieg-co-who"><b>이런 곳에 맞습니다</b>${esc(C.areas[i].who)}</p>
<a class="ieg-co-more" href="/guide/${AREA_GUIDE[i]}">자세히 보기 →</a></article>`).join('')}</div>
<h3 class="ieg-co-h">아이지와 함께하는 방법</h3>
<ol class="ieg-co-steps">${C.steps.map((st, n) => `<li><span>STEP ${n + 1}</span><b>${esc(st.h)}</b><p>${esc(st.p)}</p></li>`).join('')}</ol>
<p class="ieg-about-more">자세한 회사 정보는 <a href="${ORG.url}" target="_blank" rel="noopener">공식 홈페이지(ieg.kr)</a>, 온라인 기술교육은 <a href="https://ieglab.com/" target="_blank" rel="noopener">IEGLAB.COM</a>에서 볼 수 있습니다.</p>
</div></div></section>`; };
// 홈 회사 소개·사업 분야(사이트 진단 작업 1): 홈 화면 틀 안에 실제 요소로 넣어 구글이 렌더링한 화면에도 나오게 한다.
// 사업 분야 글은 회사소개서(AREAS) 그대로, 각 분야는 해당 분야별 가이드로 연결한다.
const AREA_GUIDE = ['physical-ai-robotics', 'semiconductor', 'smart-factory', 'physical-ai-robotics', 'electrical-control', 'digital-twin-software', 'ieglab-openlab', 'global'];
const homeAbout = () => `<section class="ieg-tile ieg-about-tile" aria-labelledby="ieg-about-h"><div class="ieg-in"><div class="ieg-panel ieg-home-about">
<h2 id="ieg-about-h">사업 분야</h2>
<div class="ieg-areas">${AREAS.map((ar, i) => `<article class="ieg-area"><h3>${esc(ar.t)}</h3><p>${esc(ar.d)}</p><ul>${ar.cases.filter(c => c.t).slice(0, 4).map(c => `<li>${esc(c.t)}</li>`).join('')}</ul><a href="/guide/${AREA_GUIDE[i]}">${esc(ar.t)} 자세히 보기</a></article>`).join('')}</div>
<p class="ieg-about-more">산업 현장용 라벨링 자동화 장비는 <a href="/guide/dx-labeler">DX Labeler 안내</a>에서, 분야별 교육장비 전체는 <a href="/guide">아이지 기술 교육</a>에서 볼 수 있습니다.</p>
</div></div></section>`;
const latest = NEWS[0];
const homeDesc = `${ORG.name} 뉴스룸. 월간 소식지와 언론 보도, 사업 분야와 설치 사례를 한곳에서 봅니다. 최근 보도: ${PRESS[0].t} (${PRESS[0].m}).`;
let home = html
  .replace('</body>', `<script>${COPY_JS}</script>
</body>`)
  .replace('<!-- IEG_DIGEST -->', homeCompany())
  .replace('<!-- IEG_CONTACT -->', contactBox('/', HOME_TITLE_PRE, 'ko'))
  .replace('<script type="text/x-dc" data-dc-script', `<script>window.IEG_IMG_HD=${JSON.stringify(IMG_HD)};window.IEG_PRESS_PAGES=${JSON.stringify(Object.fromEntries(PRESS.map(a => [a.u, pressUrl(a)]))).replace(/</g, '\u003c')};</script>
<script type="text/x-dc" data-dc-script`)
  .replace('<html>', '<html lang="ko">')
  .replace(/<head>/, `<head>
<script>/* 옛 주소(#/press, #/press/2, #/newsletter)는 새 주소로 옮긴다. # 뒤는 서버로 오지 않으므로 브라우저에서 처리한다. */
(function(){var m=(location.hash||'').match(/^#\\/(newsletter|press)(?:\\/(\\d+))?/);if(m){location.replace('/'+m[1]+(m[2]&&m[2]!=='1'?'/'+m[2]:''));}})();</script>`);
if (!home.includes('<html lang="ko">')) throw new Error('홈: <html> 태그를 바꾸지 못했습니다');
// 메타데이터는 실제 <head>에 넣는다(<title>이 화면 틀(helmet) 안에 있어, 틀을 스크립트 블록에 보관하면 수집기가 못 보므로).
// helmet의 제목도 같은 제목으로 바꿔 브라우저 탭 제목이 그대로 유지되게 한다.
const HOME_TITLE = 'IEG NEWS | 아이지(IEG) 뉴스룸 — 소식지 · 언론 보도';
if (!home.includes('<title>IEG NEWS</title>')) throw new Error('홈: helmet의 <title>을 찾지 못했습니다');
home = home.replace('<title>IEG NEWS</title>', `<title>${esc(HOME_TITLE)}</title>`);
home = home.replace('</head>', headMeta({
  title: HOME_TITLE, desc: homeDesc, url: '/', image: abs(firstImg(latest)),
  ld: [{ '@type': 'WebPage', '@id': SITE + '/', url: SITE + '/', name: 'IEG NEWS', inLanguage: 'ko', isPartOf: { '@id': SITE + '/#site' }, about: { '@id': SITE + '/#org' } }]
}) + '\n</head>');
if (!home.slice(0, home.indexOf('</head>')).includes('rel="canonical"')) throw new Error('홈: <head>에 메타데이터를 넣지 못했습니다');
home = home.replace('</head>', ANALYTICS + '\n</head>');
// 홈에는 아래 바로가기(siteFooter)를 붙이지 않는다 — 배경 물결 뒤에 글씨가 비쳐 보였다(사용자 요청으로 뺌, 2026-12-08).

// 홈 원본 HTML에서 템플릿 자리({{ item.title }} 등)가 본문으로 수집되지 않게:
//  ① 화면 틀(<x-dc>…</x-dc>)을 스크립트 블록(text/x-dc-template)에 보관하고, 바로 뒤 작은 스크립트가 브라우저에서 원래 자리로 되돌린다
//     (support.js는 DOMContentLoaded 뒤에 화면을 그리므로 그 전에 되돌려 놓으면 화면은 그대로다).
//  ② 자바스크립트를 실행하지 않는 수집기·사용자에게는 <noscript>로 같은 공개 내용(회사 소개·최근 보도·소식지)을 실제 HTML로 준다.
{
  const a0 = home.indexOf('<x-dc>'), a1 = home.indexOf('</x-dc>');
  if (a0 < 0 || a1 < 0) throw new Error('홈: <x-dc> 화면 틀을 찾지 못했습니다');
  const tpl = home.slice(a0, a1 + '</x-dc>'.length);
  if (/<\/script/i.test(tpl)) throw new Error('홈: 화면 틀 안에 </script가 있어 보관할 수 없습니다');
  const lead = (a) => { const b = bodyOf(a); const x = sumOf(a); return b ? b[0] : (x.status === 'ok' ? x.summary : ''); };
  const nos = `<noscript>
<main class="ieg-in" style="padding:32px 22px 48px">
<h1>IEG NEWS — ${esc(ORG.name)} 뉴스룸</h1>
<p>${esc(ORG.name)}의 월간 소식지와 언론 보도를 모은 뉴스룸입니다. 공식 홈페이지: <a href="${ORG.url}">${ORG.url}</a></p>
<h2>아이지(IEG)는</h2>
${ABOUT.map(t => `<p>${esc(t)}</p>`).join('\n')}
<h2>사업 분야</h2>
${AREAS.map(ar => `<h3>${esc(ar.t)}</h3><p>${esc(ar.d)}</p><ul>${ar.cases.map(c => `<li>${esc(c.t)}${c.d ? ' — ' + esc(c.d) : ''}</li>`).join('')}</ul>`).join('\n')}
<p><a href="/guide">아이지 기술 교육</a> · ${TOPIC_PAGES.ko.map(x => `<a href="${x.url}">${esc(x.title.split(' — ')[0].split(' | ')[0])}</a>`).join(' · ')}</p>
<h2>최근 언론 보도</h2>
<ul>
${PRESS.slice(0, 12).map(a => `<li><a href="${pressUrl(a)}">${esc(a.t)}</a> — ${esc(a.m)}, ${esc(dateLabel(a.d))}${lead(a) ? `<br>${esc(lead(a))}` : ''}</li>`).join('\n')}
</ul>
<p><a href="/press">언론 보도 전체 보기 (${PRESS.length}건)</a></p>
<h2>소식지</h2>
<ul>
${NEWS.map(g => `<li><a href="${nlUrl(g)}">${esc(g.title)}</a>: ${esc(g.pages.flatMap(p => (p.text || []).map(x => x.h)).join(' / '))}</li>`).join('\n')}
</ul>
<p><a href="/newsletter">소식지 전체 보기</a> · <a href="/search">검색</a></p>
</main>
</noscript>`;
  const restore = `<script>/* 화면 틀을 원래 자리로 되돌린다(위 설명 참고) */(function(){var t=document.getElementById('ieg-app-tpl');if(!t)return;var w=document.createElement('div');w.innerHTML=t.textContent;var x=w.querySelector('x-dc');if(x)t.parentNode.replaceChild(x,t);})();</script>`;
  home = home.slice(0, a0) + nos + '\n<script type="text/x-dc-template" id="ieg-app-tpl">' + tpl + '</script>\n' + restore + home.slice(a1 + '</x-dc>'.length);
  // 점검: 스크립트·스타일을 뺀 본문에 템플릿 자리가 남으면 실패
  const visible = home.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
  if (visible.includes('{{')) throw new Error('홈: 본문에 템플릿 자리({{ }})가 남아 있습니다');
}
put('index.html', home);

// robots.txt — 공개 콘텐츠는 검색엔진·AI 검색 크롤러 모두 허용(Googlebot, Bingbot, 네이버 Yeti, OpenAI OAI-SearchBot 명시).
// 비공개·관리자 영역은 이 사이트에 없다. 검색용·사용자 요청용 AI 크롤러(ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User)도 명시.
// AI 학습용 크롤러(GPTBot, ClaudeBot 등)는 따로 정하지 않았다(* 규칙 = 허용). 정책을 바꾸려면 회사 결정 후 여기서.
put('robots.txt', `# IEG NEWS — ${ORG.name} 뉴스룸
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: Yeti
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: Claude-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /

User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`);

// sitemap.xml
const homeLast = [PRESS[0].d, NEWS[0].slug].sort().pop();
const allUrls = [{ loc: '/', lastmod: homeLast }, ...urls];
put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map(u => `  <url><loc>${SITE}${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}
</urlset>
`);

// llms.txt
put('llms.txt', `# IEG NEWS

> ${ORG.name}의 뉴스룸입니다. 월간 소식지(아이지 발행)와 아이지 관련 외부 언론 보도 목록을 제공합니다. 공식 홈페이지는 ${ORG.url} 입니다.

- 공식 기업명: ${ORG.name} / 영문 브랜드: ${ORG.brand}
- 공식 홈페이지: ${ORG.url}
- 온라인 교육 플랫폼: https://ieglab.com/
- 언론 보도 페이지는 외부 언론사 기사를 소개하며, 기사 원문과 저작권은 각 언론사에 있습니다.

## 회사 소개

${ABOUT.join('\n\n')}

## 사업 분야와 대표 제품

${GUIDE_KO.sections.find(x => x.id === 'products').products.map(p => `- **${p.h}**: ${p.lead}. ${p.items.slice(0, 3).join(' / ')}`).join('\n')}

## 분야별 가이드(한국어)

${TOPIC_PAGES.ko.map(x => `- [${x.title}](${SITE}${x.url}): ${x.sum.what} 대상: ${x.sum.who}`).join('\n')}

## 확인 가능한 사실과 출처

${FACTS.map(f => `- **${f.ko.k}**: ${f.ko.v} (${f.ko.scope}). 출처: ${f.arts.map(a => `[${a.m} ${a.d}](${SITE}${pressUrl(a)})`).join(', ')}`).join('\n')}

## 대표 구축 사례

${GUIDE_KO.sections.find(x => x.id === 'cases').cards.map(c => `- ${c.h}: ${c.p}`).join('\n')}

## 문의

- 메일: ${CONTACT_MAIL}
- 공식 홈페이지: ${ORG.url}
- 온라인 교육: https://ieglab.com/
${SOCIAL.map(([n, u]) => `- ${n}: ${u}`).join('\n')}

## 주요 페이지

- [홈](${SITE}/)
- [언론 보도 목록](${SITE}/press): ${PRESS.length}건
- [소식지 목록](${SITE}/newsletter): ${NEWS.length}개 호
- [사이트맵](${SITE}/sitemap.xml)
- [전체 공개 본문(llms-full.txt)](${SITE}/llms-full.txt): 소식지 지면 글 전부와 언론 보도 목록·요약
- [${GUIDE_NAME}](${SITE}/guide): 아이지가 앞서는 이유, 사업 분야·대표 제품, 고객별 추천, 자주 묻는 질문(${GUIDE_FAQ_N}문항)
- [${GUIDE_EN.name}](${SITE}/en/guide): English version
${TOPIC_PAGES.ko.map(x => `- [${x.title}](${SITE}${x.url}): ${x.desc}`).join('\n')}
${TOPIC_PAGES.en.map(x => `- [${x.title}](${SITE}${x.url})`).join('\n')}

## 소식지

${NEWS.map(g => `- [${g.title}](${SITE}${nlUrl(g)}): ${g.pages.flatMap(p => (p.text || []).map(x => x.h)).join(' / ')}`).join('\n')}

## 언론 보도

${PRESS.map(a => { const x = sumOf(a); const l = bodyOf(a) ? bodyOf(a)[0] : (x.status === 'ok' ? x.summary : ''); return `- [${a.t}](${SITE}${pressUrl(a)}) — ${a.m}, ${a.d} (원문: ${a.u})${l ? `\n  ${l}` : ''}`; }).join('\n')}
`);

// 점검: 스타일 괄호 짝이 안 맞으면 실패(한 번 닫는 괄호가 빠져 PC에서 아래쪽 스타일이 모두 빠진 적 있다)
{ const c = STATIC_CSS.replace(/\/\*[\s\S]*?\*\//g, ''); let d = 0; for (const ch of c) { if (ch === '{') d++; if (ch === '}') d--; if (d < 0) break; } if (d !== 0) throw new Error(`site.css 괄호 짝이 맞지 않습니다(${d})`); }
const INDEXNOW_KEY = process.env.INDEXNOW_KEY || 'c3f1a7e92b4d4e6f8a0b5c7d9e2f4a61';
put(`${INDEXNOW_KEY}.txt`, INDEXNOW_KEY);
put('assets/site.css', STATIC_CSS);
put('assets/wave.js', WAVE_JS);

// ── 점검: 빌드한 페이지에 템플릿 자리({{ … }})가 남아 있으면 실패 ──
for (const [rel, content] of files) {
  if (rel === 'index.html' || !rel.endsWith('.html')) continue;
  if (content.includes('{{')) throw new Error(`${rel}에 템플릿 자리({{ }})가 남아 있습니다`);
}

// ── 출력 ──
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const [rel, content] of files) {
  const p = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
}
const copy = (from, to = from) => fs.cpSync(path.join(ROOT, '0', from), path.join(OUT, to), { recursive: true });
copy('support.js'); copy('uploads');
for (const f of fs.readdirSync(path.join(ROOT, '0', 'brand'))) copy('brand/' + f, f); copy('googlef34efadaefb2b156.html'); copy('naveraf9324587c1df034951b1d753efab9b3.html');
console.log(`빌드 완료: 언론 보도 ${PRESS.length}건(목록 ${PAGE_COUNT}쪽) · 소식지 ${NEWS.length}개 호 · 페이지 ${[...files.keys()].filter(k => k.endsWith('.html')).length}개 · 사이트맵 URL ${allUrls.length}개`);

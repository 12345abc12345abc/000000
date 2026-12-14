// 배포 전 점검(node build/check.mjs): dist의 JSON-LD 문법, 내부 링크, canonical 중복, hreflang 상호 연결, 사이트맵·색인 제외 일치.
import fs from 'node:fs';
import path from 'node:path';
const D = 'dist', SITE = 'https://iegnews.vercel.app';
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (p.endsWith('.html')) files.push(p); } })(D);
const urlOf = (f) => '/' + path.relative(D, f).split(path.sep).join('/').replace(/index\.html$/, '').replace(/\.html$/, '').replace(/\/$/, '');
const exists = (u) => { u = u.split('#')[0].split('?')[0]; if (u === '/' || u === '') return true; const p = path.join(D, u); return (fs.existsSync(p) && fs.statSync(p).isFile()) || fs.existsSync(path.join(p, 'index.html')) || fs.existsSync(p + '.html'); };
let problems = 0; const bad = (...a) => { problems++; console.log('✗', ...a); };
const canon = {}, hre = {}, types = new Set(); const noindex = [];
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.stringify(JSON.parse(m[1])).replace(/"@type":(\[[^\]]*\]|"[^"]*")/g, (x, t) => { types.add(t); return x; }); } catch (e) { bad('JSON-LD', f, e.message); }
  }
  for (const m of s.matchAll(/href="(\/[^"]*)"/g)) { const u = m[1]; if (u.startsWith('/_vercel') || u.startsWith('/assets')) continue; if (!exists(u)) bad('깨진 링크', u, 'in', f); }
  const c = (s.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  const robots = (s.match(/<meta name="robots" content="([^"]+)"/) || [])[1] || '';
  if (/noindex/.test(robots)) noindex.push(urlOf(f));
  if (c) (canon[c] = canon[c] || []).push(f);
  const hs = [...s.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map(m => [m[1], m[2]]);
  if (hs.length && c) hre[c] = hs;
}
for (const [c, fs_] of Object.entries(canon)) if (fs_.length > 1) bad('canonical 중복', c, fs_.join(', '));
for (const [c, hs] of Object.entries(hre)) {
  if (!hs.some(([, u]) => u === c)) bad('hreflang 자기 자신 없음', c);
  for (const [l, u] of hs) { if (l === 'x-default') continue; const back = hre[u]; if (!back || !back.some(([, u2]) => u2 === c)) bad('hreflang 되돌림 없음', c, '→', u); }
}
const sm = fs.readFileSync(path.join(D, 'sitemap.xml'), 'utf8');
const locs = [...sm.matchAll(/<loc>([^<]+)/g)].map(m => m[1].replace(SITE, '') || '/');
for (const l of locs) { if (!exists(l)) bad('사이트맵 주소에 페이지 없음', l); if (noindex.includes(l)) bad('색인 제외 페이지가 사이트맵에', l); }
if (new Set(locs).size !== locs.length) bad('사이트맵 중복 주소');
console.log(`HTML ${files.length}개 · 사이트맵 ${locs.length}개 · 색인 제외 ${noindex.join(', ')} · hreflang 페이지 ${Object.keys(hre).length}개`);
console.log('구조화 데이터 유형:', [...types].sort().join(' '));
console.log(problems ? `문제 ${problems}건` : '문제 없음');
process.exit(problems ? 1 : 0);

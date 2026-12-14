// IndexNow 제출: 배포가 끝난 뒤 실제 사이트의 sitemap.xml을 읽어 최근에 바뀐 주소를 Bing·네이버 등 IndexNow 참여 검색엔진에 알린다.
// (구글은 IndexNow를 쓰지 않는다 — 구글은 Search Console·sitemap으로.)
// 사용: node build/indexnow.mjs          → lastmod가 최근 3일 안인 주소 + 홈
//       node build/indexnow.mjs --all    → 사이트맵의 모든 주소
// 키: 환경변수 INDEXNOW_KEY(없으면 build.mjs와 같은 기본 키). 키 파일은 빌드가 사이트 루트에 /<키>.txt로 둔다.
const SITE = 'https://iegnews.vercel.app';
const KEY = process.env.INDEXNOW_KEY || 'c3f1a7e92b4d4e6f8a0b5c7d9e2f4a61';
const all = process.argv.includes('--all');
const DAYS = 3;

const xml = await (await fetch(SITE + '/sitemap.xml')).text();
const entries = [...xml.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].map(m => ({ loc: m[1], lastmod: m[2] }));
const since = new Date(Date.now() - DAYS * 864e5).toISOString().slice(0, 10);
let urls = all ? entries.map(e => e.loc) : entries.filter(e => e.lastmod.length >= 10 && e.lastmod >= since).map(e => e.loc);
urls = [...new Set([SITE + '/', ...urls])].slice(0, 10000);

// 키 파일이 실제로 열리는지 먼저 확인(검색엔진이 이 파일로 소유를 확인한다)
const keyRes = await fetch(`${SITE}/${KEY}.txt`);
if (!keyRes.ok || (await keyRes.text()).trim() !== KEY) { console.error(`키 파일 ${SITE}/${KEY}.txt 을 확인할 수 없습니다(배포가 끝났는지 확인)`); process.exit(1); }

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls })
});
console.log(`IndexNow 제출 ${urls.length}건 → HTTP ${res.status}`);
if (res.status >= 400) { console.error(await res.text()); process.exit(1); }

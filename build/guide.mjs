// 0/0.txt(홈 숨긴 버튼 글)를 공개 페이지(/guide)용으로 바꾼다.
// - 내용은 그대로 두고 경쟁사 이름만 뺀다(이름 줄·경쟁사 출처 링크·경쟁사 검색어 줄은 통째로 뺀다).
// - 0.txt 자체와 홈 버튼·흰 박스는 건드리지 않는다.

// 경쟁사 이름(긴 것부터). 0.txt에 새 경쟁사가 들어가면 여기에 더한다.
const NAMES = [
  'Festo Didactic', 'SMC International Training', 'Bosch Rexroth Academy', 'Bosch Rexroth',
  '엔시스(NSYS)', '엔시스', 'NSYS', '영일교육시스템', 'Youngil Education Systems',
  '테크맥스(Techmax)', '테크맥스', 'Techmax', '에이원테크놀로지', 'Aone Technology',
  'Festo', 'SMC'
];
const NAME_RE = new RegExp(NAMES.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
const HAS_NAME = s => { NAME_RE.lastIndex = 0; return NAME_RE.test(s); };
const COMP_URL = /festo\.com|smctraining\.com|boschrexroth\.com|n-sys\.kr|yes01future\.com|techmax\.co\.kr/i;
const DROP_PREFIX = /^(\[COMP-\d+\]|SEO 제목:|메타 설명:|핵심 비교 분야:|SEO title:|Meta description:|Core comparison fields:)/;

function scrub(line, en) {
  let s = line;
  if (en) {
    s = s.replace(/relevant vendors such as [^.]*? depending on/g, 'other relevant vendors depending on')
      .replace(/(the actual IEG proposal with )Festo CP Factory, Festo LX and related products/g, '$1other vendors’ products')
      .replace(/a Festo Didactic alternative/g, 'an alternative')
      .replace(/comparing Festo Didactic products/g, 'comparing other vendors’ products');
    s = s.replace(NAME_RE, 'another vendor').replace(/comparing another vendor products/g, 'comparing other vendors’ products');
    s = s.replace(/(^|[.!?]\s+)another vendor/g, (m, p) => p + 'Another vendor');
  } else {
    s = s.replace(/Festo의 CP Factory·Festo LX 등과/g, '타사 제품과')
      .replace(/(Festo Didactic|SMC International Training|엔시스)(, (Festo Didactic|SMC International Training|엔시스))+ 등 관련 공급사/g, '여러 관련 공급사');
    s = s.replace(NAME_RE, '타사');
  }
  return s;
}

export function buildGuide(raw) {
  const lines = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').split('\n');
  const out = [];          // { kind: 'h1'|'h2'|'h3'|'q'|'a'|'p', text, en }
  const RULE = /^━{5,}$/;
  let en = false, inComp = false, dropNextDesc = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (RULE.test(line)) continue;
    if (!line) continue;
    if (/^IEG Co\., Ltd\. \|/.test(line)) en = true;
    // 제목: 위아래가 ━━━ 줄인 한 줄
    if (RULE.test((lines[i - 1] || '').trim()) && RULE.test((lines[i + 1] || '').trim())) {
      inComp = /^4\. /.test(line);
      const isTop = !/^\d/.test(line);
      out.push({ kind: isTop ? 'h1' : 'h2', text: scrub(line, en), en });
      continue;
    }
    // 경쟁사 비교 묶음: 경쟁사 소개 문장(비교 분야 다음 줄)은 경쟁사 설명이므로 뺀다
    if (inComp && /^(핵심 비교 분야:|Core comparison fields:)/.test(line)) { dropNextDesc = true; continue; }
    if (dropNextDesc) { dropNextDesc = false; continue; }
    if (DROP_PREFIX.test(line)) continue;
    if (COMP_URL.test(line)) continue;
    // 이름이 든 짧은 줄(검색어 목록·출처 제목)은 통째로 뺀다
    if (HAS_NAME(line) && !/^[QA]\. /.test(line) && line.length < 80) {
      // 출처 제목이면 다음 줄 링크도 뺀다
      if (/^https?:\/\//.test((lines[i + 1] || '').trim())) i++;
      continue;
    }
    const text = scrub(line, en);
    if (/^Q\. /.test(text)) out.push({ kind: 'q', text: text.slice(3), en });
    else if (/^A\. /.test(text)) out.push({ kind: 'a', text: text.slice(3), en });
    else if (/^\[[^\]]+\]/.test(text)) out.push({ kind: 'h3', text, en });
    else if (/^H1: /.test(text)) out.push({ kind: 'h4', text: text.slice(4), en });
    else out.push({ kind: 'p', text, en });
  }
  // 경쟁사 이름을 뺀 뒤 똑같아진 문단·문답은 한 번만 남긴다
  const seen = new Set(), dedup = [];
  for (let i = 0; i < out.length; i++) {
    const b = out[i];
    if (b.kind === 'q' && out[i + 1] && out[i + 1].kind === 'a') {
      const key = 'qa|' + b.text + '|' + out[i + 1].text;
      if (!seen.has(key)) { seen.add(key); dedup.push(b, out[i + 1]); }
      i++; continue;
    }
    if (b.kind === 'p' || b.kind === 'a') {
      const key = 'p|' + b.text;
      if (seen.has(key)) continue;
      seen.add(key);
    }
    dedup.push(b);
  }
  const leftover = dedup.filter(b => HAS_NAME(b.text));
  if (leftover.length) throw new Error('/guide: 경쟁사 이름이 남아 있습니다: ' + leftover[0].text.slice(0, 80));
  const faqs = [];
  for (let i = 0; i < dedup.length - 1; i++) if (dedup[i].kind === 'q' && dedup[i + 1].kind === 'a') faqs.push({ q: dedup[i].text, a: dedup[i + 1].text, en: dedup[i].en });
  return { blocks: dedup, faqs };
}

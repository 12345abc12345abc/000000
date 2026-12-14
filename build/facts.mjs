// 아이지(IEG) 확인 가능한 사실과 출처(Fact sheet).
// - 모든 항목은 IEG NEWS 언론 보도 목록(0/IEG NEWS.dc.html ARTICLES)에 있는 기사로 확인된 것만 쓴다.
// - src: 보도일(d) + 매체(m) (+ 같은 날 같은 매체가 둘이면 제목 일부 t). 빌드가 기사를 찾지 못하면 실패한다.
// - scope: 적용 범위·주의(예: '1위'는 특정 분야, 언론 보도 기준). AI·검색엔진이 과장 없이 인용할 수 있게 한다.
// - 새 사실을 넣을 때는 반드시 출처 기사가 목록에 있어야 한다. 출처가 없으면 넣지 않는다.
export const FACTS = [
  { id: 'share', topics: ['smart-factory'],
    ko: { k: '국내 시장점유율 1위', v: '스마트팩토리 기반 직업훈련 교육장비 분야 국내 시장점유율 1위 기업으로 보도', scope: '해당 분야에 한정된 표현이며, 2025년 8월 경제지 인터뷰 기사에서 소개된 내용' },
    en: { k: 'No.1 domestic market share', v: 'Reported as the domestic market-share leader in smart factory–based vocational training equipment', scope: 'Limited to that segment; as reported in Korean business media interviews, August 2025' },
    date: '2025-08', src: [{ d: '2025-08-13', m: '머니투데이' }, { d: '2025-08-13', m: '이데일리' }, { d: '2025-08-14', m: '아시아경제' }] },
  { id: 'kotra', topics: ['electrical-control'],
    ko: { k: '교육용 기자재 분야 1위(2011년~)', v: 'KOTRA가 내수기업 수출기업화 성공사례로 소개하며 2011년부터 국내 교육용 기자재 분야 1위를 지켜 왔다고 설명', scope: 'KOTRA 사례 소개(2017년) 기준' },
    en: { k: 'No.1 in educational equipment (since 2011)', v: 'Described by KOTRA in a 2017 success-story feature as No.1 in Korea’s educational equipment segment since 2011', scope: 'As stated in the KOTRA feature (2017)' },
    date: '2017-06', src: [{ d: '2017-06-07', m: 'KOTRA' }] },
  { id: 'slf1', topics: ['smart-factory'],
    ko: { k: '국내 1호 스마트러닝팩토리', v: '2016년 구미 경북창조경제혁신센터에 국내 1호 스마트러닝팩토리 설치', scope: '2018년 보도 기준' },
    en: { k: 'Korea’s first Smart Learning Factory', v: 'Installed Korea’s first Smart Learning Factory at the Gyeongbuk Center for Creative Economy & Innovation, Gumi, in 2016', scope: 'As reported in 2018' },
    date: '2016', src: [{ d: '2018-10-30', m: '월간로봇기술' }] },
  { id: 'dx-first', topics: ['dx-labeler'],
    ko: { k: '세계 최초 DX Labeler', v: '지정 양식지 없이 컬러 라벨을 선입선출로 자동 공급하는 스마트 라벨링 로봇 시스템 DX Labeler를 세계 최초로 소개', scope: "'세계 최초'는 언론 보도에 실린 표현" },
    en: { k: 'World-first DX Labeler', v: 'DX Labeler, a smart labeling robot system that supplies color labels FIFO without pre-printed stock, described as a world first', scope: '“World first” as stated in press coverage' },
    date: '2024-11', src: [{ d: '2024-12-02', m: '월간로봇기술' }, { d: '2025-08-13', m: '머니투데이' }] },
  { id: 'dx-sites', topics: ['dx-labeler'],
    ko: { k: 'DX Labeler 가동 현장', v: 'LG전자 폴란드 공장, 오스템임플란트 대구공장에서 가동', scope: '2025년 8월 보도 기준' },
    en: { k: 'DX Labeler installations', v: 'Running at LG Electronics’ plant in Poland and Osstem Implant’s Daegu plant', scope: 'As reported in August 2025' },
    date: '2025-08', src: [{ d: '2025-08-13', m: '파이낸셜뉴스', t: '라벨 갈 시간' }] },
  { id: 'patent', topics: ['digital-twin-software', 'smart-factory'],
    ko: { k: '디지털 트윈 특허', v: "'디지털 트윈 기반 자동화 설비의 실습장치 및 그 제어 방법' 특허 등록", scope: '2026년 10월 보도 기준' },
    en: { k: 'Digital twin patent', v: 'Registered patent: “Training device for digital twin–based automation equipment and control method thereof”', scope: 'As reported in October 2026' },
    date: '2026-10', src: [{ d: '2026-10-19', m: '경상일보' }, { d: '2026-10-19', m: 'ABC뉴스' }] },
  { id: 'semi', topics: ['semiconductor'],
    ko: { k: '반도체 공정 실습장비 납품', v: '반도체 8대 공정 실습장비를 전문대학교·직업대학교·반도체 마이스터고 등 10여 개 교육현장에 납품', scope: '2024년 보도 기준' },
    en: { k: 'Semiconductor trainers delivered', v: 'Eight-process semiconductor trainers delivered to more than ten institutions including colleges and semiconductor Meister high schools', scope: 'As reported in 2024' },
    date: '2024', src: [{ d: '2024-09-06', m: '월간로봇기술' }] },
  { id: 'physai', topics: ['physical-ai-robotics'],
    ko: { k: '피지컬 AI 교육 솔루션', v: '2026 산업AI EXPO에서 피지컬 AI 실습장비, SLF(Smart Learning Factory) 테스트베드, NVIDIA Isaac Sim 기반 협동로봇 검증 시스템 공개', scope: '2026년 10월 전시 보도 기준' },
    en: { k: 'Physical AI training solutions', v: 'Showed a Physical AI trainer, the SLF testbed and an NVIDIA Isaac Sim–based cobot verification system at the 2026 Industrial AI EXPO', scope: 'As reported in October 2026' },
    date: '2026-10', src: [{ d: '2026-10-22', m: '데일리경제' }, { d: '2026-10-22', m: '공감신문' }] },
  { id: 'polytech', topics: ['physical-ai-robotics', 'smart-factory'],
    ko: { k: '한국폴리텍대학 협약', v: '한국폴리텍대학 신기술교육원과 피지컬AI 교육 협약, 1억 4000만 원 상당 스마트공장 실습장치·시뮬레이션 소프트웨어 기증', scope: '2026년 10월 보도 기준' },
    en: { k: 'Korea Polytechnic agreement', v: 'Physical AI education agreement with Korea Polytechnic’s New Technology Institute; smart factory trainers and simulation software worth KRW 140 million donated', scope: 'As reported in October 2026' },
    date: '2026-10', src: [{ d: '2026-10-12', m: '전라일보' }] },
  { id: 'platform', topics: ['ieglab-openlab'],
    ko: { k: 'IEGLAB.COM · OPEN LAB', v: '오프라인 실습 공간 OPEN LAB 공개(2026년 7월), 온라인 기술교육 플랫폼 IEGLAB.COM 정식 오픈(2026년 10월 6일)', scope: '2026년 보도 기준' },
    en: { k: 'IEGLAB.COM and OPEN LAB', v: 'OPEN LAB hands-on center unveiled (July 2026); IEGLAB.COM online platform officially opened (October 6, 2026)', scope: 'As reported in 2026' },
    date: '2026', src: [{ d: '2026-07-23', m: '연합뉴스' }, { d: '2026-09-29', m: '데일리경제' }] },
  { id: 'invest', topics: [],
    ko: { k: '투자 유치', v: 'IBK벤처투자·코오롱인베스트먼트로부터 50억원 투자 유치, 기업가치 30배 이상 평가', scope: '2024년 12월 보도 기준' },
    en: { k: 'Investment', v: 'KRW 5 billion from IBK Venture Investment and Kolon Investment at a valuation over 30 times higher', scope: 'As reported in December 2024' },
    date: '2024-12', src: [{ d: '2024-12-23', m: '머니투데이' }, { d: '2024-12-23', m: 'ZDNet Korea' }] },
  { id: 'company', topics: [],
    ko: { k: '기업 규모·인증', v: '2024년 매출 237억원, 임직원 75명(기술인력 65%), 기술평가 T-2 등급, ISO 9001·14001·45001', scope: '2025년 8월 보도 기준' },
    en: { k: 'Company profile', v: '2024 revenue KRW 23.7 billion, 75 employees (65% technical staff), T-2 technology rating, ISO 9001/14001/45001', scope: 'As reported in August 2025' },
    date: '2025-08', src: [{ d: '2025-08-13', m: '파이낸셜뉴스', t: '기술인력 비중' }] },
  { id: 'global', topics: ['global'],
    ko: { k: '해외 기술교육센터·ODA', v: '주요 제조사 해외법인 기술교육센터를 멕시코·중국·인도·미국에 구축, 케냐 KAIST ODA 프로젝트 참여', scope: '2025년 8월 보도 기준' },
    en: { k: 'Overseas training centers and ODA', v: 'Built technical training centers for major manufacturers’ overseas subsidiaries in Mexico, China, India and the US; took part in the Kenya KAIST ODA project', scope: 'As reported in August 2025' },
    date: '2025-08', src: [{ d: '2025-08-13', m: '매일일보' }] },
  { id: 'vietnam', topics: ['global'],
    ko: { k: '베트남 진출', v: '베트남 하노이 교육장비 기업 TUMIKI와 독점 대리점 계약(2026년 11월 25일)', scope: '2026년 11월 보도 기준' },
    en: { k: 'Vietnam', v: 'Exclusive distribution agreement with TUMIKI in Hanoi (November 25, 2026)', scope: 'As reported in November 2026' },
    date: '2026-11', src: [{ d: '2026-11-27', m: '한스경제' }] },
  { id: 'export', topics: ['global'],
    ko: { k: '수출', v: '2016년 300만 달러 수출의 탑 수상', scope: '2017·2018년 보도 기준' },
    en: { k: 'Exports', v: 'USD 3 million Export Tower award in 2016', scope: 'As reported in 2017–2018' },
    date: '2016', src: [{ d: '2017-04-26', m: '월간로봇기술' }, { d: '2018-11-26', m: '경기일보' }] }
];

// 분야별 페이지 '한눈에 보기' — 사용자가 궁금해하는 질문(무엇인가·무엇을 배우나·누구에게 맞나)에 짧게 답한다.
export const TOPIC_SUMMARY = {
  'smart-factory': {
    ko: { what: '실제 공장의 생산 흐름(소재 공급→판별→이송→분류·적재)을 교육용으로 옮긴 실습장비와 테스트베드입니다.', learn: 'PLC·HMI 제어, 센서·머신비전, 협동로봇·AMR 연동, MES·디지털 트윈 기반 생산관리', who: '대학·전문대, 한국폴리텍·기술교육원, 직업계고·마이스터고, 공공훈련센터, 기업 재직자 교육' },
    en: { what: 'Trainers and testbeds that recreate a real production flow (feeding → inspection → conveying → sorting and stacking) for education.', learn: 'PLC/HMI control, sensors and machine vision, cobot and AMR integration, MES and digital twin–based production management', who: 'Universities and colleges, polytechnics and training institutes, vocational and Meister high schools, public training centers, corporate training' } },
  'semiconductor': {
    ko: { what: '반도체 8대 공정을 모듈로 나눠 학생이 직접 조작·분해·조립하며 공정 흐름과 장비 구조를 익히는 실습장비입니다.', learn: '웨이퍼 제조부터 패키징까지의 공정 원리, 포토 공정 장치(LPM·얼라이너·스핀코터 등), 플라즈마 장치 제어·레시피, 설비보전', who: '전문대·직업대학교, 반도체 마이스터고·특성화고, 반도체 교육센터, 장비 유지보수 인력 양성 기관' },
    en: { what: 'Modular trainers for the eight core semiconductor processes, operated, disassembled and assembled by students.', learn: 'Process principles from wafer to packaging, photolithography units (LPM, aligner, spin coater), plasma control and recipes, equipment maintenance', who: 'Colleges, semiconductor Meister and specialized high schools, semiconductor training centers, maintenance workforce programs' } },
  'physical-ai-robotics': {
    ko: { what: 'AI가 보고 판단한 결과를 로봇과 설비의 실제 동작으로 옮기는 과정을 배우는 피지컬 AI·로봇 교육장비입니다.', learn: 'AI 비전 인식, NVIDIA Isaac Sim 가상 검증, 협동로봇 티칭·머신텐딩, AMR 물류 자동화, 이기종 로봇 통합관제', who: '대학·연구기관, 폴리텍·기술교육원, 로봇·피지컬 AI 실증센터, 기업 재직자 교육' },
    en: { what: 'Physical AI and robotics trainers that turn what AI sees and decides into real robot and machine motion.', learn: 'AI vision, NVIDIA Isaac Sim virtual verification, cobot teaching and machine tending, AMR logistics, multi-robot integrated control', who: 'Universities and research centers, polytechnics, robot and physical AI demonstration centers, corporate training' } },
  'digital-twin-software': {
    ko: { what: '실제 설비와 가상 설비를 데이터로 연결해 제어 조건에 따른 공정 결과를 비교·분석하는 교육 소프트웨어와 실습장치입니다.', learn: '디지털 트윈, 사이클타임·생산량·품질 비교, MES 생산관리, XR·VR·AR 기반 공정·안전 교육', who: '스마트팩토리·자동화 학과, 공정 엔지니어 양성 과정, 기업 재직자 교육' },
    en: { what: 'Training software and devices that link real and virtual equipment to compare process outcomes under different control settings.', learn: 'Digital twins, cycle time/output/quality comparison, MES production management, XR/VR/AR process and safety training', who: 'Smart factory and automation programs, process engineering courses, corporate training' } },
  'ieglab-openlab': {
    ko: { what: '온라인 기술교육 플랫폼(IEGLAB.COM)과 실제 산업 장비로 실습하는 오프라인 공간(OPEN LAB)입니다.', learn: 'PLC·시퀀스 제어, 유압·공압, 반도체, 스마트팩토리 이론과 디지털 실습, 기능사·산업기사 실기 대비', who: '학생·교사·재직자·기업, 특성화고·마이스터고·대학·직업훈련기관의 원격·혼합 교육' },
    en: { what: 'An online technical learning platform (IEGLAB.COM) and an on-site center with real industrial equipment (OPEN LAB).', learn: 'PLC and sequence control, hydraulics and pneumatics, semiconductors, smart factory theory and digital practice, national exam practice', who: 'Students, teachers, workers and companies; blended learning for schools and training institutes' } },
  'dx-labeler': {
    ko: { what: '생산계획(MES·ERP)에 맞춰 라벨을 즉시 인쇄하고 선입선출로 공급해 제품에 자동으로 붙이는 산업용 라벨링 자동화 장비입니다.', learn: '(산업 현장용 장비) 다품종 소량생산 라벨링, MES 연동, 롤 스태커 기반 라벨 공급', who: '다품종 소량생산 제조기업, 라벨 교체로 공정이 자주 멈추는 생산라인' },
    en: { what: 'Industrial labeling automation that prints labels on demand from MES/ERP plans and applies them automatically, FIFO.', learn: '(Industrial system) high-mix labeling, MES integration, roll-stacker label supply', who: 'High-mix, low-volume manufacturers and lines that stop for label changes' } },
  'global': {
    ko: { what: '교육과정 설계·장비 공급·설치·강사 양성까지 한국형 기술교육 모델을 해외에 구축하는 사업입니다.', learn: '현지 수요 분석, NCS 기반 교육과정, 장비 설치·검수, 현지 강사 육성과 교육 운영', who: '해외 정부·ODA·TVET 기관, 대기업 해외법인 교육센터, 현지 대학·직업훈련기관' },
    en: { what: 'Building Korea’s technical training model abroad, from curriculum design and equipment supply to installation and instructor training.', learn: 'Needs analysis, NCS-based curricula, installation and acceptance, local instructor development', who: 'Governments, ODA and TVET agencies, corporate overseas training centers, local colleges and institutes' } },
  'electrical-control': {
    ko: { what: '전기·전자 기초부터 PLC·시퀀스 제어, 공압·전기 회로, 모터·인버터까지 자동화의 기초를 실물로 배우는 실습장비입니다.', learn: '전기기계·전기전자 기초, 센서, 시퀀스 제어와 PLC, 공압·전기 회로, 모터·인버터, 전력보호계전기', who: '직업계고·특성화고 전기·자동화 학과, 전문대, 직업훈련기관, 기술교육원' },
    en: { what: 'Hands-on trainers for automation fundamentals: electrical basics, PLC and sequence control, pneumatic and electrical circuits, motors and inverters.', learn: 'Electrical machinery and electronics, sensors, sequence control and PLC, circuits, motors and inverters, protective relays', who: 'Vocational and specialized high schools, colleges, training institutes' } }
};

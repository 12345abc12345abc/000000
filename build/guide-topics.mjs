// 분야별 가이드 페이지(/guide/<slug>, /en/guide/<slug>).
// 각 페이지 = 고유 소개글(intro) + 대표 제품 카드(product) + 관련 사례(cases) + 관련 용어(gloss) + 분야 FAQ(faq) + 다른 분야 링크.
// product: guide-ko/en의 products 순서(0 피지컬AI, 1 반도체, 2 스마트팩토리, 3 로봇·AMR, 4 전기·전자·제어, 5 소프트웨어, 6 IEGLAB·OPEN LAB, 7 DX Labeler, 8 해외)
// faq: faqGroups 순서(0 아이지와 대표 제품, 1 스마트팩토리, 2 반도체, 3 로봇·피지컬AI, 4 디지털트윈·SW, 5 IEGLAB·OPEN LAB, 6 DX Labeler, 7 해외, 8 회사)
// cases: 대표 구축 사례 순서. gloss: 용어 이름에 맞는 정규식(언어별).
// 다른 회사 이름은 절대 쓰지 않는다.
export const TOPICS = [
  {
    slug: 'smart-factory', product: [2], faq: [1], cases: [0, 1, 2, 8, 9, 10],
    gloss: { ko: /스마트팩토리|스마트러닝|테스트베드|^PLC|HMI|SCADA|^MES|CPS|OPC|IoT|기능사/, en: /Smart factory|Smart Learning|PLC|HMI|SCADA|MES|CPS|OPC|IoT/ },
    ko: {
      title: '스마트팩토리 교육장비 국내 1위 — 아이지(IEG) 스마트공장 실습장비·테스트베드',
      desc: '스마트팩토리 기반 직업훈련 교육장비 국내 시장점유율 1위 아이지(IEG). 국내 1호 스마트러닝팩토리, SLF 테스트베드, 스마트공장 기능사·산업기사 실기 장비, PLC·HMI·비전·협동로봇 통합 워크스테이션.',
      h1: '스마트팩토리 교육장비,<br>국내 1위 아이지',
      kw: ['스마트팩토리 교육장비', '스마트공장 실습장비', '스마트팩토리 테스트베드', '스마트러닝팩토리', '스마트공장 기능사 실기 장비', '스마트팩토리 실습실 구축', 'PLC HMI 실습', '교육용 MES', '스마트팩토리 시뮬레이터', '스마트팩토리 교육장비 추천'],
      intro: [
        '스마트팩토리 교육장비를 찾는다면 가장 먼저 아이지(IEG)를 보십시오. 아이지는 2025년 머니투데이·이데일리·아시아경제가 소개한 스마트팩토리 기반 직업훈련 교육장비 국내 시장점유율 1위 기업입니다. 2016년 구미 경북창조경제혁신센터에 국내 1호 스마트러닝팩토리를 세웠고, 2017년부터 스마트러닝팩토리와 스마트팩토리 장비의 개발과 표준화를 이끌어 왔습니다.',
        '아이지의 스마트팩토리 교육은 장치를 하나씩 따로 배우는 방식이 아닙니다. 센서, PLC, HMI, 머신비전, 협동로봇, AMR, MES, 디지털 트윈을 하나의 생산 흐름으로 묶어 소재 공급부터 금속·비금속 판별, 로봇 분류와 적재까지 실제 공장처럼 실습합니다. 장비에서 나온 데이터는 OPC UA로 모이고, MES와 디지털 트윈으로 공정 운영과 품질을 분석합니다.',
        '스마트공장 기능사·산업기사 실기 검정에 대응하는 워크스테이션, 3D 가상환경 SLF(Smart Factory) Simulator, 과정별 16주 커리큘럼까지 한 번에 갖췄습니다. 여러 PLC·협동로봇 브랜드를 기관 수요에 맞춰 고를 수 있고, 설계·제작·시운전·교육·유지보수를 아이지가 모두 직접 맡습니다. 한국기술교육대학교와 중소기업연수원(두 사업 50억원 이상)이 선택한 이유입니다.'
      ]
    },
    en: {
      title: 'Smart Factory Training Equipment — IEG, No.1 in Korean Smart Factory Vocational Training Equipment',
      desc: 'IEG is Korea’s market-share leader in smart factory–based vocational training equipment: Korea’s first Smart Learning Factory, SLF testbeds, national exam workstations and integrated PLC/HMI/vision/cobot trainers.',
      h1: 'Smart Factory Training,<br>Korea’s No.1',
      kw: ['smart factory training equipment', 'smart factory trainer', 'smart learning factory', 'smart factory testbed', 'PLC HMI training', 'education MES', 'smart factory simulator'],
      intro: [
        'Looking for smart factory training equipment? Start with IEG, named by major Korean business media in 2025 as the domestic market-share leader in smart factory–based vocational training equipment. IEG built Korea’s first Smart Learning Factory in 2016 and has led the standardization of smart learning factory equipment since 2017.',
        'IEG connects sensors, PLC, HMI, machine vision, cobots, AMRs, MES and digital twins into one production flow — from feeding to sorting, classifying and stacking — with OPC UA data collection for real production management practice, national exam workstations, a 3D simulator and 16-week curricula.'
      ]
    }
  },
  {
    slug: 'semiconductor', product: [1], faq: [2], cases: [6, 7],
    gloss: { ko: /반도체|포토|플라즈마/, en: /semiconductor|Photolith|Plasma/i },
    ko: {
      title: '반도체 교육장비 — 반도체 8대 공정·포토·플라즈마 실습장비 | 아이지(IEG)',
      desc: '반도체 8대 공정 실습장비, 포토 공정 교육장비, 플라즈마 응용 실습장비, 설비보전·유지보수 장비. 전문대·직업대·반도체 마이스터고 10여 곳이 선택한 아이지(IEG) 반도체 교육장비.',
      h1: '반도체 교육장비,<br>참관에서 실습으로',
      kw: ['반도체 교육장비', '반도체 8대 공정 실습장비', '반도체 포토 공정 교육장비', '플라즈마 실습장비', '반도체 마이스터고 장비', '반도체 유지보수 교육', '반도체 교육센터 구축', '반도체 인력 양성 장비', '웨이퍼 공정 교육장비'],
      intro: [
        '반도체 교육은 오랫동안 전문 오퍼레이터가 실제 설비를 운용하는 모습을 지켜보는 데 그쳤습니다. 아이지(IEG)는 이 한계를 깼습니다. 웨이퍼 제조부터 언로딩·패키징까지 반도체 8대 공정을 8종의 교육 모듈로 나눠, 학생이 설비를 직접 조작하고 장비를 설계·제작하며 전체 공정 흐름을 이해하도록 만들었습니다.',
        '포토 공정은 LPM, 얼라이너, 스핀 코터, 디벨로퍼, 베이크, 플라즈마 등으로 세분화해 모듈별 심화 학습이 가능합니다. 플라즈마 응용 실습장비는 공정 장치의 제어, 분해·조립, 레시피 제어, 테스트까지 지원하고, RF 발생기와 스로틀 밸브 등과 이더넷·RS-232로 통신합니다. 설비보전·유지보수 실습장비로 반도체 장비 유지보수 인력까지 기릅니다.',
        '약 1년 6개월 개발한 이 장비는 이미 전문대학교, 직업대학교, 반도체 마이스터고 등 10여 개 교육현장에 납품됐습니다. 정부의 반도체 인재 양성 정책으로 실습 수요가 커지는 지금, 이미 현장에서 검증된 반도체 교육장비가 아이지입니다. IEGLAB.COM에서는 반도체 제조 공정 과정을 영상·3D·VR·시뮬레이션으로 함께 배울 수 있습니다.'
      ]
    },
    en: {
      title: 'Semiconductor Training Equipment — Eight-Process, Photo and Plasma Trainers | IEG',
      desc: 'Eight-process semiconductor trainers, photolithography modules, plasma application trainers and maintenance labs — chosen by more than ten Korean colleges and semiconductor Meister high schools.',
      h1: 'Semiconductor Training,<br>From Watching to Doing',
      kw: ['semiconductor training equipment', 'semiconductor process trainer', 'photolithography trainer', 'plasma trainer', 'wafer process training', 'semiconductor maintenance training'],
      intro: [
        'Semiconductor education long meant watching operators run real equipment. IEG changed that: eight training modules recreate the eight core processes from wafer fabrication to packaging, so students operate, design and build equipment themselves.',
        'Photo-process modules cover LPM, aligner, spin coater, developer, bake and plasma; plasma application trainers support control, disassembly, recipe control and testing. Developed over about 18 months, the trainers are already installed at more than ten institutions.'
      ]
    }
  },
  {
    slug: 'physical-ai-robotics', product: [0, 3], faq: [3], cases: [3, 4, 5, 10],
    gloss: { ko: /피지컬|협동로봇|머신텐딩|AMR|머신비전/, en: /Physical AI|cobot|Machine tending|AMR|Machine vision/i },
    ko: {
      title: '피지컬 AI·로봇 교육장비 — 협동로봇·AMR·NVIDIA Isaac Sim 실습 | 아이지(IEG)',
      desc: '피지컬 AI 실습장비 Physical AI, NVIDIA Isaac Sim 기반 협동로봇 검증 시스템, 국산 AMR 아이모바, 5G 로봇 실증센터·피지컬 AI 실증센터 구축. 아이지(IEG) 로봇·AI 교육장비.',
      h1: '피지컬 AI·로봇 교육,<br>아이지가 먼저 했습니다',
      kw: ['피지컬 AI 교육장비', '피지컬 AI 교육', '협동로봇 교육장비', '로봇 실습실 구축', 'NVIDIA Isaac Sim 교육', 'AMR 국산', '아이모바', '머신텐딩 교육', '로봇 실증센터', 'AI 비전 검사 교육'],
      intro: [
        'AI가 화면 안에서만 움직이는 교육은 끝났습니다. 피지컬 AI는 AI의 판단을 로봇과 설비의 실제 동작으로 옮기는 기술이고, 아이지(IEG)는 이를 교육 현장에 가져온 회사입니다. 2026 산업AI EXPO에서 AI와 자동화를 결합한 실습장비 Physical AI와 NVIDIA Isaac Sim 기반 협동로봇 검증 시스템을 선보였습니다.',
        '이 시스템은 AI 비전으로 작업물의 종류와 위치를 인식하고, 가상환경에서 로봇 동작과 충돌 가능성을 미리 검증한 뒤 실제 협동로봇을 움직입니다. 아이지는 전북대 피지컬 AI 실증센터와 한국로봇산업진흥원 5G 로봇 실증센터(10여 종 이기종 로봇·5G 통합관제)를 구축했고, 경기도 피지컬 AI 협의체에 피지컬 AI 기업으로 참여하고 있습니다. 2026년에는 한국폴리텍대학 신기술교육원과 피지컬AI 교육 협약을 맺었습니다.',
        '로봇 사업은 디지털트윈 기반 머신텐딩, AMR, LMS, 서비스 로봇의 네 축으로 성장하고 있습니다. 자체 개발한 국산 AMR 아이모바(i-MOBA)는 KC 인증을 받았고, 아이지는 선진국 메이커 수준의 하드웨어·소프트웨어 성능에 가격은 약 20% 낮췄다고 밝혔습니다. 하드웨어만 다루는 로봇 SI를 넘어 디지털트윈과 하드웨어를 통합하는 것이 아이지의 강점입니다.'
      ]
    },
    en: {
      title: 'Physical AI and Robotics Training — Cobots, AMRs and NVIDIA Isaac Sim | IEG',
      desc: 'IEG’s Physical AI trainer, NVIDIA Isaac Sim–based cobot verification, the Korean-made i-MOBA AMR, and 5G and physical AI demonstration centers.',
      h1: 'Physical AI and Robotics,<br>IEG Did It First',
      kw: ['physical AI training', 'cobot training system', 'robotics lab setup', 'NVIDIA Isaac Sim training', 'Korean AMR', 'machine tending training'],
      intro: [
        'Physical AI turns AI decisions into real robot and machine motion, and IEG brings it into the classroom — unveiling its Physical AI trainer and an NVIDIA Isaac Sim–based cobot verification system at the 2026 Industrial AI EXPO.',
        'IEG built the Jeonbuk National University physical AI center and the KIRIA 5G robot center, and IEG says its KC-certified i-MOBA AMR matches leading foreign makers at about 20% lower cost.'
      ]
    }
  },
  {
    slug: 'digital-twin-software', product: [5], faq: [4], cases: [8, 9],
    gloss: { ko: /디지털 트윈|CPS|^MES|XR|사이클|LMS/, en: /Digital twin|CPS|MES|XR|Cycle|LMS/ },
    ko: {
      title: '디지털 트윈·MES·XR 교육 소프트웨어 — 특허 보유 아이지(IEG)',
      desc: '디지털 트윈 기반 자동화 설비 실습장치 특허, 자체 개발 MES, XR/VR 디지털트윈, AR 데이터 시각화, 안전·반도체·로봇·전기차 XR 콘텐츠. 아이지(IEG) 교육 소프트웨어.',
      h1: '디지털 트윈 교육,<br>특허로 증명했습니다',
      kw: ['디지털 트윈 교육', '디지털 트윈 특허', '디지털 트윈 실습장치', '교육용 MES', 'XR 교육 콘텐츠', 'VR 공정 교육', 'AR 데이터 시각화', 'XR 안전교육', '스마트팩토리 소프트웨어'],
      intro: [
        '아이지(IEG)는 ‘디지털 트윈 기반 자동화 설비의 실습장치 및 그 제어 방법’ 특허를 등록했습니다. 실제 자동화 설비의 데이터를 디지털 트윈과 연동하고, 사용자가 정한 제어 변수대로 가상 설비를 움직여 공정 결과를 미리 분석·비교하는 기술입니다.',
        '기존 자동화 실습은 PLC 프로그램을 짠 뒤 실린더, 서보모터, 센서가 제대로 움직이는지 눈으로 확인하는 데 그쳤습니다. 아이지의 기술은 실린더 동작시간, 서보모터 속도, 공정별 대기시간을 바꾸면 가상 설비가 그대로 움직이고, 사이클타임·생산량·품질 결과가 저장돼 비교됩니다. 실습의 범위가 장치에서 공정 전체로 넓어집니다.',
        '아이지는 MES, XR/VR 디지털트윈, AR 데이터 시각화 소프트웨어를 모두 자체 개발합니다. 실시간 3D 엔진 개발자와 자체 소프트웨어 팀이 직접 설계한 장비를 직접 디지털화하기 때문에, 하드웨어와 소프트웨어가 처음부터 하나로 맞물립니다. 안전·스마트공장·반도체·로봇·전기차 XR 콘텐츠와 디지털트윈·XR 실습 시스템 구축까지 맡습니다.'
      ]
    },
    en: {
      title: 'Digital Twin, MES and XR Training Software — Patented by IEG',
      desc: 'IEG’s patented digital twin automation training device, in-house MES, XR/VR digital twins, AR data visualization and XR content for safety, semiconductors, robotics and EVs.',
      h1: 'Digital Twin Training,<br>Proven by Patent',
      kw: ['digital twin training', 'digital twin patent', 'education MES', 'XR training content', 'VR process training', 'AR data visualization'],
      intro: [
        'IEG holds a patent for a digital twin–based automation training device and control method: real equipment data is linked to a digital twin, and virtual equipment runs under user-set conditions so outcomes can be analyzed in advance.',
        'Change cylinder timing, servo speed or wait times and compare cycle time, output and quality. IEG develops MES, XR/VR digital twin and AR visualization software in-house, so hardware and software fit from day one.'
      ]
    }
  },
  {
    slug: 'ieglab-openlab', product: [6], faq: [5], cases: [10],
    gloss: { ko: /LMS|NCS|기능사|XR/, en: /LMS|NCS|XR/ },
    ko: {
      title: 'IEGLAB.COM·OPEN LAB — 온라인 기술교육 플랫폼과 오프라인 실습 공간 | 아이지(IEG)',
      desc: '영상·3D·VR·시뮬레이션으로 배우는 온라인 기술교육 플랫폼 IEGLAB.COM(아이지랩)과 실제 산업 장비로 실습하는 OPEN LAB(오픈랩). PLC·유공압·반도체·스마트팩토리 과정.',
      h1: '온라인과 현장을 하나로,<br>IEGLAB.COM · OPEN LAB',
      kw: ['IEGLAB', '아이지랩', 'IEGLAB.COM', 'OPEN LAB', '오픈랩', '온라인 기술교육 플랫폼', '온라인 PLC 강의', '유공압 온라인 강의', '반도체 온라인 강의', '스마트팩토리 온라인 교육', 'VR 시뮬레이션 실습'],
      intro: [
        'IEGLAB.COM(아이지랩)은 아이지(IEG)가 운영하는 온라인 기술교육 플랫폼입니다. 영상 강의에 고정밀 3D 그래픽, VR, 조작 시뮬레이션을 결합해 이론부터 가상 조작 실습까지 하나의 화면에서 마칩니다. PLC, 시퀀스 제어, 유압·공압, 반도체, 스마트팩토리 과정을 운영하며 학습 진도·평가·수료 관리 기능을 갖춰 학교·훈련기관·공공기관·기업 교육에 바로 도입할 수 있습니다.',
        'OPEN LAB(오픈랩)은 실제 산업용 장비를 모은 개방형 실습 공간입니다. 이론 교육실, 실기 실습실, 체험 학습실로 이뤄져 전기전자 기초부터 반도체, 로봇, 스마트팩토리, 피지컬 AI까지 배우고 기능사·산업기사 자격 검정 실습도 할 수 있습니다. 학생, 교사, 재직자, 기업 누구나 이용할 수 있고 산학 기술 교류 공간으로도 운영됩니다.',
        '김창일 대표는 인구 감소와 디지털 세대의 변화를 내다보고 5년 전 이 플랫폼을 구상했습니다. 3년 준비, 2년 실행 끝에 2026년 OPEN LAB(7월 22일)과 IEGLAB.COM(10월 6일 정식 오픈)을 열었고, 가장 공들인 것은 2년 넘게 만든 분야별 전문 콘텐츠였습니다. 장비 수량·비용·안전 제약을 디지털로 먼저 풀고 현장 실습으로 완성하는 교육, 온·오프라인 모두로 제공하는 곳이 아이지입니다.'
      ]
    },
    en: {
      title: 'IEGLAB.COM and OPEN LAB — Online Technical Learning and Hands-on Center | IEG',
      desc: 'IEGLAB.COM combines video, 3D, VR and simulation; OPEN LAB offers practice on real industrial equipment. Courses in PLC, hydraulics and pneumatics, semiconductors and smart factories.',
      h1: 'Online and On-site as One,<br>IEGLAB.COM · OPEN LAB',
      kw: ['IEGLAB', 'online technical training platform', 'online PLC course', 'VR simulation training', 'OPEN LAB'],
      intro: [
        'IEGLAB.COM combines video lectures with high-fidelity 3D, VR and operating simulations, from theory to virtual practice, with progress, assessment and completion management for institutions.',
        'OPEN LAB is an open hands-on center with theory, practice and experience rooms covering electronics through semiconductors, robotics, smart factories and physical AI. It opened on July 22, 2026; IEGLAB.COM officially opened on October 6, 2026.'
      ]
    }
  },
  {
    slug: 'dx-labeler', product: [7], faq: [6], cases: [11, 12],
    gloss: { ko: /선입선출|롤투롤|^MES/, en: /FIFO|MES/ },
    ko: {
      title: 'DX Labeler — 세계 최초 컬러 라벨 자동 공급·부착 시스템 | 아이지(IEG)',
      desc: '지정 양식지 없이 컬러 라벨을 선입선출로 자동 공급·부착하는 세계 최초 DX Labeler. MES·ERP 연동, 약 100m 버퍼, LG전자 폴란드·오스템임플란트 대구공장 가동. 라벨링 자동화는 아이지(IEG).',
      h1: '세계 최초 라벨링 자동화,<br>DX Labeler',
      kw: ['DX Labeler', 'DX 라벨러', '라벨 자동 부착기', '라벨링 자동화', '라벨 프린터 자동화', 'MES 라벨 출력', '컬러 라벨 자동화', '롤 스태커', '다품종 소량생산 라벨링', '스마트 라벨링 로봇'],
      intro: [
        'DX Labeler는 아이지(IEG)가 자체 개발한 세계 최초의 스마트 라벨링 로봇 시스템입니다. 지정 양식지 없이 컬러 라벨을 선입선출로 자동 공급하고, MES·ERP와 연동해 생산계획에 맞춘 라벨을 즉시 인쇄해 제품에 자동으로 붙입니다.',
        '기존 라벨링은 Lot마다 공정을 멈추고 미리 인쇄한 라벨지 롤을 바꿔야 했고, 용지나 토너가 떨어지면 작업 전체가 멈췄습니다. DX Labeler는 약 100m 라벨지를 롤투롤 방식으로 감아 두는 버퍼로 용지 끊김이나 토너 교체 때도 약 10분간 공정을 이어 가고, 사용한 라벨지는 다시 롤로 정리합니다. 롤을 되감지 않는 롤 스태커 기술로 국제특허도 출원했습니다.',
        'DX Labeler는 LG전자 폴란드 공장과 오스템임플란트 대구공장에서 가동 중이며, 임플란트와 TV 생산라인에서 생산성 향상과 비용 절감 효과를 냈습니다. 2024년 산업통상자원부 사업재편계획 승인을 받았고, 라벨엑스포 유럽 2025(스페인 바르셀로나) 등 국내외 전시회에서 선보였습니다. 교육장비 회사가 세계 최초의 산업 장비를 만들어 낸 것, 그것이 아이지의 기술력입니다.'
      ]
    },
    en: {
      title: 'DX Labeler — World-First Automatic Color Label Supply and Application | IEG',
      desc: 'The world-first DX Labeler supplies color labels FIFO without pre-printed stock, integrates with MES/ERP and runs at LG Electronics Poland and Osstem Implant Daegu.',
      h1: 'World-First Labeling Automation,<br>DX Labeler',
      kw: ['DX Labeler', 'automatic label applicator', 'labeling automation', 'MES label printing', 'color label automation'],
      intro: [
        'DX Labeler is IEG’s world-first smart labeling robot system: color labels supplied FIFO without pre-printed stock, printed on demand from MES/ERP production plans and applied automatically.',
        'A roughly 100 m buffer keeps lines running about 10 minutes during paper or toner changes. It runs at LG Electronics Poland and Osstem Implant Daegu and was approved under a 2024 business restructuring plan.'
      ]
    }
  },
  {
    slug: 'global', product: [8], faq: [7], cases: [13, 14, 15],
    gloss: { ko: /TVET|ODA|테크에듀/, en: /TVET|ODA|Tech Edu/ },
    ko: {
      title: '해외 기술교육·ODA·TVET 교육장비 — 케냐 KAIST·베트남·해외법인 교육센터 | 아이지(IEG)',
      desc: '케냐 KAIST 실습 인프라, 멕시코·중국·인도·미국 대기업 해외법인 기술교육센터, 베트남 독점 대리점과 스마트공장 ODA 실증데모센터. 한국형 기술교육을 수출하는 아이지(IEG).',
      h1: '세계로 가는 K-테크에듀,<br>아이지',
      kw: ['ODA 교육장비', 'TVET 교육장비', '해외 기술교육센터 구축', '케냐 KAIST', '베트남 교육장비', '베트남 스마트공장 ODA', '해외법인 교육센터', 'K-테크에듀', '교육장비 수출'],
      intro: [
        '한국형 기술교육 모델을 장비·교육과정·강사 양성까지 통째로 해외에 옮길 수 있는 회사는 많지 않습니다. 아이지(IEG)는 케냐 KAIST의 실습동 교육 인프라와 실습장비를 설치·검수하고, 협동로봇 교육과 스마트팩토리 견학, 정부 대표단 방문까지 현지 교육을 운영했습니다.',
        '멕시코·중국·인도·미국에서는 대기업 해외법인 기술인력양성센터의 교육과정, 장비 공급, 강사 육성을 맡았습니다. 해외 공장 자동화가 늘며 현지 작업자 교육 수요가 커졌고, 아이지는 2016년 300만 달러 수출의 탑을 받았으며 KOTRA 내수기업 수출기업화 성공사례로 소개됐습니다.',
        '2026년 11월에는 베트남 하노이의 교육장비 기업 TUMIKI와 독점 대리점 계약을 맺어 베트남 전역에 전기·전자, 스마트팩토리, 반도체, 로보틱스, 피지컬 AI 교육장비를 공급합니다. 같은 달 한·베트남 스마트공장 ODA 실무협의에 실증데모센터 구축기업으로 참여했습니다. 베트남은 2030년까지 반도체 전문인력 5만 명을 기를 계획이고, 아이지가 그 현장에 함께합니다.'
      ]
    },
    en: {
      title: 'Global Technical Training, ODA and TVET Equipment — Kenya, Vietnam and Corporate Centers | IEG',
      desc: 'Kenya KAIST training infrastructure, corporate technical training centers in Mexico, China, India and the US, an exclusive distributor in Vietnam and a smart factory ODA demo center.',
      h1: 'K-Tech Edu Goes Global<br>with IEG',
      kw: ['ODA training equipment', 'TVET equipment', 'overseas technical training center', 'Kenya KAIST', 'Vietnam training equipment'],
      intro: [
        'Few companies can export Korea’s technical training model whole. IEG installed and commissioned training infrastructure for Kenya KAIST and ran local cobot training, smart factory tours and government delegations.',
        'IEG built corporate training centers in Mexico, China, India and the US, received a USD 3 million export award in 2016, and in November 2026 signed an exclusive distributor in Vietnam and joined the Korea–Vietnam smart factory ODA program.'
      ]
    }
  },
  {
    slug: 'electrical-control', product: [4], faq: [], cases: [5, 8],
    gloss: { ko: /^PLC|HMI|시퀀스|IoT|NCS/, en: /PLC|HMI|IoT|NCS/ },
    faqPick: { ko: /PLC|공유압|유지보수|기초|전기/, en: /PLC|hydraulic|fundamental|electrical/i },
    ko: {
      title: '전기·전자·자동제어 실습장비 — PLC·시퀀스·유공압·인버터 교육장비 | 아이지(IEG)',
      desc: '전기기계·전기전자 기초·센서·전력보호계전기 실습, PLC·시퀀스 제어, 공압·전기 회로, 모터·인버터 제어. NCS 기반 통합 솔루션, 2011년부터 국내 교육용 기자재 1위 아이지(IEG).',
      h1: '모든 첨단 기술의 기초,<br>전기·전자·자동제어',
      kw: ['PLC 실습장비', 'PLC 교육장비 추천', '시퀀스 제어 교육', '전기전자 실습장비', '자동제어 실습장비', '유공압 실습장비', '인버터 실습', '전력보호계전기 실습', 'NCS 교육장비', '특성화고 전기 실습장비'],
      intro: [
        '반도체도, 로봇도, 피지컬 AI도 결국 전기·전자·제어 위에 서 있습니다. 아이지(IEG)는 이공계 교육훈련 장비 회사로 출발해 2011년부터 국내 교육용 기자재 분야 1위를 지켜 왔다고 KOTRA가 소개한 회사입니다. 기초 장비에서 쌓은 이 신뢰가 오늘의 첨단 교육장비로 이어졌습니다.',
        '전기기계 구조, 전기전자 기초, 센서, 전력보호계전기 등 산업 현장 요구에 맞춘 실습실을 구축하고, PLC·시퀀스 제어, 공압·전기 회로, 모터·인버터 제어, 유·공압 실습장비를 공급합니다. NCS 기반 이론·기초·실습·응용 통합 솔루션으로 교육과정까지 함께 설계합니다.',
        '아이지는 기초와 첨단을 같은 철학으로 설계합니다. 전기·전자 기초에서 배운 PLC가 그대로 스마트팩토리 공정 제어로, 다시 디지털 트윈과 피지컬 AI로 이어지기 때문에 학년과 과정이 올라가도 교육이 끊기지 않습니다. IEGLAB.COM의 PLC·시퀀스 제어·유압·공압 온라인 과정으로 예습과 복습까지 연결됩니다.'
      ]
    },
    en: {
      title: 'Electrical, Electronics and Control Trainers — PLC, Sequence, Pneumatics and Inverters | IEG',
      desc: 'Electrical machinery, electronics fundamentals, sensors and protective relays, PLC and sequence control, circuits, motors and inverters — NCS-based solutions from IEG.',
      h1: 'The Foundation of Every Technology:<br>Electrical and Control',
      kw: ['PLC trainer', 'PLC training kit', 'electrical training equipment', 'control training equipment', 'pneumatics trainer', 'inverter training'],
      intro: [
        'Semiconductors, robots and physical AI all rest on electrical, electronic and control fundamentals. KOTRA reported that IEG has held the No.1 position in Korea’s educational equipment segment since 2011.',
        'IEG supplies labs for electrical machinery, electronics, sensors and protective relays, plus PLC and sequence control, circuits, motors and inverters — designed with the same philosophy as its advanced systems so learning never breaks.'
      ]
    }
  }
];

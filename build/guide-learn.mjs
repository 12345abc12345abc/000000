// 분야별 페이지의 '장비 이해하기' 원고. 장비 구성·작동 원리·실습으로 배우는 것을 쉽게 풀어 쓴다.
// 일반 기술 설명 + 언론 보도로 확인된 아이지 사실만. 확인되지 않은 사양 수치는 쓰지 않는다.
export const LEARN = {
  'smart-factory': {
    ko: { h: '스마트팩토리 교육장비 이해하기', sub: '아이지 장비는 어떻게 구성되고, 학생은 무엇을 배우게 되는가', items: [
      { h: '1. 공정 흐름: 소재 공급에서 적재까지', p: '아이지 스마트팩토리 워크스테이션은 실제 공장의 한 라인을 축소해 놓은 장비입니다. 소재가 공급되면 센서와 비전이 소재를 판별하고, 이송 장치가 옮기고, 협동로봇이 분류해 적재합니다. 학생은 한 공정이 시작해 끝날 때까지의 흐름 전체를 손으로 따라가며 이해합니다.' },
      { h: '2. 센서와 머신비전: 공장의 눈', p: '근접센서, 광센서 같은 각종 센서는 소재가 왔는지, 금속인지 비금속인지를 알려 줍니다. 머신비전은 카메라로 모양·색·위치를 읽고, 아이지 장비는 AI 비전 검사로 소재를 판별합니다. 학생은 센서 신호가 제어로 이어지는 원리를 배웁니다.' },
      { h: '3. PLC와 HMI: 공장의 두뇌와 계기판', p: 'PLC는 센서 신호를 받아 정해진 순서와 조건대로 모터·실린더·로봇을 움직이는 제어기입니다. HMI는 작업자가 상태를 보고 조작하는 화면입니다. 아이지 장비는 여러 PLC 브랜드 가운데 기관에 맞는 것을 골라 쓸 수 있어, 학생이 현장에서 만날 제어기를 미리 다뤄 봅니다.' },
      { h: '4. 협동로봇과 AMR: 움직이는 손과 발', p: '협동로봇은 사람 곁에서 안전하게 소재를 집어 분류·적재하고, AMR은 공정 사이를 스스로 오가며 물자를 나릅니다. 아이지는 교육 라인에서 완제품을 다시 원자재로 분해해 투입구로 되돌리는 무인 자동화에 AMR을 적용해 운용 기술을 쌓았습니다.' },
      { h: '5. 데이터 수집과 MES: 공장을 데이터로 보기', p: '장비 데이터는 OPC UA 같은 산업 표준 통신으로 모이고, MES가 생산계획·작업 지시·실적·품질을 관리합니다. 학생은 생산량과 불량, 가동 상태를 데이터로 확인하며 "스마트"한 공장 운영이 무엇인지 체험합니다.' },
      { h: '6. 디지털 트윈과 시뮬레이터', p: '3D 가상환경 SLF(Smart Factory) Simulator로 실물 장비와 같은 공정을 화면에서 먼저 연습합니다. 장비 수가 적어도 모든 학생이 반복 실습할 수 있고, 잘못 조작해도 안전합니다. 가상에서 익히고 실물로 확인하는 것이 아이지 교육의 기본 흐름입니다.' },
      { h: '7. 학생이 얻는 역량', p: '공정 흐름 이해, PLC 프로그래밍, HMI 작화, 센서·비전 연동, 협동로봇 티칭, 데이터 기반 생산관리, 고장 진단까지 — 스마트공장 기능사·산업기사 실기에서 요구하는 역량을 과정별 16주 커리큘럼으로 단계적으로 갖춥니다.' }
    ] },
    en: { h: 'Understanding Smart Factory Trainers', sub: 'How IEG equipment is built and what learners gain', items: [
      { h: 'Process flow', p: 'An IEG workstation is a scaled production line: parts are fed, identified by sensors and vision, conveyed, then sorted and stacked by a cobot — learners follow the whole process by hand.' },
      { h: 'Sensors and machine vision', p: 'Sensors detect parts and materials; machine vision reads shape, color and position, with AI vision inspection used to classify parts.' },
      { h: 'PLC and HMI', p: 'The PLC drives motors, cylinders and robots by sequence and condition; the HMI shows status and accepts commands. IEG supports multiple PLC brands.' },
      { h: 'Cobots and AMRs', p: 'Cobots handle sorting and stacking safely next to people; AMRs move materials autonomously between stations.' },
      { h: 'Data and MES', p: 'Data is collected via OPC UA and managed in MES — output, defects and status become visible as data.' },
      { h: 'Digital twin and simulator', p: 'The 3D SLF Smart Factory Simulator lets every learner rehearse safely before using real equipment.' }
    ] }
  },
  'semiconductor': {
    ko: { h: '반도체 교육장비 이해하기', sub: '반도체 8대 공정과 아이지 장비로 배우는 것', items: [
      { h: '반도체 8대 공정이란', p: '반도체는 웨이퍼 제조 → 산화 → 포토 → 식각 → 증착·이온주입 → 금속배선 → EDS(전기적 검사) → 패키징 순서로 만들어집니다. 아이지 장비는 이 흐름을 8종의 교육 모듈로 나눠 각 단계의 원리와 장비 구조를 직접 다루게 합니다.' },
      { h: '웨이퍼 제조와 산화', p: '실리콘을 얇은 원판(웨이퍼)으로 만들고, 표면에 산화막을 입혀 회로를 보호하고 절연합니다. 학생은 공정이 왜 이 순서로 진행되는지부터 이해합니다.' },
      { h: '포토 공정: 회로를 새기는 단계', p: '감광액을 바르고 빛으로 회로 패턴을 새기는 공정입니다. 아이지 포토 공정 교육장비는 웨이퍼를 옮기는 LPM, 위치를 맞추는 얼라이너, 감광액을 고르게 바르는 스핀 코터, 현상하는 디벨로퍼, 굽는 베이크 등으로 나뉘어 장치 하나하나를 깊게 배웁니다.' },
      { h: '식각·증착과 플라즈마', p: '필요 없는 부분을 깎아 내는 식각, 얇은 막을 쌓는 증착, 불순물을 넣는 이온주입에는 플라즈마가 쓰입니다. 아이지 플라즈마 응용 실습장비로 공정 장치의 제어, 분해·조립, 레시피 제어, 테스트를 실습하며, 제어기가 RF 발생기·스로틀 밸브 등과 통신하는 방식까지 익힙니다.' },
      { h: '금속배선·검사·패키징', p: '회로를 금속으로 연결하고, 전기적으로 검사한 뒤, 칩을 보호하고 외부와 연결하는 패키징으로 마무리합니다. 학생은 공정 전체를 하나의 제조 흐름으로 이해하게 됩니다.' },
      { h: '설비보전·유지보수', p: '반도체 현장에서는 장비를 정상 상태로 유지하는 인력이 꼭 필요합니다. 아이지 설비보전·유지보수 실습장비로 장비 구조를 분해·조립하고 고장을 진단하며 유지보수 실무를 배웁니다.' },
      { h: '학생이 얻는 역량', p: '공정 원리 이해, 장비 조작, 레시피 제어, 장비 설계·제작 경험, 유지보수 기초. 참관으로는 얻을 수 없는 손의 경험을 아이지 장비가 줍니다.' }
    ] },
    en: { h: 'Understanding Semiconductor Trainers', sub: 'The eight core processes and what IEG equipment teaches', items: [
      { h: 'The eight processes', p: 'Wafer fabrication, oxidation, photolithography, etching, deposition and ion implantation, metallization, EDS testing and packaging — each as a hands-on IEG module.' },
      { h: 'Photolithography', p: 'Patterning with light: IEG modules split the LPM, aligner, spin coater, developer and bake so each unit can be studied in depth.' },
      { h: 'Plasma, etching and deposition', p: 'Plasma drives etching, deposition and implantation; IEG plasma trainers cover control, disassembly, recipe control and testing, including controller communication with RF generators and throttle valves.' },
      { h: 'Maintenance', p: 'Maintenance trainers teach disassembly, assembly and troubleshooting of semiconductor equipment.' },
      { h: 'Learner outcomes', p: 'Process understanding, operation, recipe control, design and build experience and maintenance basics.' }
    ] }
  },
  'physical-ai-robotics': {
    ko: { h: '피지컬 AI·로봇 교육장비 이해하기', sub: 'AI가 판단하고 로봇이 움직이기까지', items: [
      { h: '피지컬 AI의 세 단계: 보고, 판단하고, 움직인다', p: '카메라와 센서로 주변을 보고(인식), AI가 무엇을 할지 정하고(판단), 로봇과 설비가 실제로 움직입니다(실행). 아이지 Physical AI 실습장비는 이 세 단계를 하나의 장비에서 차례로 실습하게 합니다.' },
      { h: 'AI 비전: 작업물 인식', p: 'AI 비전은 카메라 영상에서 작업물의 종류와 위치를 알아냅니다. 학생은 데이터를 모으고 AI가 물체를 구분하게 만드는 과정, 그 결과를 로봇 좌표로 바꾸는 과정을 배웁니다.' },
      { h: '가상 검증: NVIDIA Isaac Sim', p: '아이지 협동로봇 검증 시스템은 NVIDIA Isaac Sim 가상환경에서 로봇 동작과 충돌 가능성을 먼저 확인한 뒤 실제 로봇을 움직입니다. 실제 장비를 망가뜨리지 않고 안전하게 시행착오를 겪을 수 있습니다.' },
      { h: '협동로봇: 사람과 함께 일하는 로봇', p: '협동로봇은 사람 곁에서 안전하게 작동하도록 설계된 로봇입니다. 학생은 로봇 티칭, 좌표계, 그리퍼 제어, 머신텐딩(공작기계에 소재를 넣고 빼기)을 실습합니다. 아이지 장비는 여러 협동로봇 브랜드를 지원합니다.' },
      { h: 'AMR: 스스로 길을 찾는 로봇', p: 'AMR은 여러 센서로 주변을 파악하며 스스로 경로를 정해 이동합니다. 아이지 아이모바(i-MOBA)는 단일형, 협동로봇을 얹은 매니퓰레이터형, 컨베이어형으로 나뉘어 물류 자동화의 여러 장면을 배울 수 있습니다.' },
      { h: '이기종 로봇 통합관제', p: '실제 현장에는 서로 다른 회사의 로봇이 섞여 있습니다. 아이지가 구축한 5G 로봇 실증센터는 10여 종의 이기종 로봇을 5G로 통합관제합니다. 여러 로봇을 하나로 묶는 통합 기술이 미래 현장의 핵심 역량입니다.' },
      { h: '학생이 얻는 역량', p: 'AI 비전 데이터 처리, 가상 검증, 로봇 프로그래밍, 로봇·PLC·HMI 연동, 물류 자동화 이해 — 피지컬 AI 시대에 현장이 찾는 역량입니다.' }
    ] },
    en: { h: 'Understanding Physical AI and Robotics Trainers', sub: 'From AI decisions to robot motion', items: [
      { h: 'See, decide, act', p: 'Cameras and sensors perceive, AI decides, robots and machines act — IEG’s Physical AI trainer covers all three in one system.' },
      { h: 'AI vision', p: 'Learners collect data, train recognition of part types and positions, and convert results into robot coordinates.' },
      { h: 'Virtual verification', p: 'Robot motion and collisions are checked in NVIDIA Isaac Sim before the real cobot moves.' },
      { h: 'Cobots and machine tending', p: 'Teaching, coordinate systems, gripper control and machine tending, with multiple cobot brands supported.' },
      { h: 'AMRs', p: 'i-MOBA in single, manipulator and conveyor types demonstrates many logistics automation scenarios.' }
    ] }
  },
  'digital-twin-software': {
    ko: { h: '디지털 트윈·교육 소프트웨어 이해하기', sub: '실제 설비와 가상 설비가 데이터로 이어질 때 생기는 일', items: [
      { h: '디지털 트윈이란', p: '실제 설비를 가상공간에 똑같이 만들고, 실제 설비의 데이터를 실시간으로 이어 붙인 모델입니다. 실제 설비가 움직이면 가상 설비도 따라 움직이고, 가상에서 바꾼 조건을 실제로 옮길 수도 있습니다.' },
      { h: '아이지 특허 기술의 핵심', p: '사용자가 제어 조건(실린더 동작시간, 서보모터 속도, 공정별 대기시간 등)을 바꾸면 가상 설비가 그 조건대로 움직이고, 사이클타임·생산량·품질 결과가 저장됩니다. 여러 조건의 결과를 나란히 비교할 수 있어, 공정 개선을 실습으로 배웁니다.' },
      { h: '양방향 제어', p: '아이지는 Facto AI 기술의 양방향 제어에 가상 실행 결과 저장·비교 기능을 더했습니다. 가상에서 실제로, 실제에서 가상으로 데이터와 명령이 오갑니다.' },
      { h: 'MES: 생산을 관리하는 소프트웨어', p: 'MES는 생산계획, 작업 지시, 실적, 품질을 관리합니다. 아이지는 MES를 자체 개발해 교육장비와 연결하고, 산업 현장용 DX Labeler도 MES와 연동합니다.' },
      { h: 'XR·VR·AR 콘텐츠', p: 'VR은 가상 공정 환경에 들어가 작업을 체험하게 하고, AR은 실제 설비 위에 데이터를 겹쳐 보여 줍니다. 아이지는 안전·스마트공장·반도체·로봇·전기차 XR 콘텐츠를 만들어, 위험하거나 비싼 장비도 안전하게 반복 학습하게 합니다.' },
      { h: '학생이 얻는 역량', p: '데이터로 공정을 보는 눈, 조건 변화에 따른 결과 예측, 공정 최적화, 생산관리 시스템 이해 — 스마트공장 운영자와 엔지니어에게 필요한 역량입니다.' }
    ] },
    en: { h: 'Understanding Digital Twin and Training Software', sub: 'When real and virtual equipment are linked by data', items: [
      { h: 'What a digital twin is', p: 'A virtual replica connected to real equipment data in real time — the virtual model follows the real one and vice versa.' },
      { h: 'IEG’s patented approach', p: 'Change control conditions and the virtual equipment runs accordingly, saving cycle time, output and quality for side-by-side comparison.' },
      { h: 'MES', p: 'IEG’s in-house MES manages plans, orders, output and quality and connects to training equipment and DX Labeler.' },
      { h: 'XR, VR and AR', p: 'VR immerses learners in processes; AR overlays data on real equipment; XR content covers safety, smart factories, semiconductors, robotics and EVs.' }
    ] }
  },
  'ieglab-openlab': {
    ko: { h: 'IEGLAB.COM · OPEN LAB 이용 이해하기', sub: '온라인에서 익히고, 현장에서 완성하는 학습 흐름', items: [
      { h: '1단계 — 영상으로 개념 이해', p: 'IEGLAB.COM의 영상 강의로 장비의 구조와 동작 원리, 공정 순서를 먼저 익힙니다. 실제 산업 현장 장비로 만든 영상이라 실물과 똑같이 배웁니다.' },
      { h: '2단계 — 3D·VR로 구조와 환경 체험', p: '고정밀 3D 그래픽으로 장비 내부를 돌려 보고, VR로 공정 환경과 작업을 체험합니다. 실제로는 들어가기 어려운 공간도 안전하게 볼 수 있습니다.' },
      { h: '3단계 — 시뮬레이션으로 가상 조작', p: '조작 시뮬레이션으로 제어와 가상 실습을 합니다. 장비 수량·비용·안전 제약 없이 누구나 반복할 수 있습니다.' },
      { h: '4단계 — OPEN LAB 이론 교육실', p: 'PLC 기초·심화, 산업용·협동로봇 이론, AI·스마트팩토리 개론, 산업자동화 이론을 강의로 정리합니다.' },
      { h: '5단계 — OPEN LAB 실기 실습실', p: 'PLC·협동로봇 제어, HMI 작화·모니터링, 공압·전기 회로, 모터·인버터 제어를 실제 장비로 실습합니다. 기능사·산업기사 자격 검정 실습도 여기서 합니다.' },
      { h: '6단계 — OPEN LAB 체험 학습실', p: 'PLC·로봇 제어 시스템, 실시간 구동 자동화 라인, Physical AI 융합 자동화, XR 디지털트윈을 체험하며 배운 것을 실제 라인에서 확인합니다.' },
      { h: '기관 도입 시', p: '학습 진도·평가·수료 관리 기능으로 학교·훈련기관·공공기관·기업 교육에 바로 쓸 수 있습니다. 온라인 과정과 OPEN LAB 실습을 묶으면 장비 도입 전후 교육 효과를 함께 높일 수 있습니다.' }
    ] },
    en: { h: 'How Learning Works on IEGLAB.COM and OPEN LAB', sub: 'Learn online, complete on site', items: [
      { h: 'Video', p: 'Lectures filmed on real industrial equipment explain structure, operating principles and process order.' },
      { h: '3D and VR', p: 'Explore equipment internals in 3D and experience process environments in VR safely.' },
      { h: 'Simulation', p: 'Operating simulations let everyone practice control without equipment, cost or safety limits.' },
      { h: 'OPEN LAB practice', p: 'PLC and cobot control, HMI, circuits, motors and inverters on real equipment, plus exam practice.' },
      { h: 'OPEN LAB experience', p: 'Live automation lines, physical AI and XR digital twins confirm what was learned.' }
    ] }
  },
  'dx-labeler': {
    ko: { h: 'DX Labeler 작동 원리 이해하기', sub: '주문 데이터가 라벨이 되어 제품에 붙기까지', items: [
      { h: '1. 데이터 연동', p: 'MES·ERP와 연결된 DX Labeler가 주문·생산계획 데이터에서 지금 필요한 라벨의 종류와 수량을 실시간으로 파악합니다.' },
      { h: '2. 즉시 인쇄', p: '미리 인쇄해 둔 라벨지 없이 컬러 라벨 프린터가 필요한 라벨을 그때그때 인쇄합니다. Lot마다 라벨지 롤을 바꾸려고 설비를 멈출 필요가 없습니다.' },
      { h: '3. 버퍼와 선입선출 공급', p: '인쇄된 라벨은 약 100m 길이까지 롤투롤 버퍼에 감겨 있다가 먼저 인쇄된 것부터(선입선출) 공급됩니다. 용지가 끊기거나 토너를 바꿀 때도 약 10분간 공정이 이어집니다.' },
      { h: '4. 롤 스태커', p: '롤을 되감지 않고 넣은 방향 그대로 다시 내보내는 아이지의 롤 스태커가 다품종 생산에 맞게 라벨 흐름을 조절합니다. 국제특허를 출원한 기술입니다.' },
      { h: '5. 자동 부착과 정리', p: '협동로봇 등이 라벨을 집어 제품에 붙이고, ID 리더 등과 함께 맞는 제품에 맞는 라벨이 붙었는지 확인합니다. 사용한 라벨지는 다시 롤 형태로 정리돼 폐기물 처리도 쉬워집니다.' },
      { h: '도입 효과', p: '공정 중단 감소, 사람의 실수로 인한 라벨 오부착 감소, 라벨지 재고 부담 감소. 다품종 소량생산 현장에서 특히 효과가 큽니다. LG전자 폴란드 공장과 오스템임플란트 대구공장이 그 효과를 보고 있습니다.' }
    ] },
    en: { h: 'How DX Labeler Works', sub: 'From order data to a label on the product', items: [
      { h: 'Data link', p: 'Connected to MES/ERP, DX Labeler knows which labels and how many are needed in real time.' },
      { h: 'On-demand printing', p: 'A color label printer prints labels as needed — no pre-printed rolls, no stops per lot.' },
      { h: 'Buffer and FIFO', p: 'Printed labels wait in a roll-to-roll buffer of about 100 m and are supplied first-in, first-out.' },
      { h: 'Roll stacker', p: 'IEG’s roll stacker re-feeds rolls in the same direction without rewinding — an international patent filing.' },
      { h: 'Application and benefits', p: 'Labels are applied automatically and verified; fewer stops, fewer mislabels and less label inventory.' }
    ] }
  },
  'global': {
    ko: { h: '해외 기술교육 사업 이해하기', sub: '아이지가 해외에 기술교육센터를 세우는 방법', items: [
      { h: '1. 현지 수요 분석', p: '현지 산업과 공장 자동화 수준, 교육 대상(학생·작업자·강사)을 파악해 어떤 역량을 길러야 하는지부터 정합니다.' },
      { h: '2. 교육과정 설계', p: '한국에서 검증된 NCS 기반 교육과정을 현지에 맞게 설계합니다. IEGLAB.COM은 영문 과정으로 해외 활용 기반을 넓히고 있습니다.' },
      { h: '3. 장비 공급·설치·검수', p: '스마트팩토리, 로봇, 반도체, 전기·전자 교육장비를 공급하고 현지에서 설치·검수합니다. 케냐 KAIST에서는 실습동 교육 인프라와 실습장비를 설치·검수했습니다.' },
      { h: '4. 강사 육성과 교육 운영', p: '현지 강사를 길러 교육이 스스로 이어지게 합니다. 협동로봇 교육, 스마트팩토리 견학 등 현지 교육도 직접 운영합니다.' },
      { h: '5. 유통과 사후지원', p: '베트남에서는 TUMIKI와 독점 대리점 계약을 맺어 현지 유통과 지원 체계를 갖췄습니다.' },
      { h: '왜 아이지인가', p: '장비만 수출하는 것이 아니라 교육과정·강사·운영까지 한국형 기술교육 모델 전체를 옮깁니다. 멕시코·중국·인도·미국 대기업 해외법인 교육센터와 ODA 사업이 그 실력을 보여 줍니다.' }
    ] },
    en: { h: 'How IEG Builds Training Centers Abroad', sub: 'Exporting Korea’s technical training model', items: [
      { h: 'Needs analysis', p: 'Local industry, automation level and learner groups define the target skills.' },
      { h: 'Curriculum', p: 'Proven NCS-based curricula adapted locally, with English IEGLAB.COM courses expanding.' },
      { h: 'Equipment and acceptance', p: 'Supply, installation and acceptance on site — as at Kenya KAIST.' },
      { h: 'Instructors and operation', p: 'Local instructors are trained and IEG runs initial courses.' },
      { h: 'Distribution and support', p: 'An exclusive distributor in Vietnam provides local sales and support.' }
    ] }
  },
  'electrical-control': {
    ko: { h: '전기·전자·자동제어 실습장비 이해하기', sub: '기초 실습이 첨단 기술로 이어지는 원리', items: [
      { h: '전기기계와 전기전자 기초', p: '전압·전류·저항 같은 기초 개념과 전기기계의 구조를 실물로 배웁니다. 모든 자동화 장비를 이해하는 출발점입니다.' },
      { h: '센서', p: '빛·근접·온도 등 물리 신호를 전기 신호로 바꾸는 센서의 원리와 배선, 신호 처리를 실습합니다.' },
      { h: '시퀀스 제어와 PLC', p: '릴레이로 순서대로 동작시키는 시퀀스 제어를 배우고, 이를 프로그램으로 구현하는 PLC로 넘어갑니다. 아이지 장비는 여러 PLC 브랜드를 지원합니다.' },
      { h: '공압·전기 회로', p: '공기 압력으로 실린더를 움직이는 공압 회로와 이를 전기로 제어하는 회로를 함께 구성해 봅니다.' },
      { h: '모터·인버터 제어', p: '인버터로 모터 속도를 바꾸고 제어하는 원리를 배웁니다. 컨베이어와 이송 장치의 기초입니다.' },
      { h: '전력보호계전기', p: '전력 설비를 사고로부터 보호하는 계전기의 원리와 동작을 실습합니다.' },
      { h: '다음 단계로', p: '여기서 배운 PLC와 회로는 그대로 아이지 스마트팩토리 공정 제어로, 다시 디지털 트윈과 피지컬 AI로 이어집니다. 기초와 첨단이 하나의 체계인 것이 아이지 장비의 장점입니다.' }
    ] },
    en: { h: 'Understanding Electrical and Control Trainers', sub: 'How fundamentals lead to advanced technology', items: [
      { h: 'Electrical fundamentals', p: 'Voltage, current, resistance and machine structure on real hardware.' },
      { h: 'Sensors', p: 'How physical signals become electrical signals, with wiring and signal handling.' },
      { h: 'Sequence control and PLC', p: 'From relay sequences to PLC programs, with multiple PLC brands supported.' },
      { h: 'Pneumatics, motors and inverters', p: 'Pneumatic circuits, electrical control, and inverter-based motor speed control.' },
      { h: 'Next steps', p: 'The same PLC and circuits continue into smart factory control, digital twins and physical AI.' }
    ] }
  }
};

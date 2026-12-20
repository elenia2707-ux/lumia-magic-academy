# 《마법학교 루미아 (Lumia Magic Academy)》 프로젝트 인수인계서 (HANDOFF)

- **작성일**: 2026-12-20 (KST)
- **최신 버전**: **`v5.8-gold-economy-and-furnace`** (**학점 수식 100% 보존 · 남아도는 엔드게임 골드 흡수를 위한 순수 골드 전용 영구 성장처 『황금 성좌 마력로』 3트랙(`Lv.0~100` · `+1/+5/최대` 연속 단련) + 잡화점 대량 매입(`×1/×10/×50`) & 졸업생 『황실 고액 특선 매대』(성유물 정수·비스킷 대량 직구) + 재료 없이 골드만으로 돌리는 『🪙 황금 대체 별빛 각인』 & 심연 신화 세공/성유물 고단계 골드 물가 현실화**) / 직전 **`v5.7-alchemy-relics-and-ex-bosses`** (`e1b3002`:  (**마도 연금술 공방 7종 변환식(`×1/×5/×10` 남는 하위 채집물 → 주문서·별결정·태엽·성유물 정수 연성) + 4대학파 『루미아 창립 성유물 12종』 수집·복원 도감(`Lv.1~5` · 4학파 세트 공명 & 12종 대공명) + 신규 2005 수채화 히든 EX 환상 보스 토벌전 3종(`EX-2 환영 대마도사 아스텔` · `EX-3 태엽 여왕 코펠리아` · `EX-4 성좌백룡 베르글라`, 총 `454` WebP · 화보 `103장` · 보스 `21종` · 스토리 `61편`)**) / 직전 **`v5.6-visual-and-balance-polish`** (`2ef0383`:  (**신규 맵 11종 흰 여백 풀블리드 제거 & `4-2`/`4-3` 바닥 접지 원근 리마스터 + 신규 마물·보스·각성 신수 25종(`50` WebP) 갇힌 흰 배경 구멍 투과·바닥 패치 페더링·24f 접지선/체급 정규화 + 15구역 환경광 색온도/부유 그림자 블렌딩 + 졸업 후 `4-1~4-3`·Ch.5 `0.18×` 초월 결계·무한 시계탑 `26F~100F`·주문서 수급 종합 밸런싱**) / 직전 **`v5.5-honors-and-seminars`** (`faf77eb`:  (**졸업생 심연·시계탑 신규 영구 업적 9종(`11→20종`) & 전투 오라 장착형 명예 칭호 배지 12종 + 교실 7인 선생님 심연·시계탑 후일담 담화 `21종` & 졸업생 특별 세미나 특강(`Lv.0~5` 영구 능력치)**) / 직전 **`v5.4-tower-trials-and-bgm`** (`2ebe252`: (**무한 시계탑 `11F+` 6종 성좌 시련층 개편(`30F+` 10층 단위 초월 대시련 `성좌 초월 결계`·황금 태엽 보물층·상성 결계·공명 프리즘·마력 폭풍·시침 가속, 전용 랭킹 제외) + 5층 체크포인트 직행 & 시련 맞춤 자동 덱 + 10층 최초 돌파 보너스 + 신규 2005 노스탤직 Web Audio BGM 3트랙(`심연의 시간회랑` · `창세의 성좌제단` · `시계탑 성좌시련`, 총 7트랙 2열 주크박스)**) / 직전 **`v5.3-abyss-and-constellation`** (`09a3b46`: (**Ch.5 졸업 후 본편 5부작 & 신규 사냥터 `4-2`/`4-3` + 수동 6차 오리진 카운터 전용 `성좌 초월 결계` 심연 보스 3종 + 파트너 펫 4종 성좌 초월 각성(`Lv.65`·화보 `100종` 달성!) + 신화/전설 장비 3줄 `별빛 각인`(잠금 `🔒` 0~2줄)** · 총 `432` WebP) / 직전 **`v5.1-origin-cinematic`** (`b55e994`) · **`v5.0.1-origin-balance`** (`b7af09d`) — (**2배속 수동 오리진 발동 버튼 깜빡임 완전 제거 & 웨이브 전환 터치 예약(`originQueued`)** + **6차 오리진 충전 속도 결전기 밸런싱(`2배속 기준 ~33~38초` & 발동 후 16초 성좌 잔향 안정화)** + **고속(`SPD > 115`) ATB 소프트캡 & 5차 각성기(`CD 6`)·`4-1` 심연 서고·시계탑 13층+ 엔드게임 전투 밸런스 정밀 조정**) / 이전 `v5.0` (`69ad97f`) · `v4.2` (`2253f5d`)
- **라이브 플레이 URL (iPhone PWA)**: https://elenia2707-ux.github.io/lumia-magic-academy/
- **GitHub 리포지토리**: https://github.com/elenia2707-ux/lumia-magic-academy
- **Google Drive 루트 (`MagicSchool_Assets`)**: https://drive.google.com/drive/folders/1p1z7r8uMcvMgXyo3YhfadVKuW4V5yRiw
- **기술 스택**: React 19 · TypeScript 5 · Vite 8 · `lucide-react` · `oxlint` (외부 게임 엔진/오디오/SW 라이브러리 0개 — 표준 Web API `Canvas`, `Web Audio`, `IndexedDB`, `Service Worker`로 경량 구현)

## 1. 지금까지 작업한 내역 (v1.0 → v5.8)

### 핵심 컨셉 & 불변 아트/UX 원칙
- **장르**: 2000년대 마법학교 아스티넬·아르피아 감성의 **완전 세팅형 방치 RPG (방치 90% · 전략 세팅 10% + 결정적 순간의 수동 6차 오리진 발동)**
- **화풍**: 2004~2007년 한국 온라인 RPG 설정집 수채화 원화풍 (가느다란 세피아 연필선 + 투명 수채화 워시)
- **엄수 규격**:
  - 모든 전투 캐릭터·펫·몬스터·보스·VFX는 **순수 투명 RGBA 24프레임(`6×4`) WebP 시트** (검은 박스·마법진 금지)
  - 모든 도감 설정집 원화 플레이트는 **`720×960` (3:4 세로) 고화질 WebP** (`public/assets/artbook/*.webp`, 원본 `1500×2000` JPEG는 Google Drive 100% 백업)
  - **6차 오리진 신화 스킬(Tier-5) 자동 시전 절대 금지 (100% 수동 버튼 발동 전용)** — 게이지 100% 달성 후 유저가 전투 스테이지의 `[🌟 오리진 발동!]` 버튼을 직접 터치할 때만 발동하며, `100%` 충전 후에는 마물 처치·리스폰 전환(`waveTransitionMs`) 중에도 버튼이 절대 꺼지거나 깜빡이지 않고 상시 점등 유지
  - **화면 흔들림(Screen Shake) 절대 OFF** (모바일 멀미 방지 · 오리진 컷인 및 신화 VFX 포함 0% 흔들림)
  - 입력창 `font-size >= 16px` (iOS Safari 자동 확대 방지)
  - 세이브 하위 호환 100% (`LUMIA1:` / `LUMIA2:` / `LUMIA3:` + `localStorage` & `IndexedDB` 이중 백업)

### 버전별 개발 타임라인 (v1.0 → v5.8 전체 무손실 기록)
| 버전 / 태그 | 커밋 | 주요 작업 내역 |
| :--- | :---: | :--- |
| **`v1.0-grade1-final`** | `ff5f30e` | 1학년 입학~진급시험 전체 루프, 4속성 상성 순환(`🔥>❄️>🌿>⚡>🔥`), 24프레임 주인공/펫/몬스터/VFX 애니메이션, 노스탤직 왈츠 Web Audio BGM & SFX, GitHub Pages PWA 배포 |
| **`v2.0` ~ `v2.1-grade2-final`** | `4ba7d14` · `fafc02a` · `eab9a04` | 1학년 학점 소프트락 해소(심화 자율 연구 무한 트랙), iOS 백그라운드 오프라인 보상 증발 수정, `IndexedDB` 이중 백업, **4원소 해골 연쇄(열충격·쇄빙·과전도·과부하)**, 슬롯 조건부 AI & 덱 프리셋 3종, **2학년 풀 업데이트**(펫 2마리 동행+원소 공명, Tier-2 대마법 4종, 복면의 마도사 레이븐 2페이즈+빙결 캔슬, Track A 66종 오리지널 수채화 에셋, Track B iPhone UX·리나 시험 공략 모달) |
| **`v3.0-graduation-final`** | `2071fb6` | **3학년 졸업반 대단원**(별빛 천문대·시계탑 내부·고대 지하 제단, 3학년 펫 4종, Tier-3 궁극기 4종, **별빛 수호룡 아스트라** 4원소 페이즈 전환 보스전, **7인 선생님 졸업 편지함**, **무한 시계탑** 엔드게임, 65종 3학년 수채화 에셋) |
| **`v3.1-track-d-final`** | `ac50cfb` | Track D: 일일 과제 4종 & 자정 자동 리셋, 영구 업적 11종, 실시간 파밍 효율 측정기, 설정 모달 BGM 주크박스 & 볼륨 슬라이더 |
| **`v3.2-hotfix-final`** | `5193c60` | 마스터 핫픽스: 오프라인 보상 모달 중 `lastSavedAt` 덮어쓰기 차단, `audit_lumia_v3.mjs`의 `ep_3_2` 실제 보스 ID 검증 교정, 주인공 디버프 3종(`atk_down_red`·`blind_black`·`shock`) 실제 수식 반영, 다단 히트 방어력 분산, 스마트 약점 자동 덱 편성, 속성별 수업 진행도 보존 + 부전공 `1.5×` 가속, 보스 도감 티어 `[1, 3, 7]`, 졸업생 `+10` 신화 세공 & Lv.75+ 별빛 마력 각성, `dist/sw.js` 빌드 프리캐시 자동 주입, Web Audio Lookahead 스케줄러 |
| **`v3.3-artbook-final`** | `320b32e` | 제미나이 공앱 원화 5종 통합: **아스트라**·**황금 태엽 수호기사** 리마스터, 신규 히든 보스 **밤의 사신 크로우**(`EX-1` & 무한 시계탑 5층), 신규 1학년 몬스터 2종(**꼬마 짚허수아비**·**도토리 등불 버섯**), **도감 원화 화보 뷰어** & **보스 등장 2.3초 원화 컷인** 신설 |
| **`v3.4-boss-artbook-complete`** | `93755e8` | 시험 보스 4종 리마스터 & 화보/컷인 연동: **복면의 마도사 레이븐**, **과부하 허수아비 골렘**(전용 스프라이트 완전 분리), **고대 올빼미 수호상**, **얼음 호수 결계 거수** |
| **`v3.5-midboss-artbook`** | `fd45383` · `2dd12f5` | 신규 수채화 중간보스 3종 추가: **수정 슬라임 킹**(`Mid 1-B`), **성좌 혜성 비룡**(`Mid 3-A` & 시계탑), **시계탑의 시간 사냥개**(`Mid 3-B` & 시계탑) — 전용 3턴 패턴·특별 토벌 스토리·공략 팁·24f 시트·보스 컷인·도감 화보 완비 |
| **`v3.6-artbook-100pct`** | `a30e906` · `d3b7922` | 전 캐릭터·펫·마물·보스 71종 수채화 설정집 100% 완성, 도감 `🎨 화보` 갤러리 & `React.lazy` 코드 스플리팅 |
| **`v3.8-bonds-and-chronicles`** | `3539b05` | 7인 선생님 호감도 인연 스토리 7편 & 영구 축복, 파트너 펫 12종 교감(`petAffinity` Lv.1~5) 영구 유대 능력치 & 동행 `+20%` 증폭, Ch.4 졸업 후 무한 시계탑 연대기 5편 (`42`편) |
| **`v3.9-semester-calendar`** | `fe55790` | 1~3학년 사계절 학사 일정 본편 11편 추가(총 `53`편), 신규 보스 4종(산호초 제왕 거북·금서고의 마도서 군주·만드라고라 여왕 플로라·태양로 성수 레오니스, 총 15종 보스·화보 `75`종), 계절 수채화 배경 3종 |
| **`v4.0-economy-and-sinks`** | `9102673` | 고대 도서관 4원소 마도 학위 연구·시계탑 성물 연성·파트너 펫 별빛 만찬 무한 소모처 3종 + 캠퍼스 채집 재료 잡화점(`×1/×5`) + 초반 스토리 보상 밸런스 정돈 |
| **`v4.1-skill-core-and-passives`** | `62bb2e4` | **메이플식 액티브 스킬 코어(`Lv.1~50`, 레벨당 `+5%` 위력 & 10단위 돌파 보너스, 구세이브 `Lv.2→8`/`Lv.3→16` 무손실 환산, `+1/+5` 연속 강화)** + **2005 수채화 패시브 마법 스킬 6종(`마력 증폭`·`생명력 단련`·`예리한 마안`·`마력 순환 호흡`·`거수 토벌학`·`초월 영창 가속`, 신규 수채화 아이콘 6종 포함 총 `326` WebP)** |
| **`v4.2-world-and-pacing`** | `2253f5d` | **월드 대확장(사냥터 `9→13곳` · 몬스터 `53→65종` · 화보 `75→87종` · WebP `326→366종`) & 학사 진도 리밸런싱**: 신맵 4곳(`1-4 산호초 해변 동굴` · `2-4 별빛 학원제 야경 거리` · `3-4 눈보라 시계탑 외벽` · 졸업생 전용 `4-1 별빛 심연의 서고`) 및 전용 2005 수채화 마물 12종 추가, 졸업 목표 레벨 `Lv.18 / Lv.38 / Lv.60`(만렙 `Lv.100`) 확장, 전공 교실 수업 최소 이수 레벨(`Lv.7 / 16 / 26`) 시험 게이트 신설 |
| **`v5.0-origin-and-awakening`** | `69ad97f` | **5차 각성 대마법(Tier-4) 4종 + 수동 발동 전용 6차 오리진 신화 스킬(Tier-5) 4종 + 졸업생 심연 신화 장비(`grade: 4`) 5종 (총 `383` WebP)**: ① `Lv.52+` & 수업 `Lv.28` + 도서관 해독 5차 각성기 4종, ② 졸업 시 전용 제5슬롯에 해금되는 100% 수동 발동 전용 6차 오리진 4종 + 1.55초 대마도사 수채화 컷인(화면 흔들림 0%) + 보스 차징 강제 붕괴 & 2턴 `🌟 성좌 결박`(행동 정지 + 받는 피해 `+20%`) + 오리진 전용 24f 수채화 VFX 시트 4종, ③ `4-1` 창세 신화 장비 5종(전속성 `+64%` 증폭 & `+10` 신화 세공) |
| **`v5.0.1-origin-balance`** | `b7af09d` | **2배속 오리진 버튼 깜빡임 제거 & 엔드게임 전투 밸런스 전면 개편**: ① 2배속 사냥 중 마물 처치·리스폰 대기(`waveTransitionMs`)마다 오리진 버튼이 켜졌다 꺼지던 현상 완전 제거(`originCharged` 상시 점등 + `softPulse` 명멸 제거) 및 0.3초 리스폰 틈에 누른 수동 터치를 다음 마물 조우 즉시 시전하는 **수동 예약 버퍼(`originQueued`)** 추가, ② 1~2초 만에 차오르던 오리진 게이지를 **발동 후 16초(2배속 8초) 성좌 잔향 안정화(`originLockoutMs`) + 행동당 세밀 충전(`2배속 사냥 약 33~38초` / 보스전 공명 `1.35×` 약 `22초`)**으로 재설계, ③ 고속(`SPD > 115`) 하이퍼볼릭 소프트캡 & 틱당 ATB 상한(`45`) 적용으로 2배속 머신건 폭주 방지(1~3학년 밸런스 100% 보존), ④ 5차 각성기 `CD 6`(`546~580%`)·6차 오리진 결전 계수(`1,060~1,170%`)·`4-1 별빛 심연의 서고` 마물 체급(`68,000~75,000 HP`) 및 보상(`EXP 4,100~4,420` · `1,380~1,490G`)·무한 시계탑 13층+ 심층 스케일링 정밀 튜닝 |

| **`v5.1-origin-cinematic`** | `b55e994` | **6차 오리진 풀스크린 수채화 시네마틱 & 1.9초 실시간 다단 히트 대개편(총 `391` WebP)**: ① 화면을 가리던 인물 카드 컷인(`origin-cutin-overlay`) 및 카메라 줌인을 100% 제거(화면 흔들림 0% OFF 유지)하고, 오리진 발동 시 **1.9초(`1900ms` 실시간, 2배속에서도 동일) 전장 타임스톱**을 적용하여 평타/펫 구슬이 오리진 이펙트를 0.1초 만에 덮어쓰던 버그 원천 해결, ② 4속성 전용 2005 수채화 **풀스크린 신화 고유 영역 배경 4종(`origin_domain_{fire,ice,earth,lightning}.webp`, `1280×720`)** 전환 + 상단 슬림 연타 리본(`1/5 → 5/5 HIT · FINISHER!`), ③ 합산 1줄 대신 **1.9초 동안 `5~6연타`가 순차 타격**되며 적 HP를 단계별로 깎는 계단식 플로팅 데미지·천공 광선/빙하창/성역광/시침뇌창 캔버스 연출·상승 음계 타격음(`playOriginHitSfx`)·적 발밑 회전 황금 `🌟 성좌 결박진` 구현, ④ 5차 각성기 전용 `vfx_*_t4_24f_sheet.webp` 4종 신규 분리 및 6차 오리진 `vfx_*_origin_24f_sheet.webp` 4종 업그레이드 |

| **`v5.3-abyss-and-constellation`** | `v5.3` | **Ch.5 심연 월드·오리진 카운터 보스전(`v5.2`) + 파트너 펫 성좌 초월 각성 & 신화 장비 3줄 별빛 각인(`v5.3`) 통합 풀패키지(신규 2005 수채화 원화 15종 · WebP `391→432종` · 수채화 화보 `87→100종` 달성!)**: ① 졸업 후 후반부 사냥터 2곳(`4-2 시간의 틈새 회랑` `Lv.84` · `4-3 창세의 성좌 제단` `Lv.94`, 총 `15구역`) 및 수채화 마물 6종 추가, ② Ch.5 본편 스토리 5부작(`ep_5_1~ep_5_5`, 총 `58편`) 및 일반 빙결 면역·**수동 6차 오리진 발동으로만 파쇄 가능한 `🌟 성좌 초월 결계`(`isAstralCharge`)** 기믹의 심연 토벌 보스 3종(`시간 서고의 대서기관 크로노스` · `공허 식의 성좌룡 레비아탄` · `창립 대마도사 루미아의 성좌 환영`, 총 `18보스` · `74마물`) 구현, ③ 3학년 환수(`Lv.50`+`교감 100`)를 계승 각성하는 **성좌 초월 신수 4종(`아스트랄 피닉스드래곤` · `셀레스티얼 구미호` · `세계수 신록 성수` · `크로노스 아크그리핀`, `Lv.50→65` 상한 확장 · 기존 3학년 환수 도감 유대 영구 보존 · 오리진 충전 가속/결박·보스·연쇄·치명 성좌 오라, 총 `16종` 펫)** 추가, ④ 메이플 큐브 감성의 **전설·신화 장비 3줄 `별빛 각인`(`A / S / SS` 등급, `0~2줄` 개별 잠금 `🔒` 재각인, `LUMIA3` 무손실 호환)** 신설 |
| **`v5.4-tower-trials-and-bgm`** | `v5.4` | **무한 시계탑 6종 성좌 시련층 대개편(전용 랭킹 제외) & 신규 Web Audio BGM 3트랙(총 7트랙) 확장**: ① `1~10층` 및 `20층` 연대기 구간은 패널티 없이 보존하고 `11층+`부터 6종 성좌 시련 기믹(**`⚡ 시침 가속`** ATB `+18%`/치명피해 `+25%p`, **`🌈 공명 프리즘`** 적 방어 `+18%`/4원소 해골 연쇄 `+45%` & 상태이상 확률 `+15%p`, **`🌀 마력 폭풍`** MP 소모 `×1.2`/마법 위력 `+22%` & MP 회복 `+8`, **`🪙 황금 보물층`** `*6F` 골드·학점 `2배` + 주문서 확정, **`🎯 상성 결계`** `*5F` 약점 `+25%` / 비약점 `-15%`, **`🌟 초월 대시련`** `30F+ 10F*` 수호자 `HP 50%` 이하 시 빙결 면역 `성좌 초월 결계` 전개 & 수동 6차 오리진 파쇄 + 주문서 확정) 도입, ② 해금된 **5층 단위 체크포인트 직행 칩**·시련 규칙 브리핑·원탭 **`✨ 층별 맞춤 자동 덱`**·전투 스테이지 상단 시련 배지·**10층 단위 최초 돌파 보너스(`주문서×2 · 별결정×3 · 태엽×3`)** 추가, ③ 3성부(멜로디+대위 하프+저음 베이스 패드) Web Audio 합성 신규 BGM 3트랙(**`🌌 심연의 시간회랑`** `4-1/4-2`, **`✨ 창세의 성좌제단`** `4-3`/Ch.5 보스/`30F+` 대시련, **`⏳ 시계탑 성좌시련`** 시계탑 등반) 및 설정 모달 2열 8버튼 주크박스 확장 |
| **`v5.5-honors-and-seminars`** | `v5.5` | **졸업생 심연·시계탑 신규 영구 업적(`11→20종`) & 장착형 명예 칭호 배지(`12종`) + 교실 7인 선생님 심연 후일담(`21종`) & 졸업생 특별 세미나(`Lv.0~5`) 확장**: ① 시계탑 `30F/50F/75F`·Ch.5 최종장·4대 성좌 신수·창세 신화 장비 5셋·`+10` 신화 세공·`SS` 별빛 각인·도감 `74종` 완성을 기리는 엔드게임 영구 업적 9종 추가(총 `20종`), ② 업적 수령 시 해금되어 상단 학생증 헤더에 표시되고 전용 전투 오라(보스 피해·오리진 피해/충전·전속성·성좌 결박·해골 연쇄·치명타 등)를 부여하는 **장착형 명예 칭호 배지 12종(`src/data/titles.ts`)**, ③ 7인 선생님 전원(`리나·카일라·세레나·브람·제논·알베르트·미리암`)의 **심연 서고 & 무한 시계탑 후일담 담화 각 3종(총 21종)** 및 호감도 `Lv.3+` 졸업생이 학점·골드·심연/시계탑 재료로 이수하는 **교실 특별 세미나(`Lv.0~5` 영구 단련)** 구현 (`LUMIA3` 무손실 호환) |
| **`v5.6-visual-and-balance-polish`** | `v5.6` | **신규 맵·몬스터 비주얼 일체감 대리마스터(`61` WebP 정밀 교정) & `v5.0~v5.5` 졸업 후 엔드게임 전투·경제 밸런스 종합 폴리싱**: ① `1-4`/`2-4`/`4-1`/`4-2`/`4-3`/계절/오리진 배경 `11종`(`1280×720`)의 수채화지 흰 테두리 100% 풀블리드 제거 및 공중에 떠 보이던 `4-2 시간의 틈새 회랑`·`4-3 창세의 성좌 제단` 전경을 실제 발 딛는 석조·황도 마법진 광장 바닥으로 수채화 리마스터(원본 2종 Google Drive `05_backgrounds` 백업), ② `v4.2~v5.3` 신규 마물·보스·각성 신수 `25종`(정지화 `25` + `24f` 시트 `25` = `50` WebP)의 팔·다리·지팡이 사이 갇힌 흰 종이 여백 완전 투과(`영원의 태엽 파수꾼`·`창립자 루미아`·`만년설 룬 거인` 등), 스티커형 바닥 베이지 패치 페더링, 외곽선 흰 끼 제거(디프린징), `botPad`/`fill` 접지선·체급 정규화, ③ 전 15개 구역 맞춤 환경광 색온도·지면 반사광·접지 그림자(`atmo-coastal/lantern/frost/abyss/celestial`) 및 공중 부유 마물 전용 소프트 그림자·부유 호흡(`.is-floating`) 추가, ④ 엔드게임 밸런스 정밀 튜닝 — `4-1`(`~203k HP`)→`4-2`(`~451k HP`)→`4-3`(`~893k HP`) 단계별 체감·골드·재료 드롭 차별화 및 4학년 `고대 주문서` 수급 상향(실시간 `16%` · 오프라인 `10킬당 1개`), Ch.5 보스 3종 체급(`3.1M / 5.4M / 8.8M HP`) 및 `🌟 성좌 초월 결계` 일반·펫·지속피해 경감 강화(`0.45× → 0.18×`, 수동 오리진 파쇄 보너스 `12% MaxHP`), 화상·중독·열충격의 초대형 보스 `%MaxHP` 무제한 즉사 버그 주인공 마력(`MATK`) 비례 상한 적용, 무한 시계탑 `26F~100F`(`1~25F` 100% 보존) 단조 난이도 곡선 & 심층 골드 보상 인플레 완화 |
| **`v5.7-alchemy-relics-and-ex-bosses`** | `v5.7` | **마도 연금술 공방(7종 레시피) & 『루미아 창립 성유물 12종』 수집 도감 + 히든 EX 환상 보스 토벌전 3종(`EX-2 ~ EX-4`, 신규 WebP `22개` 추가 · 총 `454` WebP · 화보 `100→103장` · 보스 `18→21종` · 스토리 `58→61편`)**: ① 남는 1~3학년 채집 재료(`약초·수정·룬 파편·달빛 이슬`)를 `고대 주문서`·`별빛 결정`·`시계탑 태엽`·`별빛 펫 비스킷`·신규 **`성유물 정수 가루`(`mat_relic_dust`)**로 일괄 변환(`×1/×5/×10`)하는 마도 연금술 공방 신설, ② 4대 창립 학파(🔥홍련 태양 · ❄️만년 빙하 · 🌿세계수 대지 · ⚡천공 시계탑) 각 3종씩 총 **12종 2005 수채화 창립 성유물(`Lv.1~5` 복원·공명, 학파별 3종 세트 공명 4종 + 12종 전종 복원 대공명, `LUMIA3` 무손실 호환)** 구현, ③ 신규 히든 EX 보스 3종 — 원소 반전 거울 장벽의 **`EX-2 거울 서고의 환영 대마도사 아스텔`**(`ep_ex_mirror`), 태엽실 왈츠와 그랑 피날레 차징의 **`EX-3 황혼 축제의 태엽 인형극 여왕 코펠리아`**(`ep_ex_marionette`), 빙결 면역 절대영도 초월 결계(`0.18×` 경감 & 수동 6차 오리진 파쇄)를 두른 심연 레이드 **`EX-4 만년빙하의 심연 성좌백룡 베르글라`**(`ep_ex_glacier_wyrm`) 및 전용 2005 수채화 원화·24f 시트·리나 공략 팁 완비 |
| **`v5.8-gold-economy-and-furnace`** | `v5.8` | **엔드게임 골드 인플레 해소 & 순수 골드 소모처 대개편(학점 밸런스 100% 보존 · 기존 `454` WebP & `103` 화보 보존)**: ① 학점 0 · 재료 0, **오직 순수 골드만** 소모하는 졸업생 영구 단련 3트랙 **『🪙 황금 성좌 마력로』(`src/data/furnace.ts`, `🔥태양금 마력 증류로` · `🛡️성광 금강 결계로` · `⏳황금 시침 공명로`, 각 `Lv.0~100` & 10단위 성좌 돌파 보너스, `+1 / +5 / 최대` 원탭 투자, `LUMIA3` 무손실 호환)** 신설, ② 캠퍼스 잡화점 **`×1 / ×10 / ×50` 대량 매입** 확장 및 졸업생 전용 **『👑 황실 고액 특선 매대』**(`성유물 정수 가루` `24,000G` `×1/×5/×20`, `별빛 펫 비스킷` `1,800G` `×10/×50`) 추가, ③ 별결정·태엽·주문서가 모자랄 때도 순수 골드(`85k / 210k / 480k G`)로 즉시 잠재옵션을 돌리는 **『🪙 황금 대체 별빛 각인』** 추가 및 심연 신화 장비(`+6~+10` 세공)·시계탑 성물·창립 성유물 고단계 공명의 골드 단가 현실화(1~2학년 초반 물가 100% 보존) |

### 현재 구현된 전체 콘텐츠 규모 (`v5.3` 기준)
- **탐험 구역**: 총 **15곳** (1학년 4 · 2학년 4 · 3학년 4 · **졸업생 심연 3곳 `4-1/4-2/4-3`**) + **무한 시계탑**(졸업 후 해금, 65F+ Ch.5 심연 보스 합류)
- **몬스터 도감**: 총 **74종** (일반 몬스터 56종 + 보스/중간보스 18종, **전종 100% 원화 화보 & 보스 18/18 컷인 완비**)
- **수채화 원화 화보 (`artbook`)**: 총 **100종 100% 완성** (보스/중간보스 18종 + 일반 마물 56종 + 파트너 펫 16종 + 주인공 1~3학년 성장 3종 + 7인 선생님 7종)
- **마법 시스템**: 액티브·각성·오리진 총 **32종** (`Tier-1` 16종 + `Tier-2` 4종 + `Tier-3` 4종 + **`Tier-4` 5차 각성 4종(`CD 6`)** + **`Tier-5` 6차 수동 오리진 4종(`1,060~1,170%`)**, 전종 `Lv.1~50` 스킬 코어 강화 지원) + 상시 **패시브 마법 6종**
- **파트너 펫**: **16종** (4속성 × 1·2·3학년 12종 + **졸업생 성좌 초월 각성 신수 4종 `Lv.50~65`**, 메인+보조 2마리 동행·원소 공명·교감 유대 영구 능력치 & 성좌 오라)
- **장비**: **31종** (1~3학년 26종 + **졸업생 심연 신화 세트 5종**, 마력 세공 `+1~+5` · 신화 세공 `+6~+10` + **전설/신화 3줄 `별빛 각인` `A/S/SS` & `0~2줄` 잠금 재각인**)
- **스토리 & 보스전**: **58편** (메인 사계절 학사 28편 + **Ch.5 별빛 심연과 창립자의 유산 5편** + Ch.4 무한 시계탑 연대기 5편 + 7인 선생님 호감도 인연 7편 + 사이드/중간보스/EX 13편)
- **일일 과제 / 업적 / 명예 칭호**: 일일 과제 4종 + 영구 업적 **20종**(1~3학년 11종 + 졸업 심연·시계탑 9종) + 장착형 명예 칭호 배지 **12종** + 7인 선생님 심연 후일담 **21종** & 졸업생 특별 세미나(`Lv.0~5`)
- **검증된 WebP 에셋**: 총 **432종** (`scripts/audit_lumia_v3.mjs` 전수 통과, 에러 0건)

## 2. 폴더 구조

### 리포지토리 구조 (`/home/antigravity/elenia2707-ux/lumia-magic-academy`)
```text
lumia-magic-academy/
├── HANDOFF.md                      # 본 통합 인수인계 문서 (v1.0 ~ v5.0.1 전체 기록)
├── 00_LUMIA_v2_HANDOFF.md          # v2.0 개발 기록 아카이브
├── 00_LUMIA_v3_HANDOFF.md          # v3.0 개발 기록 아카이브
├── 00_LUMIA_v3_2_RELEASE_NOTES.md  # v3.2 핫픽스 릴리즈 노트
├── package.json / vite.config.ts   # Vite 8 + SW 프리캐시(지연 로딩 청크 포함) 자동 주입 플러그인
├── public/
│   ├── manifest.webmanifest        # iOS/PWA 매니페스트
│   ├── sw.js                       # Stale-While-Revalidate SW (lumia-academy-v5.3-static)
│   └── assets/                     # 총 432개 검증 참조 WebP 에셋
│       ├── artbook/       (100개)  # 전 캐릭터·펫·마물·보스 수채화 화보 플레이트 (720×960)
│       ├── backgrounds/   (28개)   # 캠퍼스/교실/계절 + 1~4학년 던전 15종 + 6차 오리진 풀스크린 수채화 성역 4종
│       ├── hero/          (25개)   # 1~3학년 4속성 정지 일러스트 + 24f 시전 시트(1920×1120)
│       ├── icons/         (80개)   # 액티브·각성·오리진 마법(32) + 패시브 아이콘(6) + 장비/재료(42)
│       ├── monsters/      (148개)  # 74종 몬스터·보스 정지(.webp) + 24f 시트(1320×880 / 1680×1120)
│       ├── pets/          (32개)   # 16종 펫 정지 + 24f 시트(1080×720)
│       ├── teachers/       (7개)   # 7인 선생님 스탠딩 일러스트
│       └── vfx/           (20개)   # 4속성 × (Tier 1~3 12개 + Tier-4 5차 각성 4개 + Tier-5 오리진 신화 4개) 24f 시트(1440×960)
├── scripts/
│   ├── audit_lumia_v3.mjs          # ★ 전수 자동 감사(383개 에셋·87화보·경제·세이브·15보스·오리진 수동 불변·충전 템포 검증)
│   ├── audit_lumia_v2.mjs          # v2 레거시 감사 스크립트
│   └── process_assets.py           # 수채화 종이 배경 투명 RGBA 제거 & 24f 시트 유틸
└── src/
    ├── main.tsx                    # React 엔트리 + SW 등록
    ├── App.tsx                     # 메인 루프, 수동 오리진 예약 버퍼(originQueued), 오프라인 정산, 스마트 덱
    ├── index.css                   # 양피지·황동 판타지 UI, 24f 스테이지, 상시 점등 오리진 독 & 대마도사 컷인 CSS
    ├── types/game.ts               # Save v3, BattleState(originGauge·originLockoutMs), Monster/Spell/Pet/Gear 타입
    ├── data/
    │   ├── elements.ts             # 4속성 상성 순환 & 상태이상(성좌 결박 astral_bind 포함) 메타
    │   ├── engravings.ts           # 전설·신화 장비 3줄 별빛 각인(A/S/SS 등급 & 0~2줄 잠금 재각인)
    │   ├── gear.ts                 # 1~3학년 장비 26종 + 졸업생 4-1 심연 신화 장비 5종 (총 31종)
    │   ├── monsters.ts             # 재료 8종, 구역 13곳, 몬스터·보스 65종(화보 100% 연동)
    │   ├── pets.ts                 # 1~3학년 파트너 펫 12종
    │   ├── passives.ts             # 2005 수채화 패시브 마법 스킬 6종 (Lv.1~50)
    │   ├── quests.ts               # 일일 과제 4종 & 영구 업적 11종
    │   ├── spells.ts               # 4속성 마법 32종 (Tier 1~3 24종 + Tier-4 5차 각성 4종 + Tier-5 6차 수동 오리진 4종)
    │   ├── stories.ts              # 메인 사계절·연대기·인연·사이드·보스전 스토리 53편
    │   └── teachers.ts             # 7인 선생님 데이터·졸업 편지/추신 & 화보 7종
    ├── engine/
    │   ├── assets.ts               # 주인공/펫/몬스터/VFX(Tier-5 오리진 시트 포함) 에셋 경로 헬퍼
    │   ├── combat.ts               # ATB 전투(SPD>115 소프트캡), 해골 연쇄, 보스 패턴, 수동 전용 castManualOriginSpell
    │   ├── progression.ts          # 스탯/패시브/공명, 스킬 코어 Lv.1~50, 시계탑 13층+ 심층 스케일링, 스마트 덱
    │   ├── sound.ts                # Web Audio Lookahead BGM 스케줄러 & 오리진 성좌 차임 팬파레
    │   └── storage.ts              # localStorage + IndexedDB 미러링, 오리진 슬롯 격리 마이그레이션, LUMIA3 코덱
    └── components/
        ├── BattleStage.tsx         # 24f 캔버스 스프라이트, 깜빡임 없는 수동 오리진 발동 독 & 대마도사/보스 원화 컷인
        ├── BattleCanvasFx.tsx      # 60fps 파티클·환경광 레이어
        ├── ClassroomsTab.tsx       # [Lazy] 4속성 교실 수업, 스킬 코어(+1/+5) & 패시브 강화, 5차 각성 서판 해독
        ├── CodexTab.tsx            # [Lazy] 마물/마법(32종)·펫/🎨 화보 갤러리(87종)/학생 기록·졸업 편지함
        ├── DeckAndGearTab.tsx      # [Lazy] 자동 덱 1~4슬롯 + 제5슬롯 수동 6차 오리진, 프리셋 3종, 신화 장비 제작/세공
        ├── DialogueModal.tsx       # [Lazy] 비주얼 노벨 대화창
        ├── ExamTipModal.tsx        # [Lazy] 리나 선생님 공략 노트 + 원터치 약점 재도전
        ├── OfflineRewardModal.tsx  # [Lazy] 오프라인 방치 정산 모달
        ├── QuestsModal.tsx         # [Lazy] 일일 과제 & 영구 업적 수령 모달
        ├── SettingsModal.tsx       # [Lazy] 이름 변경, BGM 주크박스/볼륨, 세이브 코드 백업/복원
        └── StoryAndExamsTab.tsx    # [Lazy] 53편 스토리, 모의전, 무한 시계탑 진입
```

### Google Drive 폴더 구조 (`MagicSchool_Assets`)
- `00_style_ref` (`1CDZE5UFXaZm65I7Iu9FjyggBLk74fsz1`): 2005 수채화 화풍 레퍼런스
- `01_hero` (`1km4_WV2QZuTxqHxt2c1FkpMnXZKKS7gR`): 주인공 1~3학년 성장 수채화 원본 3종
- `02_teachers` (`14tcIhEaBT7iGhiEmv-UTKDsT669QVQ_y`): 7인 선생님 수채화 원본 7종
- `03_pets` (`1w-Dat51gaOyWBgw1RGMAj7AppLw9l4zV`): 1~3학년 파트너 펫 수채화 원본 12종
- `04_monsters` (`17x7-mN3C6urdhQ3iAoVjtRvxcUyfRCBs`): 몬스터·보스 65종 수채화 원본 JPEG 100% 완비
- `05_backgrounds` (`1lQmum7w1PCjHOE6pHgXUXlm-3cfIDlpL`): 사냥터·계절 배경 원화 22종
- `06_icon_sheets` (`19HHDZ6kspjfwdZ1j7WFQIndHQPCKDtTE`): 패시브 6종(`sheet_passives_6_watercolor_v2.jpg`), 5차 각성·6차 오리진 8종(`sheet_v50_awakening_origin_8.jpg`), 심연 신화 장비 5종(`sheet_v50_abyss_gear_5.jpg`) 마스터 시트 백업
- `07_docs_and_code` (`19MypmXqN3KQKpSfaIZzbvLAPmSUYIsg6`): `HANDOFF.md`, 버전별 패치 아카이브(`lumia_v4.2_world_and_pacing_patch.zip`, `lumia_v5.0_origin_awakening_patch.zip`, `lumia_v5.0.1_origin_balance_patch.zip`)

## 3. `v5.1-origin-cinematic` 반영 내역 & 검증 결과

- **신규·업그레이드된 에셋 12개 WebP (신규 8개 추가 → 총 `391` WebP, 원본 4종 Google Drive `05_backgrounds` 백업 완료)**:
  - `public/assets/backgrounds/origin_domain_{fire,ice,earth,lightning}.webp` (`1280×720` 풀스크린 2005 수채화 오리진 고유 성역 배경 4종)
  - `public/assets/vfx/vfx_{fire,ice,earth,lightning}_t4_24f_sheet.webp` (`1440×960` 순수 투명 RGBA `6×4` 5차 각성기 전용 시트 4종 신규 분리)
  - `public/assets/vfx/vfx_{fire,ice,earth,lightning}_origin_24f_sheet.webp` (`1440×960` 순수 투명 RGBA `6×4` 6차 오리진 천공 광선·성좌진 강화 시트 4종)
- **수정된 코드·문서 파일 (10개, 패치 ZIP 총 22개 파일 수록)**:
  - `src/types/game.ts`, `src/engine/assets.ts`, `src/engine/sound.ts`, `src/engine/combat.ts`, `src/components/BattleCanvasFx.tsx`, `src/components/BattleStage.tsx`, `src/App.tsx`, `src/index.css`, `public/sw.js` (`lumia-academy-v5.1-static`), `scripts/audit_lumia_v3.mjs`, `HANDOFF.md`
- **검증 게이트 현황 (3종 모두 PASS)**:
  ```bash
  node scripts/audit_lumia_v3.mjs   # 391개 WebP + 15보스 + 5,000틱 자동시전 0회 + 2배속에서도 정확한 1.9초(19틱) 타임스톱 & 5~6연타 순차 HP 타격 증명 0 errors
  npm run lint                      # oxlint: 0 warnings, 0 errors (32 files)
  npm run build                     # tsc -b && vite build 성공 (dist/sw.js lumia-academy-v5.1-static 확인)
  ```

## 3-B. `v5.3-abyss-and-constellation` (`v5.2` + `v5.3` 통합) 반영 내역 & 검증 결과

- **신규 2005 수채화 원화 15종 → 검증 WebP `41개` 추가 (참조 WebP `391 → 432개`, 화보 `87 → 100장` 달성! 원본 15종 Google Drive `03_pets`·`04_monsters`·`05_backgrounds` 백업 완료)**:
  - 배경 2종(`1280×720`): `bg_temporal_rift_corridor.webp` (`4-2 시간의 틈새 회랑`), `bg_genesis_constellation_altar.webp` (`4-3 창세의 성좌 제단`)
  - 일반 마물 6종(`720×960` 화보 + `440×440` 정지 + `1320×880` 24f 시트): `mon_hourglass_wraith`, `mon_pendulum_valkyrie`, `mon_rift_astrologer`, `mon_nebula_seraph_wisp`, `mon_zodiac_ram_construct`, `mon_chrono_pegasus`
  - Ch.5 오리진 카운터 심연 보스 3종(`720×960` 화보 + `440×440` 정지 + `1680×1120` 24f 시트): `boss_chronos_archivist` (`시간 서고의 대서기관 크로노스`), `boss_void_eclipse_leviathan` (`공허 식의 성좌룡 레비아탄`), `boss_lumia_founder_echo` (`창립 대마도사 루미아의 성좌 환영`)
  - 성좌 초월 각성 신수 펫 4종(`720×960` 화보 + `360×360` 정지 + `1080×720` 24f 시트): `pet_fire_04` (`아스트랄 피닉스드래곤`), `pet_ice_04` (`셀레스티얼 구미호`), `pet_earth_04` (`세계수 신록 성수`), `pet_lightning_04` (`크로노스 아크그리핀`)
- **신규·수정된 코드·문서 파일 (17개 코드/문서 + 41개 WebP = 패치 ZIP 총 `58개` 파일 수록)**:
  - 신규 모듈: `src/data/engravings.ts`
  - 수정 파일: `src/types/game.ts`, `src/data/pets.ts`, `src/data/monsters.ts`, `src/data/stories.ts`, `src/engine/storage.ts`, `src/engine/progression.ts`, `src/engine/combat.ts`, `src/components/DeckAndGearTab.tsx`, `src/components/CodexTab.tsx`, `src/components/StoryAndExamsTab.tsx`, `src/components/ExamTipModal.tsx`, `src/components/BattleCanvasFx.tsx`, `src/components/BattleStage.tsx`, `src/App.tsx`, `src/index.css`, `public/sw.js` (`lumia-academy-v5.3-static`), `scripts/audit_lumia_v3.mjs`, `HANDOFF.md`
- **검증 게이트 현황 (3종 모두 에러·경고 0건 PASS)**:
  ```bash
  node scripts/audit_lumia_v3.mjs   # 432개 WebP + 100장 화보 + 18보스 + 16펫 + 58스토리 + 5,000틱 자동시전 0회 + Ch.5 초월 결계 빙결 면역/수동 오리진 파쇄 + 3줄 별빛 각인 & LUMIA3 왕복 0 errors
  npm run lint                      # oxlint: 0 warnings, 0 errors (33 files)
  npm run build                     # tsc -b && vite build 성공 (dist/sw.js lumia-academy-v5.3-static 확인)
  ```

## 3-C. `v5.4-tower-trials-and-bgm` 반영 내역 & 검증 결과

- **전용 랭킹 제외 & 무한 시계탑 6종 성좌 시련층 개편 (`src/types/game.ts`, `src/engine/progression.ts`, `src/engine/combat.ts`, `src/components/StoryAndExamsTab.tsx`, `src/components/BattleStage.tsx`, `src/App.tsx`)**:
  - 유저 요청에 따라 인위적인 전용 랭킹/리더보드 UI는 일절 넣지 않고 순수 시계탑 전략·파밍 재미에 집중.
  - `1F~10F` 및 `20F`(Ch.4 연대기 보스)는 초심 졸업생 온보딩을 위해 기본 회랑으로 유지하고, `11F+`부터 6종 시련(`trial_chrono_accel`, `trial_reaction_prism`, `trial_mana_squall`, `trial_golden_jackpot`, `trial_weakness_seal`, `trial_astral_sanctuary`)이 순환 적용.
  - `30F, 40F, 50F...` 10층 단위 대시련 수호자는 진입 시 오리진 게이지 `50%` 공명으로 시작하며 `HP 50%` 이하에서 빙결 면역 **`🌟 성좌 초월 결계` (`isAstralCharge`)**를 전개하고, 수동 `[🌟 6차 오리진]`으로 완전 파쇄 가능!
  - 해금된 `5층 단위 체크포인트 직행` 선택 칩, 층별 약점·시련 브리핑 카드, 원탭 `✨ 층별 맞춤 덱`, **10층 단위 최초 돌파 보너스(`고대 주문서×2 · 별빛 결정×3 · 시계탑 태엽×3`)** 완비.
- **신규 Web Audio BGM 3트랙 추가 — 총 7트랙 & 2열 주크박스 (`src/engine/sound.ts`, `src/components/SettingsModal.tsx`, `src/App.tsx`, `src/index.css`)**:
  - 외부 음원 파일 추가 없이 3성부(주선율 첼레스타 + 대위 아르페지오 하프 + 저음 베이스/성당 패드) Web Audio Lookahead 스케줄러로 합성:
    1. **`abyss` (`🌌 심연의 시간회랑`)**: C# 단조 / E 장조 수정 오르골 녹턴 (`4-1 별빛 심연의 서고` · `4-2 시간의 틈새 회랑`)
    2. **`genesis` (`✨ 창세의 성좌제단`)**: F# 단조 → D/A 장조 천상 성당 찬가 (`4-3 창세의 성좌 제단` · Ch.5 심연 보스 3종 · 시계탑 `30F+` 10층 대시련 보스)
    3. **`tower_trial` (`⏳ 시계탑 성좌시련`)**: G 단조 / Bb 장조 경쾌한 태엽 크로노 왈츠 (무한 시계탑 등반 & 시련층)
- **수정된 코드·문서 파일 (11개, 신규 이미지 0개 — 기존 `432` WebP & `100` 화보 100% 보존)**:
  - `src/types/game.ts`, `src/engine/sound.ts`, `src/engine/progression.ts`, `src/engine/combat.ts`, `src/components/SettingsModal.tsx`, `src/components/StoryAndExamsTab.tsx`, `src/components/BattleStage.tsx`, `src/App.tsx`, `src/index.css`, `public/sw.js` (`lumia-academy-v5.4-static`), `scripts/audit_lumia_v3.mjs`, `HANDOFF.md`
- **검증 게이트 현황 (3종 모두 에러·경고 0건 PASS)**:
  ```bash
  node scripts/audit_lumia_v3.mjs   # 432개 WebP + 100장 화보 + 18보스 + 5,000틱 자동시전 0회 + 시계탑 6종 성좌 시련 & 30F 초월 대시련 수동 오리진 파쇄 + 7트랙 BGM 전수 검증 0 errors
  npm run lint                      # oxlint: 0 warnings, 0 errors (33 files)
  npm run build                     # tsc -b && vite build 성공 (dist/sw.js lumia-academy-v5.4-static 확인)
  ```

## 3-D. `v5.5-honors-and-seminars` 반영 내역 & 검증 결과

- **졸업생 심연·시계탑 신규 영구 업적 9종(`11 → 20종`) & 장착형 명예 칭호 배지 12종 (`src/data/titles.ts`, `src/data/quests.ts`, `src/components/QuestsModal.tsx`, `src/App.tsx`)**:
  - 신규 엔드게임 업적 9종: `성좌 대시련 돌파자(30F)`, `무한 시계탑의 지배자(50F)`, `영원 회랑의 초월자(75F)`, `창립자의 유산 계승자(Ch.5 완료)`, `4대 성좌 신수의 주인`, `창세 신화의 정장(5부위)`, `신화 세공의 극치(+10)`, `별빛 각인의 극의(SS등급)`, `루미아 대백과 완성(74종)`.
  - 장착형 명예 칭호 배지 12종(`🔥 캠퍼스 수호자` ~ `🌌 영원회랑 초월자` · `✨ 창립자의 계승자`): 업적 보상 수령 시 즉시 해금(미장착 상태면 자동 장착)되며, 과제·업적 모달의 `🎖️ 칭호` 탭 또는 상단 학생증 헤더의 칭호 배지를 터치해 언제든 교체 가능.
- **교실 7인 선생님 심연·시계탑 후일담 담화 21종 & 졸업생 특별 세미나(`Lv.0~5`) (`src/data/teachers.ts`, `src/components/ClassroomsTab.tsx`, `src/engine/progression.ts`, `src/engine/storage.ts`)**:
  - 졸업 후 교실 상단 배너에 `🌌 심연담` 대화 버튼이 활성화되며, 7인 선생님 각자의 시각에서 Ch.5 별빛 심연·창립자 루미아·성좌 각성 신수·무한 시계탑 시련을 이야기하는 후일담 담화 21종(1인당 3종) 수록.
  - 졸업 + 해당 선생님 호감도 `Lv.3+` 달성 시 학점·골드·심연/시계탑 재료를 투자해 영구 능력치를 얻는 **7인 특별 세미나(`Lv.0~5`)** 신설(리나 학점 보너스 `+4%p/Lv` & 생존력, 카일라 불꽃·치명피해, 세레나 얼음·6차 오리진 피해, 브람 대지·성좌 결박 피해, 제논 번개·오리진 충전 가속, 알베르트 보스·전속성 피해, 미리암 4원소 해골 연쇄·치명확률·MP 회복).
- **신규·수정된 코드·문서 파일 (신규 1개 + 수정 12개 = 패치 ZIP 총 `13개` 파일, 기존 `432` WebP & `100` 화보 100% 보존)**:
  - 신규 모듈: `src/data/titles.ts`
  - 수정 파일: `src/types/game.ts`, `src/data/quests.ts`, `src/data/teachers.ts`, `src/engine/storage.ts`, `src/engine/progression.ts`, `src/components/QuestsModal.tsx`, `src/components/ClassroomsTab.tsx`, `src/App.tsx`, `src/index.css`, `public/sw.js` (`lumia-academy-v5.5-static`), `scripts/audit_lumia_v3.mjs`, `HANDOFF.md`
- **검증 게이트 현황 (3종 모두 에러·경고 0건 PASS)**:
  ```bash
  node scripts/audit_lumia_v3.mjs   # 432개 WebP + 100장 화보 + 5,000틱 자동시전 0회 + 업적 20종/칭호 12종 오라 + 7인 후일담 21종/특강 Lv.0~5 & LUMIA3 무손실 왕복 0 errors
  npm run lint                      # oxlint: 0 warnings, 0 errors (34 files)
  npm run build                     # tsc -b && vite build 성공 (dist/sw.js lumia-academy-v5.5-static 확인)
  ```

## 3-E. `v5.6-visual-and-balance-polish` 반영 내역 & 검증 결과

- **신규 맵·몬스터 비주얼 일체감 리마스터 (`61`개 기존 경로 WebP 인플레이스 정밀 리마스터 + 전 구역 환경광 CSS 통합, 총 `432` WebP & `100` 화보 규격 100% 보존)**:
  - **배경 11종(`1280×720`) 흰 종이 테두리 풀블리드 제거 & `4-2`/`4-3` 바닥 원근 교정**:
    - `bg_coral_beach_cove.webp`, `bg_festival_lantern_street.webp`, `bg_astral_abyss_archive.webp`, `bg_temporal_rift_corridor.webp`, `bg_genesis_constellation_altar.webp`, `bg_autumn_festival.webp`, `bg_winter_hearth.webp`, `origin_domain_{fire,ice,earth,lightning}.webp` 외곽 수채화지 여백 완전 제거.
    - 다리 단면 아래 톱니 허공에 서 있던 `4-2 시간의 틈새 회랑`과 구름 계단 허공에 떠 있던 `4-3 창세의 성좌 제단` 하단을 2005 한국 RPG 세피아 수채화 석조 광장·황도 12궁 대리석 바닥으로 리마스터하여 `390×282` 아이폰 전장에서 주인공·펫·몬스터 발이 바닥에 정확히 안착(원본 마스터 2장 Google Drive `05_backgrounds` 백업 완료).
  - **신규 마물·보스·각성 신수 25종(`50` WebP) 알파 홀 투과·디프린징·접지선/체급 정규화**:
    - 미늘창·지팡이·다리 사이 닫힌 공간에 흰 종이 배경이 통째로 남아 있던 `mon_eternal_gear_sentinel`, `boss_lumia_founder_echo`, `mon_permafrost_colossus`, `mon_snow_gryphon`, `mon_shell_hermit`, `mon_candy_pumpkin`, `mon_sun_starfish` 내부 배경 포켓을 백자 갑주·흰 털·눈 결정 손상 없이 정밀 투과.
    - `v4.2` 지상형 마물 발밑의 스티커 같은 밝은 베이지 바닥 얼룩을 자연스럽게 페더링하고, 반투명 경계선의 하얀 종이 잔상(Fringe) 제거 및 `24f` 전 프레임 접지선(`botPad 0.043~0.062`)·체급(`0.84~0.91`) 일괄 정규화.
  - **15구역 맞춤 환경광 색온도 & 공중 부유 마물 소프트 그림자 (`src/components/BattleStage.tsx`, `src/index.css`)**:
    - `.stage-bg-layer`의 불필요한 블러(`0.45px`)를 제거해 배경과 캐릭터의 세피아 펜선 선명도를 일치시키고, `atmo-meadow`, `atmo-coastal`, `atmo-forest`, `atmo-lantern`, `atmo-frost`, `atmo-abyss`, `atmo-celestial` 색온도·바닥 반사광·그림자 톤을 연동. 부유형 마물(`FLOATING_ENEMY_IDS`)에는 부드러운 확산 그림자와 부유 호흡(`enemyFloatHover`) 적용.
- **`v5.0~v5.5` 졸업 후 엔드게임 전투·경제 밸런스 정밀 튜닝 (`src/data/monsters.ts`, `src/engine/combat.ts`, `src/engine/progression.ts`, `src/App.tsx`)**:
  - **심연 사냥터 `4-1 → 4-2 → 4-3` 체급·보상 차별화 및 주문서 수급 개선**:
    - `4-1`(`HP 192k~214k`, `EXP 5,600~6,050`, `1,960~2,140G`, 드롭률 `54%` / 주문서 `45%`) → `4-2`(`HP 425k~478k`, `EXP 10,800~11,600`, `3,620~3,900G`, 드롭률 `58%` / 주문서 `50%`) → `4-3`(`HP 850k~940k`, `EXP 18,500~19,800`, `6,200~6,650G`, 드롭률 `64%`) + 4학년 구역 상시 추가 `고대 주문서` 드롭률 `8% → 16%`(오프라인 `16킬 → 10킬당 1개`) 상향.
  - **Ch.5 오리진 카운터 보스 3종 & `🌟 성좌 초월 결계` 기믹 복원 + 상태이상 `%MaxHP` 상한 교정**:
    - `성좌 초월 결계`(`isAstralCharge`) 전개 중 주인공 마법·지팡이·동행 펫·지속 피해 경감을 `0.45× → 0.18×`(82% 경감, 피격 시 오리진 게이지 `+6.5` 공명 충전)로 강화하고, 수동 `[🌟 6차 오리진]` 파쇄 보너스를 `10% → 12% MaxHP`로 상향. Ch.5 보스 체급을 `크로노스 3.1M HP` · `레비아탄 5.4M HP` · `창립자 루미아 8.8M HP`로 조정.
    - 적 턴 시작 시 `화상(6%)`·`중독(7%)` 및 `열충격(5.5%/턴)`이 보호막과 초월 결계를 무시하고 수천만 HP 보스를 스펙 무관하게 녹이던 현상을 주인공 `MATK` 비례 상한 및 `applyDamageToEnemy` 경유로 교정(1~3학년 및 `1~25F` 체감 100% 동일 보존).
  - **무한 시계탑 `26F~100F` 단조 성장 곡선 & 심층 골드 보상 테이퍼링**:
    - `1F~25F` 스탯·보상 공식은 100% 그대로 보존하고, `26F+` 구간의 적 체력·공격·방어를 완만한 단조 지수 곡선으로 정비하여 `갓 졸업(Lv.60)` `~30~50F`, `심연 중반(Lv.84)` `~60~74F`, `최종 졸업(Lv.100 풀세팅)` `75F~85F+`(`ach_tower_75` 영구 업적 정상 달성)로 계단식 목표를 확립하며 심층 골드 폭발(`rewardScale` `26F+` `1.055^(F-25)`)을 건전하게 안정화.
- **수정된 파일 총 `69개` (코드·문서 `8개` + 리마스터 WebP `61개`)**:
  - 코드·문서(`8개`): `src/components/BattleStage.tsx`, `src/index.css`, `src/data/monsters.ts`, `src/engine/combat.ts`, `src/engine/progression.ts`, `src/App.tsx`, `public/sw.js` (`lumia-academy-v5.6-static`), `scripts/audit_lumia_v3.mjs`, `HANDOFF.md` (총 9개 텍스트 파일 + 61개 WebP = **패치 ZIP 총 `70개` 파일**)
- **검증 게이트 현황 (3종 모두 에러·경고 0건 PASS)**:
  ```bash
  node scripts/audit_lumia_v3.mjs   # 432개 WebP + 100장 화보 + 5,000틱 자동시전 0회 + 11종 풀블리드 배경/환경광 + 0.18x 초월 결계/MATK DoT 상한 + 시계탑 25~95F 단조 곡선 & 75F 격파 전수 검증 0 errors
  npm run lint                      # oxlint: 0 warnings, 0 errors (34 files)
  npm run build                     # tsc -b && vite build 성공 (dist/sw.js lumia-academy-v5.6-static 확인)
  ```

## 3-F. `v5.7-alchemy-relics-and-ex-bosses` 반영 내역 & 검증 결과

- **신규 2005 수채화 원화 7장 → 검증 WebP `22개` 추가 (참조 WebP `432 → 454개`, 수채화 화보 `100 → 103장`, 원본 마스터 7장 Google Drive `04_monsters` · `06_icon_sheets` 백업 완료)**:
  - 히든 EX 환상 보스 3종(`720×960` 화보 3장 + `440×440` 투명 정지화 3장 + `1680×1120` 24f 시트 3장 = `9` WebP): `boss_mirror_archmage` (`환영 대마도사 아스텔`), `boss_marionette_queen` (`태엽 인형극 여왕 코펠리아`), `boss_abyssal_glacier_wyrm` (`만년빙하의 심연 성좌백룡 베르글라`) — `v5.6` 내부 흰 구멍 투과 및 외곽 수채화 발광 흰 종이 성분 분리(Un-mixing) 적용.
  - 신규 연금 정수 & 창립 성유물 12종 아이콘(`160×160` 투명 RGBA WebP `13`장): `mat_relic_dust` (`성유물 정수 가루`) + `relic_fire_{chalice,compass,feather}`, `relic_ice_{hourglass,mirror,bell}`, `relic_earth_{seed,scale,tablet}`, `relic_lightning_{pocketwatch,astrolabe,tuningfork}`.
- **마도 연금술 공방 & 『루미아 창립 성유물 12종』 수집 도감 (`src/data/relics.ts`, `src/components/DeckAndGearTab.tsx`, `src/components/CodexTab.tsx`, `src/engine/progression.ts`, `src/engine/storage.ts`, `src/App.tsx`)**:
  - `마법/펫` 탭 내 5번째 서브탭 **`⚗️ 연금·유물`** 신설(및 `도감 → 내 기록` 탭에 성유물 복원 요약 카드 연동).
  - 하위 재료(`약초·수정·룬 파편·달빛 이슬`)와 상급 재료를 순환시키는 **연금 변환 레시피 7종(`×1 / ×5 / ×10` 일괄 연성)** 및 3~4학년 사냥·오프라인 보상·시계탑 5층/10층 수호자·보스 토벌에서 **`성유물 정수 가루`** 드롭 연동.
  - 4대 창립 학파별 3종씩 총 **12종 창립 성유물(`Lv.1~5`)** 복원·공명 성장 + 학파별 3종 복원 세트 효과 4종(`홍련 태양의 맹약` · `만년 빙하의 정적` · `세계수 신록의 축복` · `천공 태엽의 맥동`) + 12종 전종 복원 시 **`🌟 창립자 루미아의 12성유물 대공명`(`마력 +10% · 전 속성 +8% · 보스 피해 +8% · 6차 오리진 +10%`)** 영구 발동 (`LUMIA3` 세이브 코드 무손실 왕복).
- **히든 EX 환상 보스 토벌전 3종 (`EX-2 ~ EX-4`, `src/data/monsters.ts`, `src/data/stories.ts`, `src/engine/combat.ts`, `src/components/ExamTipModal.tsx`, `src/components/BattleStage.tsx`)**:
  - **`EX-2 거울 서고의 환영 대마도사 아스텔`** (`2학년 수료 ep_2_4` 후 해금): 3턴마다 `🪞 환영 수경 반전`으로 거울 장벽 전개 및 `❄️얼음 ↔ ⚡번개` 속성 실시간 전환 + `HP 50%` 이하 `수경 프리즘 대폭발` 2턴 차징(`❄️빙결·🌟오리진` 캔슬).
  - **`EX-3 황혼 축제의 태엽 인형극 여왕 코펠리아`** (`졸업 ep_3_5` 후 해금): 3턴마다 `🧵 황금 태엽실 구속 왈츠`(둔화·공격 약화·자신 신속) + `HP 52%` 이하 `종막의 그랑 피날레` 2턴 차징(`❄️빙결·🌟오리진` 캔슬).
  - **`EX-4 만년빙하의 심연 성좌백룡 베르글라`** (`Ch.5 ep_5_2` 크로노스 토벌 후 해금): 개전 시 오리진 게이지 `65%` 공명, `HP 58%·26%` 두 차례에 걸쳐 빙결 면역 & 일반 피해 `82%` 경감 **`🌟 절대영도 초월 결계`(`isAstralCharge`)** 전개 — 수동 `[🌟 6차 오리진]` 파쇄 카운터 레이드!
- **신규·수정된 파일 총 `38개` (신규 모듈 `1개` + 수정 코드·문서 `15개` + 신규 WebP `22개`)**:
  - 신규 모듈: `src/data/relics.ts`
  - 수정 코드·문서: `src/types/game.ts`, `src/data/monsters.ts`, `src/data/stories.ts`, `src/engine/storage.ts`, `src/engine/progression.ts`, `src/engine/combat.ts`, `src/components/BattleStage.tsx`, `src/components/ExamTipModal.tsx`, `src/components/StoryAndExamsTab.tsx`, `src/components/DeckAndGearTab.tsx`, `src/components/CodexTab.tsx`, `src/App.tsx`, `src/index.css`, `public/sw.js` (`lumia-academy-v5.7-static`), `scripts/audit_lumia_v3.mjs`, `HANDOFF.md`
- **검증 게이트 현황 (3종 모두 에러·경고 0건 PASS)**:
  ```bash
  node scripts/audit_lumia_v3.mjs   # 454개 WebP + 103장 화보 + 21보스 + 61스토리 + 5,000틱 자동시전 0회 + 연금 7종/12성유물 대공명 & LUMIA3 + EX-2~EX-4 기믹/격파 전수 검증 0 errors
  npm run lint                      # oxlint: 0 warnings, 0 errors (35 files)
  npm run build                     # tsc -b && vite build 성공 (dist/sw.js lumia-academy-v5.7-static 확인)
  ```

## 3-G. `v5.8-gold-economy-and-furnace` 반영 내역 & 검증 결과

- **학점 수식 100% 유지 & 순수 골드 전용 성장처 『🪙 황금 성좌 마력로』 3트랙 신설 (`src/data/furnace.ts`, `src/components/DeckAndGearTab.tsx`, `src/engine/progression.ts`, `src/engine/storage.ts`, `src/App.tsx`)**:
  - 학점이나 재료 병목 때문에 수백만~수천만 골드가 지갑에 쌓이기만 하던 문제를 해결하기 위해, 졸업(`ep_3_5`) 즉시 `장비` 및 `연금·유물` 탭 상단에 개방되는 **학점 0 · 재료 0 · 순수 골드 100% 영구 성장로 3트랙(`Lv.0~100`)** 도입(`+1 / +5 / 최대` 일괄 단련 지원):
    1. **`🔥 태양금 마력 증류로` (`solar`)**: 레벨당 `마력 +18 · 치명타 피해 +2%p` + `10단위 돌파마다 전 속성 피해 +3%`
    2. **`🛡️ 성광 금강 결계로` (`aegis`)**: 레벨당 `최대 HP +140 · 방어력 +10` + `10단위 돌파마다 최대 MP +25 · 치명타 확률 +1%p`
    3. **`⏳ 황금 시침 공명로` (`chrono`)**: 레벨당 `보스 피해 +1.5% · 6차 오리진 피해 +2% · 속도 +2` + `10단위 돌파마다 오리진 충전 +2% · 성좌 결박 피해 +2%`
  - `35,000G`(`Lv.1`)에서 시작해 기하급수(`1.08^Lv`)로 증가하여 수십만~수억 골드까지 언제든 쾌적하게 영구 전투력으로 전환 가능 (`LUMIA3` 세이브 코드 무손실 왕복).
- **잡화점 `×1 / ×10 / ×50` 대량 매입 & 졸업생 『👑 황실 고액 특선 매대』 신설 (`src/engine/progression.ts`, `src/components/DeckAndGearTab.tsx`, `src/App.tsx`)**:
  - 1~2학년 초반 채집물 단가(`75G / 95G / 260G / 340G`)는 신입생 친화적으로 보존하면서 상급 재료 단가를 심연 경제와 맞췄고, 구매 버튼을 **`×1 / ×10 / ×50`**으로 확장.
  - 졸업생에게는 **`성유물 정수 가루`(`24,000G`, `×1 / ×5 / ×20`)**와 **`별빛 펫 비스킷`(`1,800G`, `×10 / ×50`)**을 순수 골드로 대량 직구하는 황실 특선 매대 개방.
- **『🪙 황금 대체 별빛 각인』 지원 & 엔드게임 골드 물가 현실화 (`src/data/engravings.ts`, `src/data/gear.ts`, `src/data/relics.ts`)**:
  - 장비 3줄 `별빛 각인` 하단에 재료 각인 버튼과 나란히 **`🪙 황금각인` 버튼(재료·주문서 소모 0, 순수 골드 신화 기준 `0잠금 85,000G / 1잠금 210,000G / 2잠금 480,000G`)**을 추가하여 재료가 바닥나도 남는 골드로 `SS` 각인 파밍 지속 가능.
  - 4학년 심연 신화 장비 제작·신화 세공(`+6~+10`)·시계탑 성물 연성·창립 성유물 고단계(`Lv.2~5`) 공명의 골드 요구량을 심연 사냥터 수입 스케일에 맞게 현실화(학점 및 재료 요구 수량은 100% 기존 유지).
- **신규·수정된 파일 총 `13개` (신규 모듈 `1개` + 수정 코드·문서 `12개`, 기존 `454` WebP & `103` 화보 100% 보존)**:
  - 신규 모듈: `src/data/furnace.ts`
  - 수정 파일: `src/types/game.ts`, `src/data/engravings.ts`, `src/data/gear.ts`, `src/data/relics.ts`, `src/engine/storage.ts`, `src/engine/progression.ts`, `src/components/DeckAndGearTab.tsx`, `src/App.tsx`, `src/index.css`, `public/sw.js` (`lumia-academy-v5.8-static`), `scripts/audit_lumia_v3.mjs`, `HANDOFF.md`
- **검증 게이트 현황 (3종 모두 에러·경고 0건 PASS)**:
  ```bash
  node scripts/audit_lumia_v3.mjs   # 454개 WebP + 103장 화보 + 1~12섹션 전수 감사(황금 성좌 마력로 3트랙/무재료 일괄단련/LUMIA3 + 황실 매대 + 황금 대체 각인) 0 errors
  npm run lint                      # oxlint: 0 warnings, 0 errors (36 files)
  npm run build                     # tsc -b && vite build 성공 (dist/sw.js lumia-academy-v5.8-static 확인)
  ```

## 4. 로컬 GitHub 저장소 배포 (`git push`)

```bash
cd /home/antigravity/elenia2707-ux/lumia-magic-academy
unzip -o /path/to/lumia_v5.8_gold_economy_and_furnace_patch.zip -d .
node scripts/audit_lumia_v3.mjs && npm run lint && npm run build
git add -A
git commit -m "feat(v5.8): add pure-gold astral mana furnace, bulk/royal gold boutique & pure-gold starlight engraving"
git tag v5.8-gold-economy-and-furnace
git push origin main --tags
```

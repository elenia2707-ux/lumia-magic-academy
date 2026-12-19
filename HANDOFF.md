# 《마법학교 루미아 (Lumia Magic Academy)》 프로젝트 인수인계서 (HANDOFF)

- **작성일**: 2026-12-19 (KST)
- **최신 버전**: **`v4.2-world-and-pacing`** (신규 사냥터 4곳·총 13구역 + 2005 수채화 신규 마물 12종·총 65종/화보 87종 + `Lv.18/38/60 졸업 · 만렙 Lv.100` 학사 진도 리밸런싱) / 이전 `v4.1` (`62bb2e4`) (메이플식 액티브 스킬 코어 `Lv.1~50` `%` 강화 + 2005 수채화 패시브 마법 6종 + 재화 소모처 & 사계절 학사 53편·화보 75종 완성본)
- **라이브 플레이 URL (iPhone PWA)**: https://elenia2707-ux.github.io/lumia-magic-academy/
- **GitHub 리포지토리**: https://github.com/elenia2707-ux/lumia-magic-academy
- **Google Drive 루트 (`MagicSchool_Assets`)**: https://drive.google.com/drive/folders/1p1z7r8uMcvMgXyo3YhfadVKuW4V5yRiw
- **기술 스택**: React 19 · TypeScript 5 · Vite 8 · `lucide-react` · `oxlint` (외부 게임 엔진/오디오/SW 라이브러리 0개 — 표준 Web API `Canvas`, `Web Audio`, `IndexedDB`, `Service Worker`로 경량 구현)

---

## 1. 지금까지 작업한 내역 (v1.0 → v4.2)

### 핵심 컨셉 & 불변 아트/UX 원칙
- **장르**: 2000년대 마법학교 아스티넬·아르피아 감성의 **완전 세팅형 방치 RPG (방치 90% · 전략 세팅 10%)**
- **화풍**: 2004~2007년 한국 온라인 RPG 설정집 수채화 원화풍 (가느다란 세피아 연필선 + 투명 수채화 워시)
- **엄수 규격**:
  - 모든 전투 캐릭터·펫·몬스터·보스·VFX는 **순수 투명 RGBA 24프레임(`6×4`) WebP 시트** (검은 박스·마법진 금지)
  - 모든 도감 설정집 원화 플레이트는 **`720×960` (3:4 세로) 고화질 WebP** (`public/assets/artbook/*.webp`, 원본 `1500×2000` JPEG는 Google Drive 100% 백업)
  - **화면 흔들림(Screen Shake) 절대 OFF** (모바일 멀미 방지)
  - 입력창 `font-size >= 16px` (iOS Safari 자동 확대 방지)
  - 세이브 하위 호환 100% (`LUMIA1:` / `LUMIA2:` / `LUMIA3:` + `localStorage` & `IndexedDB` 이중 백업)

### 버전별 개발 타임라인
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

| **`v4.2-world-and-pacing`** | `v4.2` | **월드 대확장(사냥터 `9→13곳` · 몬스터 `53→65종` · 화보 `75→87종` · WebP `326→366종`) & 학사 진도 리밸런싱**: ① 신맵 4곳(`1-4 산호초 해변 동굴` · `2-4 별빛 학원제 야경 거리` · `3-4 눈보라 시계탑 외벽` · 졸업생 전용 `4-1 별빛 심연의 서고`) 및 전용 2005 수채화 마물 12종(원화·화보·투명 정지·24f 시트 40개 WebP) 추가, ② 학년 수료/졸업 목표 레벨을 `Lv.18 / Lv.38 / Lv.60`(만렙 `Lv.100`)으로 확장하고 경험치 곡선 상향, 필수 사냥 수 현실화(`1,200+마리`), 전공 교실 수업 최소 이수 레벨(`Lv.7 / 16 / 26`) 시험 게이트 신설, 기존 진급/졸업 세이브 학년 하한 레벨 자동 보정(`pacingV42Migrated`) |

### 현재 구현된 전체 콘텐츠 규모 (`v4.2` 기준)
- **탐험 구역**: 총 **13곳** (1학년 4 · 2학년 4 · 3학년 4 · **졸업생 심연 1**)  + **무한 시계탑**(졸업 후 해금)
- **몬스터 도감**: 총 **65종** (일반 몬스터 50종 + 보스/중간보스 15종, **전종 100% 원화 화보 & 보스 15/15 컷인 완비**)
- **수채화 원화 화보 (`artbook`)**: 총 **87종 100% 완성** (보스/중간보스 15종 + 일반 마물 50종 + 파트너 펫 12종 + 주인공 1~3학년 성장 3종 + 7인 선생님 7종 — Google Drive `1500×2000` 원본 백업 & 인게임 `720×960` WebP 탑재 완료)
- **액티브 마법 & 패시브 마법학**: 액티브 **24종**(`Lv.1~50` 스킬 코어, `+5%/Lv` & 10·20·30·50 돌파 보너스) + 상시 발동 **패시브 마법 6종**(`마력 증폭`·`생명력 단련`·`예리한 마안`·`마력 순환 호흡`·`거수 토벌학`·`초월 영창 가속`)
- **파트너 펫**: **12종** (4속성 × 1·2·3학년, 메인+서브 2마리 동행·원소 공명·전종 수채화 화보 + **펫 교감 유대 Lv.1~5 영구 도감 능력치 & 동행 스킬/패시브 최대 +20% 증폭**)
- **장비**: **26종** (마력 세공 `+1~+5`, 졸업생 신화 세공 `+6~+10`)
- **스토리 & 보스전**: **53편** (메인 사계절 학사 캘린더 **28편** + **Ch.4 졸업 후 외전·무한 시계탑 연대기 5편** + **7인 선생님 호감도 인연 스토리 7편** + 일상 사이드/중간보스 토벌/EX 보스전 13편)
- **일일 과제 / 업적**: 일일 과제 4종 + 영구 업적 11종
- **검증된 WebP 에셋**: 총 **366종** (`scripts/audit_lumia_v3.mjs` 전수 통과, 에러 0건)

---

## 2. 폴더 구조

### 리포지토리 구조 (`/home/antigravity/elenia2707-ux/lumia-magic-academy`)
```text
lumia-magic-academy/
├── HANDOFF.md                      # 본 통합 인수인계 문서 (v3.6 최신)
├── 00_LUMIA_v2_HANDOFF.md          # v2.0 개발 기록 아카이브
├── 00_LUMIA_v3_HANDOFF.md          # v3.0 개발 기록 아카이브
├── 00_LUMIA_v3_2_RELEASE_NOTES.md  # v3.2 핫픽스 릴리즈 노트
├── package.json / vite.config.ts   # Vite 8 + SW 프리캐시(지연 로딩 청크 포함) 자동 주입 플러그인
├── public/
│   ├── manifest.webmanifest        # iOS/PWA 매니페스트
│   ├── sw.js                       # Stale-While-Revalidate SW (lumia-academy-v4.2-static)
│   └── assets/                     # 총 366개 검증 WebP 에셋
│       ├── artbook/       (87개)   # 전 캐릭터·펫·마물·보스 수채화 화보 플레이트 (720×960)
│       ├── backgrounds/   (18개)   # 캠퍼스/교실 + 1~3학년 던전 배경 9종
│       ├── hero/          (25개)   # 1~3학년 4속성 정지 일러스트 + 24f 시전 시트(1920×1120)
│       ├── icons/         (67개)   # 액티브 마법(24) + 패시브 수채화 아이콘(6) + 장비/재료(37)
│       ├── monsters/      (130개)   # 49종 몬스터·보스 정지(.webp) + 24f 시트(1320×880 / 1680×1120)
│       ├── pets/          (24개)   # 12종 펫 정지 + 24f 시트(1080×720)
│       ├── teachers/       (7개)   # 7인 선생님 스탠딩 일러스트
│       └── vfx/           (12개)   # 4속성 × Tier 1~3 24f 마법 이펙트 시트(1440×960)
├── scripts/
│   ├── audit_lumia_v3.mjs          # ★ 전수 자동 감사(305개 에셋·71개 화보/경제/세이브/전투 시뮬/회귀)
│   ├── audit_lumia_v2.mjs          # v2 레거시 감사 스크립트
│   └── process_assets.py           # 수채화 종이 배경 투명 RGBA 제거 & 24f 시트 유틸
└── src/
    ├── main.tsx                    # React 엔트리 + SW 등록
    ├── App.tsx                     # 메인 루프, 오프라인 정산, 스마트 덱, React.lazy 탭/모달 코드 스플리팅
    ├── index.css                   # 양피지·황동 판타지 UI, 24f 스테이지, 컷인·액자 갤러리·화보 CSS
    ├── types/game.ts               # Save v3, BattleState, Monster/Spell/Pet/Teacher/Story 타입 정의
    ├── data/
    │   ├── elements.ts             # 4속성 상성 순환 & 상태이상(해골 4종 포함) 메타
    │   ├── gear.ts                 # 1~3학년 장비 26종
    │   ├── monsters.ts             # 재료 8종, 구역 9곳, 몬스터·보스 49종(화보 49종 100% 연동)
    │   ├── pets.ts                 # 1~3학년 파트너 펫 12종(화보 12종 100% 연동)
    │   ├── quests.ts               # 일일 과제 4종 & 영구 업적 11종
    │   ├── spells.ts               # 4속성 마법 24종 (Tier 1~3)
    │   ├── stories.ts              # 메인·사이드·중간보스·EX 스토리 30편
    │   └── teachers.ts             # 7인 선생님 데이터·졸업 편지/추신 & 화보 7종 100% 연동
    ├── engine/
    │   ├── assets.ts               # 주인공(성장 화보 3종 포함)/펫/몬스터/VFX 에셋 경로 중앙 헬퍼
    │   ├── combat.ts               # ATB 전투, 해골 연쇄, 보스 페이즈/패턴, AI 자동 시전
    │   ├── progression.ts          # 스탯/공명, 수업 곡선/부전공 가속, 오프라인 정산, 시계탑, 스마트 덱
    │   ├── sound.ts                # Web Audio Lookahead BGM 스케줄러(멀티 테마) & SFX
    │   └── storage.ts              # localStorage + IndexedDB 미러링, v1/v2→v3 마이그레이션, LUMIA3 코덱
    └── components/
        ├── BattleStage.tsx         # 24f 캔버스 스프라이트, 보스 11/11 전종 2.3초 원화 컷인, 빠른 구역 전환
        ├── BattleCanvasFx.tsx      # 60fps 파티클·환경광 레이어 (일시정지 시 루프 정지)
        ├── ClassroomsTab.tsx       # [Lazy] 4속성 교실 수업, 심화 자율 연구, 주문서 해독, 선생님 선물
        ├── CodexTab.tsx            # [Lazy] 마물/마법·펫/🎨 화보 액자 갤러리(71종)/학생 기록·졸업 편지함
        ├── DeckAndGearTab.tsx      # [Lazy] 마법 덱 4슬롯(조건부 AI), 프리셋 3종, 펫 2슬롯, 장비 제작/세공
        ├── DialogueModal.tsx       # [Lazy] 비주얼 노벨 대화창 (한 손 건너뛰기 오터치 방지)
        ├── ExamTipModal.tsx        # [Lazy] 시험 실패 시 리나 선생님 공략 노트 + 원터치 약점 재도전
        ├── OfflineRewardModal.tsx  # [Lazy] 오프라인 방치 정산 모달
        ├── QuestsModal.tsx         # [Lazy] 일일 과제 & 영구 업적 수령 모달
        ├── SettingsModal.tsx       # [Lazy] 이름 변경, BGM 주크박스/볼륨, 세이브 코드 백업/복원
        └── StoryAndExamsTab.tsx    # [Lazy] 메인/사이드/중간보스/EX 스토리, 모의전, 무한 시계탑 진입
```

### Google Drive 폴더 구조 (`MagicSchool_Assets`)
- `00_style_ref` (`1CDZE5UFXaZm65I7Iu9FjyggBLk74fsz1`): 화풍 레퍼런스
- `01_hero` (`1km4_WV2QZuTxqHxt2c1FkpMnXZKKS7gR`): 주인공 1~3학년 성장 수채화 원본 3종 (`hero_grade1~3_original.jpg`)
- `02_teachers` (`14tcIhEaBT7iGhiEmv-UTKDsT669QVQ_y`): 7인 선생님 수채화 원본 7종 (`teacher_*_original.jpg`)
- `03_pets` (`1w-Dat51gaOyWBgw1RGMAj7AppLw9l4zV`): 1~3학년 파트너 펫 수채화 원본 12종 (`pet_*_original.jpg`)
- `04_monsters` (`17x7-mN3C6urdhQ3iAoVjtRvxcUyfRCBs`): 몬스터·보스 49종 수채화 원본 JPEG 100% 완비 (`v3.3~v3.5` 12장 + `v3.6` 신규 37장 = 총 49장)
- `05_backgrounds` (`1lQmum7w1PCjHOE6pHgXUXlm-3cfIDlpL`): 배경 원화
- `06_icon_sheets` (`19HHDZ6kspjfwdZ1j7WFQIndHQPCKDtTE`): 아이콘 시트
- `07_docs_and_code` (`19MypmXqN3KQKpSfaIZzbvLAPmSUYIsg6`): `HANDOFF.md`, `01_Lumia_Design_and_Story_Docs.txt`(`v3.6`), `02_Lumia_Full_Source_Code.txt`(`v3.6`), `lumia_v3.6_artbook_100pct_patch.zip` 및 `v3.1`/`v3.5` 아카이브

---

## 3. `v4.2-world-and-pacing` 반영 내역 & 검증 결과

- **수정·추가된 파일 목록 (`lumia_v4.2_world_and_pacing_patch.zip` 수록 — 총 52개 파일: 신규 WebP 40개 + 코드·문서 12개)**:
  - **신규 수채화 사냥터 배경 4종 (`1280×720` WebP)**: `public/assets/backgrounds/bg_{coral_beach_cove,festival_lantern_street,blizzard_spire_wall,astral_abyss_archive}.webp`
  - **신규 2005 수채화 마물 12종 (`720×960` 화보 12개 + `440×440` 투명 정지 12개 + `1320×880` 24f 시트 12개 = 36개 WebP)**: `mon_{shell_hermit,coral_jelly,sun_starfish,lantern_kitsune,clockwork_jester,candy_pumpkin,rime_gargoyle,snow_gryphon,permafrost_colossus,abyssal_grimoire,void_prism_golem,eternal_gear_sentinel}` (Google Drive `04_monsters` `1500×2000` 원본 12종 & `05_backgrounds` 원본 4종 백업 완료)
  - **진도·경험치·학사 게이트 리밸런싱**: `src/data/monsters.ts` (13구역 & 65마물 스탯 리스케일링), `src/data/stories.ts` (본편 28편 사계절 필수 동선 연결, 구역 토벌 수 현실화 및 `requiresMaxLessonLv` 학사 게이트), `src/engine/progression.ts` (`MAX_HERO_LEVEL = 100`, 경험치 곡선 개편, 시계탑 18종 일반 풀 확장), `src/engine/storage.ts` (`pacingV42Migrated` 기존 진급/졸업 세이브 안전 레벨 보정), `src/components/{BattleCanvasFx,CodexTab,StoryAndExamsTab}.tsx`, `src/App.tsx`, `src/types/game.ts`, `public/sw.js` (`lumia-academy-v4.2-static`), `scripts/audit_lumia_v3.mjs` (Section `5H` 추가)
- **검증 게이트 현황 (3종 모두 PASS)**:
  ```bash
  node scripts/audit_lumia_v3.mjs   # 366개 WebP(화보 87종) + 13구역 + 65마물 + 15보스 시뮬 + Section 5H 0 errors
  npm run lint                      # oxlint: 0 warnings, 0 errors (32 files)
  npm run build                     # tsc -b && vite build 성공 (dist/sw.js lumia-academy-v4.2-static 확인)
  ```

---

## 4. 로컬 GitHub 저장소 배포 (`git push`)

```bash
cd /home/antigravity/elenia2707-ux/lumia-magic-academy
unzip -o /path/to/lumia_v4.2_world_and_pacing_patch.zip -d .
node scripts/audit_lumia_v3.mjs && npm run lint && npm run build
git add -A
git commit -m "feat(v4.2): add 4 new zones & 12 watercolor monsters, rebalance Lv.60 graduation & Lv.100 cap"
git tag v4.2-world-and-pacing
git push origin main --tags
```

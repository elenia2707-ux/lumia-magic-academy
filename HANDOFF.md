# 《마법학교 루미아 (Lumia Magic Academy)》 프로젝트 인수인계서 (HANDOFF)

- **작성일**: 2026-12-19 (KST)
- **최신 배포 버전**: **`v3.5-midboss-artbook`** (커밋 `fd45383`, 브랜치 `main`)
- **라이브 플레이 URL (iPhone PWA)**: https://elenia2707-ux.github.io/lumia-magic-academy/
- **GitHub 리포지토리**: https://github.com/elenia2707-ux/lumia-magic-academy
- **Google Drive 루트 (`MagicSchool_Assets`)**: https://drive.google.com/drive/folders/1p1z7r8uMcvMgXyo3YhfadVKuW4V5yRiw
- **기술 스택**: React 19 · TypeScript 5 · Vite 8 · `lucide-react` · `oxlint` (외부 게임 엔진/오디오/SW 라이브러리 0개 — 표준 Web API `Canvas`, `Web Audio`, `IndexedDB`, `Service Worker`로 경량 구현)

---

## 1. 지금까지 작업한 내역 (v1.0 → v3.5)

### 핵심 컨셉 & 불변 아트/UX 원칙
- **장르**: 2000년대 마법학교 아스티넬·아르피아 감성의 **완전 세팅형 방치 RPG (방치 90% · 전략 세팅 10%)**
- **화풍**: 2004~2007년 한국 온라인 RPG 설정집 수채화 원화풍 (가느다란 세피아 연필선 + 투명 수채화 워시)
- **엄수 규격**:
  - 모든 전투 캐릭터·펫·몬스터·보스·VFX는 **순수 투명 RGBA 24프레임(`6×4`) WebP 시트** (검은 박스·마법진 금지)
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
| **`v3.5-midboss-artbook`** | `fd45383` | 신규 수채화 중간보스 3종 추가: **수정 슬라임 킹**(`Mid 1-B`), **성좌 혜성 비룡**(`Mid 3-A` & 시계탑), **시계탑의 시간 사냥개**(`Mid 3-B` & 시계탑) — 전용 3턴 패턴·특별 토벌 스토리·공략 팁·24f 시트·보스 컷인·도감 화보 완비 |

### 현재 구현된 전체 콘텐츠 규모 (`v3.5` 기준)
- **탐험 구역**: 9곳 (1학년 3 · 2학년 3 · 3학년 3) + **무한 시계탑**(졸업 후 해금)
- **몬스터 도감**: 총 **49종** (일반 몬스터 38종 + 보스/중간보스 11종)
- **수채화 원화 화보 (`artbook`)**: 총 **12종** (보스/중간보스 10종 + 신규 1학년 몬스터 2종, 구글 드라이브 원본 백업 완료)
- **마법**: **24종** (4속성 × Tier-1 4종 / Tier-2 1종 / Tier-3 궁극 1종, Lv.1~3 승급)
- **파트너 펫**: **12종** (4속성 × 1·2·3학년, 2학년부터 메인+서브 2마리 동행 및 원소 공명)
- **장비**: **26종** (마력 세공 `+1~+5`, 졸업생 신화 세공 `+6~+10`)
- **스토리 & 보스전**: **30편** (메인 17편 + 사이드/중간보스 토벌/EX 보스전 13편)
- **일일 과제 / 업적**: 일일 과제 4종 + 영구 업적 11종
- **검증된 WebP 에셋**: 총 **246종** (`scripts/audit_lumia_v3.mjs` 전수 통과)

---

## 2. 폴더 구조

### 리포지토리 구조 (`/home/antigravity/elenia2707-ux/lumia-magic-academy`)
```text
lumia-magic-academy/
├── HANDOFF.md                      # 본 통합 인수인계 문서 (v3.5 최신)
├── 00_LUMIA_v2_HANDOFF.md          # v2.0 개발 기록 아카이브
├── 00_LUMIA_v3_HANDOFF.md          # v3.0 개발 기록 아카이브
├── 00_LUMIA_v3_2_RELEASE_NOTES.md  # v3.2 핫픽스 릴리즈 노트
├── package.json / vite.config.ts   # Vite 8 + SW 프리캐시 자동 주입 플러그인
├── public/
│   ├── manifest.webmanifest        # iOS/PWA 매니페스트
│   ├── sw.js                       # Stale-While-Revalidate SW (lumia-academy-v3.5-static)
│   └── assets/                     # 총 246개 검증 WebP 에셋
│       ├── artbook/       (12개)   # 원본 수채화 고해상도 화보 플레이트 (720px)
│       ├── backgrounds/   (11개)   # 캠퍼스/교실 + 1~3학년 던전 배경 9종
│       ├── hero/          (25개)   # 1~3학년 4속성 정지 일러스트 + 24f 시전 시트(1920×1120)
│       ├── icons/         (61개)   # 마법 아이콘(24) + 장비/재료 아이콘(37)
│       ├── monsters/      (98개)   # 49종 몬스터·보스 정지(.webp) + 24f 시트(1320×880 / 1680×1120)
│       ├── pets/          (24개)   # 12종 펫 정지 + 24f 시트(1080×720)
│       ├── teachers/       (7개)   # 7인 선생님 스탠딩 일러스트
│       └── vfx/           (12개)   # 4속성 × Tier 1~3 24f 마법 이펙트 시트(1440×960)
├── scripts/
│   ├── audit_lumia_v3.mjs          # ★ 전수 자동 감사(에셋/경제/세이브/전투 시뮬레이션/회귀)
│   ├── audit_lumia_v2.mjs          # v2 레거시 감사 스크립트
│   └── process_assets.py           # 수채화 종이 배경 투명 RGBA 제거 & 24f 시트 유틸
└── src/
    ├── main.tsx                    # React 엔트리 + SW 등록
    ├── App.tsx                     # 메인 게임 루프, 오프라인 정산, 스마트 덱, 모달 오케스트레이션
    ├── index.css                   # 양피지·황동 판타지 UI, 24f 스테이지, 컷인·화보 CSS
    ├── types/game.ts               # Save v3, BattleState, Monster/Spell/Pet/Story 타입 정의
    ├── data/
    │   ├── elements.ts             # 4속성 상성 순환 & 상태이상(해골 4종 포함) 메타
    │   ├── gear.ts                 # 1~3학년 장비 26종
    │   ├── monsters.ts             # 재료 8종, 구역 9곳, 몬스터·보스 49종(화보 12종 포함)
    │   ├── pets.ts                 # 1~3학년 파트너 펫 12종
    │   ├── quests.ts               # 일일 과제 4종 & 영구 업적 11종
    │   ├── spells.ts               # 4속성 마법 24종 (Tier 1~3)
    │   ├── stories.ts              # 메인·사이드·중간보스·EX 스토리 30편
    │   └── teachers.ts             # 7인 선생님 데이터 & 졸업 편지/추신
    ├── engine/
    │   ├── assets.ts               # 주인공/펫/몬스터/VFX 에셋 경로 중앙 헬퍼
    │   ├── combat.ts               # ATB 전투, 해골 연쇄, 보스 페이즈/패턴, AI 자동 시전
    │   ├── progression.ts          # 스탯/공명, 수업 곡선/부전공 가속, 오프라인 정산, 시계탑, 스마트 덱
    │   ├── sound.ts                # Web Audio Lookahead BGM 스케줄러(멀티 테마) & SFX
    │   └── storage.ts              # localStorage + IndexedDB 미러링, v1/v2→v3 마이그레이션, LUMIA3 코덱
    └── components/
        ├── BattleStage.tsx         # 24f 캔버스 스프라이트, 2.3초 보스 원화 컷인, 빠른 구역 전환
        ├── BattleCanvasFx.tsx      # 60fps 파티클·환경광 레이어 (일시정지 시 루프 정지)
        ├── ClassroomsTab.tsx       # 4속성 교실 수업, 심화 자율 연구, 주문서 해독, 선생님 선물
        ├── CodexTab.tsx            # 몬스터/마법·펫 도감, 🎨 원화 화보 라이트박스, 옷장, 졸업 편지함
        ├── DeckAndGearTab.tsx      # 마법 덱 4슬롯(조건부 AI), 프리셋 3종, 펫 2슬롯, 장비 제작/세공
        ├── DialogueModal.tsx       # 비주얼 노벨 대화창 (한 손 건너뛰기 오터치 방지)
        ├── ExamTipModal.tsx        # 시험 실패 시 리나 선생님 공략 노트 + 원터치 약점 재도전
        ├── OfflineRewardModal.tsx  # 오프라인 방치 정산 모달
        ├── QuestsModal.tsx         # 일일 과제 & 영구 업적 수령 모달
        ├── SettingsModal.tsx       # 이름 변경, BGM 주크박스/볼륨, 세이브 코드 백업/복원
        └── StoryAndExamsTab.tsx    # 메인/사이드/중간보스/EX 스토리, 모의전, 무한 시계탑 진입
```

### Google Drive 폴더 구조 (`MagicSchool_Assets`)
- `00_style_ref` (`1CDZE5UFXaZm65I7Iu9FjyggBLk74fsz1`): 화풍 레퍼런스
- `01_hero` (`1km4_WV2QZuTxqHxt2c1FkpMnXZKKS7gR`): 주인공 원화
- `02_teachers` (`14tcIhEaBT7iGhiEmv-UTKDsT669QVQ_y`): 선생님 원화
- `03_pets` (`1w-Dat51gaOyWBgw1RGMAj7AppLw9l4zV`): 펫 원화
- `04_monsters` (`17x7-mN3C6urdhQ3iAoVjtRvxcUyfRCBs`): 몬스터·보스 원본 JPEG (v3.3~v3.5 제미나이 공앱 원본 12장 백업 완료)
- `05_backgrounds` (`1lQmum7w1PCjHOE6pHgXUXlm-3cfIDlpL`): 배경 원화
- `06_icon_sheets` (`19HHDZ6kspjfwdZ1j7WFQIndHQPCKDtTE`): 아이콘 시트
- `07_docs_and_code` (`19MypmXqN3KQKpSfaIZzbvLAPmSUYIsg6`): 기획서, 소스 번들 및 본 `HANDOFF.md`

---

## 3. 현재 작업 상태 & 수정 중인 파일

- **Git 워킹 트리 상태**: **Clean** (미커밋·수정 중인 미완료 파일 없음; 본 `HANDOFF.md` 추가 후 커밋 예정)
- **최근 반영 완료된 파일 (`v3.3` ~ `v3.5`)**:
  - 데이터·엔진: `src/types/game.ts`, `src/data/monsters.ts`, `src/data/stories.ts`, `src/engine/combat.ts`, `src/engine/progression.ts`
  - UI·스타일: `src/components/BattleStage.tsx`, `src/components/CodexTab.tsx`, `src/components/DialogueModal.tsx`, `src/components/ExamTipModal.tsx`, `src/index.css`
  - PWA·검증: `public/sw.js` (`v3.5`), `scripts/audit_lumia_v3.mjs`
  - 에셋: `public/assets/artbook/*.webp` (12종), `public/assets/monsters/` 리마스터 6종 + 신규 6종 (각각 정지 + 24f 시트)
- **검증 게이트 현황 (모두 PASS)**:
  ```bash
  node scripts/audit_lumia_v3.mjs   # 246개 WebP(화보 12종) + 경제 + 세이브 + 전 보스 시뮬 0 errors
  npm run lint                      # oxlint: 0 warnings, 0 errors
  npm run build                     # tsc -b && vite build + dist/sw.js 프리캐시 주입 성공
  ```

---

## 4. 다음에 해야 할 태스크 (Next Steps)

### 우선순위 1 — 원화 화보 & 리마스터 컬렉션 완성
1. **입학 실기 보스(`boss_scarecrow_golem`) 원화 업그레이드**: 현재 전체 보스 11종 중 10종에 원화 화보·컷인이 적용되어 있으며, 1학년 입학 허수아비 골렘 1종만 추가하면 **전체 보스 100% 화보·컷인 완성**.
2. **주인공(1~3학년)·7인 선생님·파트너 펫 12종 원화 화보 확장**: 제미나이 공앱으로 추가 수채화 원화를 받아오면 `CodexTab`의 `마법·펫` 및 `선생님/졸업 기록` 영역에서도 동일한 `🎨 원화 화보` 라이트박스 감상 기능 확장 가능.
3. **일반 몬스터 추가 리마스터**: 2·3학년 인기 일반 몬스터 중 원화가 추가될 경우 기존 `scratch/build_v35_assets.py` 파이프라인으로 즉시 24f 시트 + 화보 변환 가능.

### 우선순위 2 — iPhone 실기기 QA & 체감 튜닝
1. **실기기 화면/연출 확인**: iPhone Safari 및 홈 화면 PWA에서 `v3.5` 보스 등장 2.3초 컷인, 도감 `🎨 원화 화보` 모달 세로 비율·스크롤, 3학년 중간보스(`Mid 3-A` 성좌 혜성 비룡 · `Mid 3-B` 시간 사냥개) 및 `EX-1`(밤의 사신 크로우) 전투 체감 난이도 점검.
2. **무한 시계탑 5F·10F·15F 마일스톤 밸런스 검증**: 새로 합류한 `밤의 사신 크로우`·`성좌 혜성 비룡`·`시간 사냥개`의 시계탑 스케일링 체감 확인.

### 우선순위 3 — 기술 부채 정리 & 문서 동기화
1. **구글 드라이브 리뷰 번들(`07_docs_and_code`) 최신화**: 현재 드라이브에 올라가 있는 `01_Lumia_Design_and_Story_Docs.txt`와 `02_Lumia_Full_Source_Code.txt`는 `v3.1` 기준이므로, 다음 외부 피드백 요청 시 `v3.5` 최신 소스로 재생성하여 `gdrive mutate update`로 덮어쓰기.
2. **프론트엔드 번들 코드 스플리팅**: 현재 `dist/assets/index-*.js`가 ~539KB(gzip 165KB)로 Vite 500KB 청크 안내가 표시됨 → `stories.ts` 및 모달/하단 탭 컴포넌트에 `React.lazy` 또는 `manualChunks` 적용해 초기 부팅 속도 추가 단축.
3. **도감 "원화 갤러리" 모아보기 서브탭 (선택)**: 화보가 12종 이상으로 늘어남에 따라 `CodexTab`에 수집한 원화 화보만 액자 그리드로 한눈에 보는 갤러리 필터/뷰 추가 검토.

# 《마법학교 루미아 (Lumia Magic Academy)》 프로젝트 인수인계서 (HANDOFF)

- **작성일**: 2026-12-19 (KST)
- **최신 버전**: **`v5.0-origin-and-awakening`** (**5차 각성 대마법 Tier-4 4종** + **100% 수동 발동 전용 6차 오리진 신화 스킬 Tier-5 4종 & 대마도사 수채화 컷인·성좌 결박** + **졸업생 `4-1 별빛 심연의 서고` 창세 신화 장비 5종** · 총 `383` WebP / 마법 `32`종 / 장비 `31`종 / 구역 `13`곳 / 마물 `65`종 / 화보 `87`종) / 이전 `v4.2` (`2253f5d`)
- **라이브 플레이 URL (iPhone PWA)**: https://elenia2707-ux.github.io/lumia-magic-academy/
- **GitHub 리포지토리**: https://github.com/elenia2707-ux/lumia-magic-academy
- **Google Drive 루트 (`MagicSchool_Assets`)**: https://drive.google.com/drive/folders/1p1z7r8uMcvMgXyo3YhfadVKuW4V5yRiw
- **기술 스택**: React 19 · TypeScript 5 · Vite 8 · `lucide-react` · `oxlint` (외부 게임 엔진/오디오/SW 라이브러리 0개 — 표준 Web API `Canvas`, `Web Audio`, `IndexedDB`, `Service Worker`로 경량 구현)

## 1. 지금까지 작업한 내역 (v1.0 → v5.0)

### 핵심 컨셉 & 불변 아트/UX 원칙
- **장르**: 2000년대 마법학교 아스티넬·아르피아 감성의 **완전 세팅형 방치 RPG (방치 90% · 전략 세팅 10% + 결정적 순간의 수동 6차 오리진 발동)**
- **화풍**: 2004~2007년 한국 온라인 RPG 설정집 수채화 원화풍 (가느다란 세피아 연필선 + 투명 수채화 워시)
- **엄수 규격**:
  - 모든 전투 캐릭터·펫·몬스터·보스·VFX는 **순수 투명 RGBA 24프레임(`6×4`) WebP 시트** (검은 박스·마법진 금지)
  - 모든 도감 설정집 원화 플레이트는 **`720×960` (3:4 세로) 고화질 WebP** (`public/assets/artbook/*.webp`, 원본 `1500×2000` JPEG는 Google Drive 100% 백업)
  - **6차 오리진 신화 스킬(Tier-5) 자동 시전 절대 금지 (100% 수동 버튼 발동 전용)** — 게이지 100% 달성 후 유저가 전투 스테이지의 `[🌟 오리진 발동]` 버튼을 직접 터치할 때만 발동
  - **화면 흔들림(Screen Shake) 절대 OFF** (오리진 컷인 및 신화 VFX 포함 0% 흔들림)
  - 입력창 `font-size >= 16px` (iOS Safari 자동 확대 방지)
  - 세이브 하위 호환 100% (`LUMIA1:` / `LUMIA2:` / `LUMIA3:` + `localStorage` & `IndexedDB` 이중 백업)

### 버전별 개발 타임라인
| 버전 / 태그 | 커밋 | 주요 작업 내역 |
| :--- | :---: | :--- |
| **`v1.0-grade1-final`** | `ff5f30e` | 1학년 입학~진급시험 전체 루프, 4속성 상성 순환(`🔥>❄️>🌿>⚡>🔥`), 24프레임 주인공/펫/몬스터/VFX 애니메이션, 노스탤직 왈츠 Web Audio BGM & SFX, GitHub Pages PWA 배포 |
| **`v2.0` ~ `v2.1-grade2-final`** | `4ba7d14` · `fafc02a` · `eab9a04` | 심화 자율 연구 무한 트랙, iOS 오프라인 보상 수정, `IndexedDB` 이중 백업, **4원소 해골 연쇄(열충격·쇄빙·과전도·과부하)**, 슬롯 조건부 AI & 덱 프리셋 3종, **2학년 풀 업데이트**(펫 2마리 동행+원소 공명, Tier-2 대마법 4종, 레이븐 2페이즈+빙결 캔슬) |
| **`v3.0` ~ `v3.6-artbook-100pct`** | `2071fb6` ~ `a30e906` | **3학년 졸업반 & 수호룡 아스트라 4원소 전환 보스전**, 7인 선생님 졸업 편지함, **무한 시계탑**, 일일 과제/영구 업적, 전 캐릭터·펫·마물·보스 수채화 설정집 100% 완성 & `React.lazy` 코드 스플리팅 |
| **`v3.8` ~ `v3.9-semester-calendar`** | `3539b05` · `fe55790` | 7인 선생님 호감도 인연 스토리 7편, 파트너 펫 12종 교감 유대 능력치, Ch.4 무한 시계탑 연대기 5편, 1~3학년 사계절 학사 본편 확장(총 `53`편 스토리 · 보스 `15`종) |
| **`v4.0-economy-and-sinks`** | `9102673` | 고대 도서관 4원소 마도 학위 연구·시계탑 성물 연성·파트너 펫 별빛 만찬 무한 소모처 3종 + 캠퍼스 채집 재료 잡화점(`×1/×5`) |
| **`v4.1-skill-core-and-passives`** | `62bb2e4` | **메이플식 액티브 스킬 코어(`Lv.1~50`, `+5%/Lv` & 10단위 돌파 보너스, `+1/+5` 연속 강화)** + **2005 수채화 패시브 마법 스킬 6종** |
| **`v4.2-world-and-pacing`** | `2253f5d` | 신맵 4곳(`1-4`·`2-4`·`3-4`·졸업생 `4-1 별빛 심연의 서고`, 총 `13`구역) + 신규 2005 수채화 마물 12종(총 `65`종 · 화보 `87`종) + `Lv.18 / 38 / 60 졸업 · 만렙 Lv.100` & 전공 수업 최소 이수 레벨 게이트 리밸런싱 |
| **`v5.0-origin-and-awakening`** | `v5.0` | **5차 각성 대마법(Tier-4) 4종 + 수동 발동 전용 6차 오리진 신화 스킬(Tier-5) 4종 + 졸업생 심연 신화 장비(`grade: 4`) 5종**: ① `Lv.52+` & 수업 `Lv.28` + 도서관 해독으로 개방되는 5차 각성기(`크림슨 슈퍼노바`·`이터널 블리자드 코어`·`세계수 아발론의 성역`·`아스트랄 뇌신강림`), ② 졸업(`grade >= 4`) 시 전용 제5슬롯에 해금되며 전투 중 `originGauge` 100% 충전 후 **유저가 직접 버튼을 눌러야만 발동(자동 시전 0%)**하는 6차 오리진 4종(`프로미넌스 제네시스`·`영겁의 빙하궁`·`에덴의 창세수`·`크로노스 천벌의 창`) + 1.55초 3학년 대마도사 수채화 컷인(화면 흔들림 0%) + 보스 차징 강제 붕괴 & 2턴 **`🌟 성좌 결박`(행동 정지 + 받는 피해 `+20%`)** + 오리진 전용 24f 수채화 VFX 시트 4종, ③ `4-1 별빛 심연의 서고` 졸업생 신화 장비 5종(전속성 `+64%` 증폭 & `+10` 신화 세공 지원) |

### 현재 구현된 전체 콘텐츠 규모 (`v5.0` 기준)
- **탐험 구역**: 총 **13곳** (1학년 4 · 2학년 4 · 3학년 4 · 졸업생 심연 1) + **무한 시계탑**
- **몬스터 도감**: 총 **65종** (일반 50종 + 보스/중간보스 15종, 전종 화보 & 보스 15/15 컷인)
- **수채화 원화 화보 (`artbook`)**: 총 **87종 100% 완성**
- **마법 시스템**: 액티브·각성·오리진 총 **32종** (`Tier-1` 16종 + `Tier-2` 4종 + `Tier-3` 4종 + **`Tier-4` 5차 각성 4종** + **`Tier-5` 6차 수동 오리진 4종**, 전종 `Lv.1~50` 스킬 코어 강화 지원) + 상시 **패시브 마법 6종**
- **파트너 펫**: **12종** (메인+보조 2마리 동행, 원소 공명, 교감 유대 Lv.1~5)
- **장비**: **31종** (1~3학년 26종 + **졸업생 `4-1` 심연 신화 세트 5종**, 졸업생 `+10` 신화 세공)
- **스토리 & 보스전**: **53편**
- **검증된 WebP 에셋**: 총 **383종** (`scripts/audit_lumia_v3.mjs` 전수 통과, 에러 0건)

## 2. `v5.0-origin-and-awakening` 반영 내역 & 검증 결과

- **신규 2005 수채화 에셋 17개 WebP (전종 Google Drive `06_icon_sheets` 원본 백업 완료)**:
  - `public/assets/icons/spells/`: `fire_crimson_supernova.webp`, `ice_eternal_blizzard_core.webp`, `earth_avalon_sanctuary.webp`, `lightning_astral_thunder_god.webp`, `origin_fire_prominence_genesis.webp`, `origin_ice_eternal_palace.webp`, `origin_earth_eden_tree.webp`, `origin_lightning_chronos_spear.webp` (`160×160` 8종)
  - `public/assets/icons/items/`: `staff_g4_abyss_astra.webp`, `gear_g4_abyss_robe.webp`, `gear_g4_abyss_crown.webp`, `gear_g4_abyss_boots.webp`, `gear_g4_abyss_seal.webp` (`160×160` 5종)
  - `public/assets/vfx/`: `vfx_{fire,ice,earth,lightning}_origin_24f_sheet.webp` (`1440×960` 순수 투명 RGBA `6×4` 24f 시트 4종)
- **엔진·UI 수정 파일 (14개)**:
  - `src/types/game.ts`, `src/data/elements.ts`, `src/data/spells.ts`, `src/data/gear.ts`, `src/engine/assets.ts`, `src/engine/storage.ts`, `src/engine/progression.ts`, `src/engine/combat.ts`, `src/engine/sound.ts`, `src/components/BattleStage.tsx`, `src/components/DeckAndGearTab.tsx`, `src/components/ClassroomsTab.tsx`, `src/components/CodexTab.tsx`, `src/App.tsx`, `src/index.css`, `public/sw.js` (`lumia-academy-v5.0-static`), `scripts/audit_lumia_v3.mjs`
- **검증 게이트 현황 (3종 모두 PASS)**:
  ```bash
  node scripts/audit_lumia_v3.mjs   # 383개 WebP + 32마법 + 31장비 + 5,000틱 오리진 자동시전 0회 증명 + 수동 오리진 결박 검증 0 errors
  npm run lint                      # oxlint: 0 warnings, 0 errors (32 files)
  npm run build                     # tsc -b && vite build 성공 (dist/sw.js lumia-academy-v5.0-static 확인)
  ```

## 3. 로컬 GitHub 저장소 배포 (`git push`)

```bash
cd /home/antigravity/elenia2707-ux/lumia-magic-academy
unzip -o /path/to/lumia_v5.0_origin_awakening_patch.zip -d .
node scripts/audit_lumia_v3.mjs && npm run lint && npm run build
git add -A
git commit -m "feat(v5.0): add 5th-job awakening spells, manual-only 6th-job origin skills & abyss mythic gear set"
git tag v5.0-origin-and-awakening
git push origin main --tags
```

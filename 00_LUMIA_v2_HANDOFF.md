# 《마법학교 루미아 (Lumia Magic Academy)》 v2.0 핸드오프 문서

> 작성일: 2026-12-17  
> 백업 태그: `v1.0-grade1-final` (브랜치 `backup/v1.0-grade1-final`, 커밋 `ff5f30e`)  
> 자동 검증 상태: `scripts/audit_lumia_v2.mjs` **0 errors** · `npm run lint` (`oxlint`) **0 warnings / 0 errors** · `npm run build` (`tsc -b && vite build`) **100% 통과**

---

## 1. 경제 · 성장 · 밸런스 수식 변경 명세 (Phase 1)

| 항목 | 변경 전 (v1.0) | 변경 후 (v2.0) |
| --- | --- | --- |
| **정규 수업 상한** | 1학년 `Lv.10` 고정 (총 720학점 한계 → 소프트락) | 1학년 `Lv.10` / 2학년(`grade >= 2`) `Lv.20` |
| **상한 도달 후 동작** | 타이머 정지 | **「심화 자율 연구」** 무한 반복 자동 전환 (`1학년 180초 / 2학년 240초`)<br>완료당 `학점 +12` · `골드 +80 × grade` · `호감도 +3` (오프라인 정산 동일 반영) |
| **리나 담임 패시브** | 설명만 존재, 코드 미반영 | 실제 학점 보너스 적용: `Math.round(baseCredits * (1 + (homeroomLv - 1) * 0.12))` (최대 `+48%`) |
| **교실 수업 시간 곡선** | 선형 `25 + lv * 12`초 | 지수형 테이블(초):<br>• `Lv.0→10`: `[30, 50, 85, 140, 230, 380, 600, 900, 1320, 1800]`<br>• `Lv.10→20`: `[2100, 2400, 2700, 3000, 3360, 3720, 4080, 4500, 4920, 5400]` |
| **동행 펫 전투 성장** | 간식 전용, 최대 `Lv.20` | 실시간·오프라인 전투 시 메인 펫 `expReward × 25%`(최소 2), 보조 펫 `15%`(최소 1) 자동 획득 · 최대 레벨 `1학년 Lv.20 / 2학년 Lv.35` |
| **누락 장비 & 골드 싱크** | 1학년 대지 지팡이 누락, 장비 강화 없음 | `staff_earth`(떡갈나무 대지 지팡이) 추가 + 보유 장비 `+1~+5` **마력 세공** (단계당 기본 스탯 `+10%`, 골드 + 재료 소모) |
| **1학년 중간고사 보스** | `boss_scarecrow_overcharged`가 `fire`로 오기재 | `element: 'lightning'`으로 대사·설명·데이터 일치화 |

---

## 2. 아키텍처 · 성능 · iOS Safari / PWA 하드닝 (Phase 2)

1. **iOS 포그라운드 복귀 오프라인 보상 증발 수정 (`src/App.tsx`)**:
   - `document.hidden === true` 및 `pagehide` 시점에만 `persistSave`와 `lastSavedAtRef`를 갱신합니다.
   - `document.hidden === false`(복귀) 시에는 저장보다 **먼저** `Date.now() - lastSavedAtRef.current >= 60_000` 여부를 검사해 `calculateOfflineRewards`를 즉시 계산하고 정산 모달을 표시합니다.
2. **React 19 순수 업데이터 분리 & 메모이제이션 (`src/App.tsx`, 탭 컴포넌트 4종)**:
   - 100ms 루프와 이벤트 핸들러 내 `setBattle` 업데이터 안의 중첩 `setSave` 호출을 전면 제거하고, `battleRef`/`saveRef`/`statsRef` 기반으로 순수 계산 후 분리 호출합니다.
   - `ClassroomsTab`, `DeckAndGearTab`, `StoryAndExamsTab`, `CodexTab`을 `React.memo`로 감싸 100ms 틱마다 불필요한 리렌더링을 방지했습니다.
   - 대화·정산·설정 모달 오픈 또는 백그라운드 전환 시 `paused` prop으로 60fps Canvas RAF 루프를 정지해 발열·배터리를 절감합니다.
3. **iOS Safari Web Audio & 자동 줌 방지 (`src/engine/sound.ts`, `src/components/SettingsModal.tsx`)**:
   - `(ctx.state as string) !== 'running'` 조건으로 iOS 고유 `'interrupted'` 상태까지 복구합니다.
   - 설정 모달의 `<input>`과 `<textarea>`를 `fontSize: 16px`로 고정해 iOS 자동 확대를 방지합니다.
4. **IndexedDB 이중 백업 & 오프라인 Service Worker (`src/engine/storage.ts`, `public/sw.js`, `src/main.tsx`)**:
   - `localStorage` 저장 시 `IndexedDB`(`lumia_db` / `saves`)에 자동 미러링하며, 부팅 시 `localStorage`가 비어 있으면 `recoverSaveFromIdb()`로 자동 복원합니다.
   - 프로덕션 빌드에서 `public/sw.js`(Stale-While-Revalidate)를 등록해 오프라인 PWA 실행 안정성을 확보했습니다.

---

## 3. 4원소 해골 연쇄 · 웨이브 유지력 · AI 슬롯 UX (Phase 3)

### 3-1. 원소 해골 연쇄표 (`src/engine/combat.ts`)
- 신규 상태이상 `blind_black`(`⚫ 검은 해골`: 적 명중률 `-22%` 및 공격력 `-10%`) 추가.

| 선행 디버프 (적 상태) | 후속 공격 속성 | 연쇄 명칭 | 효과 |
| --- | --- | --- | --- |
| `burn` (화상) | ❄️ `ice` | **❄️💥 열충격** | 피해 `+30%` + 남은 화상 턴 즉시 폭발 추가 피해 (화상 소모) |
| `freeze` / `slow_yellow` | 🌿 `earth` | **🌿💥 쇄빙** | 피해 `+28%` + `def_down_blue`(파란 해골 2턴) 자동 부여 |
| `def_down_blue` / `poison` | ⚡ `lightning` | **⚡💥 과전도** | 피해 `+28%` + 주인공 ATB `+22` 즉시 충전 |
| `shock` / `blind_black` | 🔥 `fire` | **🔥💥 과부하** | 피해 `+32%` + `atk_down_red`(빨간 해골 2턴) 자동 부여 |

### 3-2. 파밍 웨이브 유지력 & 한 손 편의 UX
- 일반 사냥(`mode === 'farm'`) 웨이브 전환 시 현재 HP/MP/쿨타임을 계승하고 숨 고르기(`HP +8%`, `MP +14%`) 회복만 적용해 힐·보호막·최대 MP 세팅의 가치를 복원했습니다(시험 진입/종료·패배 시 100% 초기화).
- **슬롯별 시전 조건 칩**(`AI추천` / `쿨마다` / `디버프X` / `약점만` / `HP≤60%`), **3슬롯 덱 프리셋**, **[약점 자동 추천]**, 스테이지 상단 **사냥터 빠른 전환 팝오버**, 보유 마법서 행 **즉시 승급/해독**, 펫 간식/선생님 선물 **`×10 / MAX`**, 대화창 **엄지 위치 건너뛰기 + 미감상 스토리 2탭 오터치 방지**를 구현했습니다.

---

## 4. 세이브 `v2` 스키마 & 하위 호환 명세 (Phase 4)

- 저장 키 유지: `lumia_magic_academy_save_v1` (기존 유저 데이터 자동 인식)
- `migrateSave()` 자동 변환 항목:
  - `version`: `1 → 2`
  - `activePetId` → `activePetIds: [main, sub]` (`activePetId`도 동기화 유지)
  - `grade`: `completedStories`에 `ep_1_5`가 있으면 자동으로 `2` 이상 보장
  - `skinGrade`: `grade >= 2 ? 2 : 1` (도감 → 내 능력치 옷장에서 1학년/2학년 외형 자유 전환)
  - 신규 필드 기본값: `slotConditions` (4칸), `decodedScrollIds` (`[]`), `deckPresets` (3칸), `gearEnhancements` (`{}`)
- 코드 내보내기: `LUMIA2:` 프리픽스 발급, `decodeSaveCode()`는 `LUMIA1:`과 `LUMIA2:`를 모두 손실 없이 복원.

---

## 5. 2학년 신규 콘텐츠 & 에셋 목록 (Phases 4–5)

### 신규 게임플레이 콘텐츠
- **2학년 중급 펫 4종**: `pet_fire_02` 엠버뉴트, `pet_ice_02` 크리스펭, `pet_earth_02` 모스틀, `pet_lightning_02` 썬더아울 + 2마리 동행 삼각 구도 & **원소 공명**(`동원소 +12% 피해` / `상성 인접 속도·마력 +8%`).
- **고대 도서관 주문서 해독 & Tier-2 대마법 4종**: `fire_tempest`(화염 폭풍), `ice_glacier_fang`(거대 빙하 송곳니), `earth_briar_burst`(가시나무 대폭발), `lightning_twin_thunder`(연쇄 쌍둥이 낙뢰) + Tier-2 24프레임 RGBA VFX & 중저음 SFX.
- **2학년 필드 3곳 · 몬스터 12종 · 보스 2종**:
  - `2-1 고대 도서관 지하`(`library_depths`), `2-2 얼어붙은 호수`(`frozen_lake`), `2-3 버려진 온실`(`abandoned_greenhouse`)
  - 중간 실기 보스 `boss_frost_colossus`(얼음 보호막 + 노란 해골), 최종 보스 `boss_masked_raven`(50% HP 2페이즈 암흑 보호막 + 2턴 과부하 차징 + ❄️빙결 차징 캔슬 기믹)
- **스토리 & 사운드**: Ch.2 메인 `ep_2_1`~`ep_2_4` + 사이드 3편(`side_2_1`~`side_2_3`), 2학년 던전 단조 챔버 왈츠 & 보스전 전용 BGM 테마 전환.

### 신규 생성된 66개 WebP 에셋 (규격 100% 검증 완료)
> **참고 (Phase 5-5 무중단 폴백 안내)**: 작업 세션 중 이미지 생성 모델(`gemini-nano-banana-3`)의 일시적 쿼터 제한으로 인해, 아래 66개 신규 에셋은 기존 고해상도 2005 수채화 원화 베이스에서 Python/OpenCV RGBA 정밀 변환 파이프라인(`build_grade2_assets.py`)으로 규격·알파 채널을 100% 맞춰 생성했습니다. 추후 쿼터 회복 시 아래 경로에 동일 해상도 규격으로 파일만 덮어쓰면 코드 수정 없이 즉시 교체됩니다.

- **2학년 주인공 (4속성, `1920×1120` 6×4 시트 + 스탠딩)**: `public/assets/hero/hero_grade2_{fire,ice,earth,lightning}.webp`, `hero_cast_g2_24f_{fire,ice,earth,lightning}.webp`
- **2학년 보스 (2종, `1680×1120` 6×4 시트 + 스탠딩)**: `public/assets/monsters/boss_masked_raven{.webp,_24f_sheet.webp}`, `boss_frost_colossus{.webp,_24f_sheet.webp}`
- **2학년 펫 (4종, `1080×720` 6×4 시트 + 정지)**: `public/assets/pets/pet_{fire,ice,earth,lightning}_02{.webp,_24f_sheet.webp}`
- **2학년 몬스터 (12종, `1320×880` 6×4 시트 + 정지)**: `mon_cursed_tome`, `mon_seal_gargoyle`, `mon_ink_shade`, `mon_rune_golem`, `mon_frost_knight`, `mon_glacier_mirror`, `mon_blizzard_wolf`, `mon_chill_golem`, `mon_briar_beast`, `mon_garden_golem`, `mon_venom_glowshroom`, `mon_flare_moth`
- **2학년 배경 (3종, `1280×720`)**: `bg_library_depths.webp`, `bg_frozen_lake.webp`, `bg_abandoned_greenhouse.webp`
- **Tier-2 24프레임 RGBA VFX (4종, `1440×960`)**: `public/assets/vfx/vfx_{fire,ice,earth,lightning}_t2_24f_sheet.webp`
- **신규 RPG 아이콘 (15종, `128×128`)**: 주문 4종(`fire_tempest`, `ice_glacier_fang`, `earth_briar_burst`, `lightning_twin_thunder`), 아이템/장비 11종(`staff_earth`, `mat_rune_shard`, `mat_moon_dew`, `staff_g2_*`, `gear_g2_*`).

---

## 6. 3학년 확장 훅 (`Ch.3 시계탑 & 별빛 수호룡 아스트라`)

v2.0 아키텍처는 3학년 업데이트를 최소한의 데이터 추가로 연결할 수 있도록 아래 확장 포인트를 미리 마련해 두었습니다:
1. **외형 헬퍼 (`src/engine/assets.ts`)**: `skinGrade`를 `1 | 2 | 3`으로 확장하고 `hero_grade3_{el}.webp` / `hero_cast_g3_24f_{el}.webp` 분기만 추가하면 전투·대화창·옷장에 일괄 적용됩니다.
2. **Tier-3 궁극 마법 (`src/types/game.ts`, `src/data/spells.ts`)**: `SpellData.tier`가 이미 `1 | 2 | 3`을 지원하며 `requiresScrollDecode` 및 `getSpellVfxSheetSrc(el, 3)`로 즉시 연결 가능합니다.
3. **진급 플래그 (`src/App.tsx`)**: `ep_2_4` 클리어 시 `save.grade`가 `3`으로 상승하므로, `ep_3_1`(시계탑 지하 제단 개방)의 선행 조건을 `requiresStoryId: 'ep_2_4'`로 이어 붙이기만 하면 됩니다.
4. **보스 패턴 엔진 (`src/engine/combat.ts`)**: `MonsterData.bossPattern`에 `'astra_dragon'`을 추가해 `checkRavenPhase2`와 동일한 다중 페이즈·약점 전환 기믹을 바로 확장할 수 있습니다.

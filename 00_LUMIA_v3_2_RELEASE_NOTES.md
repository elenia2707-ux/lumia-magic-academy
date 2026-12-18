# 《마법학교 루미아 (Lumia Magic Academy)》 v3.2 릴리스 노트

- **기준 태그**: 백업 `v3.1-pre-hotfix` → 배포 `v3.2-hotfix-final`
- **검증 현황**: `audit_lumia_v3.mjs` **0 에러** · `oxlint` **0 경고 / 0 에러** · `tsc -b && vite build` 성공 · `dist/sw.js` 빌드 번들 프리캐시 자동 주입 확인

---

## 1. 치명적 버그 핫픽스
- **iOS 백그라운드 전환 시 미수령 오프라인 보상 증발 차단 (`src/App.tsx`)**:
  - `handlePageHide` 및 `handleVisibilityChange`(`document.hidden === true`) 최상단에 `if (pendingOfflineRef.current) return;` 가드를 추가해, 정산 모달이 열려 있는 동안 기존 `lastSavedAt`이 현재 시각으로 덮어써지는 데이터 유실을 원천 차단했습니다.
- **3학년 중간보스 감사 스크립트 위장 통과 수정 & 해금 레벨 정렬 (`scripts/audit_lumia_v3.mjs`, `src/data/stories.ts`, `00_LUMIA_v3_HANDOFF.md`)**:
  - `audit_lumia_v3.mjs` 4C 테스트를 실제 보스 에피소드 `ep_3_2`(`boss_clockwork_warden`)로 수정하고, 4A~4D 모든 보스전에서 `enemy.monsterId` 일치 검증을 강제했습니다.
  - 3학년 시험 요구 레벨 역전을 교정했습니다(`ep_3_2`: Lv.28 → **Lv.31**, `ep_3_5`: Lv.34 → **Lv.36**).
- **`ExamTipModal` 유령 명칭 전수 교정 (`src/components/ExamTipModal.tsx`)**:
  - 실제 데이터와 불일치하던 7종 표기(`이그니스`→`카일라`, `전격 화살`→`스파크 볼트·체인 라이트닝`, `바위 투척·덩굴 묶기`→`메테오 바위·가시 덩굴`, `대지의 치유`→`자연 치유`, `얼음 장벽`→`빙결 방벽`, `불사조의 날개`→`피닉스 버스트`, `서리 파동`→`프로스트 노바`)를 100% 일치시켰습니다.

## 2. 전투 엔진(`combat.ts`) & AI 밸런스 수정
- **주인공 디버프 3종 실제 수식 반영**:
  - `atk_down_red`: 주인공 마법·지팡이 마탄 피해 `-20%`(`×0.8`).
  - `blind_black`: 피해 `-10%`(`×0.9`) + `22%` 확률 **빗맞음**(피해 `×0.55`, 치명타 미발동, `'빗맞음!'` 플로팅 텍스트).
  - `shock`: 적이 주인공에게 입히는 피해 `+18%`(`×1.18`, 피격 전 상태 스냅샷 기준).
- **다단 히트(`hits`) 방어력 중복 차감 교정**: 1타당 방어 감쇠를 `(enemyDef * 0.48) / hits`로 공정 분배했습니다.
- **`chooseAutoSpell` AI 버그 & 생존 우선순위 교정**:
  - `no_debuff` 조건이 `buff`/`shield`일 때는 `hero.statuses`를 검사하고, 공격 마법일 때는 주 상태이상뿐 아니라 `secondaryStatusEffect` 미적용 여부도 검사하도록 수정했습니다.
  - 주인공 HP가 위험 구간일 때는 공격 슬롯의 `priority_cd`보다 회복(`heal`)·보호막(`shield`)이 먼저 발동하도록 우선순위를 바로잡았습니다.
- **최대 MP 비례 턴당 마나 회복**: 고정 `+5`에서 `Math.max(5, Math.round(hero.maxMp * 0.045))`로 개선해 후반 장기전과 세레나 수업 가치를 강화했습니다.
- **보스 기믹 맞춤형 스마트 자동 덱 (`buildRecommendedDeck`) & 클리어 보스 즉시 `[⚔️ 모의전]`**:
  - 쿨타임 `0~2턴` 기본 공격기 최소 1종을 보장해 쿨타임 마비를 방지하고, 레이븐/아스트라 상대 시 최상위 빙결 마법(차징 캔슬)과 아스트라용 3속성 분산 덱·원소 순환 공명 펫 조합을 자동 편성합니다.

## 3. 방치 템포 · 도감 · 졸업생 엔드게임 확장
- **속성별 수업 진행도 개별 보존 (`lessonProgressByElement`)**: 교실을 전환해도 이전 수업 진행 초가 증발하지 않고 그대로 보존·복원됩니다.
- **2·3학년 수업 시간 압축 & 부전공 가속(+50%)**:
  - 2학년(Lv.10~19) `10~30분`, 3학년(Lv.20~29) `33~60분`으로 압축했고, 최고 수업 레벨보다 낮은 속성 수강 시 `1.5배` 가속(`⚡부전공 가속 +50%` 배지)을 실시간·오프라인 모두에 적용했습니다.
- **보스 전용 도감 티어 (`BOSS_CODEX_TIERS = [1, 3, 7]`)**: 보스 7종은 1·3·7회 처치로 연구 Lv.1~3을 달성할 수 있습니다.
- **오프라인 정산 ↔ 일일 과제 연동**: `calculateOfflineRewards`에서 자정 리셋 후 오프라인 처치·수업 완료 횟수를 `dailyStats`에 자동 반영합니다.
- **졸업생(`grade >= 4`) 무한 성장 싱크**:
  - **신화 마력 세공 (`+6`~`+10`)**: 별빛 결정/시계탑 태엽과 골드를 소모해 단계당 기본 스탯 `+10%` 추가 강화.
  - **별빛 마력 각성 (`starlightMasteryLv`)**: 만렙(`Lv.75`) 이후 초과 경험치로 무한 성장(레벨당 `마력 +6 · 최대 HP +28`).

## 4. iPhone UI · 렌더링 · PWA 오프라인 · 오디오 고도화
- **`.boss-charge-banner` 절대 오버레이 고정**: `position: absolute; top: 82px;`로 전환해 차징 시작/캔슬 시 아레나 26px 점프를 제거했고, 보스 Tier-2/3 궁극기에도 확대 스케일과 상단 경고 콜아웃을 적용했습니다.
- **졸업반 헤더 넘침 방어**: `100,000+` 수치 컴팩트 표기(`124.5k` 등, 툴팁에 전체 숫자 유지), `'🌟 졸업생'` 간결 배지, `min-width: 0; text-overflow: ellipsis` 적용.
- **리렌더 격리 & 순수 파밍 측정기**: `computeHeroStats` `useMemo`를 전투 스탯 10개 필드로만 좁혔고, `farmSession`은 순수 일반 사냥(`mode === 'farm'`)만 집계하며 오프라인 수령·60초+ 복귀 시 자동 초기화합니다.
- **첫 부팅 오프라인 PWA & Web Audio Lookahead BGM**:
  - `vite.config.ts` `closeBundle` 플러그인으로 빌드 산출 `.js`/`.css` 및 핵심 부팅 에셋을 `dist/sw.js`(`lumia-academy-v3.2-static`)에 자동 주입했습니다.
  - `sound.ts` BGM 루프를 60ms 주기 / 120ms Lookahead Web Audio 스케줄러로 업그레이드했습니다.

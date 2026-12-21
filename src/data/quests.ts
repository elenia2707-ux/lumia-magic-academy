import { GEAR_ITEMS } from './gear';
import { MONSTERS } from './monsters';
import { PETS } from './pets';
import { SPELLS } from './spells';
import { ALL_TEACHER_IDS } from './teachers';
import { HONOR_TITLE_MAP } from './titles';
import { getAffinityLevel, isSpellUnlocked } from '../engine/progression';
import type { PlayerSaveState } from '../types/game';

export interface QuestReward {
  gold?: number;
  credits?: number;
  materialId?: string;
  materialQty?: number;
}

export interface DailyQuestDef {
  id: string;
  title: string;
  description: string;
  target: number;
  getProgress: (save: PlayerSaveState) => number;
  getReward: (grade: number) => QuestReward;
}

export interface AchievementDef {
  id: string;
  icon: string;
  title: string;
  description: string;
  target: number;
  isEndgame?: boolean;
  honorTitleId?: string;
  getProgress: (save: PlayerSaveState) => number;
  reward: QuestReward;
}

export function getLocalDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function ensureDailyReset(save: PlayerSaveState, now = new Date()): PlayerSaveState {
  const today = getLocalDateKey(now);
  if (save.dailyDateKey === today) return save;
  return {
    ...save,
    dailyDateKey: today,
    dailyStats: { kills: 0, lessons: 0, enhancesOrFeeds: 0 },
    dailyClaimedIds: [],
  };
}

export const DAILY_QUESTS: DailyQuestDef[] = [
  {
    id: 'daily_kills_20',
    title: '오늘의 필드 순찰',
    description: '전투에서 몬스터 20마리 처치',
    target: 20,
    getProgress: (save) => save.dailyStats.kills,
    getReward: (grade) => ({
      gold: 240 * Math.max(1, grade),
      materialId: 'item_pet_treat',
      materialQty: 2,
    }),
  },
  {
    id: 'daily_lesson_1',
    title: '오늘의 마법 출석',
    description: '교실 수업 또는 심화 자율 연구 1회 완료',
    target: 1,
    getProgress: (save) => save.dailyStats.lessons,
    getReward: () => ({
      credits: 25,
      materialId: 'item_scroll',
      materialQty: 1,
    }),
  },
  {
    id: 'daily_care_3',
    title: '장비 정비 & 펫 돌보기',
    description: '장비 세공 또는 펫 간식 지급 3회 진행',
    target: 3,
    getProgress: (save) => save.dailyStats.enhancesOrFeeds,
    getReward: (grade) => ({
      gold: 200 * Math.max(1, grade),
      materialId:
        grade >= 3 ? 'mat_star_crystal' : grade >= 2 ? 'mat_rune_shard' : 'mat_crystal',
      materialQty: 2,
    }),
  },
  {
    id: 'daily_all_clear',
    title: '🌟 오늘의 모범생 보너스',
    description: '위의 일일 과제 3종을 모두 수령',
    target: 3,
    getProgress: (save) =>
      ['daily_kills_20', 'daily_lesson_1', 'daily_care_3'].filter((id) =>
        save.dailyClaimedIds.includes(id)
      ).length,
    getReward: (grade) => ({
      gold: 480 * Math.max(1, grade),
      credits: 30,
      materialId: 'item_scroll',
      materialQty: 2,
    }),
  },
];

function getTotalKills(save: PlayerSaveState): number {
  return Object.values(save.monsterKills).reduce((acc, v) => acc + v, 0);
}

function getMaxEnhance(save: PlayerSaveState): number {
  const vals = Object.values(save.gearEnhancements);
  return vals.length > 0 ? Math.max(...vals) : 0;
}

const GRADE4_MYTHIC_GEAR_IDS = GEAR_ITEMS.filter((g) => g.grade === 4).map((g) => g.id);
const GRADE4_AWAKENED_PET_IDS = PETS.filter((p) => p.grade === 4).map((p) => p.id);

function countOwnedMythicGear(save: PlayerSaveState): number {
  return GRADE4_MYTHIC_GEAR_IDS.filter((id) => save.ownedGearIds.includes(id)).length;
}

function countAwakenedPets(save: PlayerSaveState): number {
  return GRADE4_AWAKENED_PET_IDS.filter((id) => Boolean(save.ownedPets[id])).length;
}

function countSsEngravingLines(save: PlayerSaveState): number {
  if (!save.gearEngravings) return 0;
  let count = 0;
  for (const lines of Object.values(save.gearEngravings)) {
    if (!Array.isArray(lines)) continue;
    for (const ln of lines) {
      if (ln.tier === 'SS') count += 1;
    }
  }
  return count;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach_kills_100',
    icon: '⚔️',
    title: '성실한 필드 견습생',
    description: '누적 몬스터 100마리 처치',
    target: 100,
    getProgress: getTotalKills,
    reward: { gold: 400, materialId: 'item_scroll', materialQty: 2 },
  },
  {
    id: 'ach_kills_1000',
    icon: '🔥',
    title: '루미아 캠퍼스 수호자',
    description: '누적 몬스터 1,000마리 처치',
    target: 1000,
    honorTitleId: 'title_campus_guardian',
    getProgress: getTotalKills,
    reward: { gold: 2500, credits: 60, materialId: 'item_pet_treat', materialQty: 8 },
  },
  {
    id: 'ach_grade_2',
    icon: '🧥',
    title: '2학년 중급 마법사 진급',
    description: '1학년 진급시험(Ch.1-5) 합격',
    target: 2,
    getProgress: (save) => save.grade,
    reward: { gold: 800, credits: 40, materialId: 'mat_rune_shard', materialQty: 4 },
  },
  {
    id: 'ach_grade_3',
    icon: '🌟',
    title: '3학년 졸업반 대마도사 진급',
    description: '2학년 진급시험(Ch.2-4 레이븐) 합격',
    target: 3,
    getProgress: (save) => save.grade,
    reward: { gold: 2000, credits: 60, materialId: 'mat_star_crystal', materialQty: 4 },
  },
  {
    id: 'ach_graduated',
    icon: '🎓',
    title: '루미아 수석 졸업의 영광',
    description: '최종 졸업시험(Ch.3-5 별빛 수호룡 아스트라) 합격',
    target: 4,
    honorTitleId: 'title_valedictorian',
    getProgress: (save) => save.grade,
    reward: { gold: 5000, credits: 120, materialId: 'mat_star_crystal', materialQty: 8 },
  },
  {
    id: 'ach_enhance_5',
    icon: '🔨',
    title: '마력 세공 장인',
    description: '보유 장비 중 하나를 +5 MAX까지 마력 세공',
    target: 5,
    getProgress: getMaxEnhance,
    reward: { gold: 1200, materialId: 'mat_clock_gear', materialQty: 3 },
  },
  {
    id: 'ach_pets_6',
    icon: '🐾',
    title: '파트너 펫 대가족',
    description: `파트너 펫 6종 이상 영입 (전체 ${PETS.length}종)`,
    target: 6,
    getProgress: (save) => Object.keys(save.ownedPets).length,
    reward: { gold: 1000, materialId: 'item_pet_treat', materialQty: 10 },
  },
  {
    id: 'ach_spells_20',
    icon: '📜',
    title: '4원소 마도서 수집가',
    description: `마법 20종 이상 해금/해독 (전체 ${SPELLS.length}종)`,
    target: 20,
    getProgress: (save) => SPELLS.filter((s) => isSpellUnlocked(save, s.id)).length,
    reward: { credits: 100, materialId: 'item_scroll', materialQty: 4 },
  },
  {
    id: 'ach_affinity_max',
    icon: '💌',
    title: '교직원들의 신뢰',
    description: '선생님 중 3명 이상 호감도 Lv.5 달성',
    target: 3,
    honorTitleId: 'title_beloved_disciple',
    getProgress: (save) =>
      ALL_TEACHER_IDS.filter((id) => getAffinityLevel(save.teacherAffinity[id] ?? 0) >= 5).length,
    reward: { gold: 1800, credits: 80 },
  },
  {
    id: 'ach_codex_30',
    icon: '📚',
    title: '미리암 사서의 수제자',
    description: `몬스터 도감 30종 이상 발견 (전체 ${MONSTERS.length}종)`,
    target: 30,
    getProgress: (save) => MONSTERS.filter((m) => (save.monsterKills[m.id] ?? 0) > 0).length,
    reward: { gold: 2200, credits: 80 },
  },
  {
    id: 'ach_tower_10',
    icon: '⏳',
    title: '무한 시계탑 정복자',
    description: '무한 시계탑 10층 이상 돌파',
    target: 10,
    getProgress: (save) => save.infiniteTowerBestFloor,
    reward: { gold: 4000, credits: 100, materialId: 'mat_star_crystal', materialQty: 6 },
  },
  // === v5.5 Graduate Abyss · Constellation · Infinite Clocktower Endgame Honors (9 new -> 20 total) ===
  {
    id: 'ach_tower_30',
    icon: '⚡',
    title: '성좌 대시련 돌파자',
    description: '무한 시계탑 30층(초월 대시련) 이상 돌파',
    target: 30,
    isEndgame: true,
    honorTitleId: 'title_chrono_challenger',
    getProgress: (save) => save.infiniteTowerBestFloor,
    reward: { gold: 12000, credits: 180, materialId: 'item_scroll', materialQty: 4 },
  },
  {
    id: 'ach_tower_50',
    icon: '🏛️',
    title: '무한 시계탑의 지배자',
    description: '무한 시계탑 50층 이상 돌파',
    target: 50,
    isEndgame: true,
    honorTitleId: 'title_clocktower_sovereign',
    getProgress: (save) => save.infiniteTowerBestFloor,
    reward: { gold: 28000, credits: 300, materialId: 'mat_clock_gear', materialQty: 12 },
  },
  {
    id: 'ach_tower_75',
    icon: '🌌',
    title: '영원 회랑의 초월자',
    description: '무한 시계탑 75층 이상 돌파',
    target: 75,
    isEndgame: true,
    honorTitleId: 'title_eternal_transcendent',
    getProgress: (save) => save.infiniteTowerBestFloor,
    reward: { gold: 55000, credits: 500, materialId: 'mat_star_crystal', materialQty: 18 },
  },
  {
    id: 'ach_ch5_clear',
    icon: '✨',
    title: '창립자의 유산 계승자',
    description: 'Ch.5 최종장(창립 대마도사 루미아의 성좌 환영) 완료',
    target: 1,
    isEndgame: true,
    honorTitleId: 'title_founder_heir',
    getProgress: (save) => (save.completedStories.includes('ep_5_5') ? 1 : 0),
    reward: { gold: 45000, credits: 400, materialId: 'item_scroll', materialQty: 8 },
  },
  {
    id: 'ach_awakened_pets_4',
    icon: '🐉',
    title: '4대 성좌 신수의 주인',
    description: '성좌 초월 각성 신수 4종 모두 각성 완료',
    target: 4,
    isEndgame: true,
    honorTitleId: 'title_astral_tamer',
    getProgress: countAwakenedPets,
    reward: { gold: 32000, materialId: 'item_pet_treat', materialQty: 25 },
  },
  {
    id: 'ach_mythic_gear_5',
    icon: '👑',
    title: '창세 신화의 정장',
    description: '졸업생 심연 신화 장비(Grade 4) 5부위 모두 확보',
    target: 5,
    isEndgame: true,
    honorTitleId: 'title_abyss_archmage',
    getProgress: countOwnedMythicGear,
    reward: { gold: 30000, materialId: 'mat_star_crystal', materialQty: 10 },
  },
  {
    id: 'ach_enhance_10',
    icon: '⚒️',
    title: '신화 세공의 극치',
    description: '보유 장비 중 하나를 +10 MAX까지 신화 세공',
    target: 10,
    isEndgame: true,
    honorTitleId: 'title_mythic_artisan',
    getProgress: getMaxEnhance,
    reward: { gold: 24000, materialId: 'mat_clock_gear', materialQty: 10 },
  },
  {
    id: 'ach_engraving_ss',
    icon: '💎',
    title: '별빛 각인의 극의',
    description: '장비 별빛 각인에서 SS등급 옵션 1줄 이상 획득',
    target: 1,
    isEndgame: true,
    honorTitleId: 'title_starlight_engraver',
    getProgress: countSsEngravingLines,
    reward: { gold: 20000, materialId: 'mat_clock_gear', materialQty: 8 },
  },
  {
    id: 'ach_codex_all',
    icon: '📖',
    title: '루미아 대백과 완성',
    description: `몬스터·보스 도감 ${MONSTERS.length}종 전종 발견`,
    target: MONSTERS.length,
    isEndgame: true,
    honorTitleId: 'title_grand_chronicler',
    getProgress: (save) => MONSTERS.filter((m) => (save.monsterKills[m.id] ?? 0) > 0).length,
    reward: { gold: 40000, credits: 350, materialId: 'item_scroll', materialQty: 8 },
  },
  {
    id: 'ach_demon_king_slayer',
    icon: '👑',
    title: '칠흑 성식의 마왕 토벌 대영웅',
    description: 'Ch.6 대단원(칠흑 성식의 마왕 말레우스) 완벽 토벌',
    target: 1,
    isEndgame: true,
    honorTitleId: 'title_demon_king_slayer',
    getProgress: (save) => (save.completedStories.includes('ep_6_5') ? 1 : 0),
    reward: { gold: 80000, credits: 300, materialId: 'mat_relic_dust', materialQty: 15 },
  },
];

export function isHonorTitleUnlocked(save: PlayerSaveState, titleId: string): boolean {
  const def = HONOR_TITLE_MAP[titleId];
  if (!def) return false;
  return save.claimedAchievementIds.includes(def.achievementId);
}

export function countClaimableQuests(save: PlayerSaveState): number {
  const fresh = ensureDailyReset(save);
  let count = 0;
  for (const q of DAILY_QUESTS) {
    if (!fresh.dailyClaimedIds.includes(q.id) && q.getProgress(fresh) >= q.target) {
      count += 1;
    }
  }
  for (const a of ACHIEVEMENTS) {
    if (!fresh.claimedAchievementIds.includes(a.id) && a.getProgress(fresh) >= a.target) {
      count += 1;
    }
  }
  return count;
}

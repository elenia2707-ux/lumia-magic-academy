import { MONSTER_CARDS, getMonsterCardStarTier } from './monsterCards';
import { STORIES } from './stories';
import type { DormRoomThemeId, PlayerSaveState, TrophyId } from '../types/game';

export type TrophyRarity = 'bronze' | 'silver' | 'gold' | 'mythic';

export type TrophyCategory =
  | '학업'
  | '탐험'
  | '토벌'
  | '도전'
  | '수집'
  | '성장'
  | '인연';

export interface DormRoomThemeData {
  id: DormRoomThemeId;
  label: string;
  badge: string;
  bg: string;
  unlockHint: string;
  isUnlocked: (save: PlayerSaveState) => boolean;
}

const TROPHY_ICONS = {
  academy: './assets/icons/items/trophy_watercolor_academy.webp',
  bestiary: './assets/icons/items/trophy_watercolor_bestiary.webp',
  clocktower: './assets/icons/items/trophy_watercolor_clocktower.webp',
  abyss: './assets/icons/items/trophy_watercolor_abyss.webp',
  aetheria: './assets/icons/items/trophy_watercolor_aetheria.webp',
  starsea: './assets/icons/items/trophy_watercolor_starsea.webp',
} as const;

export const DORM_ROOM_THEMES: DormRoomThemeData[] = [
  {
    id: 'hearth',
    label: '🔥 벽난로 방',
    badge: '벽난로의 온기',
    bg: './assets/backgrounds/bg_campus_dorm_fireplace.webp',
    unlockHint: '기본 제공',
    isUnlocked: () => true,
  },
  {
    id: 'study',
    label: '🏫 방과후 서재',
    badge: '방과후 자습실',
    bg: './assets/backgrounds/bg_campus_grand_library.webp',
    unlockHint: '기본 제공',
    isUnlocked: () => true,
  },
  {
    id: 'greenhouse',
    label: '🌿 유리온실 다과방',
    badge: '유리온실 다과방',
    bg: './assets/backgrounds/bg_dorm_greenhouse_teatable.webp',
    unlockHint: '2학년 진급 시 해금',
    isUnlocked: (save) => (save.grade ?? 1) >= 2,
  },
  {
    id: 'aetheria',
    label: '☁️ 천공 발코니 방',
    badge: '천공 발코니 방',
    bg: './assets/backgrounds/bg_dorm_aetheria_sky_terrace.webp',
    unlockHint: 'Ch.7-1 완료 시 해금',
    isUnlocked: (save) => hasStory(save, 'ep_7_1'),
  },
  {
    id: 'starsea',
    label: '🌌 별바다 천문 라운지',
    badge: '별바다 천문 라운지',
    bg: './assets/backgrounds/bg_dorm_starsea_aquarium_lounge.webp',
    unlockHint: 'Ch.8-1 완료 시 해금',
    isUnlocked: (save) => hasStory(save, 'ep_8_1'),
  },
];

export const DORM_ROOM_THEME_MAP: Record<DormRoomThemeId, DormRoomThemeData> = Object.fromEntries(
  DORM_ROOM_THEMES.map((theme) => [theme.id, theme])
) as Record<DormRoomThemeId, DormRoomThemeData>;

export function isDormRoomThemeUnlocked(save: PlayerSaveState, themeId: DormRoomThemeId): boolean {
  const theme = DORM_ROOM_THEME_MAP[themeId];
  return theme ? theme.isUnlocked(save) : false;
}

export interface TrophyData {
  id: TrophyId;
  name: string;
  category: TrophyCategory;
  icon: string;
  iconSrc: string;
  rarity: TrophyRarity;
  unlockHint: string;
  matkFlat: number;
  hpFlat: number;
  goldBonusPct: number;
  creditBonusPct: number;
  isUnlocked: (save: PlayerSaveState) => boolean;
}

export interface TrophyBonusSummary {
  displayedCount: number;
  eligibleCount: number;
  matkFlat: number;
  hpFlat: number;
  goldBonusPct: number;
  creditBonusPct: number;
}

const BOND_STORY_IDS = new Set<string>(
  STORIES.filter((ep) => Boolean(ep.isBondStory)).map((ep) => ep.id)
);

function hasStory(save: PlayerSaveState, storyId: string): boolean {
  return Array.isArray(save.completedStories) && save.completedStories.includes(storyId);
}

function sumRecordValues(raw: Record<string, number> | undefined): number {
  if (!raw || typeof raw !== 'object') return 0;
  let total = 0;
  for (const val of Object.values(raw)) {
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
      total += Math.floor(val);
    }
  }
  return total;
}

function countOwnedUniqueCards(save: PlayerSaveState): number {
  return MONSTER_CARDS.filter((card) => getMonsterCardStarTier(save, card.monsterId) > 0).length;
}

function countUniqueConstellationNodes(save: PlayerSaveState): number {
  if (!Array.isArray(save.unlockedConstellationNodes)) return 0;
  return new Set(
    save.unlockedConstellationNodes.filter((id) => typeof id === 'string' && id.length > 0)
  ).size;
}

function countCompletedBondStories(save: PlayerSaveState): number {
  if (!Array.isArray(save.completedStories)) return 0;
  const seen = new Set<string>();
  for (const id of save.completedStories) {
    if (BOND_STORY_IDS.has(id)) {
      seen.add(id);
    }
  }
  return seen.size;
}

function countOwnedPets(save: PlayerSaveState): number {
  if (!save.ownedPets || typeof save.ownedPets !== 'object') return 0;
  return Object.keys(save.ownedPets).length;
}

export const TROPHIES: TrophyData[] = [
  // Shelf 1: Academy & Story Milestones (1..6)
  {
    id: 'trophy_admission',
    name: '입학 증서',
    category: '학업',
    icon: TROPHY_ICONS.academy,
    iconSrc: TROPHY_ICONS.academy,
    rarity: 'bronze',
    unlockHint: '프롤로그 Ch.0-2 완료 또는 시작 속성 선택',
    matkFlat: 6,
    hpFlat: 40,
    goldBonusPct: 1,
    creditBonusPct: 1,
    isUnlocked: (save) => hasStory(save, 'ep_0_2') || save.starterElement !== null,
  },
  {
    id: 'trophy_grade1_clear',
    name: '1학년 수료 트로피',
    category: '학업',
    icon: TROPHY_ICONS.academy,
    iconSrc: TROPHY_ICONS.academy,
    rarity: 'bronze',
    unlockHint: '2학년 진급 또는 Ch.1-5 수료 시험 통과',
    matkFlat: 10,
    hpFlat: 70,
    goldBonusPct: 1,
    creditBonusPct: 2,
    isUnlocked: (save) => (save.grade ?? 1) >= 2 || hasStory(save, 'ep_1_5'),
  },
  {
    id: 'trophy_grade2_clear',
    name: '2학년 우수 트로피',
    category: '학업',
    icon: TROPHY_ICONS.academy,
    iconSrc: TROPHY_ICONS.academy,
    rarity: 'silver',
    unlockHint: '3학년 진급 또는 Ch.2-4 학기 시험 통과',
    matkFlat: 16,
    hpFlat: 110,
    goldBonusPct: 2,
    creditBonusPct: 2,
    isUnlocked: (save) => (save.grade ?? 1) >= 3 || hasStory(save, 'ep_2_4'),
  },
  {
    id: 'trophy_graduation',
    name: '루미아 졸업 대마도사 명패',
    category: '학업',
    icon: TROPHY_ICONS.academy,
    iconSrc: TROPHY_ICONS.academy,
    rarity: 'gold',
    unlockHint: '루미아 졸업 또는 Ch.3-5 졸업 시험 통과',
    matkFlat: 32,
    hpFlat: 220,
    goldBonusPct: 3,
    creditBonusPct: 3,
    isUnlocked: (save) => (save.grade ?? 1) >= 4 || hasStory(save, 'ep_3_5'),
  },
  {
    id: 'trophy_abyss_pioneer',
    name: '별빛 심연 개척장',
    category: '탐험',
    icon: TROPHY_ICONS.abyss,
    iconSrc: TROPHY_ICONS.abyss,
    rarity: 'silver',
    unlockHint: '에피소드 Ch.5-1 완료',
    matkFlat: 24,
    hpFlat: 160,
    goldBonusPct: 2,
    creditBonusPct: 2,
    isUnlocked: (save) => hasStory(save, 'ep_5_1'),
  },
  {
    id: 'trophy_founder_seal',
    name: '창립자 루미아 인정 인장',
    category: '탐험',
    icon: TROPHY_ICONS.abyss,
    iconSrc: TROPHY_ICONS.abyss,
    rarity: 'gold',
    unlockHint: '에피소드 Ch.5-4 완료',
    matkFlat: 38,
    hpFlat: 260,
    goldBonusPct: 3,
    creditBonusPct: 2,
    isUnlocked: (save) => hasStory(save, 'ep_5_4'),
  },

  // Shelf 2: Demon Citadel & Infinite Clocktower (7..12)
  {
    id: 'trophy_balor_slayer',
    name: '홍련대공 발로르 토벌패',
    category: '토벌',
    icon: TROPHY_ICONS.abyss,
    iconSrc: TROPHY_ICONS.abyss,
    rarity: 'gold',
    unlockHint: '홍련대공 발로르 1회 토벌 또는 Ch.6-3 완료',
    matkFlat: 42,
    hpFlat: 280,
    goldBonusPct: 3,
    creditBonusPct: 2,
    isUnlocked: (save) =>
      (save.monsterKills?.boss_demon_archduke_balor ?? 0) >= 1 || hasStory(save, 'ep_6_3'),
  },
  {
    id: 'trophy_malleus_crown',
    name: '마왕 말레우스 격파 대관',
    category: '토벌',
    icon: TROPHY_ICONS.abyss,
    iconSrc: TROPHY_ICONS.abyss,
    rarity: 'mythic',
    unlockHint: '마왕 말레우스 1회 토벌 또는 Ch.6-5 완료',
    matkFlat: 75,
    hpFlat: 520,
    goldBonusPct: 5,
    creditBonusPct: 4,
    isUnlocked: (save) =>
      (save.monsterKills?.boss_demon_king_malleus ?? 0) >= 1 || hasStory(save, 'ep_6_5'),
  },
  {
    id: 'trophy_tower_20',
    name: '무한 시계탑 20층 등반패',
    category: '도전',
    icon: TROPHY_ICONS.clocktower,
    iconSrc: TROPHY_ICONS.clocktower,
    rarity: 'bronze',
    unlockHint: '무한 시계탑 20층 이상 돌파',
    matkFlat: 12,
    hpFlat: 80,
    goldBonusPct: 1,
    creditBonusPct: 1,
    isUnlocked: (save) => (save.infiniteTowerBestFloor ?? 0) >= 20,
  },
  {
    id: 'trophy_tower_50',
    name: '무한 시계탑 50층 돌파패',
    category: '도전',
    icon: TROPHY_ICONS.clocktower,
    iconSrc: TROPHY_ICONS.clocktower,
    rarity: 'silver',
    unlockHint: '무한 시계탑 50층 이상 돌파',
    matkFlat: 26,
    hpFlat: 180,
    goldBonusPct: 2,
    creditBonusPct: 1,
    isUnlocked: (save) => (save.infiniteTowerBestFloor ?? 0) >= 50,
  },
  {
    id: 'trophy_tower_100',
    name: '무한 시계탑 100층 제패',
    category: '도전',
    icon: TROPHY_ICONS.clocktower,
    iconSrc: TROPHY_ICONS.clocktower,
    rarity: 'mythic',
    unlockHint: '무한 시계탑 100층 이상 돌파',
    matkFlat: 70,
    hpFlat: 480,
    goldBonusPct: 5,
    creditBonusPct: 3,
    isUnlocked: (save) => (save.infiniteTowerBestFloor ?? 0) >= 100,
  },
  {
    id: 'trophy_rush_5',
    name: '보스 러시 Wave 5 돌파',
    category: '토벌',
    icon: TROPHY_ICONS.clocktower,
    iconSrc: TROPHY_ICONS.clocktower,
    rarity: 'bronze',
    unlockHint: '보스 러시 최고 기록 Wave 5 달성',
    matkFlat: 10,
    hpFlat: 60,
    goldBonusPct: 1,
    creditBonusPct: 0,
    isUnlocked: (save) => (save.bossRushBestWave ?? 0) >= 5,
  },

  // Shelf 3: Boss Rush, Cards & Constellations (13..18)
  {
    id: 'trophy_rush_15',
    name: '보스 러시 Wave 15 돌파',
    category: '토벌',
    icon: TROPHY_ICONS.clocktower,
    iconSrc: TROPHY_ICONS.clocktower,
    rarity: 'silver',
    unlockHint: '보스 러시 최고 기록 Wave 15 달성',
    matkFlat: 24,
    hpFlat: 160,
    goldBonusPct: 2,
    creditBonusPct: 1,
    isUnlocked: (save) => (save.bossRushBestWave ?? 0) >= 15,
  },
  {
    id: 'trophy_rush_30',
    name: '보스 러시 Wave 30 완주',
    category: '토벌',
    icon: TROPHY_ICONS.abyss,
    iconSrc: TROPHY_ICONS.abyss,
    rarity: 'mythic',
    unlockHint: '보스 러시 최고 기록 Wave 30 달성',
    matkFlat: 68,
    hpFlat: 460,
    goldBonusPct: 5,
    creditBonusPct: 3,
    isUnlocked: (save) => (save.bossRushBestWave ?? 0) >= 30,
  },
  {
    id: 'trophy_card_10',
    name: '마물 카드 수집가',
    category: '수집',
    icon: TROPHY_ICONS.bestiary,
    iconSrc: TROPHY_ICONS.bestiary,
    rarity: 'bronze',
    unlockHint: '고유 마물 카드 10종 이상 수집',
    matkFlat: 8,
    hpFlat: 50,
    goldBonusPct: 1,
    creditBonusPct: 1,
    isUnlocked: (save) => countOwnedUniqueCards(save) >= 10,
  },
  {
    id: 'trophy_card_45',
    name: '마물 카드 학자',
    category: '수집',
    icon: TROPHY_ICONS.bestiary,
    iconSrc: TROPHY_ICONS.bestiary,
    rarity: 'silver',
    unlockHint: '고유 마물 카드 45종 이상 수집',
    matkFlat: 20,
    hpFlat: 140,
    goldBonusPct: 2,
    creditBonusPct: 1,
    isUnlocked: (save) => countOwnedUniqueCards(save) >= 45,
  },
  {
    id: 'trophy_card_100',
    name: '마물 카드 대백과',
    category: '수집',
    icon: TROPHY_ICONS.bestiary,
    iconSrc: TROPHY_ICONS.bestiary,
    rarity: 'mythic',
    unlockHint: '고유 마물 카드 100종 이상 수집',
    matkFlat: 60,
    hpFlat: 420,
    goldBonusPct: 4,
    creditBonusPct: 3,
    isUnlocked: (save) => countOwnedUniqueCards(save) >= 100,
  },
  {
    id: 'trophy_constellation_6',
    name: '성좌 각성 입문자',
    category: '성장',
    icon: TROPHY_ICONS.aetheria,
    iconSrc: TROPHY_ICONS.aetheria,
    rarity: 'bronze',
    unlockHint: '성좌 노드 6개 이상 각성',
    matkFlat: 10,
    hpFlat: 60,
    goldBonusPct: 0,
    creditBonusPct: 2,
    isUnlocked: (save) => countUniqueConstellationNodes(save) >= 6,
  },

  // Shelf 4: Celestial Atlas, Relics, Bonds, Pets & Furnace (19..24)
  {
    id: 'trophy_constellation_24',
    name: '천구도 중급 탐험가',
    category: '성장',
    icon: TROPHY_ICONS.aetheria,
    iconSrc: TROPHY_ICONS.aetheria,
    rarity: 'silver',
    unlockHint: '성좌 노드 24개 이상 각성',
    matkFlat: 24,
    hpFlat: 150,
    goldBonusPct: 1,
    creditBonusPct: 2,
    isUnlocked: (save) => countUniqueConstellationNodes(save) >= 24,
  },
  {
    id: 'trophy_constellation_48',
    name: '48성좌 완전 개화',
    category: '성장',
    icon: TROPHY_ICONS.aetheria,
    iconSrc: TROPHY_ICONS.aetheria,
    rarity: 'mythic',
    unlockHint: '성좌 노드 48개 완전 개화',
    matkFlat: 72,
    hpFlat: 500,
    goldBonusPct: 4,
    creditBonusPct: 4,
    isUnlocked: (save) => countUniqueConstellationNodes(save) >= 48,
  },
  {
    id: 'trophy_relic_guardian',
    name: '창립 성유물 수호자',
    category: '수집',
    icon: TROPHY_ICONS.aetheria,
    iconSrc: TROPHY_ICONS.aetheria,
    rarity: 'gold',
    unlockHint: '창립 성유물 강화 레벨 합계 15 달성',
    matkFlat: 34,
    hpFlat: 240,
    goldBonusPct: 2,
    creditBonusPct: 2,
    isUnlocked: (save) => sumRecordValues(save.foundingRelicLevels) >= 15,
  },
  {
    id: 'trophy_bond_wreath',
    name: '사제 인연 & 우정 화관',
    category: '인연',
    icon: TROPHY_ICONS.academy,
    iconSrc: TROPHY_ICONS.academy,
    rarity: 'gold',
    unlockHint: '선생님 인연 스토리 4편 완료 또는 동기 우정 Lv 합계 8 달성',
    matkFlat: 26,
    hpFlat: 220,
    goldBonusPct: 2,
    creditBonusPct: 3,
    isUnlocked: (save) =>
      countCompletedBondStories(save) >= 4 || sumRecordValues(save.classmateBondLevels) >= 8,
  },
  {
    id: 'trophy_pet_master',
    name: '환수 길들이기 명인',
    category: '인연',
    icon: TROPHY_ICONS.bestiary,
    iconSrc: TROPHY_ICONS.bestiary,
    rarity: 'silver',
    unlockHint: '파트너 환수 8마리 이상 영입',
    matkFlat: 18,
    hpFlat: 160,
    goldBonusPct: 1,
    creditBonusPct: 2,
    isUnlocked: (save) => countOwnedPets(save) >= 8,
  },
  {
    id: 'trophy_furnace_starlight',
    name: '황금 마력 화로 · 별빛 각성',
    category: '성장',
    icon: TROPHY_ICONS.aetheria,
    iconSrc: TROPHY_ICONS.aetheria,
    rarity: 'gold',
    unlockHint: '황금 마력 화로 레벨 합계 30 또는 별빛 각성 Lv.10 달성',
    matkFlat: 40,
    hpFlat: 280,
    goldBonusPct: 3,
    creditBonusPct: 2,
    isUnlocked: (save) =>
      sumRecordValues(save.goldFurnaceLevels) >= 30 || (save.starlightMasteryLv ?? 0) >= 10,
  },

  // Shelf 5: Sky-Continent, Star-Sea & Tir Na Nog Chronicles (25..30)
  {
    id: 'trophy_ch7_clear',
    name: '에테리아 천상 계승 휘장',
    category: '탐험',
    icon: TROPHY_ICONS.aetheria,
    iconSrc: TROPHY_ICONS.aetheria,
    rarity: 'mythic',
    unlockHint: '에피소드 Ch.7-7 천상 수호신장 루미나스 완료',
    matkFlat: 82,
    hpFlat: 580,
    goldBonusPct: 4,
    creditBonusPct: 4,
    isUnlocked: (save) => hasStory(save, 'ep_7_7'),
  },
  {
    id: 'trophy_ch8_clear',
    name: '별바다 영원한 새벽 대관',
    category: '탐험',
    icon: TROPHY_ICONS.starsea,
    iconSrc: TROPHY_ICONS.starsea,
    rarity: 'mythic',
    unlockHint: '에피소드 Ch.8-6 창세신 루미에르 완료',
    matkFlat: 96,
    hpFlat: 680,
    goldBonusPct: 5,
    creditBonusPct: 4,
    isUnlocked: (save) => hasStory(save, 'ep_8_6'),
  },
  {
    id: 'trophy_ch9_pioneer',
    name: '티르 나 노그 나루터 증표',
    category: '탐험',
    icon: TROPHY_ICONS.starsea,
    iconSrc: TROPHY_ICONS.starsea,
    rarity: 'gold',
    unlockHint: '에피소드 Ch.9-1 은빛 나루터 사공 마난난 완료',
    matkFlat: 64,
    hpFlat: 460,
    goldBonusPct: 3,
    creditBonusPct: 3,
    isUnlocked: (save) => hasStory(save, 'ep_9_1'),
  },
  {
    id: 'trophy_ch9_finale',
    name: '태초 사계절 화관 신화패',
    category: '탐험',
    icon: TROPHY_ICONS.starsea,
    iconSrc: TROPHY_ICONS.starsea,
    rarity: 'mythic',
    unlockHint: '에피소드 Ch.9-6 태초 사계절 여왕 티타니아 완료',
    matkFlat: 120,
    hpFlat: 880,
    goldBonusPct: 6,
    creditBonusPct: 5,
    isUnlocked: (save) => hasStory(save, 'ep_9_6'),
  },
  {
    id: 'trophy_rush_45',
    name: '보스 러시 Wave 45 돌파',
    category: '토벌',
    icon: TROPHY_ICONS.abyss,
    iconSrc: TROPHY_ICONS.abyss,
    rarity: 'gold',
    unlockHint: '보스 러시 최고 기록 Wave 45 달성',
    matkFlat: 76,
    hpFlat: 540,
    goldBonusPct: 4,
    creditBonusPct: 3,
    isUnlocked: (save) => (save.bossRushBestWave ?? 0) >= 45,
  },
  {
    id: 'trophy_rush_62',
    name: '보스 러시 Wave 62 완전 제패',
    category: '토벌',
    icon: TROPHY_ICONS.starsea,
    iconSrc: TROPHY_ICONS.starsea,
    rarity: 'mythic',
    unlockHint: '보스 러시 최고 기록 Wave 62 달성',
    matkFlat: 118,
    hpFlat: 840,
    goldBonusPct: 6,
    creditBonusPct: 5,
    isUnlocked: (save) => (save.bossRushBestWave ?? 0) >= 62,
  },

  // Shelf 6: Ultimate Collection, Pets, Tower & Classmates (31..36)
  {
    id: 'trophy_card_180',
    name: '마물 카드 대도서관장',
    category: '수집',
    icon: TROPHY_ICONS.bestiary,
    iconSrc: TROPHY_ICONS.bestiary,
    rarity: 'gold',
    unlockHint: '고유 마물 카드 180종 이상 수집',
    matkFlat: 74,
    hpFlat: 520,
    goldBonusPct: 4,
    creditBonusPct: 3,
    isUnlocked: (save) => countOwnedUniqueCards(save) >= 180,
  },
  {
    id: 'trophy_card_278',
    name: '마물 카드 278종 완전 도감',
    category: '수집',
    icon: TROPHY_ICONS.starsea,
    iconSrc: TROPHY_ICONS.starsea,
    rarity: 'mythic',
    unlockHint: '고유 마물 카드 278종 전원 수집',
    matkFlat: 115,
    hpFlat: 820,
    goldBonusPct: 6,
    creditBonusPct: 5,
    isUnlocked: (save) => countOwnedUniqueCards(save) >= 278,
  },
  {
    id: 'trophy_pet_20',
    name: '신화 환수 대사육사',
    category: '인연',
    icon: TROPHY_ICONS.bestiary,
    iconSrc: TROPHY_ICONS.bestiary,
    rarity: 'gold',
    unlockHint: '파트너 환수 20마리 이상 영입',
    matkFlat: 52,
    hpFlat: 380,
    goldBonusPct: 3,
    creditBonusPct: 3,
    isUnlocked: (save) => countOwnedPets(save) >= 20,
  },
  {
    id: 'trophy_pet_32',
    name: '32환수 성좌 인연 마스터',
    category: '인연',
    icon: TROPHY_ICONS.starsea,
    iconSrc: TROPHY_ICONS.starsea,
    rarity: 'mythic',
    unlockHint: '파트너 환수 32마리 전원 영입·각성',
    matkFlat: 108,
    hpFlat: 760,
    goldBonusPct: 5,
    creditBonusPct: 5,
    isUnlocked: (save) => countOwnedPets(save) >= 32,
  },
  {
    id: 'trophy_tower_140',
    name: '무한 시계탑 140층 초월패',
    category: '도전',
    icon: TROPHY_ICONS.clocktower,
    iconSrc: TROPHY_ICONS.clocktower,
    rarity: 'mythic',
    unlockHint: '무한 시계탑 140층 이상 돌파',
    matkFlat: 110,
    hpFlat: 780,
    goldBonusPct: 6,
    creditBonusPct: 4,
    isUnlocked: (save) => (save.infiniteTowerBestFloor ?? 0) >= 140,
  },
  {
    id: 'trophy_classmates_max',
    name: '4인 동기 영원한 우정 반지',
    category: '인연',
    icon: TROPHY_ICONS.academy,
    iconSrc: TROPHY_ICONS.academy,
    rarity: 'mythic',
    unlockHint: '동기 4인 전원 합동 스터디 우정 Lv.5 (합계 20) 달성',
    matkFlat: 88,
    hpFlat: 640,
    goldBonusPct: 4,
    creditBonusPct: 5,
    isUnlocked: (save) => sumRecordValues(save.classmateBondLevels) >= 20,
  },
];

export const TROPHY_MAP: Record<string, TrophyData> = Object.fromEntries(
  TROPHIES.map((t) => [t.id, t])
);

export function normalizeUnlockedTrophyIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const item of raw) {
    if (
      typeof item === 'string' &&
      Object.prototype.hasOwnProperty.call(TROPHY_MAP, item) &&
      !seen.has(item)
    ) {
      seen.add(item);
      clean.push(item);
    }
  }
  return clean;
}

export function getEligibleTrophyIds(save: PlayerSaveState): string[] {
  return TROPHIES.filter((t) => t.isUnlocked(save)).map((t) => t.id);
}

export function computeTrophyBonuses(
  save: { unlockedTrophyIds?: string[] } & Partial<PlayerSaveState>
): TrophyBonusSummary {
  const displayedIds = normalizeUnlockedTrophyIds(save.unlockedTrophyIds);
  let matkFlat = 0;
  let hpFlat = 0;
  let goldBonusPct = 0;
  let creditBonusPct = 0;

  for (const id of displayedIds) {
    const trophy = TROPHY_MAP[id];
    if (!trophy) continue;
    matkFlat += trophy.matkFlat;
    hpFlat += trophy.hpFlat;
    goldBonusPct += trophy.goldBonusPct;
    creditBonusPct += trophy.creditBonusPct;
  }

  const eligibleCount = Array.isArray(save.completedStories)
    ? TROPHIES.filter((t) => t.isUnlocked(save as PlayerSaveState)).length
    : 0;

  return {
    displayedCount: displayedIds.length,
    eligibleCount,
    matkFlat,
    hpFlat,
    goldBonusPct,
    creditBonusPct,
  };
}

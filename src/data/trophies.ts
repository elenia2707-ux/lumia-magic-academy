import { GEAR_MAP } from './gear';
import { MATERIALS, MONSTER_MAP } from './monsters';
import { MONSTER_CARDS, getMonsterCardStarTier } from './monsterCards';
import { PET_MAP } from './pets';
import { FOUNDING_RELIC_MAP } from './relics';
import { SPELL_MAP } from './spells';
import { STORIES } from './stories';
import type { PlayerSaveState, TrophyId } from '../types/game';

export type TrophyRarity = 'bronze' | 'silver' | 'gold' | 'mythic';

export type TrophyCategory =
  | '학업'
  | '탐험'
  | '토벌'
  | '도전'
  | '수집'
  | '성장'
  | '인연';

export interface TrophyData {
  id: TrophyId;
  name: string;
  category: TrophyCategory;
  icon: string;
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
    icon: GEAR_MAP.gear_brooch.icon,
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
    icon: GEAR_MAP.gear_g2_crest.icon,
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
    icon: GEAR_MAP.gear_g3_hat.icon,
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
    icon: GEAR_MAP.gear_g3_crest.icon,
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
    icon: GEAR_MAP.gear_g4_abyss_crown.icon,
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
    icon: GEAR_MAP.gear_g4_abyss_seal.icon,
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
    icon: MONSTER_MAP.boss_demon_archduke_balor.sprite,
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
    icon: MONSTER_MAP.boss_demon_king_malleus.sprite,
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
    icon: MATERIALS.mat_clock_gear.icon,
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
    icon: FOUNDING_RELIC_MAP.relic_lightning_pocketwatch.icon,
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
    icon: FOUNDING_RELIC_MAP.relic_ice_hourglass.icon,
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
    icon: SPELL_MAP.fire_phoenix.icon,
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
    icon: SPELL_MAP.fire_crimson_supernova.icon,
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
    icon: SPELL_MAP.origin_fire_prominence_genesis.icon,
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
    icon: MATERIALS.item_scroll.icon,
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
    icon: GEAR_MAP.item_grimoire.icon,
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
    icon: FOUNDING_RELIC_MAP.relic_fire_feather.icon,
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
    icon: MATERIALS.mat_star_crystal.icon,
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
    icon: FOUNDING_RELIC_MAP.relic_fire_compass.icon,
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
    icon: FOUNDING_RELIC_MAP.relic_lightning_astrolabe.icon,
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
    icon: FOUNDING_RELIC_MAP.relic_fire_chalice.icon,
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
    icon: FOUNDING_RELIC_MAP.relic_earth_seed.icon,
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
    icon: PET_MAP.pet_fire_04.sprite,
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
    icon: FOUNDING_RELIC_MAP.relic_earth_scale.icon,
    rarity: 'gold',
    unlockHint: '황금 마력 화로 레벨 합계 30 또는 별빛 각성 Lv.10 달성',
    matkFlat: 40,
    hpFlat: 280,
    goldBonusPct: 3,
    creditBonusPct: 2,
    isUnlocked: (save) =>
      sumRecordValues(save.goldFurnaceLevels) >= 30 || (save.starlightMasteryLv ?? 0) >= 10,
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

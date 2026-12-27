export {
  canUnlockConstellationNode,
  computeConstellationBonuses,
  computeSchoolBulkConstellationUnlock,
  CONSTELLATION_NODE_MAP,
  CONSTELLATION_NODES,
  CONSTELLATION_SCHOOL_META,
  type ConstellationBonusSummary,
  type ConstellationNodeData,
  type ConstellationNodeEffects,
  type ConstellationSchoolMeta,
  normalizeConstellationNodes,
} from '../data/constellationTree';
import { computeConstellationBonuses } from '../data/constellationTree';
export {
  CAMPUS_BUFF_DEFS,
  CAMPUS_BUFF_DURATION_MS,
  CAMPUS_BUFF_LIST,
  CAMPUS_EVENT_MAP,
  CAMPUS_EVENTS,
  type CampusBuffDef,
  type CampusBuffModifiers,
  type CampusEventChoice,
  type CampusEventData,
  getActiveCampusBuffModifiers,
  normalizeActiveCampusBuffs,
  pickRandomCampusEvent,
} from '../data/campusEvents';
import { getActiveCampusBuffModifiers } from '../data/campusEvents';
export {
  buildAutoExpeditionPlan,
  canDispatchExpedition,
  computeExpeditionPreview,
  EXPEDITION_ROUTE_MAP,
  EXPEDITION_ROUTES,
  type ExpeditionPreview,
  type ExpeditionRewardResult,
  type ExpeditionRouteData,
  getIdleExpeditionPets,
  isExpeditionComplete,
  MAX_EXPEDITION_SLOTS,
  normalizePetExpeditions,
  resolveExpeditionReward,
} from '../data/expeditions';
export {
  computeTrophyBonuses,
  getEligibleTrophyIds,
  normalizeUnlockedTrophyIds,
  TROPHIES,
  TROPHY_MAP,
  type TrophyBonusSummary,
  type TrophyCategory,
  type TrophyData,
  type TrophyRarity,
} from '../data/trophies';
import { computeTrophyBonuses } from '../data/trophies';
export {
  ALL_GOLD_FURNACE_IDS,
  type BulkGoldFurnacePlan,
  computeBulkGoldFurnaceUpgrade,
  computeGoldFurnaceBonuses,
  getGoldFurnaceUpgradeCost,
  GOLD_FURNACE_MAP,
  GOLD_FURNACE_TRACKS,
  isGoldFurnaceUnlocked,
  MAX_GOLD_FURNACE_LEVEL,
  normalizeGoldFurnaceLevels,
} from '../data/furnace';
import { computeGoldFurnaceBonuses } from '../data/furnace';
export {
  ALL_CLASSMATE_IDS,
  canStudyWithClassmate,
  CLASSMATES,
  type ClassmateData,
  type ClassmateStrikerSkill,
  type ClassmateStudyCost,
  type ClassmateSynergyBonuses,
  computeClassmateStrikerMultiplier,
  computeClassmateSynergyBonuses,
  formatClassmateActiveEffect,
  getClassmateArtbook,
  getClassmateSprite,
  getClassmateStudyCost,
  isClassmateStrikerUnlocked,
  MAX_CLASSMATE_BOND_LEVEL,
  normalizeClassmateBondLevels,
} from '../data/classmates';
import {
  ALL_CLASSMATE_IDS,
  CLASSMATES,
  computeClassmateSynergyBonuses,
  isClassmateStrikerUnlocked,
} from '../data/classmates';
export {
  BOSS_RUSH_MAX_WAVE,
  BOSS_RUSH_MILESTONES,
  BOSS_RUSH_WAVES,
  type BossRushMilestoneBonus,
  type BossRushWaveConfig,
  getBossRushWaveConfig,
  isBossRushUnlocked,
} from '../data/bossRush';
export {
  CARD_STAR_THRESHOLDS,
  computeMonsterCardBonuses,
  formatMonsterCardStat,
  getMonsterCardStarTier,
  MONSTER_CARD_MAP,
  MONSTER_CARDS,
  type MonsterCardBonusSummary,
  normalizeEquippedMonsterCards,
  normalizeOwnedMonsterCards,
} from '../data/monsterCards';
import {
  computeMonsterCardBonuses,
  getMonsterCardStarTier,
  MONSTER_CARDS,
} from '../data/monsterCards';
export {
  MAX_HERO_LEVEL,
  getEffectiveLevelCap,
  getEffectiveZoneKills,
  getGradeLevelCap,
} from './pacing';
import {
  getEffectiveLevelCap,
  getEffectiveZoneKills,
  MAX_HERO_LEVEL,
} from './pacing';
export { getBossSignatureVisualSpec } from './bossVfxChoreography';
export {
  ALCHEMY_RECIPE_MAP,
  ALCHEMY_RECIPES,
  canTransmuteAlchemy,
  canUpgradeFoundingRelic,
  computeAlchemyMaxBatches,
  computeFoundingRelicsBonuses,
  FOUNDING_RELIC_MAP,
  FOUNDING_RELIC_SCHOOLS,
  FOUNDING_RELICS,
  getFoundingRelicUpgradeCost,
  MAX_FOUNDING_RELIC_LEVEL,
  normalizeFoundingRelicsMap,
} from '../data/relics';
import { computeFoundingRelicsBonuses } from '../data/relics';
import { ELEMENT_ORDER, ELEMENTS, getElementMultiplier } from '../data/elements';
import {
  ENGRAVING_DEF_MAP,
  ENGRAVING_STAT_DEFS,
  formatEngravingLine,
  getGearEngravingCost,
  getPureGoldEngravingCost,
  isGearEngravable,
  normalizeGearEngravingsMap,
  rollGearEngravings,
  type EngravingStatDefinition,
  type GearEngravingCost,
} from '../data/engravings';
import {
  computeGearSetBonuses,
  GEAR_MAP,
  GEAR_SET_LIST,
  GEAR_SETS,
  getGearEnhanceCost,
  getMaxGearEnhanceLevel,
  type ActiveGearSetStatus,
  type GearSetBonusSummary,
  type GearSetDef,
  type GearSetTierDef,
} from '../data/gear';
export {
  type ActiveGearSetStatus,
  computeGearSetBonuses,
  GEAR_SET_LIST,
  GEAR_SETS,
  type GearSetBonusSummary,
  type GearSetDef,
  type GearSetTierDef,
};
import {
  BOSS_CODEX_TIERS,
  CODEX_TIERS,
  MATERIALS,
  MONSTER_MAP,
  MONSTERS,
  ZONE_MAP,
} from '../data/monsters';
import {
  getPassiveGradeCap,
  getPassiveUpgradeCost,
  PASSIVE_MAP,
  PASSIVE_SKILLS,
  type PassiveSkillData,
  type PassiveSkillId,
} from '../data/passives';
import { PET_MAP, PETS } from '../data/pets';
import { ensureDailyReset } from '../data/quests';
import { ORIGIN_SPELL_BY_ELEMENT, SPELL_MAP, SPELLS } from '../data/spells';
import { STORIES, STORY_MAP } from '../data/stories';
import { TEACHERS } from '../data/teachers';
import { HONOR_TITLE_MAP, HONOR_TITLES, type HonorTitleDef } from '../data/titles';
import type {
  BossPatternId,
  ClassmateId,
  ElementType,
  GearEngravingLine,
  GearItemData,
  GearSetId,
  GearSlot,
  GoldFurnaceTrackId,
  MonsterCardSlot,
  OfflineRewardSummary,
  PetData,
  PlayerSaveState,
  SlotCondition,
  SpellData,
  StoryEpisodeData,
  TeacherId,
  TowerTrialId,
  TowerTrialInfo,
} from '../types/game';

export {
  HONOR_TITLE_MAP,
  HONOR_TITLES,
  type HonorTitleDef,
  ENGRAVING_DEF_MAP,
  ENGRAVING_STAT_DEFS,
  formatEngravingLine,
  getGearEngravingCost,
  getPureGoldEngravingCost,
  getPassiveGradeCap,
  getPassiveUpgradeCost,
  isGearEngravable,
  normalizeGearEngravingsMap,
  PASSIVE_MAP,
  PASSIVE_SKILLS,
  rollGearEngravings,
  type EngravingStatDefinition,
  type GearEngravingCost,
  type PassiveSkillData,
  type PassiveSkillId,
};

export interface DualPetResonance {
  type: 'same' | 'adjacent';
  element?: ElementType;
  elementBonusPct: number;
  spdPct: number;
  matkPct: number;
  label: string;
}

export interface ComputedHeroStats {
  maxHp: number;
  maxMp: number;
  matk: number;
  def: number;
  spd: number;
  elementBonusPct: Record<ElementType, number>;
  critRateBonus: number;
  critDmgBonus: number;
  mpRegenPerTurn: number;
  bossDamagePct: number;
  reactionBonusPct: number;
  originDamagePct: number;
  originChargeBonusPct: number;
  astralBindBonusPct: number;
  powerScore: number;
  resonance: DualPetResonance | null;
}

export interface SpellMasteryBonuses {
  critRateBonus: number;
  critDmgBonus: number;
  statusChanceBonus: number;
  healShieldMult: number;
  buffBonusTurns: number;
  defPen: number;
}

export function getMaxSpellLevel(grade: number): number {
  if (grade >= 4) return 50;
  if (grade === 3) return 30;
  if (grade === 2) return 20;
  return 10;
}

export function getSpellLevelMultiplier(spellLv = 1): number {
  const lv = Math.max(1, Math.floor(spellLv || 1));
  return Number((1 + (lv - 1) * 0.05).toFixed(4));
}

export function getSpellVisualTier(spellLv = 1): 1 | 2 | 3 {
  if (spellLv >= 20) return 3;
  if (spellLv >= 10) return 2;
  return 1;
}

export function getSpellMasteryBonuses(spellLv = 1): SpellMasteryBonuses {
  const lv = Math.max(1, Math.floor(spellLv || 1));
  return {
    critRateBonus: lv >= 10 ? 0.04 : 0,
    healShieldMult: lv >= 20 ? 1.12 : lv >= 10 ? 1.05 : 1.0,
    statusChanceBonus: lv >= 20 ? 0.08 : 0,
    buffBonusTurns: lv >= 20 ? 1 : 0,
    critDmgBonus: lv >= 30 ? 0.15 : 0,
    defPen: lv >= 50 ? 0.15 : 0,
  };
}

export function getSpellUpgradeCost(
  spell: Pick<SpellData, 'tier'>,
  currentLv: number
): {
  credits: number;
  gold: number;
  scrolls: number;
  isBreakthrough: boolean;
} {
  const lv = Math.max(1, Math.floor(currentLv || 1));
  const nextLv = lv + 1;
  const tier = spell.tier ?? 1;
  const tierMult =
    tier >= 5 ? 1.85 : tier === 4 ? 1.65 : tier === 3 ? 1.45 : tier === 2 ? 1.2 : 1.0;
  const isBreakthrough = nextLv % 10 === 0;
  return {
    credits: Math.round((6 + lv * 3) * tierMult),
    gold: Math.round((70 + lv * 50 + lv * lv * 6) * tierMult),
    scrolls: isBreakthrough ? Math.floor(nextLv / 10) + (tier >= 5 ? 1 : 0) : 0,
    isBreakthrough,
  };
}

export interface BulkUpgradePlan {
  steps: number;
  nextLv: number;
  totalCredits: number;
  totalGold: number;
  totalScrolls: number;
  breakthroughs: number[];
}

export function computeBulkSpellUpgrade(
  save: Pick<PlayerSaveState, 'grade' | 'credits' | 'gold' | 'materials' | 'spellLevels'>,
  spellId: string,
  maxSteps = 5
): BulkUpgradePlan {
  const sp = SPELL_MAP[spellId];
  const curLv = Math.max(1, save.spellLevels[spellId] ?? 1);
  const cap = getMaxSpellLevel(save.grade);
  if (!sp || curLv >= cap || maxSteps <= 0) {
    return { steps: 0, nextLv: curLv, totalCredits: 0, totalGold: 0, totalScrolls: 0, breakthroughs: [] };
  }
  let lv = curLv;
  let creditsLeft = save.credits;
  let goldLeft = save.gold;
  let scrollsLeft = save.materials.item_scroll ?? 0;
  let totalCredits = 0;
  let totalGold = 0;
  let totalScrolls = 0;
  const breakthroughs: number[] = [];
  let steps = 0;

  while (steps < maxSteps && lv < cap) {
    const c = getSpellUpgradeCost(sp, lv);
    if (creditsLeft < c.credits || goldLeft < c.gold || scrollsLeft < c.scrolls) break;
    creditsLeft -= c.credits;
    goldLeft -= c.gold;
    scrollsLeft -= c.scrolls;
    totalCredits += c.credits;
    totalGold += c.gold;
    totalScrolls += c.scrolls;
    lv += 1;
    steps += 1;
    if (c.isBreakthrough) breakthroughs.push(lv);
  }
  return { steps, nextLv: lv, totalCredits, totalGold, totalScrolls, breakthroughs };
}

export function computeBulkPassiveUpgrade(
  save: Pick<PlayerSaveState, 'grade' | 'credits' | 'gold' | 'materials'> & {
    passiveLevels?: Record<string, number>;
  },
  passiveId: string,
  maxSteps = 5
): BulkUpgradePlan {
  const skill = PASSIVE_MAP[passiveId];
  const curLv = Math.max(0, save.passiveLevels?.[passiveId] ?? 0);
  if (!skill) {
    return { steps: 0, nextLv: curLv, totalCredits: 0, totalGold: 0, totalScrolls: 0, breakthroughs: [] };
  }
  const cap = getPassiveGradeCap(skill, save.grade);
  if (curLv >= cap || maxSteps <= 0) {
    return { steps: 0, nextLv: curLv, totalCredits: 0, totalGold: 0, totalScrolls: 0, breakthroughs: [] };
  }
  let lv = curLv;
  let creditsLeft = save.credits;
  let goldLeft = save.gold;
  let scrollsLeft = save.materials.item_scroll ?? 0;
  let totalCredits = 0;
  let totalGold = 0;
  let totalScrolls = 0;
  const breakthroughs: number[] = [];
  let steps = 0;

  while (steps < maxSteps && lv < cap) {
    const c = getPassiveUpgradeCost(skill, lv);
    if (creditsLeft < c.credits || goldLeft < c.gold || scrollsLeft < c.scrolls) break;
    creditsLeft -= c.credits;
    goldLeft -= c.gold;
    scrollsLeft -= c.scrolls;
    totalCredits += c.credits;
    totalGold += c.gold;
    totalScrolls += c.scrolls;
    lv += 1;
    steps += 1;
    if (c.isBreakthrough) breakthroughs.push(lv);
  }
  return { steps, nextLv: lv, totalCredits, totalGold, totalScrolls, breakthroughs };
}

// Idle classroom duration curve (seconds):
// Grade 1 (Lv.0..9): 30s -> 30m (quick onboarding -> idle pacing)
// Grade 2 (Lv.10..19): 10m -> 30m (compressed v3.2 tempo)
// Grade 3 (Lv.20..29): 33m -> 60m (senior research tempo)
const LESSON_DURATION_TABLE_SEC = [
  30, 50, 85, 140, 230, 380, 600, 900, 1320, 1800,
  600, 720, 840, 960, 1100, 1240, 1380, 1520, 1660, 1800,
  2000, 2180, 2360, 2540, 2720, 2900, 3080, 3260, 3440, 3600,
];

export function getMaxLessonLevel(grade: number): number {
  if (grade >= 3) return 30;
  return grade >= 2 ? 20 : 10;
}

export function getLessonCatchUpMultiplier(
  lessonLevels: Record<ElementType, number>,
  element: ElementType
): number {
  const myLv = lessonLevels[element] ?? 0;
  const maxLv = Math.max(
    lessonLevels.fire ?? 0,
    lessonLevels.ice ?? 0,
    lessonLevels.earth ?? 0,
    lessonLevels.lightning ?? 0
  );
  return myLv < maxLv ? 1.5 : 1.0;
}

export function getMaxPetLevel(grade: number): number {
  if (grade >= 4) return 65;
  if (grade >= 3) return 50;
  return grade >= 2 ? 35 : 20;
}

export function canAwakenPet(
  save: Pick<
    PlayerSaveState,
    'grade' | 'completedStories' | 'ownedPets' | 'petAffinity' | 'gold' | 'materials'
  >,
  targetPetId: string
): { ok: boolean; reason?: string; sourcePetId?: string } {
  const pet = PET_MAP[targetPetId];
  if (!pet || !pet.awakensFromPetId || !pet.awakeningCost) {
    return { ok: false, reason: '성좌 각성 대상 환수가 아닙니다.' };
  }
  if (save.ownedPets[targetPetId]) {
    return { ok: false, reason: '이미 성좌 각성을 완료했습니다.', sourcePetId: pet.awakensFromPetId };
  }
  const isGrad = save.grade >= 4 || save.completedStories.includes('ep_3_5');
  if (!isGrad) {
    return { ok: false, reason: '3학년 졸업시험 합격 후 성좌 각성이 해금됩니다.', sourcePetId: pet.awakensFromPetId };
  }
  const srcId = pet.awakensFromPetId;
  const srcPet = PET_MAP[srcId];
  const srcOwned = save.ownedPets[srcId];
  if (!srcOwned) {
    return { ok: false, reason: `${srcPet?.name ?? '3학년 환수'} 영입 필요`, sourcePetId: srcId };
  }
  if (srcOwned.level < 50) {
    return {
      ok: false,
      reason: `${srcPet?.name ?? '선행 환수'} Lv.50 필요 (현재 Lv.${srcOwned.level})`,
      sourcePetId: srcId,
    };
  }
  const srcAff = save.petAffinity?.[srcId] ?? 0;
  if (srcAff < 100) {
    return {
      ok: false,
      reason: `${srcPet?.name ?? '선행 환수'} 교감 100 필요 (현재 ${srcAff}/100)`,
      sourcePetId: srcId,
    };
  }
  const c = pet.awakeningCost;
  if (save.gold < c.gold) {
    return { ok: false, reason: `골드 ${c.gold.toLocaleString()}G 필요`, sourcePetId: srcId };
  }
  if ((save.materials.mat_star_crystal ?? 0) < c.starCrystals) {
    return { ok: false, reason: `별빛 결정 ${c.starCrystals}개 필요`, sourcePetId: srcId };
  }
  if ((save.materials.mat_clock_gear ?? 0) < c.clockGears) {
    return { ok: false, reason: `시계탑 태엽 ${c.clockGears}개 필요`, sourcePetId: srcId };
  }
  if ((save.materials.item_scroll ?? 0) < c.scrolls) {
    return { ok: false, reason: `고대 주문서 ${c.scrolls}장 필요`, sourcePetId: srcId };
  }
  return { ok: true, sourcePetId: srcId };
}

export function getSelfStudyDurationSec(grade: number): number {
  if (grade >= 3) return 300;
  return grade >= 2 ? 240 : 180;
}

export function expForNextLevel(level: number): number {
  const lv = Math.max(1, level);
  return Math.round(70 + (lv - 1) * 62 + Math.pow(lv - 1, 2.12) * 18);
}

export function expForNextStarlightMastery(masteryLv: number): number {
  return Math.round(32000 + masteryLv * 8500);
}

export function expForNextPetLevel(level: number): number {
  return Math.round(30 + (level - 1) * 25 + Math.max(0, level - 10) * 10);
}

export function applyPetExp(
  petState: { level: number; exp: number },
  gainedExp: number,
  maxLv: number
): { level: number; exp: number; leveledUp: number } {
  let level = petState.level;
  let exp = petState.exp + Math.max(0, gainedExp);
  let leveledUp = 0;
  while (level < maxLv && exp >= expForNextPetLevel(level)) {
    exp -= expForNextPetLevel(level);
    level += 1;
    leveledUp += 1;
  }
  if (level >= maxLv) {
    exp = Math.min(exp, expForNextPetLevel(maxLv));
  }
  return { level, exp, leveledUp };
}

export function canRecruitPet(
  save: Pick<
    PlayerSaveState,
    'grade' | 'completedStories' | 'ownedPets' | 'lessonLevels' | 'gold' | 'materials'
  >,
  petId: string
): { ok: boolean; reason?: string; freeByLesson?: boolean } {
  const pet = PET_MAP[petId];
  if (!pet) {
    return { ok: false, reason: '존재하지 않는 환수입니다.' };
  }
  if (save.ownedPets?.[petId]) {
    return { ok: false, reason: '이미 영입한 환수입니다.' };
  }
  if (pet.awakensFromPetId) {
    return { ok: false, reason: '성좌 각성을 통해 획득하는 환수입니다.' };
  }
  if (pet.grade >= 4) {
    const isGrad = save.grade >= 4 || save.completedStories.includes('ep_3_5');
    if (!isGrad) {
      return { ok: false, reason: '졸업 후 영입 가능한 신화 환수입니다.' };
    }
  } else if (pet.grade > save.grade) {
    return { ok: false, reason: `${pet.grade}학년 진급 후 영입 가능합니다.` };
  }

  if (pet.recruitStoryId) {
    if (!save.completedStories.includes(pet.recruitStoryId)) {
      const st = STORY_MAP[pet.recruitStoryId];
      return {
        ok: false,
        reason: `선행 스토리 [${st?.code ?? pet.recruitStoryId}] 완료 필요`,
      };
    }
    const needGold = Math.max(0, pet.recruitGold ?? 0);
    if (save.gold < needGold) {
      return { ok: false, reason: `골드 ${needGold.toLocaleString()}G 필요` };
    }
    if (pet.recruitMaterials) {
      for (const [matId, qty] of Object.entries(pet.recruitMaterials)) {
        const reqQty = Math.max(0, Math.floor(qty));
        if (reqQty <= 0) continue;
        const haveQty = save.materials?.[matId] ?? 0;
        if (haveQty < reqQty) {
          const matName = MATERIALS[matId]?.name ?? matId;
          return { ok: false, reason: `${matName} ${reqQty}개 필요 (보유 ${haveQty}개)` };
        }
      }
    }
    return { ok: true, freeByLesson: false };
  }

  const lessonLv = save.lessonLevels?.[pet.element] ?? 0;
  const freeByLesson =
    typeof pet.recruitLessonLv === 'number' && lessonLv >= pet.recruitLessonLv;
  if (freeByLesson) {
    return { ok: true, freeByLesson: true };
  }
  const needGold = Math.max(0, pet.recruitGold ?? 0);
  if (save.gold >= needGold) {
    return { ok: true, freeByLesson: false };
  }
  const elLabel = ELEMENTS[pet.element].label;
  return {
    ok: false,
    reason:
      typeof pet.recruitLessonLv === 'number'
        ? `${elLabel} 수업 Lv.${pet.recruitLessonLv} 또는 ${needGold.toLocaleString()}G 필요`
        : `${needGold.toLocaleString()}G 필요`,
  };
}

export function computeBulkPetFeed(
  save: Pick<PlayerSaveState, 'grade' | 'ownedPets' | 'petAffinity' | 'materials'>,
  petId: string,
  maxBiscuits?: number
): {
  count: number;
  level: number;
  exp: number;
  affinity: number;
  leveledUp: number;
  affLvBefore: number;
  affLvAfter: number;
} {
  const owned = save.ownedPets?.[petId];
  const prevAff = Math.max(0, Math.min(100, save.petAffinity?.[petId] ?? 0));
  const affLvBefore = getAffinityLevel(prevAff);
  if (!owned) {
    return {
      count: 0,
      level: 1,
      exp: 0,
      affinity: prevAff,
      leveledUp: 0,
      affLvBefore,
      affLvAfter: affLvBefore,
    };
  }

  const maxLv = getMaxPetLevel(save.grade);
  const available = Math.max(0, Math.floor(save.materials?.item_pet_treat ?? 0));
  const cap =
    typeof maxBiscuits === 'number' && Number.isFinite(maxBiscuits)
      ? Math.max(0, Math.floor(maxBiscuits))
      : available;
  const limit = Math.min(available, cap);

  let level = owned.level;
  let exp = owned.exp;
  let affinity = prevAff;
  let leveledUp = 0;
  let count = 0;

  // Iterative 1-biscuit steps guarantee 100.00% parity with feeding 1 biscuit N times.
  while (count < limit && (level < maxLv || affinity < 100)) {
    const res = applyPetExp({ level, exp }, 30, maxLv);
    level = res.level;
    exp = res.exp;
    leveledUp += res.leveledUp;
    affinity = Math.min(100, affinity + 5);
    count += 1;
  }

  return {
    count,
    level,
    exp,
    affinity,
    leveledUp,
    affLvBefore,
    affLvAfter: getAffinityLevel(affinity),
  };
}

export function getCodexTier(kills: number, isBoss = false): number {
  const tiers = isBoss ? BOSS_CODEX_TIERS : CODEX_TIERS;
  let tier = 0;
  for (const req of tiers) {
    if (kills >= req) tier += 1;
  }
  return tier;
}

export function getAffinityLevel(points: number): number {
  if (points >= 100) return 5;
  if (points >= 75) return 4;
  if (points >= 45) return 3;
  if (points >= 20) return 2;
  return 1;
}

export const MAX_TEACHER_SEMINAR_LEVEL = 5;

export interface TeacherSeminarCost {
  credits: number;
  gold: number;
  materialId: string;
  materialQty: number;
}

export function getTeacherSeminarCost(
  teacherId: TeacherId,
  currentLv: number
): TeacherSeminarCost {
  const lv = Math.max(0, Math.floor(currentLv));
  const matId = TEACHERS[teacherId]?.seminarMaterialId ?? 'mat_star_crystal';
  return {
    credits: 65 + lv * 35,
    gold: 4500 + lv * 3500,
    materialId: matId,
    materialQty: 2 + lv,
  };
}

export function canAttendTeacherSeminar(
  save: Pick<
    PlayerSaveState,
    | 'grade'
    | 'completedStories'
    | 'teacherAffinity'
    | 'teacherSeminarLevels'
    | 'credits'
    | 'gold'
    | 'materials'
  >,
  teacherId: TeacherId
): { ok: boolean; reason?: string } {
  const graduated = save.grade >= 4 || save.completedStories.includes('ep_3_5');
  if (!graduated) {
    return { ok: false, reason: '3학년 졸업시험(Ch.3-5) 합격 후 특별 세미나 개방' };
  }
  const curLv = Math.max(0, save.teacherSeminarLevels?.[teacherId] ?? 0);
  if (curLv >= MAX_TEACHER_SEMINAR_LEVEL) {
    return { ok: false, reason: '특별 세미나 마스터 완료 (Lv.5 MAX)' };
  }
  const affLv = getAffinityLevel(save.teacherAffinity[teacherId] ?? 0);
  if (affLv < 3) {
    return {
      ok: false,
      reason: `${TEACHERS[teacherId].name} 호감도 Lv.3 이상 필요 (현재 Lv.${affLv})`,
    };
  }
  const cost = getTeacherSeminarCost(teacherId, curLv);
  if (save.credits < cost.credits) {
    return { ok: false, reason: `학점 ${cost.credits}점 필요` };
  }
  if (save.gold < cost.gold) {
    return { ok: false, reason: `골드 ${cost.gold.toLocaleString()}G 필요` };
  }
  if ((save.materials[cost.materialId] ?? 0) < cost.materialQty) {
    return { ok: false, reason: `특강 재료 ${cost.materialQty}개 필요` };
  }
  return { ok: true };
}

export function formatTeacherSeminarActiveEffect(teacherId: TeacherId, lv: number): string {
  const n = Math.max(0, Math.min(MAX_TEACHER_SEMINAR_LEVEL, Math.floor(lv)));
  if (n <= 0) return '아직 이수한 특강이 없습니다.';
  switch (teacherId) {
    case 'homeroom':
      return `HP +${n * 95} · 방어 +${n * 8} · 학점 보너스 +${n * 4}%p`;
    case 'fire':
      return `🔥불꽃 +${n * 5}% · 치명타 피해 +${n * 6}%p · 마력 +${n * 8}`;
    case 'ice':
      return `❄️얼음 +${n * 5}% · Tier-5 오리진 피해 +${n * 4}% · MP +${n * 24}`;
    case 'earth':
      return `🌿대지 +${n * 5}% · 성좌 결박 피해 +${n * 4}% · HP +${n * 120}`;
    case 'lightning':
      return `⚡번개 +${n * 5}% · 오리진 충전 +${n * 3}% · 속도 +${n * 2}`;
    case 'headmaster':
      return `보스 피해 +${n * 4}% · 전속성 +${n * 2}% · 마력 +${n * 10}`;
    case 'librarian':
      return `4원소 연쇄 +${n * 6}% · 치명타 확률 +${(n * 1.2).toFixed(1).replace(/\.0$/, '')}%p · MP회복 +${n * 2}`;
    case 'infirmary':
      return `HP +${n * 140} · 방어 +${n * 10} · MP회복 +${n * 2}`;
    case 'workshop':
      return `마력 +${n * 11} · 방어 +${n * 9} · 치명타 피해 +${n * 5}%p · 세공할인 +${n}%p`;
    case 'bestiary':
      return `오리진 충전 +${n * 3}% · 성좌 결박 피해 +${n * 4}% · 마력 +${n * 8} · 속도 +${n}`;
    case 'tactics':
      return `보스 피해 +${n * 4}% · Tier-5 오리진 피해 +${n * 4}% · 치명타 확률 +${n}%p`;
  }
}

export function getInfirmaryElixirHealPct(
  save: Pick<PlayerSaveState, 'teacherAffinity'> | { teacherAffinity?: Partial<Record<TeacherId, number>> }
): number {
  const tier = Math.max(0, getAffinityLevel(save.teacherAffinity?.infirmary ?? 5) - 1);
  return Number((0.18 + tier * 0.04).toFixed(4));
}

export function getWorkshopGoldDiscountPct(
  save: {
    teacherAffinity?: Partial<Record<TeacherId, number>>;
    teacherSeminarLevels?: Partial<Record<TeacherId, number>>;
  }
): number {
  const tier = Math.max(0, getAffinityLevel(save.teacherAffinity?.workshop ?? 5) - 1);
  const semLv = Math.max(0, Math.min(5, Math.floor(save.teacherSeminarLevels?.workshop ?? 0)));
  return Math.min(25, tier * 3 + semLv);
}

export function getDiscountedGearEnhanceCost(
  save: {
    teacherAffinity?: Partial<Record<TeacherId, number>>;
    teacherSeminarLevels?: Partial<Record<TeacherId, number>>;
  },
  item: GearItemData,
  currentLevel: number
): { gold: number; baseGold: number; discountPct: number; materialId: string; materialQty: number } {
  const raw = getGearEnhanceCost(item, currentLevel);
  const discountPct = getWorkshopGoldDiscountPct(save);
  const gold =
    discountPct > 0 ? Math.max(10, Math.round(raw.gold * (1 - discountPct / 100))) : raw.gold;
  return {
    gold,
    baseGold: raw.gold,
    discountPct,
    materialId: raw.materialId,
    materialQty: raw.materialQty,
  };
}

export interface BulkGearEnhancePlan {
  steps: number;
  fromLv: number;
  toLv: number;
  totalGold: number;
  materialId: string;
  totalMaterialQty: number;
}

export function computeBulkGearEnhance(
  save: PlayerSaveState,
  gearId: string,
  maxSteps = 10
): BulkGearEnhancePlan {
  const item = GEAR_MAP[gearId];
  const fromLv = Math.max(0, Math.floor(save.gearEnhancements?.[gearId] ?? 0));
  const maxEnhLv = getMaxGearEnhanceLevel(save.grade);
  if (!item || !save.ownedGearIds.includes(gearId) || fromLv >= maxEnhLv || maxSteps <= 0) {
    const fallbackMat = item
      ? getDiscountedGearEnhanceCost(save, item, Math.min(fromLv, Math.max(0, maxEnhLv - 1)))
          .materialId
      : 'mat_herb';
    return {
      steps: 0,
      fromLv,
      toLv: fromLv,
      totalGold: 0,
      materialId: fallbackMat,
      totalMaterialQty: 0,
    };
  }

  let lv = fromLv;
  let goldLeft = Math.max(0, save.gold);
  let totalGold = 0;
  let totalMaterialQty = 0;
  let materialId = '';
  let matLeft = 0;
  let steps = 0;

  while (steps < maxSteps && lv < maxEnhLv) {
    const cost = getDiscountedGearEnhanceCost(save, item, lv);
    if (steps === 0) {
      materialId = cost.materialId;
      matLeft = Math.max(0, save.materials?.[materialId] ?? 0);
    } else if (cost.materialId !== materialId) {
      // Stop at +5 -> +6 mythic material boundary so single materialId/totalMaterialQty matches 1:1.
      break;
    }
    if (goldLeft < cost.gold || matLeft < cost.materialQty) break;
    goldLeft -= cost.gold;
    matLeft -= cost.materialQty;
    totalGold += cost.gold;
    totalMaterialQty += cost.materialQty;
    lv += 1;
    steps += 1;
  }

  if (!materialId) {
    materialId = getDiscountedGearEnhanceCost(save, item, fromLv).materialId;
  }
  return {
    steps,
    fromLv,
    toLv: lv,
    totalGold,
    materialId,
    totalMaterialQty,
  };
}

export function getDiscountedPureGoldEngravingCost(
  save: {
    teacherAffinity?: Partial<Record<TeacherId, number>>;
    teacherSeminarLevels?: Partial<Record<TeacherId, number>>;
  },
  gearGrade: number,
  lockedCount: number
): { gold: number; baseGold: number; discountPct: number } {
  const baseGold = getPureGoldEngravingCost(gearGrade, lockedCount);
  const discountPct = getWorkshopGoldDiscountPct(save);
  const gold =
    discountPct > 0 ? Math.max(100, Math.round(baseGold * (1 - discountPct / 100))) : baseGold;
  return { gold, baseGold, discountPct };
}

export function getBestiaryPetBonusMult(
  save: { teacherAffinity?: Partial<Record<TeacherId, number>> }
): number {
  const tier = Math.max(0, getAffinityLevel(save.teacherAffinity?.bestiary ?? 5) - 1);
  return Number((1 + tier * 0.05).toFixed(4));
}

export function getTacticsCombatBonuses(
  save: { teacherAffinity?: Partial<Record<TeacherId, number>> }
): { bossDmgPct: number; critRatePct: number; startAtbBonus: number } {
  const tier = Math.max(0, getAffinityLevel(save.teacherAffinity?.tactics ?? 5) - 1);
  return {
    bossDmgPct: tier * 3,
    critRatePct: tier * 1.0,
    startAtbBonus: tier * 5,
  };
}

export function getHomeroomCreditBonusPct(save: PlayerSaveState): number {
  const homeroomLv = getAffinityLevel(save.teacherAffinity.homeroom ?? 0);
  const seminarLv = Math.max(0, Math.min(5, Math.floor(save.teacherSeminarLevels?.homeroom ?? 0)));
  return Math.max(0, (homeroomLv - 1) * 12 + seminarLv * 4);
}

export function applyHomeroomCreditBonus(save: PlayerSaveState, baseCredits: number): number {
  const bonusPct = getHomeroomCreditBonusPct(save);
  return Math.round(baseCredits * (1 + bonusPct / 100));
}

export function getLessonDurationSec(_element: ElementType, currentLv: number): number {
  const idx = Math.max(0, Math.min(LESSON_DURATION_TABLE_SEC.length - 1, currentLv));
  return LESSON_DURATION_TABLE_SEC[idx];
}

export type HeroStatInput = Pick<
  PlayerSaveState,
  | 'level'
  | 'starlightMasteryLv'
  | 'lessonLevels'
  | 'equippedGear'
  | 'gearEnhancements'
  | 'ownedPets'
  | 'activePetId'
  | 'activePetIds'
  | 'monsterKills'
  | 'grade'
> & {
  completedStories?: string[];
  petAffinity?: Record<string, number>;
  arcaneResearchLevels?: Record<ElementType, number>;
  foundingRelicLevels?: Record<string, number>;
  goldFurnaceLevels?: Partial<Record<GoldFurnaceTrackId, number>>;
  relicLevel?: number;
  petFeastLevel?: number;
  passiveLevels?: Record<string, number>;
  gearEngravings?: Record<string, GearEngravingLine[]>;
  equippedTitleId?: string | null;
  teacherAffinity?: Partial<Record<TeacherId, number>>;
  teacherSeminarLevels?: Partial<Record<TeacherId, number>>;
  classmateBondLevels?: Partial<Record<ClassmateId, number>>;
  ownedMonsterCards?: Record<string, number>;
  equippedMonsterCards?: Partial<Record<MonsterCardSlot, string | null>>;
  unlockedConstellationNodes?: string[];
  activeCampusBuffs?: Record<string, number>;
  unlockedTrophyIds?: string[];
};

export interface CampusShopItem {
  materialId: string;
  minGrade: 1 | 2 | 3 | 4;
  unitGold: number;
  batchOptions?: number[];
}

export const CAMPUS_SHOP_ITEMS: CampusShopItem[] = [
  { materialId: 'mat_herb', minGrade: 1, unitGold: 75 },
  { materialId: 'mat_crystal', minGrade: 1, unitGold: 95 },
  { materialId: 'mat_rune_shard', minGrade: 2, unitGold: 260 },
  { materialId: 'mat_moon_dew', minGrade: 2, unitGold: 340 },
  { materialId: 'item_scroll', minGrade: 2, unitGold: 2400 },
  { materialId: 'mat_star_crystal', minGrade: 3, unitGold: 3600 },
  { materialId: 'mat_clock_gear', minGrade: 3, unitGold: 3800 },
];

export const GRADUATE_ROYAL_SHOP_ITEMS: CampusShopItem[] = [
  {
    materialId: 'mat_relic_dust',
    minGrade: 4,
    unitGold: 24000,
    batchOptions: [1, 5, 20],
  },
  {
    materialId: 'item_pet_treat',
    minGrade: 4,
    unitGold: 1800,
    batchOptions: [10, 50],
  },
];

export function getArcaneResearchCost(currentLv: number): {
  credits: number;
  scrolls: number;
  gold: number;
} {
  const lv = Math.max(0, Math.floor(currentLv));
  return {
    credits: 35 + lv * 18,
    scrolls: 1 + Math.floor(lv / 3),
    gold: 350 + lv * 320 + lv * lv * 45,
  };
}

export function getRelicUpgradeCost(currentLv: number): {
  gold: number;
  starCrystals: number;
  clockGears: number;
} {
  const lv = Math.max(0, Math.floor(currentLv));
  return {
    gold: 18000 + lv * 14000 + lv * lv * 3200,
    starCrystals: 3 + Math.floor(lv * 1.5),
    clockGears: 3 + Math.floor(lv * 1.5),
  };
}

export function getPetFeastCost(currentLv: number): {
  treats: number;
  gold: number;
} {
  const lv = Math.max(0, Math.floor(currentLv));
  return {
    treats: 6 + lv * 3,
    gold: 2400 + lv * 2200 + lv * lv * 480,
  };
}

export interface PetAffinityBonus {
  level: number; // 1..5
  tier: number; // 0..4 (Lv.1 -> 0, Lv.5 -> 4)
  companionMult: number; // 1.00 .. 1.20 (+5% per tier on active passive & combat skill)
  matk: number;
  hp: number;
  def: number;
  mp: number;
  spd: number;
  elementPct: number;
  summaryLabel: string;
}

export function getPetAffinityMultiplier(points = 0): number {
  const tier = Math.max(0, getAffinityLevel(points) - 1);
  return 1 + tier * 0.05;
}

export function getPetAffinityBonus(pet: PetData, points = 0): PetAffinityBonus {
  const level = getAffinityLevel(points);
  const tier = Math.max(0, level - 1);
  const companionMult = 1 + tier * 0.05;
  const g = pet.grade;

  let matk = 0;
  let hp = 0;
  let def = 0;
  let mp = 0;
  let spd = 0;
  const elementPct = tier * 2;

  if (tier > 0) {
    if (pet.element === 'fire') {
      matk = tier * 3 * g;
    } else if (pet.element === 'ice') {
      def = tier * 2 * g;
      mp = tier * 6 * g;
    } else if (pet.element === 'earth') {
      hp = tier * 20 * g;
    } else if (pet.element === 'lightning') {
      spd = tier * 1 * g;
      matk = tier * 2 * g;
    }
  }

  const parts: string[] = [];
  if (matk > 0) parts.push(`마력 +${matk}`);
  if (hp > 0) parts.push(`HP +${hp}`);
  if (def > 0) parts.push(`방어 +${def}`);
  if (mp > 0) parts.push(`MP +${mp}`);
  if (spd > 0) parts.push(`속도 +${spd}`);
  if (elementPct > 0) parts.push(`${ELEMENTS[pet.element].emoji}+${elementPct}%`);

  const summaryLabel =
    tier > 0
      ? `영구 ${parts.join(' · ')} / 동행 스킬·패시브 +${tier * 5}%`
      : '교감 Lv.2부터 영구 유대 능력치 & 동행 스킬 증폭 개방';

  return { level, tier, companionMult, matk, hp, def, mp, spd, elementPct, summaryLabel };
}

export const CHRONICLE_STORY_IDS = [
  'ep_4_1',
  'ep_4_2',
  'ep_4_3',
  'ep_4_4',
  'ep_4_5',
] as const;

export const ABYSS_CHAPTER_STORY_IDS = [
  'ep_5_1',
  'ep_5_2',
  'ep_5_3',
  'ep_5_4',
  'ep_5_5',
] as const;

export const DEMON_EXPEDITION_STORY_IDS = [
  'ep_6_1',
  'ep_6_2',
  'ep_6_classmates',
  'ep_6_3',
  'ep_6_cult_gate',
  'ep_6_4',
  'ep_6_5',
  'ep_6_6',
] as const;

export function getCompletedChronicleCount(completedStories?: string[]): number {
  if (!completedStories || completedStories.length === 0) return 0;
  let count = 0;
  for (const id of CHRONICLE_STORY_IDS) {
    if (completedStories.includes(id)) count += 1;
  }
  return count;
}

export const BOND_STORY_IDS = [
  'bond_homeroom',
  'bond_fire',
  'bond_ice',
  'bond_earth',
  'bond_lightning',
  'bond_librarian',
  'bond_headmaster',
  'bond_infirmary',
  'bond_workshop',
  'bond_bestiary',
  'bond_tactics',
] as const;

export function getCompletedBondCount(completedStories?: string[]): number {
  if (!completedStories || completedStories.length === 0) return 0;
  let count = 0;
  for (const id of BOND_STORY_IDS) {
    if (completedStories.includes(id)) count += 1;
  }
  return count;
}

export function getDualPetResonance(
  save: Pick<PlayerSaveState, 'grade' | 'activePetId' | 'activePetIds' | 'ownedPets'>
): DualPetResonance | null {
  if (save.grade < 2) return null;
  const mainId = save.activePetIds[0] ?? save.activePetId;
  const subId = save.activePetIds[1];
  if (!mainId || !subId || mainId === subId) return null;
  if (!save.ownedPets[mainId] || !save.ownedPets[subId]) return null;
  const mainPet = PET_MAP[mainId];
  const subPet = PET_MAP[subId];
  if (!mainPet || !subPet) return null;

  if (mainPet.element === subPet.element) {
    const meta = ELEMENTS[mainPet.element];
    return {
      type: 'same',
      element: mainPet.element,
      elementBonusPct: 12,
      spdPct: 0,
      matkPct: 0,
      label: `${meta.emoji} 동원소 공명 (${meta.label} 피해 +12%)`,
    };
  }

  const rel1 = getElementMultiplier(mainPet.element, subPet.element).relation;
  const rel2 = getElementMultiplier(subPet.element, mainPet.element).relation;
  if (rel1 === 'advantage' || rel2 === 'advantage') {
    return {
      type: 'adjacent',
      elementBonusPct: 0,
      spdPct: 8,
      matkPct: 8,
      label: '✨ 원소 순환 공명 (속도 +8% · 마력 +8%)',
    };
  }

  return null;
}

const hasOwnKey = <T extends object>(obj: T, key: string): key is keyof T & string =>
  Object.prototype.hasOwnProperty.call(obj, key);

const finiteNonNeg = (v: unknown, fallback = 0): number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fallback;

export function computeHeroStats(save: HeroStatInput): ComputedHeroStats {
  const safeLevel =
    typeof save.level === 'number' && Number.isFinite(save.level)
      ? Math.max(1, Math.floor(save.level))
      : 1;
  const safeGrade =
    typeof save.grade === 'number' && Number.isFinite(save.grade)
      ? Math.max(1, Math.floor(save.grade))
      : 1;
  const masteryLv = Math.max(0, finiteNonNeg(save.starlightMasteryLv, 0));
  let maxHp = 120 + (safeLevel - 1) * 24 + masteryLv * 28;
  let maxMp = 48 + (safeLevel - 1) * 6;
  let matk = 18 + (safeLevel - 1) * 5 + masteryLv * 6;
  let def = 6 + (safeLevel - 1) * 2;
  let spd = 20 + Math.floor((safeLevel - 1) * 0.8);

  const elementBonusPct: Record<ElementType, number> = {
    fire: 0,
    ice: 0,
    earth: 0,
    lightning: 0,
  };

  let extraBossDmgPct = 0;
  let extraReactionPct = 0;
  let extraCritRatePct = 0;
  let extraCritDmgPct = 0;
  let originDamagePct = 0;
  let originChargeBonusPct = 0;
  let astralBindBonusPct = 0;
  let engravingMatkPct = 0;
  let engravingHpPct = 0;
  let cardDefPct = 0;
  let extraMpRegenFlat = 0;

  // Classroom lesson passives (scales smoothly through Grade 1 Lv.10, Grade 2 Lv.20, Grade 3 Lv.30)
  const fireLv = finiteNonNeg(save.lessonLevels?.fire, 0);
  const iceLv = finiteNonNeg(save.lessonLevels?.ice, 0);
  const earthLv = finiteNonNeg(save.lessonLevels?.earth, 0);
  const lightningLv = finiteNonNeg(save.lessonLevels?.lightning, 0);

  elementBonusPct.fire += fireLv * 6;
  matk += fireLv * 3;

  elementBonusPct.ice += iceLv * 6;
  maxMp += iceLv * 8;

  elementBonusPct.earth += earthLv * 6;
  maxHp += earthLv * 18;
  def += earthLv * 2;

  elementBonusPct.lightning += lightningLv * 6;
  spd += lightningLv * 2;

  // Equipped gear + enhancement (+10% base stats per +1..+5, up to +10 for Graduates!) + Garen Workshop Affinity (+2.5%~+10%)
  const workshopTier = Math.max(0, getAffinityLevel(finiteNonNeg(save.teacherAffinity?.workshop, 5)) - 1);
  const workshopGearMult = 1 + workshopTier * 0.025;
  const maxEnh = getMaxGearEnhanceLevel(safeGrade);
  const equippedGearMap =
    save.equippedGear && typeof save.equippedGear === 'object' ? save.equippedGear : {};
  const gearEnhMap =
    save.gearEnhancements && typeof save.gearEnhancements === 'object' ? save.gearEnhancements : {};
  for (const gearId of Object.values(equippedGearMap)) {
    if (typeof gearId !== 'string' || !hasOwnKey(GEAR_MAP, gearId)) continue;
    const item = GEAR_MAP[gearId];
    if (!item) continue;
    const enhLv = Math.max(0, Math.min(maxEnh, finiteNonNeg(gearEnhMap[gearId], 0)));
    const enhMult = (1 + enhLv * 0.1) * workshopGearMult;
    matk += Math.round(item.matk * enhMult);
    maxHp += Math.round(item.hp * enhMult);
    def += Math.round(item.def * enhMult);
    spd += Math.round(item.spd * enhMult);
    if (item.elementBonus && item.elementPct) {
      elementBonusPct[item.elementBonus] += item.elementPct;
    }
    if (item.allElementPct) {
      elementBonusPct.fire += item.allElementPct;
      elementBonusPct.ice += item.allElementPct;
      elementBonusPct.earth += item.allElementPct;
      elementBonusPct.lightning += item.allElementPct;
    }

    const lines = save.gearEngravings?.[gearId];
    if (Array.isArray(lines) && lines.length > 0) {
      for (const line of lines) {
        if (!line || typeof line.value !== 'number' || !Number.isFinite(line.value)) continue;
        if (line.stat === 'matk_pct') engravingMatkPct += line.value;
        else if (line.stat === 'hp_pct') engravingHpPct += line.value;
        else if (line.stat === 'all_elem_pct') {
          elementBonusPct.fire += line.value;
          elementBonusPct.ice += line.value;
          elementBonusPct.earth += line.value;
          elementBonusPct.lightning += line.value;
        } else if (line.stat === 'boss_dmg_pct') extraBossDmgPct += line.value;
        else if (line.stat === 'origin_dmg_pct') originDamagePct += line.value;
        else if (line.stat === 'origin_charge_pct') originChargeBonusPct += line.value;
        else if (line.stat === 'crit_rate_pct') extraCritRatePct += line.value;
        else if (line.stat === 'crit_dmg_pct') extraCritDmgPct += line.value;
        else if (line.stat === 'reaction_pct') extraReactionPct += line.value;
      }
    }
  }

  // v7.0 Gear Set Bonuses (flat stats & percent bonuses; allElemPct/originChargePct only on set_g4_eclipse)
  const gearSetBonuses = computeGearSetBonuses(save.equippedGear);
  if (gearSetBonuses.activeSets.length > 0) {
    matk += gearSetBonuses.matkFlat;
    maxHp += gearSetBonuses.hpFlat;
    def += gearSetBonuses.defFlat;
    spd += gearSetBonuses.spdFlat;
    if (gearSetBonuses.allElemPct > 0) {
      elementBonusPct.fire += gearSetBonuses.allElemPct;
      elementBonusPct.ice += gearSetBonuses.allElemPct;
      elementBonusPct.earth += gearSetBonuses.allElemPct;
      elementBonusPct.lightning += gearSetBonuses.allElemPct;
    }
    extraBossDmgPct += gearSetBonuses.bossDmgPct;
    extraReactionPct += gearSetBonuses.reactionPct;
    originDamagePct += gearSetBonuses.originDmgPct;
    originChargeBonusPct += gearSetBonuses.originChargePct;
    extraCritRatePct += gearSetBonuses.critRatePct;
    extraCritDmgPct += gearSetBonuses.critDmgPct;
  }

  // v7.0 Monster Card Socket Bonuses (3 slots: weapon / armor / accessory)
  if (save.equippedMonsterCards) {
    const cardBonuses = computeMonsterCardBonuses({
      ownedMonsterCards: save.ownedMonsterCards ?? {},
      equippedMonsterCards: {
        weapon: save.equippedMonsterCards.weapon ?? null,
        armor: save.equippedMonsterCards.armor ?? null,
        accessory: save.equippedMonsterCards.accessory ?? null,
      },
      monsterKills: save.monsterKills,
    });
    if (cardBonuses.equippedCount > 0) {
      engravingMatkPct += cardBonuses.matkPct;
      engravingHpPct += cardBonuses.hpPct;
      cardDefPct += cardBonuses.defPct;
      spd += cardBonuses.spdFlat;
      elementBonusPct.fire += cardBonuses.elemPct.fire;
      elementBonusPct.ice += cardBonuses.elemPct.ice;
      elementBonusPct.earth += cardBonuses.elemPct.earth;
      elementBonusPct.lightning += cardBonuses.elemPct.lightning;
      extraReactionPct += cardBonuses.reactionPct;
      extraBossDmgPct += cardBonuses.bossDmgPct;
      extraCritRatePct += cardBonuses.critRatePct;
      extraCritDmgPct += cardBonuses.critDmgPct;
      originChargeBonusPct += cardBonuses.originChargePct;
    }
  }

  const applyActivePetAstralAura = (petData: PetData, ratio: number) => {
    if (petData.originChargePct) {
      originChargeBonusPct += Math.round(petData.originChargePct * ratio);
    }
    if (petData.astralBonusType && petData.astralBonusPct) {
      const val = Math.round(petData.astralBonusPct * ratio);
      if (petData.astralBonusType === 'boss_dmg') extraBossDmgPct += val;
      else if (petData.astralBonusType === 'bind_dmg') astralBindBonusPct += val;
      else if (petData.astralBonusType === 'reaction_dmg') extraReactionPct += val;
      else if (petData.astralBonusType === 'crit_dmg') extraCritDmgPct += val;
    }
  };

  // Main companion pet passive (100% * Pet Affinity companionMult * Silvie Bestiary Affinity mult)
  const bestiaryMult = getBestiaryPetBonusMult(save);
  const ownedPetsMap =
    save.ownedPets && typeof save.ownedPets === 'object' ? save.ownedPets : {};
  const activePetIdsArr = Array.isArray(save.activePetIds) ? save.activePetIds : [null, null];
  const mainPetId = activePetIdsArr[0] ?? save.activePetId;
  if (typeof mainPetId === 'string' && hasOwnKey(ownedPetsMap, mainPetId) && hasOwnKey(PET_MAP, mainPetId)) {
    const petData = PET_MAP[mainPetId];
    const petLv = finiteNonNeg(ownedPetsMap[mainPetId]?.level, 1);
    if (petData) {
      const mult = getPetAffinityMultiplier(finiteNonNeg(save.petAffinity?.[mainPetId], 0)) * bestiaryMult;
      const gain = Math.round(petData.passivePerLv * petLv * mult);
      if (petData.passiveStat === 'matk') matk += gain;
      if (petData.passiveStat === 'def') def += gain;
      if (petData.passiveStat === 'hp') maxHp += gain;
      if (petData.passiveStat === 'spd') spd += gain;
      applyActivePetAstralAura(petData, 1.0);
    }
  }

  // Sub companion pet passive (50% * Pet Affinity companionMult up to +20%, unlocked at Grade 2+)
  const subPetId = safeGrade >= 2 ? activePetIdsArr[1] : null;
  if (
    typeof subPetId === 'string' &&
    subPetId !== mainPetId &&
    hasOwnKey(ownedPetsMap, subPetId) &&
    hasOwnKey(PET_MAP, subPetId)
  ) {
    const subData = PET_MAP[subPetId];
    const subLv = finiteNonNeg(ownedPetsMap[subPetId]?.level, 1);
    if (subData) {
      const mult = getPetAffinityMultiplier(finiteNonNeg(save.petAffinity?.[subPetId], 0)) * bestiaryMult;
      const gain = Math.round(subData.passivePerLv * subLv * 0.5 * mult);
      if (subData.passiveStat === 'matk') matk += gain;
      if (subData.passiveStat === 'def') def += gain;
      if (subData.passiveStat === 'hp') maxHp += gain;
      if (subData.passiveStat === 'spd') spd += gain;
      applyActivePetAstralAura(subData, 0.5);
    }
  }

  // Permanent All-16-Pet Dormitory Affinity Bond Stats (v3.8 + v5.3 Awakened Sovereign Pets)
  if (save.petAffinity && typeof save.petAffinity === 'object') {
    for (const pet of PETS) {
      if (!hasOwnKey(ownedPetsMap, pet.id)) continue;
      const pts = finiteNonNeg(save.petAffinity[pet.id], 0);
      if (pts < 20) continue;
      const b = getPetAffinityBonus(pet, pts);
      matk += b.matk;
      maxHp += b.hp;
      def += b.def;
      maxMp += b.mp;
      spd += b.spd;
      elementBonusPct[pet.element] += b.elementPct;
    }
  }

  // Codex research permanent bonuses (Bosses use [1, 3, 7] tiers, regular mobs [10, 50, 150])
  const monsterKillsMap =
    save.monsterKills && typeof save.monsterKills === 'object' ? save.monsterKills : {};
  for (const mon of MONSTERS) {
    const tier = getCodexTier(finiteNonNeg(monsterKillsMap[mon.id], 0), Boolean(mon.isBoss));
    if (tier > 0) {
      const bonus = tier * mon.codexBonusValue;
      if (mon.codexBonusType === 'matk') matk += bonus;
      if (mon.codexBonusType === 'hp') maxHp += bonus;
      if (mon.codexBonusType === 'def') def += bonus;
      if (mon.codexBonusType === 'spd') spd += bonus;
    }
  }

  // Permanent 7-Teacher Bond Story Blessings (v3.7)
  const doneStories = save.completedStories;
  if (doneStories && doneStories.length > 0) {
    if (doneStories.includes('bond_homeroom')) {
      matk += 8;
      maxHp += 60;
    }
    if (doneStories.includes('bond_fire')) {
      elementBonusPct.fire += 10;
      matk += 12;
    }
    if (doneStories.includes('bond_ice')) {
      elementBonusPct.ice += 10;
      maxMp += 30;
    }
    if (doneStories.includes('bond_earth')) {
      elementBonusPct.earth += 10;
      maxHp += 110;
      def += 10;
    }
    if (doneStories.includes('bond_lightning')) {
      elementBonusPct.lightning += 10;
      spd += 6;
    }
    if (doneStories.includes('bond_librarian')) {
      matk += 10;
      maxMp += 25;
      def += 8;
    }
    if (doneStories.includes('bond_headmaster')) {
      elementBonusPct.fire += 6;
      elementBonusPct.ice += 6;
      elementBonusPct.earth += 6;
      elementBonusPct.lightning += 6;
      matk += 15;
      maxHp += 90;
    }
    if (doneStories.includes('bond_infirmary')) {
      maxHp += 130;
      def += 10;
      extraMpRegenFlat += 2;
    }
    if (doneStories.includes('bond_workshop')) {
      matk += 14;
      def += 12;
      extraBossDmgPct += 4;
    }
    if (doneStories.includes('bond_bestiary')) {
      maxHp += 100;
      spd += 5;
      originChargeBonusPct += 5;
    }
    if (doneStories.includes('bond_tactics')) {
      matk += 16;
      spd += 4;
      extraBossDmgPct += 6;
      extraCritRatePct += 2;
    }
    // Permanent Ch.4 Post-Graduation & Infinite Clocktower Chronicle Blessings (v3.8)
    if (doneStories.includes('ep_4_1')) {
      matk += 12;
      maxHp += 100;
    }
    if (doneStories.includes('ep_4_2')) {
      spd += 5;
      elementBonusPct.lightning += 8;
    }
    if (doneStories.includes('ep_4_3')) {
      maxMp += 40;
      elementBonusPct.fire += 8;
      elementBonusPct.ice += 8;
    }
    if (doneStories.includes('ep_4_4')) {
      maxHp += 160;
      def += 14;
      elementBonusPct.earth += 8;
    }
    if (doneStories.includes('ep_4_5')) {
      elementBonusPct.fire += 8;
      elementBonusPct.ice += 8;
      elementBonusPct.earth += 8;
      elementBonusPct.lightning += 8;
      matk += 22;
      maxHp += 180;
    }
    // Permanent Ch.5 Post-Grad Abyss & Founder's Constellation Blessings (v5.2)
    if (doneStories.includes('ep_5_1')) {
      matk += 18;
      maxHp += 150;
    }
    if (doneStories.includes('ep_5_2')) {
      elementBonusPct.fire += 10;
      elementBonusPct.ice += 10;
      def += 18;
    }
    if (doneStories.includes('ep_5_3')) {
      matk += 24;
      maxMp += 60;
      originChargeBonusPct += 8;
    }
    if (doneStories.includes('ep_5_4')) {
      elementBonusPct.lightning += 10;
      elementBonusPct.earth += 10;
      spd += 8;
    }
    if (doneStories.includes('ep_5_5')) {
      elementBonusPct.fire += 12;
      elementBonusPct.ice += 12;
      elementBonusPct.earth += 12;
      elementBonusPct.lightning += 12;
      originDamagePct += 15;
      matk += 35;
      maxHp += 280;
    }
    // Permanent Ch.6 Demon King Expedition & Grand Homecoming Blessings (v6.0)
    if (doneStories.includes('ep_6_1')) {
      matk += 28;
      maxHp += 220;
    }
    if (doneStories.includes('ep_6_2')) {
      extraReactionPct += 10;
      maxMp += 50;
      def += 22;
    }
    if (doneStories.includes('ep_6_3')) {
      extraBossDmgPct += 10;
      elementBonusPct.lightning += 10;
      elementBonusPct.fire += 10;
    }
    if (doneStories.includes('ep_6_4')) {
      originChargeBonusPct += 10;
      astralBindBonusPct += 10;
      spd += 6;
    }
    if (doneStories.includes('ep_6_5')) {
      elementBonusPct.fire += 14;
      elementBonusPct.ice += 14;
      elementBonusPct.earth += 14;
      elementBonusPct.lightning += 14;
      originDamagePct += 18;
      matk += 45;
      maxHp += 360;
    }
    if (doneStories.includes('ep_6_classmates')) {
      elementBonusPct.fire += 8;
      elementBonusPct.ice += 8;
      elementBonusPct.earth += 8;
      elementBonusPct.lightning += 8;
      matk += 22;
      maxHp += 180;
    }
    if (doneStories.includes('ep_6_cult_gate')) {
      extraBossDmgPct += 8;
      originDamagePct += 8;
      matk += 26;
      def += 18;
    }
    if (doneStories.includes('ep_6_6')) {
      extraBossDmgPct += 8;
      originDamagePct += 10;
      matk += 30;
      maxHp += 240;
    }
    if (doneStories.includes('ep_7_7')) {
      elementBonusPct.fire += 16;
      elementBonusPct.ice += 16;
      elementBonusPct.earth += 16;
      elementBonusPct.lightning += 16;
      extraBossDmgPct += 12;
      originDamagePct += 16;
      originChargeBonusPct += 10;
      matk += 60;
      maxHp += 480;
    }
    if (doneStories.includes('ep_8_6')) {
      elementBonusPct.fire += 20;
      elementBonusPct.ice += 20;
      elementBonusPct.earth += 20;
      elementBonusPct.lightning += 20;
      extraBossDmgPct += 15;
      originDamagePct += 20;
      originChargeBonusPct += 12;
      matk += 85;
      maxHp += 680;
    }
    if (doneStories.includes('ep_9_6')) {
      elementBonusPct.fire += 24;
      elementBonusPct.ice += 24;
      elementBonusPct.earth += 24;
      elementBonusPct.lightning += 24;
      extraBossDmgPct += 18;
      originDamagePct += 24;
      originChargeBonusPct += 14;
      matk += 110;
      maxHp += 880;
    }
  }

  // v6.1 New Faculty Affinity Passives (Clara HP/DEF, Silvie SPD, Raven Boss/Crit; Lv.1 = +0 to preserve legacy baselines)
  if (save.teacherAffinity) {
    const infTier = Math.max(0, getAffinityLevel(save.teacherAffinity.infirmary ?? 5) - 1);
    const bestTier = Math.max(0, getAffinityLevel(save.teacherAffinity.bestiary ?? 5) - 1);
    const tacBonus = getTacticsCombatBonuses(save);
    if (infTier > 0) {
      maxHp += infTier * 45;
      def += infTier * 3;
    }
    if (bestTier > 0) {
      spd += bestTier;
    }
    if (tacBonus.bossDmgPct > 0) {
      extraBossDmgPct += tacBonus.bossDmgPct;
      extraCritRatePct += tacBonus.critRatePct;
    }
  }

  // v6.1 Homeroom 4 Classmates Joint Study & 4-Element Friendship Resonance
  if (save.classmateBondLevels) {
    const cb = computeClassmateSynergyBonuses(save.classmateBondLevels);
    if (cb.totalLevels > 0) {
      matk += cb.matkFlat;
      maxHp += cb.hpFlat;
      def += cb.defFlat;
      maxMp += cb.mpFlat;
      spd += cb.spdFlat;
      elementBonusPct.fire += cb.elemPct.fire;
      elementBonusPct.ice += cb.elemPct.ice;
      elementBonusPct.earth += cb.elemPct.earth;
      elementBonusPct.lightning += cb.elemPct.lightning;
      extraCritRatePct += cb.critRatePct;
      extraCritDmgPct += cb.critDmgPct;
      extraReactionPct += cb.reactionPct;
      extraBossDmgPct += cb.bossDmgPct;
      originDamagePct += cb.originDmgPct;
    }
  }

  // v4.0 Infinite Economy Sinks:
  // 1) Ancient Library 4-Element Arcane Degree Research (Credits + Scrolls + Gold)
  if (save.arcaneResearchLevels && typeof save.arcaneResearchLevels === 'object') {
    const rFire = finiteNonNeg(save.arcaneResearchLevels.fire, 0);
    const rIce = finiteNonNeg(save.arcaneResearchLevels.ice, 0);
    const rEarth = finiteNonNeg(save.arcaneResearchLevels.earth, 0);
    const rLight = finiteNonNeg(save.arcaneResearchLevels.lightning, 0);

    if (rFire > 0) {
      elementBonusPct.fire += rFire * 3;
      matk += rFire * 4;
    }
    if (rIce > 0) {
      elementBonusPct.ice += rIce * 3;
      maxMp += rIce * 10;
    }
    if (rEarth > 0) {
      elementBonusPct.earth += rEarth * 3;
      maxHp += rEarth * 28;
    }
    if (rLight > 0) {
      elementBonusPct.lightning += rLight * 3;
      spd += rLight * 1;
      matk += rLight * 2;
    }
  }

  // 2) Graduate Clocktower Starlight Relic (Gold + Star Crystals + Clock Gears)
  const relicLv = finiteNonNeg(save.relicLevel, 0);
  if (relicLv > 0) {
    matk += relicLv * 9;
    maxHp += relicLv * 65;
    def += relicLv * 5;
    elementBonusPct.fire += relicLv * 2;
    elementBonusPct.ice += relicLv * 2;
    elementBonusPct.earth += relicLv * 2;
    elementBonusPct.lightning += relicLv * 2;
  }

  // 3) Partner Pet Starlight Feast (Pet Biscuits + Gold)
  const feastLv = finiteNonNeg(save.petFeastLevel, 0);
  if (feastLv > 0) {
    matk += feastLv * 5;
    maxHp += feastLv * 40;
    spd += feastLv * 1;
  }

  // Dual-Pet Resonance synergy (Grade 2+)
  const resonance = getDualPetResonance(save);
  if (resonance) {
    if (resonance.type === 'same' && resonance.element) {
      elementBonusPct[resonance.element] += resonance.elementBonusPct;
    } else if (resonance.type === 'adjacent') {
      matk = Math.round(matk * (1 + resonance.matkPct / 100));
      spd = Math.round(spd * (1 + resonance.spdPct / 100));
    }
  }

  // v4.1 Maple-style Passive Magic Skills (6 Passives)
  const pMap = save.passiveLevels && typeof save.passiveLevels === 'object' ? save.passiveLevels : {};
  const ampLv = Math.max(0, Math.min(30, Math.floor(finiteNonNeg(pMap.passive_spell_amp, 0))));
  const vitLv = Math.max(0, Math.min(30, Math.floor(finiteNonNeg(pMap.passive_vitality, 0))));
  const critLv = Math.max(0, Math.min(20, Math.floor(finiteNonNeg(pMap.passive_crit_insight, 0))));
  const manaLv = Math.max(0, Math.min(20, Math.floor(finiteNonNeg(pMap.passive_mana_flow, 0))));
  const bossLv = Math.max(0, Math.min(20, Math.floor(finiteNonNeg(pMap.passive_boss_slayer, 0))));
  const overLv = Math.max(0, Math.min(20, Math.floor(finiteNonNeg(pMap.passive_arcane_overdrive, 0))));

  if (ampLv > 0) {
    matk = Math.round((matk + ampLv * 3) * (1 + ampLv * 0.02));
  }
  if (vitLv > 0) {
    def += vitLv * 2;
    maxHp = Math.round(maxHp * (1 + vitLv * 0.03));
  }
  if (manaLv > 0) {
    maxMp = Math.round(maxMp * (1 + manaLv * 0.04));
  }
  if (overLv > 0) {
    spd = Math.round(spd * (1 + overLv * 0.015));
  }

  // v5.5 7-Teacher Post-Graduation Special Seminars (Lv.0..5 per teacher)
  if (save.teacherSeminarLevels && typeof save.teacherSeminarLevels === 'object') {
    const sem = save.teacherSeminarLevels;
    const sHome = Math.max(0, Math.min(5, Math.floor(finiteNonNeg(sem.homeroom, 0))));
    const sFire = Math.max(0, Math.min(5, Math.floor(finiteNonNeg(sem.fire, 0))));
    const sIce = Math.max(0, Math.min(5, Math.floor(finiteNonNeg(sem.ice, 0))));
    const sEarth = Math.max(0, Math.min(5, Math.floor(finiteNonNeg(sem.earth, 0))));
    const sLight = Math.max(0, Math.min(5, Math.floor(finiteNonNeg(sem.lightning, 0))));
    const sHead = Math.max(0, Math.min(5, Math.floor(finiteNonNeg(sem.headmaster, 0))));
    const sLib = Math.max(0, Math.min(5, Math.floor(finiteNonNeg(sem.librarian, 0))));

    if (sHome > 0) {
      maxHp += sHome * 95;
      def += sHome * 8;
    }
    if (sFire > 0) {
      elementBonusPct.fire += sFire * 5;
      extraCritDmgPct += sFire * 6;
      matk += sFire * 8;
    }
    if (sIce > 0) {
      elementBonusPct.ice += sIce * 5;
      originDamagePct += sIce * 4;
      maxMp += sIce * 24;
    }
    if (sEarth > 0) {
      elementBonusPct.earth += sEarth * 5;
      astralBindBonusPct += sEarth * 4;
      maxHp += sEarth * 120;
    }
    if (sLight > 0) {
      elementBonusPct.lightning += sLight * 5;
      originChargeBonusPct += sLight * 3;
      spd += sLight * 2;
    }
    if (sHead > 0) {
      extraBossDmgPct += sHead * 4;
      elementBonusPct.fire += sHead * 2;
      elementBonusPct.ice += sHead * 2;
      elementBonusPct.earth += sHead * 2;
      elementBonusPct.lightning += sHead * 2;
      matk += sHead * 10;
    }
    if (sLib > 0) {
      extraReactionPct += sLib * 6;
      extraCritRatePct += sLib * 1.2;
      extraMpRegenFlat += sLib * 2;
    }
    const sInf = Math.max(0, Math.min(5, Math.floor(finiteNonNeg(sem.infirmary, 0))));
    const sWork = Math.max(0, Math.min(5, Math.floor(finiteNonNeg(sem.workshop, 0))));
    const sBest = Math.max(0, Math.min(5, Math.floor(finiteNonNeg(sem.bestiary, 0))));
    const sTac = Math.max(0, Math.min(5, Math.floor(finiteNonNeg(sem.tactics, 0))));
    if (sInf > 0) {
      maxHp += sInf * 140;
      def += sInf * 10;
      extraMpRegenFlat += sInf * 2;
    }
    if (sWork > 0) {
      matk += sWork * 11;
      def += sWork * 9;
      extraCritDmgPct += sWork * 5;
    }
    if (sBest > 0) {
      originChargeBonusPct += sBest * 3;
      astralBindBonusPct += sBest * 4;
      matk += sBest * 8;
      spd += sBest * 1;
    }
    if (sTac > 0) {
      extraBossDmgPct += sTac * 4;
      originDamagePct += sTac * 4;
      extraCritRatePct += sTac * 1;
    }
  }

  // v5.7 12 Founding Relics & 4-School Resonance + 12/12 Grand Founder Resonance
  if (save.foundingRelicLevels) {
    const rb = computeFoundingRelicsBonuses(save.foundingRelicLevels);
    if (rb.restoredCount > 0) {
      matk += rb.matkFlat;
      maxHp += rb.hpFlat;
      def += rb.defFlat;
      maxMp += rb.mpFlat;
      spd += rb.spdFlat;
      engravingMatkPct += rb.matkPct;
      elementBonusPct.fire += rb.elemPct.fire;
      elementBonusPct.ice += rb.elemPct.ice;
      elementBonusPct.earth += rb.elemPct.earth;
      elementBonusPct.lightning += rb.elemPct.lightning;
      extraBossDmgPct += rb.bossDmgPct;
      originDamagePct += rb.originDmgPct;
      originChargeBonusPct += rb.originChargePct;
      astralBindBonusPct += rb.astralBindPct;
      extraCritRatePct += rb.critRatePct;
      extraCritDmgPct += rb.critDmgPct;
      extraReactionPct += rb.reactionPct;
    }
  }

  // v5.8 Pure-Gold Golden Astral Mana Furnace (3 tracks, Lv.0..100)
  if (save.goldFurnaceLevels) {
    const fb = computeGoldFurnaceBonuses(save.goldFurnaceLevels);
    if (fb.totalLevels > 0) {
      matk += fb.matkFlat;
      maxHp += fb.hpFlat;
      def += fb.defFlat;
      maxMp += fb.mpFlat;
      spd += fb.spdFlat;
      if (fb.allElemPct > 0) {
        elementBonusPct.fire += fb.allElemPct;
        elementBonusPct.ice += fb.allElemPct;
        elementBonusPct.earth += fb.allElemPct;
        elementBonusPct.lightning += fb.allElemPct;
      }
      extraBossDmgPct += fb.bossDmgPct;
      originDamagePct += fb.originDmgPct;
      originChargeBonusPct += fb.originChargePct;
      astralBindBonusPct += fb.astralBindPct;
      extraCritRatePct += fb.critRatePct;
      extraCritDmgPct += fb.critDmgPct;
    }
  }

  // v5.5 Equipped Honor Title Badge Aura
  if (typeof save.equippedTitleId === 'string' && hasOwnKey(HONOR_TITLE_MAP, save.equippedTitleId)) {
    const title = HONOR_TITLE_MAP[save.equippedTitleId];
    if (title) {
      if (title.matkFlat) matk += title.matkFlat;
      if (title.hpFlat) maxHp += title.hpFlat;
      if (title.defFlat) def += title.defFlat;
      if (title.mpFlat) maxMp += title.mpFlat;
      if (title.spdFlat) spd += title.spdFlat;
      if (title.matkPct) engravingMatkPct += title.matkPct;
      if (title.hpPct) engravingHpPct += title.hpPct;
      if (title.allElemPct) {
        elementBonusPct.fire += title.allElemPct;
        elementBonusPct.ice += title.allElemPct;
        elementBonusPct.earth += title.allElemPct;
        elementBonusPct.lightning += title.allElemPct;
      }
      if (title.bossDmgPct) extraBossDmgPct += title.bossDmgPct;
      if (title.originDmgPct) originDamagePct += title.originDmgPct;
      if (title.originChargePct) originChargeBonusPct += title.originChargePct;
      if (title.astralBindPct) astralBindBonusPct += title.astralBindPct;
      if (title.critRatePct) extraCritRatePct += title.critRatePct;
      if (title.critDmgPct) extraCritDmgPct += title.critDmgPct;
      if (title.reactionPct) extraReactionPct += title.reactionPct;
      if (title.mpRegenFlat) extraMpRegenFlat += title.mpRegenFlat;
    }
  }

  // v8.0 Constellation Tree (48 stars), Trophy Display Shelf & Active Campus Buffs
  const constel = computeConstellationBonuses(save.unlockedConstellationNodes);
  if (constel.unlockedCount > 0) {
    matk += constel.matkFlat;
    maxHp += constel.hpFlat;
    def += constel.defFlat;
    spd += constel.spdFlat;
    maxMp += constel.mpFlat;
    engravingMatkPct += constel.matkPct;
    engravingHpPct += constel.hpPct;
    elementBonusPct.fire += constel.elemPct.fire;
    elementBonusPct.ice += constel.elemPct.ice;
    elementBonusPct.earth += constel.elemPct.earth;
    elementBonusPct.lightning += constel.elemPct.lightning;
    extraCritRatePct += constel.critRatePct;
    extraCritDmgPct += constel.critDmgPct;
    extraBossDmgPct += constel.bossDmgPct;
    extraReactionPct += constel.reactionPct;
    originDamagePct += constel.originDmgPct;
    originChargeBonusPct += constel.originChargePct;
  }

  const trophy = computeTrophyBonuses({ unlockedTrophyIds: save.unlockedTrophyIds });
  if (trophy.displayedCount > 0) {
    matk += trophy.matkFlat;
    maxHp += trophy.hpFlat;
  }

  const buff = getActiveCampusBuffModifiers(save.activeCampusBuffs);
  if (buff.activeBuffIds.length > 0) {
    engravingMatkPct += buff.matkPct;
    originChargeBonusPct += buff.originChargePct;
    extraCritRatePct += buff.critRatePct;
    extraBossDmgPct += buff.bossDmgPct;
  }

  // v5.3 Equipped Gear 3-Line Starlight Engraving (+ v5.5 Honor Title) MATK% & HP% scaling
  if (engravingMatkPct > 0) {
    matk = Math.round(matk * (1 + engravingMatkPct / 100));
  }
  if (engravingHpPct > 0) {
    maxHp = Math.round(maxHp * (1 + engravingHpPct / 100));
  }
  if (cardDefPct > 0) {
    def = Math.round(def * (1 + cardDefPct / 100));
  }
  if (constel.unlockedCount > 0 && constel.defToMatkRatio > 0) {
    matk += Math.round(def * constel.defToMatkRatio);
  }

  const critRateBonus = Number((critLv * 0.012 + extraCritRatePct / 100).toFixed(4));
  const critDmgBonus = Number((critLv * 0.03 + extraCritDmgPct / 100).toFixed(4));
  const mpRegenPerTurn = manaLv + extraMpRegenFlat;
  const bossDamagePct = Number((bossLv * 2.5 + extraBossDmgPct).toFixed(2));
  const reactionBonusPct = overLv * 3 + extraReactionPct;

  const avgElem =
    ELEMENT_ORDER.reduce((acc, el) => acc + elementBonusPct[el], 0) / 4;
  const passivePowerBonus =
    critLv * 18 +
    (manaLv + extraMpRegenFlat) * 8 +
    bossLv * 16 +
    overLv * 16 +
    Math.round(
      extraBossDmgPct * 6 +
        originDamagePct * 5 +
        originChargeBonusPct * 4 +
        astralBindBonusPct * 4 +
        extraCritRatePct * 14 +
        extraCritDmgPct * 5 +
        extraReactionPct * 5
    );
  const powerScore = Math.round(
    matk * 4.2 + maxHp * 0.45 + def * 3.2 + spd * 2.8 + avgElem * 2.2 + passivePowerBonus
  );

  return {
    maxHp: Math.max(1, finiteNonNeg(maxHp, 1)),
    maxMp: finiteNonNeg(maxMp, 0),
    matk: finiteNonNeg(matk, 0),
    def: finiteNonNeg(def, 0),
    spd: Math.max(1, finiteNonNeg(spd, 1)),
    elementBonusPct: {
      fire: finiteNonNeg(elementBonusPct.fire, 0),
      ice: finiteNonNeg(elementBonusPct.ice, 0),
      earth: finiteNonNeg(elementBonusPct.earth, 0),
      lightning: finiteNonNeg(elementBonusPct.lightning, 0),
    },
    critRateBonus: finiteNonNeg(critRateBonus, 0),
    critDmgBonus: finiteNonNeg(critDmgBonus, 0),
    mpRegenPerTurn: finiteNonNeg(mpRegenPerTurn, 0),
    bossDamagePct: finiteNonNeg(bossDamagePct, 0),
    reactionBonusPct: finiteNonNeg(reactionBonusPct, 0),
    originDamagePct: finiteNonNeg(originDamagePct, 0),
    originChargeBonusPct: finiteNonNeg(originChargeBonusPct, 0),
    astralBindBonusPct: finiteNonNeg(astralBindBonusPct, 0),
    powerScore: finiteNonNeg(powerScore, 0),
    resonance,
  };
}

export function isSpellUnlocked(save: PlayerSaveState, spellId: string): boolean {
  const spell = SPELL_MAP[spellId] ?? SPELLS.find((s) => s.id === spellId);
  if (!spell) return false;
  if (spell.isOrigin) {
    return save.grade >= 4 || save.completedStories.includes('ep_3_5');
  }
  if (spell.requiresHeroLv && save.level < spell.requiresHeroLv) {
    return false;
  }
  if (spell.unlockLessonLv > 0 && (save.lessonLevels[spell.element] ?? 0) < spell.unlockLessonLv) {
    return false;
  }
  if (spell.requiresScrollDecode && !save.decodedScrollIds.includes(spell.id)) {
    return false;
  }
  return true;
}

export function canDecodeScroll(save: PlayerSaveState, spellId: string): {
  ok: boolean;
  reason?: string;
} {
  const spell = SPELL_MAP[spellId];
  if (!spell || !spell.requiresScrollDecode) {
    return { ok: false, reason: '해독 대상 주문서가 아닙니다.' };
  }
  const reqGrade = (spell.tier ?? 2) >= 4 ? 3 : (spell.tier ?? 2);
  if (save.grade < reqGrade) {
    return { ok: false, reason: `${reqGrade}학년 진급 후 도서관 해독 가능` };
  }
  if (save.decodedScrollIds.includes(spell.id)) {
    return { ok: false, reason: '이미 해독 완료' };
  }
  if (spell.requiresHeroLv && save.level < spell.requiresHeroLv) {
    return {
      ok: false,
      reason: `주인공 Lv.${spell.requiresHeroLv} 필요 (현재 Lv.${save.level})`,
    };
  }
  if ((save.lessonLevels[spell.element] ?? 0) < spell.unlockLessonLv) {
    return { ok: false, reason: `${ELEMENTS[spell.element].label} 수업 Lv.${spell.unlockLessonLv} 필요` };
  }
  const req = spell.requiresScrollDecode;
  if (save.gold < req.costGold) {
    return { ok: false, reason: `골드 ${req.costGold}G 필요` };
  }
  if ((save.materials.item_scroll ?? 0) < req.costScrolls) {
    return { ok: false, reason: `고대 주문서 ${req.costScrolls}개 필요` };
  }
  if ((save.materials[req.costMaterialId] ?? 0) < req.costMaterialQty) {
    return { ok: false, reason: `재료 ${req.costMaterialQty}개 필요` };
  }
  return { ok: true };
}

export function applyExpAndLevelUp(
  save: PlayerSaveState,
  gainedExp: number
): {
  level: number;
  exp: number;
  leveledUp: number;
  starlightMasteryLv: number;
  masteryLeveledUp: number;
} {
  const safeExp = Number.isFinite(gainedExp) ? Math.max(0, Math.floor(gainedExp)) : 0;
  let level = Number.isFinite(save.level) ? Math.max(1, Math.floor(save.level)) : 1;
  let exp = (Number.isFinite(save.exp) ? Math.max(0, save.exp) : 0) + safeExp;
  let leveledUp = 0;
  const effectiveCap = getEffectiveLevelCap(save);
  while (level < effectiveCap && exp >= expForNextLevel(level)) {
    exp -= expForNextLevel(level);
    level += 1;
    leveledUp += 1;
  }

  let starlightMasteryLv = Number.isFinite(save.starlightMasteryLv)
    ? Math.max(0, Math.floor(save.starlightMasteryLv))
    : 0;
  let masteryLeveledUp = 0;
  if (save.grade < 4 && level >= effectiveCap) {
    const capExp = expForNextLevel(level);
    if (exp > capExp) {
      exp = capExp;
    }
  } else if (level >= MAX_HERO_LEVEL) {
    while (exp >= expForNextStarlightMastery(starlightMasteryLv)) {
      exp -= expForNextStarlightMastery(starlightMasteryLv);
      starlightMasteryLv += 1;
      masteryLeveledUp += 1;
    }
  }
  return { level, exp, leveledUp, starlightMasteryLv, masteryLeveledUp };
}

export const TOWER_TRIAL_DEFS: Record<TowerTrialId, TowerTrialInfo> = {
  trial_chrono_accel: {
    id: 'trial_chrono_accel',
    name: '가속하는 시침',
    badge: '⚡ 시침 가속',
    shortRule: '아군·적 행동 속도(ATB) +18% · 주인공 치명타 피해 +25%p',
    accentColor: '#c9821e',
  },
  trial_reaction_prism: {
    id: 'trial_reaction_prism',
    name: '원소 공명 프리즘',
    badge: '🌈 공명 프리즘',
    shortRule: '적 방어력 +18% · 4원소 해골 연쇄 반응 위력 +45% & 상태이상 확률 +15%p',
    accentColor: '#2d7a8c',
  },
  trial_mana_squall: {
    id: 'trial_mana_squall',
    name: '마력 역류 폭풍',
    badge: '🌀 마력 폭풍',
    shortRule: '마법 MP 소모 ×1.2 · 액티브 마법 위력 +22% & 턴당 MP 회복 +8',
    accentColor: '#5b449c',
  },
  trial_golden_jackpot: {
    id: 'trial_golden_jackpot',
    name: '황금 태엽 보물층',
    badge: '🪙 황금 보물층',
    shortRule: '돌파 시 골드·학점 보상 2배 & 고대 주문서 조각 1개 확정 드롭!',
    accentColor: '#b57b14',
  },
  trial_weakness_seal: {
    id: 'trial_weakness_seal',
    name: '상성 각인 결계',
    badge: '🎯 상성 결계',
    shortRule: '약점 유리 속성 피해 +25% 증폭 · 비약점 속성 피해 -15%',
    accentColor: '#9e3a2b',
  },
  trial_astral_sanctuary: {
    id: 'trial_astral_sanctuary',
    name: '성좌 초월 대시련',
    badge: '🌟 초월 대시련',
    shortRule: '수호자 HP 50% 이하 시 [성좌 초월 결계(빙결 면역)] 전개 · 수동 Tier-5 오리진으로 파쇄! (주문서 확정)',
    accentColor: '#6d359c',
  },
};

/**
 * Assigns rotating Constellation Trial Modifiers starting on Floors 11F+
 * - 1F..10F & 20F stay pure onboarding / Ch.4 Chronicle lore floors.
 * - 30F, 40F, 50F, 60F... (10-floor Grand Trial Bosses): trial_astral_sanctuary
 * - 15F, 25F, 35F, 45F... (odd-5 Milestone Bosses): trial_weakness_seal
 * - 16F, 26F, 36F, 46F... (*6F Golden Vault Floors): trial_golden_jackpot
 * - Other 11F+ floors rotate cleanly across chrono_accel / reaction_prism / mana_squall!
 */
export function getTowerTrialForFloor(rawFloor: number): TowerTrialInfo | undefined {
  const floor = Math.max(1, Math.floor(rawFloor));
  if (floor <= 10 || floor === 20) return undefined;
  if (floor >= 30 && floor % 10 === 0) return TOWER_TRIAL_DEFS.trial_astral_sanctuary;
  if (floor >= 15 && floor % 10 === 5) return TOWER_TRIAL_DEFS.trial_weakness_seal;
  if (floor >= 16 && floor % 10 === 6) return TOWER_TRIAL_DEFS.trial_golden_jackpot;
  const mod = floor % 3;
  if (mod === 0) return TOWER_TRIAL_DEFS.trial_chrono_accel;
  if (mod === 1) return TOWER_TRIAL_DEFS.trial_reaction_prism;
  return TOWER_TRIAL_DEFS.trial_mana_squall;
}

/**
 * Returns unlocked direct-entry floor checkpoints (1F, unlocked 5F milestones <= bestFloor, and bestFloor + 1).
 */
export function getTowerCheckpoints(bestFloor: number): number[] {
  const cleanBest = Math.max(0, Math.floor(bestFloor));
  const set = new Set<number>([1]);
  for (let f = 5; f <= cleanBest; f += 5) {
    set.add(f);
  }
  set.add(cleanBest + 1);
  return Array.from(set).sort((a, b) => a - b);
}

export interface TowerFloorConfig {
  floor: number;
  isMilestoneBoss: boolean;
  towerTrial?: TowerTrialInfo;
  monsterId: string;
  name: string;
  element: ElementType;
  sprite: string;
  artbook?: string;
  bossTitle?: string;
  zoneId: string;
  bossPattern?: BossPatternId;
  hp: number;
  atk: number;
  def: number;
  spd: number;
  rewardGold: number;
  rewardCredits: number;
  rewardExp: number;
  rewardMaterialId?: string;
  rewardScrolls?: number;
}

const TOWER_MOB_POOL = [
  'mon_star_owl',
  'mon_nebula_wisp',
  'mon_astrolabe_golem',
  'mon_comet_drake',
  'mon_clockwork_knight',
  'mon_pendulum_wraith',
  'mon_brass_automaton',
  'mon_chrono_hound',
  'mon_void_acolyte',
  'mon_obsidian_sentinel',
  'mon_eclipse_serpent',
  'mon_astral_chimera',
  'mon_rime_gargoyle',
  'mon_snow_gryphon',
  'mon_permafrost_colossus',
  'mon_abyssal_grimoire',
  'mon_void_prism_golem',
  'mon_eternal_gear_sentinel',
  'mon_hourglass_wraith',
  'mon_pendulum_valkyrie',
  'mon_rift_astrologer',
  'mon_nebula_seraph_wisp',
  'mon_zodiac_ram_construct',
  'mon_chrono_pegasus',
];

// Preserves 5F Night Crow, 10F Comet Drake, 15F Chrono Hound, 20F Owl Guardian for Ch.4 lore,
// then introduces Ch.5 Abyss Raid Bosses at 65F, 70F, 75F!
const TOWER_BOSS_POOL = [
  'boss_night_crow',
  'boss_comet_drake_elder',
  'boss_chrono_hound_alpha',
  'boss_owl_guardian',
  'boss_frost_colossus',
  'boss_masked_raven',
  'boss_clockwork_warden',
  'boss_astra_dragon',
  'boss_coral_archturtle',
  'boss_grimoire_archon',
  'boss_mandragora_queen',
  'boss_solar_chimera_sage',
  'boss_chronos_archivist',
  'boss_void_eclipse_leviathan',
  'boss_lumia_founder_echo',
];

export function getTowerFloorConfig(rawFloor: number): TowerFloorConfig {
  const floor = Math.max(1, Math.floor(rawFloor));
  const isMilestoneBoss = floor % 5 === 0;
  const towerTrial = getTowerTrialForFloor(floor);
  const scale = Math.pow(1.11, floor - 1);
  // Floors 1..25 stay 100% identical; 26F+ scales monotonically across v5.0~v5.5 Abyss/Engraving/Seminar tiers while tapering runaway gold
  const over25 = Math.max(0, floor - 25);
  const rewardScale =
    floor <= 25 ? scale : Math.pow(1.11, 24) * Math.pow(1.055, over25);
  // 1F..25F stay 100% unchanged; 26F..60F steepens moderately, and 61F+ tapers HP blowup so 75F~85F are achievable at Full Endgame
  const deepHpScale =
    floor <= 25
      ? floor > 12
        ? Math.pow(1.032, floor - 12)
        : 1
      : Math.pow(1.032, 13) *
        Math.pow(1.022, Math.min(35, over25)) *
        Math.pow(1.006, Math.max(0, floor - 60));
  const deepStatScale =
    floor <= 25
      ? floor > 12
        ? 1 + (floor - 12) * 0.015
        : 1
      : (1 + 13 * 0.015) * (1 + over25 * 0.016);

  if (isMilestoneBoss) {
    const bossIndex = Math.floor(floor / 5 - 1) % TOWER_BOSS_POOL.length;
    const monsterId = TOWER_BOSS_POOL[bossIndex];
    const base = MONSTER_MAP[monsterId] ?? MONSTER_MAP.boss_clockwork_warden;
    const hpBase = 36000 + floor * 5200;
    const atkBase = (310 + floor * 20) * deepStatScale;
    const defBase = (182 + floor * 10) * deepStatScale;
    const spdBase = Math.min(135, 74 + Math.floor(floor * 2.5));
    const isGrandAstral = towerTrial?.id === 'trial_astral_sanctuary';
    return {
      floor,
      isMilestoneBoss: true,
      towerTrial,
      monsterId: base.id,
      name: isGrandAstral
        ? `[${floor}층 대시련 수호자] ${base.name}`
        : `[시계탑 ${floor}층 수호자] ${base.name}`,
      element: base.element,
      sprite: base.sprite,
      artbook: base.artbook,
      bossTitle: base.bossTitle,
      zoneId:
        floor >= 50 && floor % 10 === 0
          ? 'genesis_constellation_altar'
          : floor >= 65
            ? 'genesis_constellation_altar'
            : floor % 10 === 0
              ? 'ancient_altar'
              : 'clocktower_interior',
      bossPattern: base.bossPattern,
      hp: Math.round(hpBase * Math.pow(1.05, Math.max(0, floor - 5)) * deepHpScale),
      atk: Math.round(atkBase),
      def: Math.round(defBase),
      spd: spdBase,
      rewardGold: Math.round(1600 * rewardScale * (isGrandAstral ? 1.25 : 1)),
      rewardCredits: Math.min(95, (14 + Math.floor(floor / 2)) + (isGrandAstral ? 8 : 0)),
      rewardExp: Math.round(2400 * rewardScale),
      rewardMaterialId: floor % 10 === 0 ? 'mat_star_crystal' : 'mat_clock_gear',
      rewardScrolls: isGrandAstral ? 1 : 0,
    };
  }

  const mobId = TOWER_MOB_POOL[(floor - 1) % TOWER_MOB_POOL.length];
  const base = MONSTER_MAP[mobId] ?? MONSTER_MAP.mon_clockwork_knight;
  const isJackpot = towerTrial?.id === 'trial_golden_jackpot';
  const isPrism = towerTrial?.id === 'trial_reaction_prism';
  return {
    floor,
    isMilestoneBoss: false,
    towerTrial,
    monsterId: base.id,
    name: isJackpot ? `[${floor}층 · 황금태엽] ${base.name}` : `[${floor}층] ${base.name}`,
    element: base.element,
    sprite: base.sprite,
    zoneId:
      floor > 24 && floor % 4 === 0
        ? 'temporal_rift_corridor'
        : floor % 3 === 0
          ? 'ancient_altar'
          : floor % 2 === 0
            ? 'clocktower_interior'
            : 'starlight_observatory',
    hp: Math.round(
      (17800 + floor * 2300) *
        Math.pow(1.045, Math.max(0, floor - 1)) *
        deepHpScale *
        (isJackpot ? 1.12 : 1)
    ),
    atk: Math.round((260 + floor * 16) * deepStatScale),
    def: Math.round((145 + floor * 7.5) * deepStatScale * (isPrism ? 1.18 : 1)),
    spd: Math.min(115, 62 + Math.floor(floor * 2)),
    rewardGold: Math.round(620 * rewardScale * (isJackpot ? 2.0 : 1)),
    rewardCredits: (4 + Math.floor(floor / 5)) * (isJackpot ? 2 : 1),
    rewardExp: Math.round(980 * rewardScale),
    rewardMaterialId: floor % 2 === 0 ? 'mat_clock_gear' : 'mat_star_crystal',
    rewardScrolls: isJackpot ? 1 : 0,
  };
}

export function isZoneUnlocked(save: PlayerSaveState, zoneId: string): boolean {
  const zone = ZONE_MAP[zoneId];
  if (!zone) return false;
  if (!zone.unlockStoryId) return true;
  if (save.completedStories.includes(zone.unlockStoryId)) return true;
  // Safe fallback for legacy saves that promoted before v3.9/v4.2/v6.5/v10.0/v11.0/v12.0/v13.0 added mid-semester zones
  if (
    (zoneId === 'coral_beach_cove' ||
      zoneId === 'fairy_herb_pond' ||
      zoneId === 'windmill_clover_meadow' ||
      zoneId === 'firefly_willow_creek' ||
      zoneId === 'clover_honey_orchard' ||
      zoneId === 'starlight_candy_attic' ||
      zoneId === 'cherry_clock_promenade') &&
    save.grade >= 2
  ) {
    return true;
  }
  if (
    (zoneId === 'festival_lantern_street' ||
      zoneId === 'moonlight_alchemy_attic' ||
      zoneId === 'underground_crystal_aqueduct' ||
      zoneId === 'sundial_rose_labyrinth' ||
      zoneId === 'starlight_stained_gallery' ||
      zoneId === 'moonlit_waterlily_lake' ||
      zoneId === 'iceflower_crystal_falls') &&
    save.grade >= 3
  ) {
    return true;
  }
  if (
    (zoneId === 'blizzard_spire_wall' ||
      zoneId === 'sky_floating_garden' ||
      zoneId === 'twilight_belltower_roof' ||
      zoneId === 'milkyway_glass_conservatory' ||
      zoneId === 'celestial_orrery_dome' ||
      zoneId === 'twilight_astrolabe_terrace' ||
      zoneId === 'golden_wheat_ridge') &&
    save.grade >= 4
  ) {
    return true;
  }
  if (zoneId === 'astral_abyss_archive' && save.grade >= 4) return true;
  return false;
}

export function getStoryAvailability(
  save: PlayerSaveState,
  story: StoryEpisodeData
): { unlocked: boolean; completed: boolean; reason?: string } {
  const completed = save.completedStories.includes(story.id);
  if (completed) return { unlocked: true, completed: true };

  if (story.requiresStoryId && !save.completedStories.includes(story.requiresStoryId)) {
    const bypassedByHigherGrade =
      !story.isSideStory && story.grade >= 1 && story.grade <= 3 && save.grade > story.grade;
    if (!bypassedByHigherGrade) {
      const prev = STORY_MAP[story.requiresStoryId];
      return {
        unlocked: false,
        completed: false,
        reason: `선행 스토리 [${prev?.code ?? ''}] 완료 필요`,
      };
    }
  }
  if (story.requiresZoneKills) {
    const have = getEffectiveZoneKills(save, story.requiresZoneKills.zoneId);
    const zone = ZONE_MAP[story.requiresZoneKills.zoneId];
    if (have < story.requiresZoneKills.count) {
      return {
        unlocked: false,
        completed: false,
        reason: `${zone?.name ?? ''} (또는 상위 사냥터) 처치 ${have}/${story.requiresZoneKills.count}`,
      };
    }
  }
  if (story.requiresHeroLv && save.level < story.requiresHeroLv) {
    return {
      unlocked: false,
      completed: false,
      reason: `주인공 Lv.${story.requiresHeroLv} 달성 필요 (현재 Lv.${save.level})`,
    };
  }
  if (story.requiresMaxLessonLv) {
    const bestLesson = Math.max(
      save.lessonLevels.fire ?? 0,
      save.lessonLevels.ice ?? 0,
      save.lessonLevels.earth ?? 0,
      save.lessonLevels.lightning ?? 0
    );
    if (bestLesson < story.requiresMaxLessonLv) {
      return {
        unlocked: false,
        completed: false,
        reason: `전공 교실 수업 최소 1과목 Lv.${story.requiresMaxLessonLv} 이수 필요 (현재 최고 Lv.${bestLesson})`,
      };
    }
  }
  if (story.requiresAffinity) {
    const pts = save.teacherAffinity[story.requiresAffinity.teacherId] ?? 0;
    const haveLv = getAffinityLevel(pts);
    const tName = TEACHERS[story.requiresAffinity.teacherId]?.name ?? '선생님';
    if (haveLv < story.requiresAffinity.level) {
      return {
        unlocked: false,
        completed: false,
        reason: `${tName} 호감도 Lv.${story.requiresAffinity.level} 필요 (현재 Lv.${haveLv})`,
      };
    }
  }
  if (story.requiresTowerFloor && save.infiniteTowerBestFloor < story.requiresTowerFloor) {
    return {
      unlocked: false,
      completed: false,
      reason: `무한 시계탑 ${story.requiresTowerFloor}층 돌파 필요 (현재 최고 ${save.infiniteTowerBestFloor}층)`,
    };
  }
  return { unlocked: true, completed: false };
}

export function calculateOfflineRewards(
  save: PlayerSaveState,
  nowMs: number
): { summary: OfflineRewardSummary; nextSave: PlayerSaveState } | null {
  if (!Number.isFinite(nowMs) || !Number.isFinite(save.lastSavedAt) || nowMs <= save.lastSavedAt) {
    return null;
  }
  if (!save.completedStories.includes('ep_0_2')) return null;

  const rawElapsedSec = Math.floor((nowMs - save.lastSavedAt) / 1000);
  if (rawElapsedSec < 60) return null;

  // Apply local-date midnight reset before crediting offline kills & lessons to Daily Quests!
  const base = ensureDailyReset(save, new Date(nowMs));
  const buff = getActiveCampusBuffModifiers(base.activeCampusBuffs, nowMs);
  const trophy = computeTrophyBonuses(base);

  const MAX_OFFLINE_SEC = 12 * 3600; // 12 hours
  const elapsedSec = Math.min(rawElapsedSec, MAX_OFFLINE_SEC);

  const homeroomLv = getAffinityLevel(base.teacherAffinity.homeroom ?? 0);
  const efficiencyBonus = 1 + (homeroomLv - 1) * 0.08;

  const zone = ZONE_MAP[base.currentZoneId] ?? ZONE_MAP.hill_trail;
  const stats = computeHeroStats(base);

  // Average battle duration in seconds based on hero power vs zone difficulty
  const avgSecPerKill = Math.max(
    4.5,
    13 - Math.min(7.5, stats.powerScore / (zone.recommendedLv * 38 + 45))
  );
  const killsGained = Math.max(
    1,
    Math.floor((elapsedSec / avgSecPerKill) * 0.78 * efficiencyBonus)
  );

  let expGained = 0;
  let goldGained = 0;
  let petTreatsGained = 0;
  const materialsGained: Record<string, number> = {};
  const monsterKills = { ...base.monsterKills };
  const zoneKills = { ...base.zoneKills };
  const materials = { ...base.materials };
  const ownedMonsterCards = { ...(base.ownedMonsterCards ?? {}) };
  const cardsGained: Record<string, number> = {};

  const pool = zone.monsterIds.map((id) => MONSTER_MAP[id]).filter(Boolean);
  const scrollCadence = zone.grade >= 4 ? 10 : 16;
  const dropMult = buff.dropMult;
  const matEvery = dropMult !== 1 && dropMult > 0 ? Math.max(1, Math.round(3 / dropMult)) : 3;
  const treatEvery = dropMult !== 1 && dropMult > 0 ? Math.max(1, Math.round(7 / dropMult)) : 7;
  const effScrollCadence =
    dropMult !== 1 && dropMult > 0 ? Math.max(1, Math.round(scrollCadence / dropMult)) : scrollCadence;
  const dustEvery = dropMult !== 1 && dropMult > 0 ? Math.max(1, Math.round(14 / dropMult)) : 14;
  const cardEvery = dropMult !== 1 && dropMult > 0 ? Math.max(1, Math.round(22 / dropMult)) : 22;

  for (let i = 0; i < killsGained; i += 1) {
    const mon = pool[i % pool.length];
    expGained += mon.expReward;
    goldGained += mon.goldReward;
    monsterKills[mon.id] = (monsterKills[mon.id] ?? 0) + 1;
    if (i % matEvery === 0) {
      const dropId = mon.dropMaterialId;
      materials[dropId] = (materials[dropId] ?? 0) + 1;
      materialsGained[dropId] = (materialsGained[dropId] ?? 0) + 1;
    }
    if (i % treatEvery === 0) {
      petTreatsGained += 1;
    }
    if (zone.grade >= 2 && i % effScrollCadence === 0) {
      materials.item_scroll = (materials.item_scroll ?? 0) + 1;
      materialsGained.item_scroll = (materialsGained.item_scroll ?? 0) + 1;
    }
    if (zone.grade >= 3 && i % dustEvery === 0) {
      materials.mat_relic_dust = (materials.mat_relic_dust ?? 0) + 1;
      materialsGained.mat_relic_dust = (materialsGained.mat_relic_dust ?? 0) + 1;
    }
    if ((i + 1) % cardEvery === 0) {
      ownedMonsterCards[mon.id] = (ownedMonsterCards[mon.id] ?? 0) + 1;
      cardsGained[mon.id] = (cardsGained[mon.id] ?? 0) + 1;
    }
  }

  if (buff.expMult !== 1) {
    expGained = Math.round(expGained * buff.expMult);
  }

  zoneKills[zone.id] = (zoneKills[zone.id] ?? 0) + killsGained;
  if (petTreatsGained > 0) {
    materials.item_pet_treat = (materials.item_pet_treat ?? 0) + petTreatsGained;
  }

  // Companion pet offline EXP (main 25% min 2/kill, sub 15% min 1/kill)
  const maxPetLv = getMaxPetLevel(base.grade);
  const ownedPets = { ...base.ownedPets };
  let petExpGained = 0;
  const mainPetId = base.activePetIds[0] ?? base.activePetId;
  const subPetId = base.grade >= 2 ? base.activePetIds[1] : null;
  if (mainPetId && ownedPets[mainPetId]) {
    const mainGain = Math.max(killsGained * 2, Math.round(expGained * 0.25));
    const res = applyPetExp(ownedPets[mainPetId], mainGain, maxPetLv);
    ownedPets[mainPetId] = { level: res.level, exp: res.exp };
    petExpGained += mainGain;
  }
  if (subPetId && subPetId !== mainPetId && ownedPets[subPetId]) {
    const subGain = Math.max(killsGained, Math.round(expGained * 0.15));
    const res = applyPetExp(ownedPets[subPetId], subGain, maxPetLv);
    ownedPets[subPetId] = { level: res.level, exp: res.exp };
    petExpGained += subGain;
  }

  // Simultaneous idle classroom lesson progress (with 1.5x catch-up boost) + infinite Self-Study
  const lessonElement = base.activeLesson.element;
  const maxLessonLv = getMaxLessonLevel(base.grade);
  const lessonLevels = { ...base.lessonLevels };
  let lessonLv = lessonLevels[lessonElement] ?? 0;
  let progress = Math.max(
    base.activeLesson.progressSec,
    base.lessonProgressByElement?.[lessonElement] ?? 0
  );
  let remainingRealSec = elapsedSec;
  let lessonsCompleted = 0;
  let selfStudiesCompleted = 0;

  while (lessonLv < maxLessonLv && remainingRealSec > 0) {
    const mult = getLessonCatchUpMultiplier(lessonLevels, lessonElement) * buff.lessonSpeedMult;
    const needed = getLessonDurationSec(lessonElement, lessonLv);
    const secNeededReal = Math.max(0, (needed - progress) / mult);
    if (remainingRealSec >= secNeededReal) {
      remainingRealSec -= secNeededReal;
      progress = 0;
      lessonLv += 1;
      lessonLevels[lessonElement] = lessonLv;
      lessonsCompleted += 1;
    } else {
      progress += remainingRealSec * mult;
      remainingRealSec = 0;
    }
  }

  if (lessonLv >= maxLessonLv && remainingRealSec > 0) {
    progress += remainingRealSec * buff.lessonSpeedMult;
    const selfStudySec = getSelfStudyDurationSec(base.grade);
    if (progress >= selfStudySec) {
      selfStudiesCompleted = Math.floor(progress / selfStudySec);
      progress -= selfStudiesCompleted * selfStudySec;
    }
  }

  const rawLessonCredits = lessonsCompleted * 15 + selfStudiesCompleted * 12;
  const baseCreditsGained =
    rawLessonCredits > 0 ? applyHomeroomCreditBonus(base, rawLessonCredits) : 0;
  const creditsGained =
    trophy.creditBonusPct > 0
      ? Math.round(baseCreditsGained * (1 + trophy.creditBonusPct / 100))
      : baseCreditsGained;
  const selfStudyGold = selfStudiesCompleted * 80 * base.grade;
  goldGained += selfStudyGold;
  const offlineGoldMult = buff.goldMult * (1 + trophy.goldBonusPct / 100);
  if (offlineGoldMult !== 1) {
    goldGained = Math.round(goldGained * offlineGoldMult);
  }

  const teacherAffinity = { ...base.teacherAffinity };
  const affinityGain = lessonsCompleted * 6 + selfStudiesCompleted * 3;
  if (affinityGain > 0) {
    teacherAffinity[lessonElement] = Math.min(
      100,
      (teacherAffinity[lessonElement] ?? 0) + affinityGain
    );
  }
  teacherAffinity.homeroom = Math.min(100, (teacherAffinity.homeroom ?? 0) + 4);

  const { level, exp, starlightMasteryLv } = applyExpAndLevelUp(base, expGained);
  const flooredProgress = Math.floor(progress);

  const nextSave: PlayerSaveState = {
    ...base,
    level,
    exp,
    starlightMasteryLv,
    gold: base.gold + goldGained,
    credits: base.credits + creditsGained,
    ownedPets,
    monsterKills,
    zoneKills,
    materials,
    ownedMonsterCards,
    lessonLevels,
    lessonProgressByElement: {
      ...base.lessonProgressByElement,
      [lessonElement]: flooredProgress,
    },
    activeLesson: {
      element: lessonElement,
      progressSec: flooredProgress,
    },
    teacherAffinity,
    dailyStats: {
      ...base.dailyStats,
      kills: base.dailyStats.kills + killsGained,
      lessons: base.dailyStats.lessons + lessonsCompleted + selfStudiesCompleted,
    },
    lastSavedAt: nowMs,
  };

  return {
    summary: {
      elapsedSec,
      expGained,
      goldGained,
      creditsGained,
      killsGained,
      lessonsCompleted,
      selfStudiesCompleted,
      petExpGained,
      lessonElement,
      materialsGained,
      petTreatsGained,
      cardsGained,
    },
    nextSave,
  };
}

export function buildRecommendedMonsterCards(
  save: PlayerSaveState,
  targetEl: ElementType,
  isBossTarget: boolean
): Record<MonsterCardSlot, string | null> {
  const counterEl = ELEMENTS[targetEl].weakTo;
  const result: Record<MonsterCardSlot, string | null> = {
    weapon: null,
    armor: null,
    accessory: null,
  };
  const bestScore: Record<MonsterCardSlot, number> = {
    weapon: -1,
    armor: -1,
    accessory: -1,
  };
  const rarityBonus: Record<'normal' | 'elite' | 'boss', number> = {
    boss: 0.4,
    elite: 0.2,
    normal: 0,
  };

  for (const card of MONSTER_CARDS) {
    const starTier = getMonsterCardStarTier(save, card.monsterId);
    if (starTier === 0) continue;
    const val = card.tierValues[starTier - 1];
    let weight = 1.5;
    switch (card.statType) {
      case 'elem_pct':
        weight = card.element === counterEl ? 3.8 : card.element === targetEl ? 1.1 : 1.5;
        break;
      case 'matk_pct':
        weight = 3.5;
        break;
      case 'crit_dmg_pct':
        weight = 2.1;
        break;
      case 'crit_rate_pct':
        weight = 3.2;
        break;
      case 'boss_dmg_pct':
        weight = isBossTarget ? 3.9 : 0.8;
        break;
      case 'origin_charge_pct':
        weight = isBossTarget ? 3.1 : 2.2;
        break;
      case 'reaction_pct':
        weight = 2.6;
        break;
      case 'hp_pct':
        weight = 1.9;
        break;
      case 'def_pct':
        weight = 1.7;
        break;
      case 'spd_flat':
        weight = 2.3;
        break;
    }
    const score = val * weight * (1 + (starTier - 1) * 0.02) + rarityBonus[card.rarity];
    if (score > bestScore[card.slot]) {
      bestScore[card.slot] = score;
      result[card.slot] = card.monsterId;
    }
  }

  return result;
}

const RECOMMEND_GEAR_SLOTS: readonly GearSlot[] = ['staff', 'robe', 'hat', 'boots', 'accessory'];

function scoreSingleGearPiece(
  save: PlayerSaveState,
  item: GearItemData,
  counterEl: ElementType,
  isDualTarget: boolean
): number {
  const maxEnh = getMaxGearEnhanceLevel(save.grade);
  const enhLv = Math.max(0, Math.min(maxEnh, save.gearEnhancements?.[item.id] ?? 0));
  const enhMult = 1 + enhLv * 0.1;
  const omniScore = (item.allElementPct ?? 0) * 6.5;
  const elemScore = item.elementBonus
    ? item.elementBonus === counterEl
      ? (item.elementPct ?? 0) * 5.2
      : isDualTarget && (item.elementBonus === 'ice' || item.elementBonus === 'fire' || item.elementBonus === 'earth')
        ? (item.elementPct ?? 0) * 2.4
        : (item.elementPct ?? 0) * 1.1
    : 0;
  const hasEngravingBonus = (save.gearEngravings?.[item.id]?.length ?? 0) >= 3 ? 18 : 0;
  return (
    item.matk * enhMult * 2.4 +
    item.hp * enhMult * 0.16 +
    item.def * enhMult * 0.8 +
    item.spd * enhMult * 2.2 +
    omniScore +
    elemScore +
    hasEngravingBonus
  );
}

function buildRecommendedGearLoadout(
  save: PlayerSaveState,
  counterEl: ElementType,
  targetBossId?: string
): Partial<Record<GearSlot, string>> {
  const isBoss = Boolean(targetBossId);
  const isDualTarget =
    targetBossId === 'boss_astra_dragon' ||
    targetBossId === 'boss_demon_king_malleus' ||
    targetBossId === 'boss_sanctum_eclipse_twin_knights' ||
    targetBossId === 'boss_aetheria_seraph_prime_luminas' ||
    targetBossId === 'boss_genesis_eternity_ouroboros' ||
    targetBossId === 'boss_starsea_dawn_creator_lumiere' ||
    targetBossId === 'boss_tirnanog_seasons_queen_titania';
  const ownedBySlot: Record<GearSlot, GearItemData[]> = {
    staff: [],
    robe: [],
    hat: [],
    boots: [],
    accessory: [],
  };
  const uniqueOwned = Array.from(new Set(save.ownedGearIds));
  const ownedSetIds = new Set<GearSetId>();

  for (const id of uniqueOwned) {
    const item = GEAR_MAP[id];
    if (!item) continue;
    ownedBySlot[item.slot].push(item);
    if (item.setId) ownedSetIds.add(item.setId);
  }

  for (const slot of RECOMMEND_GEAR_SLOTS) {
    ownedBySlot[slot].sort(
      (a, b) =>
        scoreSingleGearPiece(save, b, counterEl, isDualTarget) -
        scoreSingleGearPiece(save, a, counterEl, isDualTarget)
    );
  }

  const scoreLoadout = (loadout: Partial<Record<GearSlot, string>>): number => {
    let total = 0;
    for (const slot of RECOMMEND_GEAR_SLOTS) {
      const id = loadout[slot];
      const item = id ? GEAR_MAP[id] : undefined;
      if (item) {
        total += scoreSingleGearPiece(save, item, counterEl, isDualTarget);
      }
    }
    const setBonuses = computeGearSetBonuses(loadout);
    total +=
      setBonuses.matkFlat * 2.4 +
      setBonuses.hpFlat * 0.16 +
      setBonuses.defFlat * 0.8 +
      setBonuses.spdFlat * 2.2 +
      setBonuses.allElemPct * 6.5 +
      setBonuses.bossDmgPct * (isBoss ? 5.5 : 1.5) +
      setBonuses.reactionPct * 3.0 +
      setBonuses.originDmgPct * 3.5 +
      setBonuses.originChargePct * (isBoss ? 3.2 : 1.8) +
      setBonuses.critRatePct * 4.5 +
      setBonuses.critDmgPct * 2.6;
    return total;
  };

  const refineLoadout = (seed: Partial<Record<GearSlot, string>>): Partial<Record<GearSlot, string>> => {
    const cur: Partial<Record<GearSlot, string>> = { ...seed };
    let curScore = scoreLoadout(cur);
    for (let pass = 0; pass < 2; pass += 1) {
      let improved = false;
      for (const slot of RECOMMEND_GEAR_SLOTS) {
        const candidates = ownedBySlot[slot];
        for (const cand of candidates) {
          if (cur[slot] === cand.id) continue;
          const trial: Partial<Record<GearSlot, string>> = { ...cur, [slot]: cand.id };
          const trialScore = scoreLoadout(trial);
          if (trialScore > curScore) {
            cur[slot] = cand.id;
            curScore = trialScore;
            improved = true;
          }
        }
      }
      if (!improved) break;
    }
    return cur;
  };

  const greedy: Partial<Record<GearSlot, string>> = {};
  for (const slot of RECOMMEND_GEAR_SLOTS) {
    if (ownedBySlot[slot][0]) greedy[slot] = ownedBySlot[slot][0].id;
    else if (save.equippedGear[slot]) greedy[slot] = save.equippedGear[slot];
  }

  const seeds: Partial<Record<GearSlot, string>>[] = [greedy, { ...save.equippedGear }];
  for (const setId of ownedSetIds) {
    const setSeed: Partial<Record<GearSlot, string>> = { ...greedy };
    for (const slot of RECOMMEND_GEAR_SLOTS) {
      const match = ownedBySlot[slot].find((it) => it.setId === setId);
      if (match) setSeed[slot] = match.id;
    }
    seeds.push(setSeed);
  }

  let bestLoadout = greedy;
  let bestScore = -Infinity;
  for (const seed of seeds) {
    const refined = refineLoadout(seed);
    const sc = scoreLoadout(refined);
    if (sc > bestScore) {
      bestScore = sc;
      bestLoadout = refined;
    }
  }
  return bestLoadout;
}

export interface RecommendedDeckResult {
  equippedSpells: string[];
  equippedOriginSpell?: string | null;
  slotConditions: SlotCondition[];
  activePetIds: [string | null, string | null];
  staffId?: string;
  recommendedGear?: Partial<Record<GearSlot, string>>;
  recommendedCards?: Record<MonsterCardSlot, string | null>;
  recommendedStrikerId?: ClassmateId | null;
  targetLabel: string;
  counterElement: ElementType;
}

const FREEZE_SPELL_PRIORITY = [
  'ice_eternal_blizzard_core',
  'ice_absolute_zero',
  'ice_glacier_fang',
  'ice_nova',
];

/**
 * Smart boss/zone/tower full-loadout auto-builder:
 * - Strictly excludes Tier-5 Origin skills from auto slots 1..4 (assigns optimal counter Origin to 5th manual slot if graduated!).
 * - Prevents cooldown deadlock by guaranteeing at least one low-CD (<=2t) attack spell.
 * - Counters Raven Phase 2, Astra Dragon, and Eclipse Twin Knights with top unlocked Freeze/dual-element coverage,
 *   and recommends optimal 5-slot gear (with set synergy), 3-socket monster cards, and classmate striker!
 */
export function buildRecommendedDeck(
  save: PlayerSaveState,
  options?: { overrideBossId?: string; towerFloor?: number }
): RecommendedDeckResult {
  let targetBossId: string | undefined = options?.overrideBossId;
  let targetEl: ElementType;
  let targetLabel = '';
  let activeTrialId: TowerTrialId | undefined;

  if (targetBossId && MONSTER_MAP[targetBossId]) {
    targetEl = MONSTER_MAP[targetBossId].element;
    targetLabel = MONSTER_MAP[targetBossId].name;
  } else if (options?.towerFloor) {
    const cfg = getTowerFloorConfig(options.towerFloor);
    targetBossId = cfg.isMilestoneBoss ? cfg.monsterId : undefined;
    targetEl = cfg.element;
    activeTrialId = cfg.towerTrial?.id;
    targetLabel = cfg.towerTrial
      ? `시계탑 ${cfg.floor}층 (${cfg.towerTrial.badge})`
      : `무한 시계탑 ${cfg.floor}층`;
  } else {
    const readyExam = STORIES.find((st) => {
      if (!st.examBossId) return false;
      const avail = getStoryAvailability(save, st);
      return avail.unlocked && !avail.completed;
    });
    if (readyExam?.examBossId && MONSTER_MAP[readyExam.examBossId]) {
      targetBossId = readyExam.examBossId;
      targetEl = MONSTER_MAP[targetBossId].element;
      targetLabel = MONSTER_MAP[targetBossId].name;
    } else {
      targetEl = ZONE_MAP[save.currentZoneId]?.dominantElements[0] ?? 'fire';
      targetLabel = ZONE_MAP[save.currentZoneId]?.name ?? '현재 사냥터';
    }
  }

  const counterEl = ELEMENTS[targetEl].weakTo;
  const recommendedGear = buildRecommendedGearLoadout(save, counterEl, targetBossId);
  const recommendedCards = buildRecommendedMonsterCards(save, targetEl, Boolean(targetBossId));
  const unlockedStrikers = ALL_CLASSMATE_IDS.filter((cid) =>
    isClassmateStrikerUnlocked(save, cid)
  );
  const recommendedStrikerId: ClassmateId | null =
    unlockedStrikers.length > 0
      ? [...unlockedStrikers].sort((a, b) => {
          const bondA = save.classmateBondLevels?.[a] ?? 0;
          const bondB = save.classmateBondLevels?.[b] ?? 0;
          const scoreA = (CLASSMATES[a].element === counterEl ? 100 : 0) + bondA * 10;
          const scoreB = (CLASSMATES[b].element === counterEl ? 100 : 0) + bondB * 10;
          return scoreB - scoreA;
        })[0]
      : null;

  // Strictly exclude Tier-5 Origin skills from auto slots 1..4!
  const unlocked = SPELLS.filter((s) => !s.isOrigin && isSpellUnlocked(save, s.id));
  const attacks = unlocked.filter((s) => s.kind === 'single' || s.kind === 'aoe');
  const utils = unlocked.filter((s) => s.kind === 'heal' || s.kind === 'shield' || s.kind === 'buff');

  const scoreAttack = (sp: (typeof attacks)[number], preferredEl: ElementType) => {
    const weakBonus = activeTrialId === 'trial_weakness_seal' ? 2.75 : 2.25;
    const elBonus = sp.element === preferredEl ? weakBonus : sp.element === targetEl ? 1.0 : 0.78;
    const lv = save.spellLevels[sp.id] ?? 1;
    const tierMult =
      sp.tier === 4 ? 1.34 : sp.tier === 3 ? 1.24 : sp.tier === 2 ? 1.12 : 1.0;
    const statusReactionMult =
      activeTrialId === 'trial_reaction_prism' && (sp.statusEffect || sp.secondaryStatusEffect)
        ? 1.22
        : 1.0;
    return (
      sp.basePower *
      (sp.hits ?? 1) *
      getSpellLevelMultiplier(lv) *
      elBonus *
      tierMult *
      statusReactionMult
    );
  };

  const sortedByCounter = [...attacks].sort(
    (a, b) => scoreAttack(b, counterEl) - scoreAttack(a, counterEl)
  );
  const sortedByRawPower = [...attacks].sort((a, b) => {
    const sa = a.basePower * (a.hits ?? 1) * getSpellLevelMultiplier(save.spellLevels[a.id] ?? 1);
    const sb = b.basePower * (b.hits ?? 1) * getSpellLevelMultiplier(save.spellLevels[b.id] ?? 1);
    return sb - sa;
  });

  const bestFreeze = FREEZE_SPELL_PRIORITY.map((id) => SPELL_MAP[id]).find(
    (sp) => sp && isSpellUnlocked(save, sp.id)
  );
  const survivalSpell =
    utils.find((s) => s.kind === 'heal') ?? utils.find((s) => s.kind === 'shield') ?? null;

  const chosenIds: string[] = [];
  const chosenConds: SlotCondition[] = ['default', 'default', 'default', 'default'];

  const addSpell = (id: string | undefined, cond: SlotCondition = 'default') => {
    if (!id || chosenIds.includes(id) || chosenIds.length >= 4) return;
    const idx = chosenIds.length;
    chosenIds.push(id);
    chosenConds[idx] = cond;
  };

  const ensureLowCdAttack = (preferredEl: ElementType) => {
    const hasLowCd = chosenIds.some((id) => {
      const sp = SPELL_MAP[id];
      return sp && (sp.kind === 'single' || sp.kind === 'aoe') && sp.cooldownTurns <= 2;
    });
    if (hasLowCd) return;
    const lowCdPool = attacks
      .filter((s) => s.cooldownTurns <= 2 && !chosenIds.includes(s.id))
      .sort((a, b) => scoreAttack(b, preferredEl) - scoreAttack(a, preferredEl));
    if (lowCdPool[0]) {
      addSpell(lowCdPool[0].id, 'default');
    }
  };

  if (targetBossId === 'boss_masked_raven' || targetBossId === 'boss_abyss_vanguard_knight' || targetBossId === 'boss_archbishop_malakai') {
    const earthHeavy = sortedByCounter.find((s) => s.element === 'earth');
    addSpell(earthHeavy?.id ?? sortedByCounter[0]?.id, 'default');
    addSpell(bestFreeze?.id, 'default');
    ensureLowCdAttack('earth');
    if (survivalSpell && chosenIds.length < 4) {
      addSpell(survivalSpell.id, 'low_hp_60');
    }
    for (const sp of sortedByCounter) {
      if (chosenIds.length < 4) addSpell(sp.id, 'default');
    }
  } else if (targetBossId === 'boss_shadow_inquisitor' || targetBossId === 'boss_cult_lucian') {
    const fireHeavy = sortedByCounter.find((s) => s.element === 'fire');
    addSpell(fireHeavy?.id ?? sortedByCounter[0]?.id, 'default');
    addSpell(bestFreeze?.id, 'default');
    ensureLowCdAttack('fire');
    if (survivalSpell && chosenIds.length < 4) {
      addSpell(survivalSpell.id, 'low_hp_60');
    }
    for (const sp of sortedByCounter) {
      if (chosenIds.length < 4) addSpell(sp.id, 'default');
    }
  } else if (
    targetBossId === 'boss_astra_dragon' ||
    targetBossId === 'boss_demon_king_malleus' ||
    targetBossId === 'boss_sanctum_eclipse_twin_knights' ||
    targetBossId === 'boss_aetheria_seraph_prime_luminas' ||
    targetBossId === 'boss_genesis_eternity_ouroboros' ||
    targetBossId === 'boss_starsea_dawn_creator_lumiere' ||
    targetBossId === 'boss_tirnanog_seasons_queen_titania'
  ) {
    addSpell(bestFreeze?.id, 'default');
    const usedEls = new Set<ElementType>(bestFreeze ? [bestFreeze.element] : []);
    if (targetBossId === 'boss_sanctum_eclipse_twin_knights') {
      // Twin Knights oscillate ice <-> lightning; cover fire & earth distinct heavy attacks
      const fireTop = sortedByRawPower.find((s) => s.element === 'fire' && !usedEls.has('fire'));
      if (fireTop) {
        addSpell(fireTop.id, 'default');
        usedEls.add('fire');
      }
      const earthTop = sortedByRawPower.find((s) => s.element === 'earth' && !usedEls.has('earth'));
      if (earthTop) {
        addSpell(earthTop.id, 'default');
        usedEls.add('earth');
      }
    } else {
      const heavyDistinct = sortedByRawPower.find((s) => !usedEls.has(s.element));
      if (heavyDistinct) {
        addSpell(heavyDistinct.id, 'default');
        usedEls.add(heavyDistinct.element);
      }
    }
    const lowCdDistinct = sortedByRawPower.find(
      (s) => s.cooldownTurns <= 2 && !usedEls.has(s.element) && !chosenIds.includes(s.id)
    );
    if (lowCdDistinct) {
      addSpell(lowCdDistinct.id, 'default');
      usedEls.add(lowCdDistinct.element);
    } else {
      ensureLowCdAttack(counterEl);
    }
    if (survivalSpell && chosenIds.length < 4) {
      addSpell(survivalSpell.id, 'low_hp_60');
    }
    for (const sp of sortedByRawPower) {
      if (chosenIds.length < 4) addSpell(sp.id, 'default');
    }
  } else {
    addSpell(sortedByCounter[0]?.id, 'default');
    ensureLowCdAttack(counterEl);
    for (const sp of sortedByCounter) {
      if (chosenIds.length < (survivalSpell ? 3 : 4)) {
        addSpell(sp.id, 'default');
      }
    }
    if (survivalSpell && chosenIds.length < 4) {
      addSpell(survivalSpell.id, 'low_hp_60');
    }
    for (const sp of sortedByCounter) {
      if (chosenIds.length < 4) addSpell(sp.id, 'default');
    }
  }

  const recommendedOrigin =
    save.grade >= 4 || save.completedStories.includes('ep_3_5')
      ? ORIGIN_SPELL_BY_ELEMENT[counterEl]
      : save.equippedOriginSpell;

  if (chosenIds.length === 0) {
    return {
      equippedSpells: [...save.equippedSpells],
      equippedOriginSpell: recommendedOrigin,
      slotConditions: [...save.slotConditions],
      activePetIds: [save.activePetIds[0], save.activePetIds[1]],
      staffId: recommendedGear.staff ?? save.equippedGear.staff,
      recommendedGear,
      recommendedCards,
      recommendedStrikerId,
      targetLabel,
      counterElement: counterEl,
    };
  }

  const ownedPetEntries = Object.keys(save.ownedPets)
    .map((id) => PET_MAP[id])
    .filter(Boolean);

  let bestMain: string | null = save.activePetIds[0] ?? save.activePetId;
  let bestSub: string | null = save.grade >= 2 ? save.activePetIds[1] : null;

  if (ownedPetEntries.length > 0) {
    const petRank = (p: (typeof ownedPetEntries)[number], preferCounter: boolean) =>
      (preferCounter && p.element === counterEl ? 120 : 0) +
      p.grade * 55 +
      (save.ownedPets[p.id]?.level ?? 1) * 2;

    if (
      (targetBossId === 'boss_astra_dragon' ||
        targetBossId === 'boss_sanctum_eclipse_twin_knights' ||
        targetBossId === 'boss_aetheria_seraph_prime_luminas' ||
        targetBossId === 'boss_genesis_eternity_ouroboros' ||
        targetBossId === 'boss_starsea_dawn_creator_lumiere' ||
        targetBossId === 'boss_tirnanog_seasons_queen_titania') &&
      save.grade >= 2 &&
      ownedPetEntries.length >= 2
    ) {
      let bestPairScore = -1;
      for (let i = 0; i < ownedPetEntries.length; i += 1) {
        for (let j = 0; j < ownedPetEntries.length; j += 1) {
          if (i === j) continue;
          const p1 = ownedPetEntries[i];
          const p2 = ownedPetEntries[j];
          const isAdj =
            getElementMultiplier(p1.element, p2.element).relation === 'advantage' ||
            getElementMultiplier(p2.element, p1.element).relation === 'advantage';
          const score =
            petRank(p1, false) * 1.1 + petRank(p2, false) * 0.9 + (isAdj ? 300 : 0);
          if (score > bestPairScore) {
            bestPairScore = score;
            bestMain = p1.id;
            bestSub = p2.id;
          }
        }
      }
    } else {
      const sortedPets = [...ownedPetEntries].sort(
        (a, b) => petRank(b, true) - petRank(a, true)
      );
      bestMain = sortedPets[0].id;
      if (save.grade >= 2) {
        const subCandidates = sortedPets.filter((p) => p.id !== bestMain);
        bestSub =
          subCandidates.sort((a, b) => {
            const m = PET_MAP[bestMain!];
            const synA =
              a.element === m.element
                ? 90
                : getElementMultiplier(m.element, a.element).relation === 'advantage' ||
                    getElementMultiplier(a.element, m.element).relation === 'advantage'
                  ? 70
                  : 0;
            const synB =
              b.element === m.element
                ? 90
                : getElementMultiplier(m.element, b.element).relation === 'advantage' ||
                    getElementMultiplier(b.element, m.element).relation === 'advantage'
                  ? 70
                  : 0;
            return petRank(b, false) + synB - (petRank(a, false) + synA);
          })[0]?.id ?? null;
      } else {
        bestSub = null;
      }
    }
  }

  return {
    equippedSpells: chosenIds,
    equippedOriginSpell: recommendedOrigin,
    slotConditions: chosenConds,
    activePetIds: [bestMain, bestSub],
    staffId: recommendedGear.staff,
    recommendedGear,
    recommendedCards,
    recommendedStrikerId,
    targetLabel,
    counterElement: counterEl,
  };
}

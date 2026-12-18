import { ELEMENT_ORDER, ELEMENTS, getElementMultiplier } from '../data/elements';
import { GEAR_MAP } from '../data/gear';
import { CODEX_TIERS, MONSTER_MAP, MONSTERS, ZONE_MAP } from '../data/monsters';
import { PET_MAP } from '../data/pets';
import { SPELL_MAP, SPELLS } from '../data/spells';
import { STORY_MAP } from '../data/stories';
import type {
  ElementType,
  OfflineRewardSummary,
  PlayerSaveState,
  StoryEpisodeData,
} from '../types/game';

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
  powerScore: number;
  resonance: DualPetResonance | null;
}

// Exponential idle classroom duration curve (seconds):
// Grade 1 (Lv.0..9): quick early feedback -> idle pacing up to 30m
// Grade 2 (Lv.10..19): 35m -> 90m idle sessions
// Grade 3 (Lv.20..29): 95m -> 140m senior graduation research
const LESSON_DURATION_TABLE_SEC = [
  30, 50, 85, 140, 230, 380, 600, 900, 1320, 1800,
  2100, 2400, 2700, 3000, 3360, 3720, 4080, 4500, 4920, 5400,
  5700, 6000, 6300, 6600, 6900, 7200, 7500, 7800, 8100, 8400,
];

export function getMaxLessonLevel(grade: number): number {
  if (grade >= 3) return 30;
  return grade >= 2 ? 20 : 10;
}

export function getMaxPetLevel(grade: number): number {
  if (grade >= 3) return 50;
  return grade >= 2 ? 35 : 20;
}

export function getSelfStudyDurationSec(grade: number): number {
  if (grade >= 3) return 300;
  return grade >= 2 ? 240 : 180;
}

export function expForNextLevel(level: number): number {
  return Math.round(55 + (level - 1) * 42 + (level - 1) * (level - 1) * 14);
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

export function getCodexTier(kills: number): number {
  let tier = 0;
  for (const req of CODEX_TIERS) {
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

export function getHomeroomCreditBonusPct(save: PlayerSaveState): number {
  const homeroomLv = getAffinityLevel(save.teacherAffinity.homeroom ?? 0);
  return Math.max(0, (homeroomLv - 1) * 12);
}

export function applyHomeroomCreditBonus(save: PlayerSaveState, baseCredits: number): number {
  const homeroomLv = getAffinityLevel(save.teacherAffinity.homeroom ?? 0);
  return Math.round(baseCredits * (1 + (homeroomLv - 1) * 0.12));
}

export function getLessonDurationSec(_element: ElementType, currentLv: number): number {
  const idx = Math.max(0, Math.min(LESSON_DURATION_TABLE_SEC.length - 1, currentLv));
  return LESSON_DURATION_TABLE_SEC[idx];
}

export function getDualPetResonance(save: PlayerSaveState): DualPetResonance | null {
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

export function computeHeroStats(save: PlayerSaveState): ComputedHeroStats {
  let maxHp = 120 + (save.level - 1) * 24;
  let maxMp = 48 + (save.level - 1) * 6;
  let matk = 18 + (save.level - 1) * 5;
  let def = 6 + (save.level - 1) * 2;
  let spd = 20 + Math.floor((save.level - 1) * 0.8);

  const elementBonusPct: Record<ElementType, number> = {
    fire: 0,
    ice: 0,
    earth: 0,
    lightning: 0,
  };

  // Classroom lesson passives (scales smoothly through Grade 1 Lv.10 & Grade 2 Lv.20)
  const fireLv = save.lessonLevels.fire ?? 0;
  const iceLv = save.lessonLevels.ice ?? 0;
  const earthLv = save.lessonLevels.earth ?? 0;
  const lightningLv = save.lessonLevels.lightning ?? 0;

  elementBonusPct.fire += fireLv * 6;
  matk += fireLv * 3;

  elementBonusPct.ice += iceLv * 6;
  maxMp += iceLv * 8;

  elementBonusPct.earth += earthLv * 6;
  maxHp += earthLv * 18;
  def += earthLv * 2;

  elementBonusPct.lightning += lightningLv * 6;
  spd += lightningLv * 2;

  // Equipped gear + enhancement (+10% base stats per +1..+5)
  for (const gearId of Object.values(save.equippedGear)) {
    if (!gearId) continue;
    const item = GEAR_MAP[gearId];
    if (!item) continue;
    const enhLv = Math.max(0, Math.min(5, save.gearEnhancements[gearId] ?? 0));
    const enhMult = 1 + enhLv * 0.1;
    matk += Math.round(item.matk * enhMult);
    maxHp += Math.round(item.hp * enhMult);
    def += Math.round(item.def * enhMult);
    spd += Math.round(item.spd * enhMult);
    if (item.elementBonus && item.elementPct) {
      elementBonusPct[item.elementBonus] += item.elementPct;
    }
  }

  // Main companion pet passive (100%)
  const mainPetId = save.activePetIds[0] ?? save.activePetId;
  if (mainPetId && save.ownedPets[mainPetId]) {
    const petData = PET_MAP[mainPetId];
    const petLv = save.ownedPets[mainPetId].level;
    if (petData) {
      const gain = petData.passivePerLv * petLv;
      if (petData.passiveStat === 'matk') matk += gain;
      if (petData.passiveStat === 'def') def += gain;
      if (petData.passiveStat === 'hp') maxHp += gain;
      if (petData.passiveStat === 'spd') spd += gain;
    }
  }

  // Sub companion pet passive (50%, unlocked at Grade 2+)
  const subPetId = save.grade >= 2 ? save.activePetIds[1] : null;
  if (subPetId && subPetId !== mainPetId && save.ownedPets[subPetId]) {
    const subData = PET_MAP[subPetId];
    const subLv = save.ownedPets[subPetId].level;
    if (subData) {
      const gain = Math.round(subData.passivePerLv * subLv * 0.5);
      if (subData.passiveStat === 'matk') matk += gain;
      if (subData.passiveStat === 'def') def += gain;
      if (subData.passiveStat === 'hp') maxHp += gain;
      if (subData.passiveStat === 'spd') spd += gain;
    }
  }

  // Codex research permanent bonuses
  for (const mon of MONSTERS) {
    const tier = getCodexTier(save.monsterKills[mon.id] ?? 0);
    if (tier > 0) {
      const bonus = tier * mon.codexBonusValue;
      if (mon.codexBonusType === 'matk') matk += bonus;
      if (mon.codexBonusType === 'hp') maxHp += bonus;
      if (mon.codexBonusType === 'def') def += bonus;
      if (mon.codexBonusType === 'spd') spd += bonus;
    }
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

  const avgElem =
    ELEMENT_ORDER.reduce((acc, el) => acc + elementBonusPct[el], 0) / 4;
  const powerScore = Math.round(
    matk * 4.2 + maxHp * 0.45 + def * 3.2 + spd * 2.8 + avgElem * 2.2
  );

  return { maxHp, maxMp, matk, def, spd, elementBonusPct, powerScore, resonance };
}

export function isSpellUnlocked(save: PlayerSaveState, spellId: string): boolean {
  const spell = SPELL_MAP[spellId] ?? SPELLS.find((s) => s.id === spellId);
  if (!spell) return false;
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
  const reqGrade = spell.tier ?? 2;
  if (save.grade < reqGrade) {
    return { ok: false, reason: `${reqGrade}학년 진급 후 도서관 해독 가능` };
  }
  if (save.decodedScrollIds.includes(spell.id)) {
    return { ok: false, reason: '이미 해독 완료' };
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
): { level: number; exp: number; leveledUp: number } {
  let level = save.level;
  let exp = save.exp + gainedExp;
  let leveledUp = 0;
  while (exp >= expForNextLevel(level) && level < 75) {
    exp -= expForNextLevel(level);
    level += 1;
    leveledUp += 1;
  }
  return { level, exp, leveledUp };
}

export interface TowerFloorConfig {
  floor: number;
  isMilestoneBoss: boolean;
  monsterId: string;
  name: string;
  element: ElementType;
  sprite: string;
  zoneId: string;
  bossPattern?:
    | 'scarecrow'
    | 'owl'
    | 'frost_colossus'
    | 'masked_raven'
    | 'clockwork_warden'
    | 'astra_dragon';
  hp: number;
  atk: number;
  def: number;
  spd: number;
  rewardGold: number;
  rewardCredits: number;
  rewardExp: number;
  rewardMaterialId?: string;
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
];

const TOWER_BOSS_POOL = [
  'boss_owl_guardian',
  'boss_frost_colossus',
  'boss_masked_raven',
  'boss_clockwork_warden',
  'boss_astra_dragon',
];

export function getTowerFloorConfig(rawFloor: number): TowerFloorConfig {
  const floor = Math.max(1, Math.floor(rawFloor));
  const isMilestoneBoss = floor % 5 === 0;
  const scale = Math.pow(1.11, floor - 1);

  if (isMilestoneBoss) {
    const bossIndex = Math.floor(floor / 5 - 1) % TOWER_BOSS_POOL.length;
    const monsterId = TOWER_BOSS_POOL[bossIndex];
    const base = MONSTER_MAP[monsterId] ?? MONSTER_MAP.boss_clockwork_warden;
    const hpBase = 26000 + floor * 4500;
    const atkBase = 265 + floor * 18;
    const defBase = 155 + floor * 9;
    const spdBase = Math.min(130, 74 + Math.floor(floor * 2.5));
    return {
      floor,
      isMilestoneBoss: true,
      monsterId: base.id,
      name: `[시계탑 ${floor}층 수호자] ${base.name}`,
      element: base.element,
      sprite: base.sprite,
      zoneId: floor % 10 === 0 ? 'ancient_altar' : 'clocktower_interior',
      bossPattern: base.bossPattern,
      hp: Math.round(hpBase * Math.pow(1.05, Math.max(0, floor - 5))),
      atk: Math.round(atkBase),
      def: Math.round(defBase),
      spd: spdBase,
      rewardGold: Math.round(1600 * scale),
      rewardCredits: Math.min(80, 14 + Math.floor(floor / 2)),
      rewardExp: Math.round(2400 * scale),
      rewardMaterialId: floor % 10 === 0 ? 'mat_star_crystal' : 'mat_clock_gear',
    };
  }

  const mobId = TOWER_MOB_POOL[(floor - 1) % TOWER_MOB_POOL.length];
  const base = MONSTER_MAP[mobId] ?? MONSTER_MAP.mon_clockwork_knight;
  return {
    floor,
    isMilestoneBoss: false,
    monsterId: base.id,
    name: `[${floor}층] ${base.name}`,
    element: base.element,
    sprite: base.sprite,
    zoneId: floor % 3 === 0 ? 'ancient_altar' : floor % 2 === 0 ? 'clocktower_interior' : 'starlight_observatory',
    hp: Math.round((12500 + floor * 1800) * Math.pow(1.045, Math.max(0, floor - 1))),
    atk: Math.round(220 + floor * 14),
    def: Math.round(120 + floor * 6.5),
    spd: Math.min(115, 62 + Math.floor(floor * 2)),
    rewardGold: Math.round(620 * scale),
    rewardCredits: 4 + Math.floor(floor / 5),
    rewardExp: Math.round(980 * scale),
    rewardMaterialId: floor % 2 === 0 ? 'mat_clock_gear' : 'mat_star_crystal',
  };
}

export function isZoneUnlocked(save: PlayerSaveState, zoneId: string): boolean {
  const zone = ZONE_MAP[zoneId];
  if (!zone) return false;
  if (!zone.unlockStoryId) return true;
  return save.completedStories.includes(zone.unlockStoryId);
}

export function getStoryAvailability(
  save: PlayerSaveState,
  story: StoryEpisodeData
): { unlocked: boolean; completed: boolean; reason?: string } {
  const completed = save.completedStories.includes(story.id);
  if (completed) return { unlocked: true, completed: true };

  if (story.requiresStoryId && !save.completedStories.includes(story.requiresStoryId)) {
    const prev = STORY_MAP[story.requiresStoryId];
    return {
      unlocked: false,
      completed: false,
      reason: `선행 스토리 [${prev?.code ?? ''}] 완료 필요`,
    };
  }
  if (story.requiresZoneKills) {
    const have = save.zoneKills[story.requiresZoneKills.zoneId] ?? 0;
    const zone = ZONE_MAP[story.requiresZoneKills.zoneId];
    if (have < story.requiresZoneKills.count) {
      return {
        unlocked: false,
        completed: false,
        reason: `${zone?.name ?? ''} 처치 ${have}/${story.requiresZoneKills.count}`,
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
  return { unlocked: true, completed: false };
}

export function calculateOfflineRewards(
  save: PlayerSaveState,
  nowMs: number
): { summary: OfflineRewardSummary; nextSave: PlayerSaveState } | null {
  if (!save.completedStories.includes('ep_0_2')) return null;

  const rawElapsedSec = Math.floor((nowMs - save.lastSavedAt) / 1000);
  if (rawElapsedSec < 60) return null;

  const MAX_OFFLINE_SEC = 12 * 3600; // 12 hours
  const elapsedSec = Math.min(rawElapsedSec, MAX_OFFLINE_SEC);

  const homeroomLv = getAffinityLevel(save.teacherAffinity.homeroom ?? 0);
  const efficiencyBonus = 1 + (homeroomLv - 1) * 0.08;

  const zone = ZONE_MAP[save.currentZoneId] ?? ZONE_MAP.hill_trail;
  const stats = computeHeroStats(save);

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
  const monsterKills = { ...save.monsterKills };
  const zoneKills = { ...save.zoneKills };
  const materials = { ...save.materials };

  const pool = zone.monsterIds.map((id) => MONSTER_MAP[id]).filter(Boolean);
  for (let i = 0; i < killsGained; i += 1) {
    const mon = pool[i % pool.length];
    expGained += mon.expReward;
    goldGained += mon.goldReward;
    monsterKills[mon.id] = (monsterKills[mon.id] ?? 0) + 1;
    if (i % 3 === 0) {
      const dropId = mon.dropMaterialId;
      materials[dropId] = (materials[dropId] ?? 0) + 1;
      materialsGained[dropId] = (materialsGained[dropId] ?? 0) + 1;
    }
    if (i % 7 === 0) {
      petTreatsGained += 1;
    }
    if (zone.grade >= 2 && i % 16 === 0) {
      materials.item_scroll = (materials.item_scroll ?? 0) + 1;
      materialsGained.item_scroll = (materialsGained.item_scroll ?? 0) + 1;
    }
  }

  zoneKills[zone.id] = (zoneKills[zone.id] ?? 0) + killsGained;
  if (petTreatsGained > 0) {
    materials.item_pet_treat = (materials.item_pet_treat ?? 0) + petTreatsGained;
  }

  // Companion pet offline EXP (main 25% min 2/kill, sub 15% min 1/kill)
  const maxPetLv = getMaxPetLevel(save.grade);
  const ownedPets = { ...save.ownedPets };
  let petExpGained = 0;
  const mainPetId = save.activePetIds[0] ?? save.activePetId;
  const subPetId = save.grade >= 2 ? save.activePetIds[1] : null;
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

  // Simultaneous idle classroom lesson progress + infinite Self-Study loop when capped
  const lessonElement = save.activeLesson.element;
  const maxLessonLv = getMaxLessonLevel(save.grade);
  let lessonLv = save.lessonLevels[lessonElement] ?? 0;
  let progress = save.activeLesson.progressSec + elapsedSec;
  let lessonsCompleted = 0;
  let selfStudiesCompleted = 0;

  while (lessonLv < maxLessonLv) {
    const needed = getLessonDurationSec(lessonElement, lessonLv);
    if (progress >= needed) {
      progress -= needed;
      lessonLv += 1;
      lessonsCompleted += 1;
    } else {
      break;
    }
  }

  if (lessonLv >= maxLessonLv) {
    const selfStudySec = getSelfStudyDurationSec(save.grade);
    if (progress >= selfStudySec) {
      selfStudiesCompleted = Math.floor(progress / selfStudySec);
      progress -= selfStudiesCompleted * selfStudySec;
    }
  }

  const rawLessonCredits = lessonsCompleted * 15 + selfStudiesCompleted * 12;
  const creditsGained =
    rawLessonCredits > 0 ? applyHomeroomCreditBonus(save, rawLessonCredits) : 0;
  const selfStudyGold = selfStudiesCompleted * 80 * save.grade;
  goldGained += selfStudyGold;

  const lessonLevels = { ...save.lessonLevels, [lessonElement]: lessonLv };
  const teacherAffinity = { ...save.teacherAffinity };
  const affinityGain = lessonsCompleted * 6 + selfStudiesCompleted * 3;
  if (affinityGain > 0) {
    teacherAffinity[lessonElement] = Math.min(
      100,
      (teacherAffinity[lessonElement] ?? 0) + affinityGain
    );
  }
  teacherAffinity.homeroom = Math.min(100, (teacherAffinity.homeroom ?? 0) + 4);

  const { level, exp } = applyExpAndLevelUp(save, expGained);

  const nextSave: PlayerSaveState = {
    ...save,
    level,
    exp,
    gold: save.gold + goldGained,
    credits: save.credits + creditsGained,
    ownedPets,
    monsterKills,
    zoneKills,
    materials,
    lessonLevels,
    activeLesson: {
      element: lessonElement,
      progressSec: Math.floor(progress),
    },
    teacherAffinity,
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
    },
    nextSave,
  };
}

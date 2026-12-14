import { ELEMENT_ORDER } from '../data/elements';
import { GEAR_MAP } from '../data/gear';
import { CODEX_TIERS, MONSTER_MAP, MONSTERS, ZONE_MAP } from '../data/monsters';
import { PET_MAP } from '../data/pets';
import { SPELLS } from '../data/spells';
import { STORY_MAP } from '../data/stories';
import { TEACHERS } from '../data/teachers';
import type {
  ElementType,
  OfflineRewardSummary,
  PlayerSaveState,
  StoryEpisodeData,
} from '../types/game';

export interface ComputedHeroStats {
  maxHp: number;
  maxMp: number;
  matk: number;
  def: number;
  spd: number;
  elementBonusPct: Record<ElementType, number>;
  powerScore: number;
}

export function expForNextLevel(level: number): number {
  return Math.round(55 + (level - 1) * 42 + (level - 1) * (level - 1) * 14);
}

export function expForNextPetLevel(level: number): number {
  return Math.round(30 + (level - 1) * 25);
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

export function getLessonDurationSec(element: ElementType, currentLv: number): number {
  const base = TEACHERS[element].lessonSeconds ?? 25;
  return Math.round(base + currentLv * 12);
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

  // Classroom lesson passives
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

  // Equipped gear
  for (const gearId of Object.values(save.equippedGear)) {
    if (!gearId) continue;
    const item = GEAR_MAP[gearId];
    if (!item) continue;
    matk += item.matk;
    maxHp += item.hp;
    def += item.def;
    spd += item.spd;
    if (item.elementBonus && item.elementPct) {
      elementBonusPct[item.elementBonus] += item.elementPct;
    }
  }

  // Active pet passive
  if (save.activePetId && save.ownedPets[save.activePetId]) {
    const petData = PET_MAP[save.activePetId];
    const petLv = save.ownedPets[save.activePetId].level;
    if (petData) {
      const gain = petData.passivePerLv * petLv;
      if (petData.passiveStat === 'matk') matk += gain;
      if (petData.passiveStat === 'def') def += gain;
      if (petData.passiveStat === 'hp') maxHp += gain;
      if (petData.passiveStat === 'spd') spd += gain;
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

  const avgElem =
    ELEMENT_ORDER.reduce((acc, el) => acc + elementBonusPct[el], 0) / 4;
  const powerScore = Math.round(
    matk * 4.2 + maxHp * 0.45 + def * 3.2 + spd * 2.8 + avgElem * 2.2
  );

  return { maxHp, maxMp, matk, def, spd, elementBonusPct, powerScore };
}

export function isSpellUnlocked(save: PlayerSaveState, spellId: string): boolean {
  const spell = SPELLS.find((s) => s.id === spellId);
  if (!spell) return false;
  if (spell.unlockLessonLv === 0) return true;
  return (save.lessonLevels[spell.element] ?? 0) >= spell.unlockLessonLv;
}

export function applyExpAndLevelUp(
  save: PlayerSaveState,
  gainedExp: number
): { level: number; exp: number; leveledUp: number } {
  let level = save.level;
  let exp = save.exp + gainedExp;
  let leveledUp = 0;
  while (exp >= expForNextLevel(level) && level < 50) {
    exp -= expForNextLevel(level);
    level += 1;
    leveledUp += 1;
  }
  return { level, exp, leveledUp };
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
  for (let i = 0; i < killsGained; i++) {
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
  }

  zoneKills[zone.id] = (zoneKills[zone.id] ?? 0) + killsGained;
  if (petTreatsGained > 0) {
    materials.item_pet_treat = (materials.item_pet_treat ?? 0) + petTreatsGained;
  }

  // Simultaneous idle classroom lesson progress
  const lessonElement = save.activeLesson.element;
  let lessonLv = save.lessonLevels[lessonElement] ?? 0;
  let progress = save.activeLesson.progressSec + elapsedSec;
  let lessonsCompleted = 0;

  while (lessonLv < 10) {
    const needed = getLessonDurationSec(lessonElement, lessonLv);
    if (progress >= needed) {
      progress -= needed;
      lessonLv += 1;
      lessonsCompleted += 1;
    } else {
      break;
    }
  }

  const lessonLevels = { ...save.lessonLevels, [lessonElement]: lessonLv };
  const teacherAffinity = { ...save.teacherAffinity };
  if (lessonsCompleted > 0) {
    teacherAffinity[lessonElement] = Math.min(
      100,
      (teacherAffinity[lessonElement] ?? 0) + lessonsCompleted * 6
    );
  }
  teacherAffinity.homeroom = Math.min(100, (teacherAffinity.homeroom ?? 0) + 4);

  const { level, exp } = applyExpAndLevelUp(save, expGained);

  const nextSave: PlayerSaveState = {
    ...save,
    level,
    exp,
    gold: save.gold + goldGained,
    credits: save.credits + lessonsCompleted * 15,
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
      killsGained,
      lessonsCompleted,
      lessonElement,
      materialsGained,
      petTreatsGained,
    },
    nextSave,
  };
}

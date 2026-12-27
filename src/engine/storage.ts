import { BOSS_RUSH_MAX_WAVE, BOSS_RUSH_MILESTONES } from '../data/bossRush';
import { normalizeActiveCampusBuffs } from '../data/campusEvents';
import { ALL_CLASSMATE_IDS, normalizeClassmateBondLevels } from '../data/classmates';
import { normalizeConstellationNodes } from '../data/constellationTree';
import { normalizeGearEngravingsMap } from '../data/engravings';
import { normalizePetExpeditions } from '../data/expeditions';
import { normalizeGoldFurnaceLevels } from '../data/furnace';
import {
  normalizeEquippedMonsterCards,
  normalizeOwnedMonsterCards,
} from '../data/monsterCards';
import { normalizeFoundingRelicsMap } from '../data/relics';
import { GEAR_MAP } from '../data/gear';
import { ZONE_MAP } from '../data/monsters';
import { PET_MAP } from '../data/pets';
import { ORIGIN_SPELL_BY_ELEMENT, ORIGIN_SPELLS, SPELL_MAP } from '../data/spells';
import { ALL_TEACHER_IDS } from '../data/teachers';
import { HONOR_TITLE_MAP } from '../data/titles';
import { normalizeUnlockedTrophyIds } from '../data/trophies';
import type {
  DeckPreset,
  DormRoomThemeId,
  ElementType,
  GearSlot,
  PlayerSaveState,
  SlotCondition,
  TeacherId,
} from '../types/game';

const STORAGE_KEY = 'lumia_magic_academy_save_v1';
const IDB_NAME = 'lumia_db';
const IDB_STORE = 'saves';
const IDB_KEY = 'primary';

const VALID_SLOT_CONDITIONS = new Set<SlotCondition>([
  'default',
  'priority_cd',
  'no_debuff',
  'weakness_only',
  'low_hp_60',
]);

const VALID_ORIGIN_IDS = new Set<string>(ORIGIN_SPELLS.map((s) => s.id));
const VALID_ELEMENTS = new Set<ElementType>(['fire', 'ice', 'earth', 'lightning']);
const VALID_DORM_THEMES = new Set<DormRoomThemeId>([
  'hearth',
  'study',
  'greenhouse',
  'aetheria',
  'starsea',
]);
const VALID_GEAR_SLOTS: GearSlot[] = ['staff', 'robe', 'hat', 'boots', 'accessory'];
const FORBIDDEN_RECORD_KEYS = new Set<string>(['__proto__', 'constructor', 'prototype']);

function hasOwn<T extends object>(obj: T, key: string): key is keyof T & string {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function toNonNegInt(raw: unknown, fallback = 0): number {
  return typeof raw === 'number' && Number.isFinite(raw)
    ? Math.max(0, Math.floor(raw))
    : fallback;
}

function sanitizeNonNegIntRecord(
  raw: unknown,
  baseRecord: Record<string, number> = {}
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(baseRecord)) {
    if (FORBIDDEN_RECORD_KEYS.has(k)) continue;
    out[k] = toNonNegInt(v, 0);
  }
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      if (FORBIDDEN_RECORD_KEYS.has(k)) continue;
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        out[k] = Math.floor(v);
      }
    }
  }
  return out;
}

export function createInitialSave(): PlayerSaveState {
  const now = Date.now();
  return {
    version: 3,
    playerName: '견습 마법사',
    grade: 1,
    skinGrade: 1,
    heroGrowthV63Migrated: true,
    starterElement: null,
    level: 1,
    exp: 0,
    starlightMasteryLv: 0,
    arcaneResearchLevels: {
      fire: 0,
      ice: 0,
      earth: 0,
      lightning: 0,
    },
    relicLevel: 0,
    petFeastLevel: 0,
    gold: 80,
    credits: 0,
    currentZoneId: 'hill_trail',
    infiniteTowerBestFloor: 0,
    autoDeckMode: 'balanced',
    battleSpeed: 1,
    spellLevels: {
      fire_ball: 1,
      ice_shard: 1,
      earth_boulder: 1,
      lightning_bolt: 1,
    },
    spellCoreMigrated: true,
    pacingV42Migrated: true,
    passiveLevels: {},
    equippedSpells: ['fire_ball', 'ice_shard', 'earth_boulder', 'lightning_bolt'],
    equippedOriginSpell: null,
    slotConditions: ['default', 'default', 'default', 'default'],
    decodedScrollIds: [],
    deckPresets: [null, null, null],
    ownedPets: {},
    petAffinity: {},
    activePetId: null,
    activePetIds: [null, null],
    ownedGearIds: ['staff_apprentice', 'gear_robe'],
    equippedGear: {
      staff: 'staff_apprentice',
      robe: 'gear_robe',
    },
    gearEnhancements: {},
    gearEngravings: {},
    materials: {
      mat_herb: 2,
      mat_crystal: 1,
      item_pet_treat: 3,
      item_scroll: 1,
    },
    lessonLevels: {
      fire: 0,
      ice: 0,
      earth: 0,
      lightning: 0,
    },
    lessonProgressByElement: {
      fire: 0,
      ice: 0,
      earth: 0,
      lightning: 0,
    },
    activeLesson: {
      element: 'fire',
      progressSec: 0,
    },
    teacherAffinity: {
      homeroom: 10,
      fire: 5,
      ice: 5,
      earth: 5,
      lightning: 5,
      headmaster: 5,
      librarian: 5,
      infirmary: 5,
      workshop: 5,
      bestiary: 5,
      tactics: 5,
    },
    completedStories: [],
    monsterKills: {},
    zoneKills: {},
    dailyDateKey: '',
    dailyStats: { kills: 0, lessons: 0, enhancesOrFeeds: 0 },
    dailyClaimedIds: [],
    claimedAchievementIds: [],
    equippedTitleId: null,
    teacherSeminarLevels: {
      homeroom: 0,
      fire: 0,
      ice: 0,
      earth: 0,
      lightning: 0,
      headmaster: 0,
      librarian: 0,
      infirmary: 0,
      workshop: 0,
      bestiary: 0,
      tactics: 0,
    },
    foundingRelicLevels: {},
    goldFurnaceLevels: { solar: 0, aegis: 0, chrono: 0 },
    classmateBondLevels: { leon: 0, yuna: 0, toby: 0, fina: 0 },
    ownedMonsterCards: {},
    equippedMonsterCards: { weapon: null, armor: null, accessory: null },
    activeStrikerClassmateId: null,
    bossRushBestWave: 0,
    bossRushClaimedMilestones: [],
    unlockedConstellationNodes: [],
    activeCampusBuffs: {},
    seenCampusEventCount: 0,
    petExpeditions: [null, null, null],
    unlockedTrophyIds: [],
    autoAdvanceZone: true,
    dormRoomTheme: 'hearth',
    lastSavedAt: now,
    createdAt: now,
  };
}

function normalizeSlotConditions(raw: unknown): SlotCondition[] {
  const result: SlotCondition[] = ['default', 'default', 'default', 'default'];
  if (!Array.isArray(raw)) return result;
  for (let i = 0; i < 4; i += 1) {
    const val = raw[i];
    if (typeof val === 'string' && VALID_SLOT_CONDITIONS.has(val as SlotCondition)) {
      result[i] = val as SlotCondition;
    }
  }
  return result;
}

function normalizeDeckPresets(raw: unknown): (DeckPreset | null)[] {
  const result: (DeckPreset | null)[] = [null, null, null];
  if (!Array.isArray(raw)) return result;
  for (let i = 0; i < 3; i += 1) {
    const p = raw[i];
    if (p && typeof p === 'object' && !Array.isArray(p) && Array.isArray((p as DeckPreset).equippedSpells)) {
      const preset = p as DeckPreset;
      const petsRaw = Array.isArray(preset.activePetIds) ? preset.activePetIds : [null, null];
      const cleanSpells = preset.equippedSpells
        .filter(
          (id): id is string =>
            typeof id === 'string' && hasOwn(SPELL_MAP, id) && !VALID_ORIGIN_IDS.has(id)
        )
        .slice(0, 4);
      const p0 = typeof petsRaw[0] === 'string' && hasOwn(PET_MAP, petsRaw[0]) ? petsRaw[0] : null;
      const p1 = typeof petsRaw[1] === 'string' && hasOwn(PET_MAP, petsRaw[1]) && petsRaw[1] !== p0 ? petsRaw[1] : null;
      result[i] = {
        name: typeof preset.name === 'string' && preset.name.trim() ? preset.name.trim().slice(0, 24) : `프리셋 ${i + 1}`,
        equippedSpells: cleanSpells,
        equippedOriginSpell:
          typeof preset.equippedOriginSpell === 'string' &&
          VALID_ORIGIN_IDS.has(preset.equippedOriginSpell)
            ? preset.equippedOriginSpell
            : undefined,
        slotConditions: normalizeSlotConditions(preset.slotConditions),
        autoDeckMode:
          preset.autoDeckMode === 'aggressive' || preset.autoDeckMode === 'defensive'
            ? preset.autoDeckMode
            : 'balanced',
        activePetIds: [p0, p1],
        staffId: typeof preset.staffId === 'string' && hasOwn(GEAR_MAP, preset.staffId) ? preset.staffId : undefined,
        accessoryId: typeof preset.accessoryId === 'string' && hasOwn(GEAR_MAP, preset.accessoryId) ? preset.accessoryId : undefined,
      };
    }
  }
  return result;
}

/**
 * Losslessly migrates any v1, v2, or partial v3/v4/v5 save object into a complete v5.3 PlayerSaveState.
 */
export function migrateSave(parsed: Partial<PlayerSaveState>): PlayerSaveState {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return createInitialSave();
  }
  const base = createInitialSave();
  const completedStories = Array.isArray(parsed.completedStories)
    ? Array.from(new Set(parsed.completedStories.filter((s): s is string => typeof s === 'string')))
    : [];

  // Infer grade safely from completed milestone stories
  let grade =
    typeof parsed.grade === 'number' && Number.isFinite(parsed.grade) && parsed.grade >= 1
      ? Math.min(4, Math.floor(parsed.grade))
      : 1;
  if (grade < 2 && completedStories.includes('ep_1_5')) {
    grade = 2;
  }
  if (grade < 3 && completedStories.includes('ep_2_4')) {
    grade = 3;
  }
  if (grade < 4 && completedStories.includes('ep_3_5')) {
    grade = 4;
  }

  const rawSkin =
    parsed.skinGrade === 1 ||
    parsed.skinGrade === 2 ||
    parsed.skinGrade === 3 ||
    parsed.skinGrade === 4
      ? parsed.skinGrade
      : null;
  const skinGrade: 1 | 2 | 3 | 4 = (() => {
    if (grade >= 4 && !parsed.heroGrowthV63Migrated && (rawSkin === null || rawSkin === 3)) {
      return 4;
    }
    if (rawSkin !== null && rawSkin <= Math.min(4, Math.max(1, grade))) {
      return rawSkin;
    }
    return grade >= 4 ? 4 : grade >= 3 ? 3 : grade >= 2 ? 2 : 1;
  })();

  const playerName =
    typeof parsed.playerName === 'string' && parsed.playerName.trim().length > 0
      ? parsed.playerName.trim().slice(0, 24)
      : base.playerName;
  const currentZoneId =
    typeof parsed.currentZoneId === 'string' && hasOwn(ZONE_MAP, parsed.currentZoneId)
      ? parsed.currentZoneId
      : 'hill_trail';
  const battleSpeed: 1 | 1.5 | 2 =
    parsed.battleSpeed === 1 || parsed.battleSpeed === 1.5 || parsed.battleSpeed === 2
      ? parsed.battleSpeed
      : 1;
  const autoDeckMode: PlayerSaveState['autoDeckMode'] =
    parsed.autoDeckMode === 'balanced' ||
    parsed.autoDeckMode === 'aggressive' ||
    parsed.autoDeckMode === 'defensive'
      ? parsed.autoDeckMode
      : 'balanced';
  const gold = toNonNegInt(parsed.gold, base.gold);
  const credits = toNonNegInt(parsed.credits, 0);
  const exp = toNonNegInt(parsed.exp, 0);
  const lastSavedAt =
    typeof parsed.lastSavedAt === 'number' &&
    Number.isFinite(parsed.lastSavedAt) &&
    parsed.lastSavedAt > 0
      ? parsed.lastSavedAt
      : base.lastSavedAt;
  const createdAt =
    typeof parsed.createdAt === 'number' &&
    Number.isFinite(parsed.createdAt) &&
    parsed.createdAt > 0
      ? parsed.createdAt
      : base.createdAt;

  // Normalize ownedPets strictly against PET_MAP first so activePetIds can be verified against it
  const ownedPets: Record<string, { level: number; exp: number }> = {};
  if (parsed.ownedPets && typeof parsed.ownedPets === 'object' && !Array.isArray(parsed.ownedPets)) {
    for (const [petId, state] of Object.entries(parsed.ownedPets)) {
      if (!hasOwn(PET_MAP, petId)) continue;
      if (state && typeof state === 'object' && !Array.isArray(state)) {
        const lv =
          typeof state.level === 'number' && Number.isFinite(state.level)
            ? Math.max(1, Math.min(65, Math.floor(state.level)))
            : 1;
        const petExp =
          typeof state.exp === 'number' && Number.isFinite(state.exp)
            ? Math.max(0, Math.floor(state.exp))
            : 0;
        ownedPets[petId] = { level: lv, exp: petExp };
      }
    }
  }

  // Normalize main/sub companion pets from v1 activePetId or v2/v3 activePetIds
  let mainPet: string | null = null;
  let subPet: string | null = null;
  if (Array.isArray(parsed.activePetIds)) {
    mainPet = typeof parsed.activePetIds[0] === 'string' ? parsed.activePetIds[0] : null;
    subPet = typeof parsed.activePetIds[1] === 'string' ? parsed.activePetIds[1] : null;
  } else if (typeof parsed.activePetId === 'string') {
    mainPet = parsed.activePetId;
  }
  if (mainPet && !hasOwn(ownedPets, mainPet)) {
    mainPet = null;
  }
  if (subPet && (!hasOwn(ownedPets, subPet) || subPet === mainPet)) {
    subPet = null;
  }

  // Normalize gear enhancements (0..10 to preserve Graduate Mythic +6..+10)
  const gearEnhancements: Record<string, number> = {};
  if (
    parsed.gearEnhancements &&
    typeof parsed.gearEnhancements === 'object' &&
    !Array.isArray(parsed.gearEnhancements)
  ) {
    for (const [k, v] of Object.entries(parsed.gearEnhancements)) {
      if (FORBIDDEN_RECORD_KEYS.has(k)) continue;
      if (typeof v === 'number' && Number.isFinite(v)) {
        gearEnhancements[k] = Math.max(0, Math.min(10, Math.floor(v)));
      }
    }
  }

  // Normalize v5.3 3-Line Starlight Engravings
  const gearEngravings = normalizeGearEngravingsMap(parsed.gearEngravings);

  const ownedGearIds = Array.isArray(parsed.ownedGearIds)
    ? Array.from(
        new Set([
          ...base.ownedGearIds,
          ...parsed.ownedGearIds.filter(
            (id): id is string => typeof id === 'string' && hasOwn(GEAR_MAP, id)
          ),
        ])
      )
    : base.ownedGearIds;

  const equippedGear: Partial<Record<GearSlot, string>> = {};
  const rawEqGear =
    parsed.equippedGear && typeof parsed.equippedGear === 'object' && !Array.isArray(parsed.equippedGear)
      ? (parsed.equippedGear as Partial<Record<GearSlot, unknown>>)
      : null;
  for (const slot of VALID_GEAR_SLOTS) {
    const candidate = rawEqGear?.[slot];
    if (
      typeof candidate === 'string' &&
      hasOwn(GEAR_MAP, candidate) &&
      GEAR_MAP[candidate].slot === slot
    ) {
      equippedGear[slot] = candidate;
    } else if (base.equippedGear[slot]) {
      equippedGear[slot] = base.equippedGear[slot];
    }
  }

  const infiniteTowerBestFloor = toNonNegInt(parsed.infiniteTowerBestFloor, 0);
  const starlightMasteryLv = toNonNegInt(parsed.starlightMasteryLv, 0);

  const rawArcane =
    parsed.arcaneResearchLevels &&
    typeof parsed.arcaneResearchLevels === 'object' &&
    !Array.isArray(parsed.arcaneResearchLevels)
      ? parsed.arcaneResearchLevels
      : null;
  const arcaneResearchLevels = {
    fire: toNonNegInt(rawArcane?.fire, 0),
    ice: toNonNegInt(rawArcane?.ice, 0),
    earth: toNonNegInt(rawArcane?.earth, 0),
    lightning: toNonNegInt(rawArcane?.lightning, 0),
  };

  const relicLevel = toNonNegInt(parsed.relicLevel, 0);
  const petFeastLevel = toNonNegInt(parsed.petFeastLevel, 0);

  const rawDaily =
    parsed.dailyStats && typeof parsed.dailyStats === 'object' && !Array.isArray(parsed.dailyStats)
      ? parsed.dailyStats
      : null;
  const dailyStats = {
    kills: toNonNegInt(rawDaily?.kills, 0),
    lessons: toNonNegInt(rawDaily?.lessons, 0),
    enhancesOrFeeds: toNonNegInt(rawDaily?.enhancesOrFeeds, 0),
  };

  // Preserve per-element classroom progress cleanly (auto-migrate legacy activeLesson.progressSec)
  const rawLessonEl = parsed.activeLesson?.element;
  const activeLessonElem: ElementType =
    typeof rawLessonEl === 'string' && VALID_ELEMENTS.has(rawLessonEl as ElementType)
      ? (rawLessonEl as ElementType)
      : 'fire';
  const activeProgSec =
    typeof parsed.activeLesson?.progressSec === 'number' &&
    Number.isFinite(parsed.activeLesson.progressSec)
      ? Math.max(0, parsed.activeLesson.progressSec)
      : 0;
  const rawProgMap =
    parsed.lessonProgressByElement &&
    typeof parsed.lessonProgressByElement === 'object' &&
    !Array.isArray(parsed.lessonProgressByElement)
      ? parsed.lessonProgressByElement
      : null;
  const lessonProgressByElement: Record<ElementType, number> = {
    fire:
      typeof rawProgMap?.fire === 'number' && Number.isFinite(rawProgMap.fire)
        ? Math.max(0, rawProgMap.fire)
        : 0,
    ice:
      typeof rawProgMap?.ice === 'number' && Number.isFinite(rawProgMap.ice)
        ? Math.max(0, rawProgMap.ice)
        : 0,
    earth:
      typeof rawProgMap?.earth === 'number' && Number.isFinite(rawProgMap.earth)
        ? Math.max(0, rawProgMap.earth)
        : 0,
    lightning:
      typeof rawProgMap?.lightning === 'number' && Number.isFinite(rawProgMap.lightning)
        ? Math.max(0, rawProgMap.lightning)
        : 0,
  };
  lessonProgressByElement[activeLessonElem] = Math.max(
    lessonProgressByElement[activeLessonElem],
    activeProgSec
  );

  const rawLessonLevels =
    parsed.lessonLevels &&
    typeof parsed.lessonLevels === 'object' &&
    !Array.isArray(parsed.lessonLevels)
      ? (parsed.lessonLevels as Partial<Record<ElementType, unknown>>)
      : null;
  const clampLessonLv = (v: unknown): number =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(30, Math.floor(v))) : 0;
  const lessonLevels: Record<ElementType, number> = {
    fire: clampLessonLv(rawLessonLevels?.fire),
    ice: clampLessonLv(rawLessonLevels?.ice),
    earth: clampLessonLv(rawLessonLevels?.earth),
    lightning: clampLessonLv(rawLessonLevels?.lightning),
  };

  // v4.2 Pacing Rebalance safe uplift: ensure already-promoted/graduated legacy saves
  // meet their achieved grade entry baseline (G2 >= Lv.18, G3 >= Lv.38, Grad >= Lv.60)
  const rawHeroLv =
    typeof parsed.level === 'number' && Number.isFinite(parsed.level)
      ? Math.max(1, Math.min(100, Math.floor(parsed.level)))
      : 1;
  const migratedHeroLv =
    parsed.pacingV42Migrated === true
      ? rawHeroLv
      : grade >= 4
        ? Math.max(rawHeroLv, 60)
        : grade === 3
          ? Math.max(rawHeroLv, 38)
          : grade === 2
            ? Math.max(rawHeroLv, 18)
            : rawHeroLv;

  // Ensure Origin spells NEVER reside in auto slots 1..4
  const cleanAutoDeck = Array.isArray(parsed.equippedSpells)
    ? parsed.equippedSpells
        .filter(
          (id): id is string =>
            typeof id === 'string' && hasOwn(SPELL_MAP, id) && !VALID_ORIGIN_IDS.has(id)
        )
        .slice(0, 4)
    : [];

  // Dedicated 5th manual Origin slot: auto-assign starter element's Origin upon graduation!
  const starterEl =
    parsed.starterElement === 'fire' ||
    parsed.starterElement === 'ice' ||
    parsed.starterElement === 'earth' ||
    parsed.starterElement === 'lightning'
      ? parsed.starterElement
      : null;

  const equippedOriginSpell: string | null =
    typeof parsed.equippedOriginSpell === 'string' &&
    VALID_ORIGIN_IDS.has(parsed.equippedOriginSpell)
      ? parsed.equippedOriginSpell
      : grade >= 4
        ? ORIGIN_SPELL_BY_ELEMENT[starterEl ?? 'fire']
        : null;

  return {
    ...base,
    version: 3,
    playerName,
    grade,
    skinGrade,
    heroGrowthV63Migrated: true,
    starterElement: starterEl,
    level: migratedHeroLv,
    exp,
    starlightMasteryLv,
    arcaneResearchLevels,
    relicLevel,
    petFeastLevel,
    gold,
    credits,
    currentZoneId,
    infiniteTowerBestFloor,
    autoDeckMode,
    battleSpeed,
    spellCoreMigrated: true,
    pacingV42Migrated: true,
    spellLevels: (() => {
      const alreadyMigrated = parsed.spellCoreMigrated === true;
      const out: Record<string, number> = { ...base.spellLevels };
      if (grade >= 4) {
        for (const orig of ORIGIN_SPELLS) {
          out[orig.id] = 1;
        }
      }
      if (
        parsed.spellLevels &&
        typeof parsed.spellLevels === 'object' &&
        !Array.isArray(parsed.spellLevels)
      ) {
        for (const [k, rawVal] of Object.entries(parsed.spellLevels)) {
          if (FORBIDDEN_RECORD_KEYS.has(k)) continue;
          if (typeof rawVal === 'number' && Number.isFinite(rawVal)) {
            const v = Math.max(1, Math.min(50, Math.floor(rawVal)));
            out[k] = !alreadyMigrated ? (v === 3 ? 16 : v === 2 ? 8 : v) : v;
          }
        }
      }
      return out;
    })(),
    passiveLevels:
      parsed.passiveLevels &&
      typeof parsed.passiveLevels === 'object' &&
      !Array.isArray(parsed.passiveLevels)
        ? Object.fromEntries(
            Object.entries(parsed.passiveLevels)
              .filter(
                ([k, v]) =>
                  !FORBIDDEN_RECORD_KEYS.has(k) && typeof v === 'number' && Number.isFinite(v)
              )
              .map(([k, v]) => [k, Math.max(0, Math.min(30, Math.floor(v)))])
          )
        : {},
    equippedSpells: cleanAutoDeck.length > 0 ? cleanAutoDeck : base.equippedSpells,
    equippedOriginSpell,
    slotConditions: normalizeSlotConditions(parsed.slotConditions),
    decodedScrollIds: Array.isArray(parsed.decodedScrollIds)
      ? Array.from(new Set(parsed.decodedScrollIds.filter((s): s is string => typeof s === 'string')))
      : [],
    deckPresets: normalizeDeckPresets(parsed.deckPresets),
    ownedPets,
    petAffinity:
      parsed.petAffinity &&
      typeof parsed.petAffinity === 'object' &&
      !Array.isArray(parsed.petAffinity)
        ? Object.fromEntries(
            Object.entries(parsed.petAffinity)
              .filter(
                ([k, v]) =>
                  !FORBIDDEN_RECORD_KEYS.has(k) && typeof v === 'number' && Number.isFinite(v)
              )
              .map(([k, v]) => [k, Math.max(0, Math.min(100, Math.floor(v)))])
          )
        : {},
    activePetId: mainPet,
    activePetIds: [mainPet, grade >= 2 ? subPet : null],
    ownedGearIds,
    equippedGear,
    gearEnhancements,
    gearEngravings,
    materials: sanitizeNonNegIntRecord(parsed.materials, base.materials),
    lessonLevels,
    lessonProgressByElement,
    activeLesson: {
      element: activeLessonElem,
      progressSec: lessonProgressByElement[activeLessonElem],
    },
    teacherAffinity: (() => {
      const clean: Record<TeacherId, number> = { ...base.teacherAffinity };
      const rawAff = parsed.teacherAffinity;
      if (rawAff && typeof rawAff === 'object' && !Array.isArray(rawAff)) {
        for (const tid of ALL_TEACHER_IDS) {
          const val = (rawAff as Partial<Record<TeacherId, unknown>>)[tid];
          if (typeof val === 'number' && Number.isFinite(val)) {
            clean[tid] = Math.max(0, Math.min(100, Math.floor(val)));
          }
        }
      }
      return clean;
    })(),
    completedStories,
    monsterKills: sanitizeNonNegIntRecord(parsed.monsterKills),
    zoneKills: sanitizeNonNegIntRecord(parsed.zoneKills),
    dailyDateKey: typeof parsed.dailyDateKey === 'string' ? parsed.dailyDateKey : '',
    dailyStats,
    dailyClaimedIds: Array.isArray(parsed.dailyClaimedIds)
      ? Array.from(new Set(parsed.dailyClaimedIds.filter((s): s is string => typeof s === 'string')))
      : [],
    claimedAchievementIds: Array.isArray(parsed.claimedAchievementIds)
      ? Array.from(
          new Set(parsed.claimedAchievementIds.filter((s): s is string => typeof s === 'string'))
        )
      : [],
    equippedTitleId:
      typeof parsed.equippedTitleId === 'string' && hasOwn(HONOR_TITLE_MAP, parsed.equippedTitleId)
        ? parsed.equippedTitleId
        : null,
    teacherSeminarLevels: (() => {
      const clean: Record<TeacherId, number> = {
        homeroom: 0,
        fire: 0,
        ice: 0,
        earth: 0,
        lightning: 0,
        headmaster: 0,
        librarian: 0,
        infirmary: 0,
        workshop: 0,
        bestiary: 0,
        tactics: 0,
      };
      const rawSem = parsed.teacherSeminarLevels;
      if (rawSem && typeof rawSem === 'object' && !Array.isArray(rawSem)) {
        for (const tid of ALL_TEACHER_IDS) {
          const val = (rawSem as Partial<Record<TeacherId, unknown>>)[tid];
          if (typeof val === 'number' && Number.isFinite(val)) {
            clean[tid] = Math.max(0, Math.min(5, Math.floor(val)));
          }
        }
      }
      return clean;
    })(),
    foundingRelicLevels: normalizeFoundingRelicsMap(parsed.foundingRelicLevels),
    goldFurnaceLevels: normalizeGoldFurnaceLevels(parsed.goldFurnaceLevels),
    classmateBondLevels: normalizeClassmateBondLevels(parsed.classmateBondLevels),
    ownedMonsterCards: normalizeOwnedMonsterCards(parsed.ownedMonsterCards),
    equippedMonsterCards: normalizeEquippedMonsterCards(parsed.equippedMonsterCards),
    activeStrikerClassmateId:
      typeof parsed.activeStrikerClassmateId === 'string' &&
      ALL_CLASSMATE_IDS.includes(parsed.activeStrikerClassmateId)
        ? parsed.activeStrikerClassmateId
        : null,
    bossRushBestWave:
      typeof parsed.bossRushBestWave === 'number' && Number.isFinite(parsed.bossRushBestWave)
        ? Math.max(0, Math.min(BOSS_RUSH_MAX_WAVE, Math.floor(parsed.bossRushBestWave)))
        : 0,
    bossRushClaimedMilestones: (() => {
      if (!Array.isArray(parsed.bossRushClaimedMilestones)) return [];
      const validMilestones = new Set<number>(BOSS_RUSH_MILESTONES);
      return Array.from(
        new Set(
          parsed.bossRushClaimedMilestones.filter(
            (m): m is number =>
              typeof m === 'number' && Number.isFinite(m) && validMilestones.has(m)
          )
        )
      ).sort((a, b) => a - b);
    })(),
    unlockedConstellationNodes: normalizeConstellationNodes(parsed.unlockedConstellationNodes),
    activeCampusBuffs: normalizeActiveCampusBuffs(parsed.activeCampusBuffs),
    seenCampusEventCount: toNonNegInt(parsed.seenCampusEventCount, 0),
    petExpeditions: normalizePetExpeditions(parsed.petExpeditions),
    unlockedTrophyIds: normalizeUnlockedTrophyIds(parsed.unlockedTrophyIds),
    autoAdvanceZone: typeof parsed.autoAdvanceZone === 'boolean' ? parsed.autoAdvanceZone : true,
    dormRoomTheme:
      typeof parsed.dormRoomTheme === 'string' &&
      VALID_DORM_THEMES.has(parsed.dormRoomTheme as DormRoomThemeId)
        ? (parsed.dormRoomTheme as DormRoomThemeId)
        : 'hearth',
    lastSavedAt,
    createdAt,
  };
}

// --- Lightweight IndexedDB mirror backup (zero external dependencies) ---

function openIdb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function mirrorSaveToIdb(payload: string): void {
  void openIdb().then((db) => {
    if (!db) return;
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(payload, IDB_KEY);
    } catch {
      // Ignore iOS private mode IndexedDB errors
    }
  });
}

function clearIdbSave(): void {
  void openIdb().then((db) => {
    if (!db) return;
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(IDB_KEY);
    } catch {
      // Ignore
    }
  });
}

export function hasLocalStorageSave(): boolean {
  try {
    return typeof localStorage !== 'undefined' && Boolean(localStorage.getItem(STORAGE_KEY));
  } catch {
    return false;
  }
}

export async function recoverSaveFromIdb(): Promise<PlayerSaveState | null> {
  const db = await openIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
      req.onsuccess = () => {
        const raw = req.result;
        if (typeof raw !== 'string') {
          resolve(null);
          return;
        }
        try {
          const parsed = JSON.parse(raw) as Partial<PlayerSaveState>;
          const migrated = migrateSave(parsed);
          // Re-populate localStorage so future synchronous boots are immediate
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
          } catch {
            // Ignore
          }
          resolve(migrated);
        } catch {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export function loadSave(): PlayerSaveState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialSave();
    const parsed = JSON.parse(raw) as Partial<PlayerSaveState>;
    return migrateSave(parsed);
  } catch {
    return createInitialSave();
  }
}

export function persistSave(save: PlayerSaveState, timestampMs = Date.now()): void {
  const normalized: PlayerSaveState = {
    ...save,
    version: 3,
    activePetId: save.activePetIds[0] ?? save.activePetId ?? null,
    lastSavedAt: timestampMs,
  };
  const serialized = JSON.stringify(normalized);
  try {
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore Safari private browsing quota errors gracefully
  }
  mirrorSaveToIdb(serialized);
}

export function clearSave(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  clearIdbSave();
}

export function encodeSaveCode(save: PlayerSaveState): string {
  const normalized: PlayerSaveState = {
    ...save,
    version: 3,
    activePetId: save.activePetIds[0] ?? save.activePetId ?? null,
  };
  const json = JSON.stringify(normalized);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return 'LUMIA3:' + btoa(binary);
}

export function decodeSaveCode(code: string): PlayerSaveState | null {
  try {
    const trimmed = code.trim();
    let payload = trimmed;
    if (
      trimmed.startsWith('LUMIA3:') ||
      trimmed.startsWith('LUMIA2:') ||
      trimmed.startsWith('LUMIA1:')
    ) {
      payload = trimmed.slice(7);
    }
    const binary = atob(payload);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as unknown;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed) ||
      typeof (parsed as Partial<PlayerSaveState>).level !== 'number' ||
      !Number.isFinite((parsed as Partial<PlayerSaveState>).level) ||
      typeof (parsed as Partial<PlayerSaveState>).gold !== 'number' ||
      !Number.isFinite((parsed as Partial<PlayerSaveState>).gold)
    ) {
      return null;
    }
    return {
      ...migrateSave(parsed as Partial<PlayerSaveState>),
      lastSavedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

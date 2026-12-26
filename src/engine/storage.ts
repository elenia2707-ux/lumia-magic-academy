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
import { ORIGIN_SPELL_BY_ELEMENT, ORIGIN_SPELLS } from '../data/spells';
import { ALL_TEACHER_IDS } from '../data/teachers';
import { HONOR_TITLE_MAP } from '../data/titles';
import { normalizeUnlockedTrophyIds } from '../data/trophies';
import type {
  DeckPreset,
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
    if (p && typeof p === 'object' && Array.isArray((p as DeckPreset).equippedSpells)) {
      const preset = p as DeckPreset;
      const petsRaw = Array.isArray(preset.activePetIds) ? preset.activePetIds : [null, null];
      const cleanSpells = preset.equippedSpells
        .filter((id): id is string => typeof id === 'string' && !VALID_ORIGIN_IDS.has(id))
        .slice(0, 4);
      result[i] = {
        name: typeof preset.name === 'string' && preset.name.trim() ? preset.name : `프리셋 ${i + 1}`,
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
        activePetIds: [petsRaw[0] ?? null, petsRaw[1] ?? null],
        staffId: typeof preset.staffId === 'string' ? preset.staffId : undefined,
        accessoryId: typeof preset.accessoryId === 'string' ? preset.accessoryId : undefined,
      };
    }
  }
  return result;
}

/**
 * Losslessly migrates any v1, v2, or partial v3/v4/v5 save object into a complete v5.3 PlayerSaveState.
 */
export function migrateSave(parsed: Partial<PlayerSaveState>): PlayerSaveState {
  const base = createInitialSave();
  const completedStories = Array.isArray(parsed.completedStories)
    ? [...parsed.completedStories]
    : [];

  // Infer grade safely from completed milestone stories
  let grade = typeof parsed.grade === 'number' && parsed.grade >= 1 ? parsed.grade : 1;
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

  // Normalize main/sub companion pets from v1 activePetId or v2/v3 activePetIds
  let mainPet: string | null = null;
  let subPet: string | null = null;
  if (Array.isArray(parsed.activePetIds)) {
    mainPet = typeof parsed.activePetIds[0] === 'string' ? parsed.activePetIds[0] : null;
    subPet = typeof parsed.activePetIds[1] === 'string' ? parsed.activePetIds[1] : null;
  } else if (typeof parsed.activePetId === 'string') {
    mainPet = parsed.activePetId;
  }
  if (subPet && subPet === mainPet) {
    subPet = null;
  }

  // Normalize gear enhancements (0..10 to preserve Graduate Mythic +6..+10)
  const gearEnhancements: Record<string, number> = {};
  if (parsed.gearEnhancements && typeof parsed.gearEnhancements === 'object') {
    for (const [k, v] of Object.entries(parsed.gearEnhancements)) {
      if (typeof v === 'number' && Number.isFinite(v)) {
        gearEnhancements[k] = Math.max(0, Math.min(10, Math.floor(v)));
      }
    }
  }

  // Normalize v5.3 3-Line Starlight Engravings
  const gearEngravings = normalizeGearEngravingsMap(parsed.gearEngravings);

  const ownedGearIds = Array.isArray(parsed.ownedGearIds)
    ? Array.from(new Set([...base.ownedGearIds, ...parsed.ownedGearIds]))
    : base.ownedGearIds;

  const infiniteTowerBestFloor =
    typeof parsed.infiniteTowerBestFloor === 'number' &&
    Number.isFinite(parsed.infiniteTowerBestFloor)
      ? Math.max(0, Math.floor(parsed.infiniteTowerBestFloor))
      : 0;

  const starlightMasteryLv =
    typeof parsed.starlightMasteryLv === 'number' &&
    Number.isFinite(parsed.starlightMasteryLv)
      ? Math.max(0, Math.floor(parsed.starlightMasteryLv))
      : 0;

  const rawArcane = parsed.arcaneResearchLevels;
  const arcaneResearchLevels = {
    fire:
      rawArcane && typeof rawArcane.fire === 'number' && Number.isFinite(rawArcane.fire)
        ? Math.max(0, Math.floor(rawArcane.fire))
        : 0,
    ice:
      rawArcane && typeof rawArcane.ice === 'number' && Number.isFinite(rawArcane.ice)
        ? Math.max(0, Math.floor(rawArcane.ice))
        : 0,
    earth:
      rawArcane && typeof rawArcane.earth === 'number' && Number.isFinite(rawArcane.earth)
        ? Math.max(0, Math.floor(rawArcane.earth))
        : 0,
    lightning:
      rawArcane && typeof rawArcane.lightning === 'number' && Number.isFinite(rawArcane.lightning)
        ? Math.max(0, Math.floor(rawArcane.lightning))
        : 0,
  };

  const relicLevel =
    typeof parsed.relicLevel === 'number' && Number.isFinite(parsed.relicLevel)
      ? Math.max(0, Math.floor(parsed.relicLevel))
      : 0;

  const petFeastLevel =
    typeof parsed.petFeastLevel === 'number' && Number.isFinite(parsed.petFeastLevel)
      ? Math.max(0, Math.floor(parsed.petFeastLevel))
      : 0;

  const rawDaily = parsed.dailyStats;
  const dailyStats = {
    kills:
      rawDaily && typeof rawDaily.kills === 'number' && Number.isFinite(rawDaily.kills)
        ? Math.max(0, Math.floor(rawDaily.kills))
        : 0,
    lessons:
      rawDaily && typeof rawDaily.lessons === 'number' && Number.isFinite(rawDaily.lessons)
        ? Math.max(0, Math.floor(rawDaily.lessons))
        : 0,
    enhancesOrFeeds:
      rawDaily &&
      typeof rawDaily.enhancesOrFeeds === 'number' &&
      Number.isFinite(rawDaily.enhancesOrFeeds)
        ? Math.max(0, Math.floor(rawDaily.enhancesOrFeeds))
        : 0,
  };

  // Preserve per-element classroom progress cleanly (auto-migrate legacy activeLesson.progressSec)
  const activeLessonElem = parsed.activeLesson?.element ?? base.activeLesson.element;
  const activeProgSec =
    typeof parsed.activeLesson?.progressSec === 'number' &&
    Number.isFinite(parsed.activeLesson.progressSec)
      ? Math.max(0, parsed.activeLesson.progressSec)
      : 0;
  const rawProgMap = parsed.lessonProgressByElement;
  const lessonProgressByElement = {
    fire:
      rawProgMap && typeof rawProgMap.fire === 'number' && Number.isFinite(rawProgMap.fire)
        ? Math.max(0, rawProgMap.fire)
        : 0,
    ice:
      rawProgMap && typeof rawProgMap.ice === 'number' && Number.isFinite(rawProgMap.ice)
        ? Math.max(0, rawProgMap.ice)
        : 0,
    earth:
      rawProgMap && typeof rawProgMap.earth === 'number' && Number.isFinite(rawProgMap.earth)
        ? Math.max(0, rawProgMap.earth)
        : 0,
    lightning:
      rawProgMap &&
      typeof rawProgMap.lightning === 'number' &&
      Number.isFinite(rawProgMap.lightning)
        ? Math.max(0, rawProgMap.lightning)
        : 0,
  };
  lessonProgressByElement[activeLessonElem] = Math.max(
    lessonProgressByElement[activeLessonElem],
    activeProgSec
  );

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
        .filter((id): id is string => typeof id === 'string' && !VALID_ORIGIN_IDS.has(id))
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

  const ownedPets: Record<string, { level: number; exp: number }> = {};
  if (parsed.ownedPets && typeof parsed.ownedPets === 'object') {
    for (const [petId, state] of Object.entries(parsed.ownedPets)) {
      if (state && typeof state === 'object') {
        const lv =
          typeof state.level === 'number' && Number.isFinite(state.level)
            ? Math.max(1, Math.min(65, Math.floor(state.level)))
            : 1;
        const exp =
          typeof state.exp === 'number' && Number.isFinite(state.exp)
            ? Math.max(0, Math.floor(state.exp))
            : 0;
        ownedPets[petId] = { level: lv, exp };
      }
    }
  }

  return {
    ...base,
    ...parsed,
    version: 3,
    starterElement: starterEl,
    level: migratedHeroLv,
    pacingV42Migrated: true,
    heroGrowthV63Migrated: true,
    grade,
    skinGrade,
    starlightMasteryLv,
    arcaneResearchLevels,
    relicLevel,
    petFeastLevel,
    infiniteTowerBestFloor,
    completedStories,
    ownedGearIds,
    equippedSpells: cleanAutoDeck.length > 0 ? cleanAutoDeck : base.equippedSpells,
    equippedOriginSpell,
    slotConditions: normalizeSlotConditions(parsed.slotConditions),
    decodedScrollIds: Array.isArray(parsed.decodedScrollIds)
      ? Array.from(new Set(parsed.decodedScrollIds.filter((s): s is string => typeof s === 'string')))
      : [],
    deckPresets: normalizeDeckPresets(parsed.deckPresets),
    activePetId: mainPet,
    activePetIds: [mainPet, grade >= 2 ? subPet : null],
    gearEnhancements,
    gearEngravings,
    lessonLevels: { ...base.lessonLevels, ...(parsed.lessonLevels ?? {}) },
    lessonProgressByElement,
    activeLesson: {
      element: activeLessonElem,
      progressSec: lessonProgressByElement[activeLessonElem],
    },
    teacherAffinity: (() => {
      const clean: Record<TeacherId, number> = { ...base.teacherAffinity };
      const rawAff = parsed.teacherAffinity;
      if (rawAff && typeof rawAff === 'object') {
        for (const tid of ALL_TEACHER_IDS) {
          const val = (rawAff as Partial<Record<TeacherId, unknown>>)[tid];
          if (typeof val === 'number' && Number.isFinite(val)) {
            clean[tid] = Math.max(0, Math.min(100, Math.floor(val)));
          }
        }
      }
      return clean;
    })(),
    materials: { ...base.materials, ...(parsed.materials ?? {}) },
    spellCoreMigrated: true,
    spellLevels: (() => {
      const alreadyMigrated = parsed.spellCoreMigrated === true;
      const out: Record<string, number> = { ...base.spellLevels };
      if (grade >= 4) {
        for (const orig of ORIGIN_SPELLS) {
          out[orig.id] = 1;
        }
      }
      if (parsed.spellLevels && typeof parsed.spellLevels === 'object') {
        for (const [k, rawVal] of Object.entries(parsed.spellLevels)) {
          if (typeof rawVal === 'number' && Number.isFinite(rawVal)) {
            const v = Math.max(1, Math.min(50, Math.floor(rawVal)));
            out[k] = !alreadyMigrated ? (v === 3 ? 16 : v === 2 ? 8 : v) : v;
          }
        }
      }
      return out;
    })(),
    passiveLevels: Object.fromEntries(
      Object.entries(parsed.passiveLevels ?? {})
        .filter(([, v]) => typeof v === 'number' && Number.isFinite(v))
        .map(([k, v]) => [k, Math.max(0, Math.min(30, Math.floor(v)))])
    ),
    equippedGear: { ...base.equippedGear, ...(parsed.equippedGear ?? {}) },
    ownedPets,
    petAffinity: Object.fromEntries(
      Object.entries(parsed.petAffinity ?? {})
        .filter(([, v]) => typeof v === 'number' && Number.isFinite(v))
        .map(([k, v]) => [k, Math.max(0, Math.min(100, Math.floor(v)))])
    ),
    monsterKills: { ...(parsed.monsterKills ?? {}) },
    zoneKills: { ...(parsed.zoneKills ?? {}) },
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
      typeof parsed.equippedTitleId === 'string' && Boolean(HONOR_TITLE_MAP[parsed.equippedTitleId])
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
      if (rawSem && typeof rawSem === 'object') {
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
    seenCampusEventCount:
      typeof parsed.seenCampusEventCount === 'number' &&
      Number.isFinite(parsed.seenCampusEventCount)
        ? Math.max(0, Math.floor(parsed.seenCampusEventCount))
        : 0,
    petExpeditions: normalizePetExpeditions(parsed.petExpeditions),
    unlockedTrophyIds: normalizeUnlockedTrophyIds(parsed.unlockedTrophyIds),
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
    const parsed = JSON.parse(json) as Partial<PlayerSaveState>;
    if (typeof parsed.level !== 'number' || typeof parsed.gold !== 'number') {
      return null;
    }
    return {
      ...migrateSave(parsed),
      lastSavedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

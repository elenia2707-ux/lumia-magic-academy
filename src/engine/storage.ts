import type { PlayerSaveState } from '../types/game';

const STORAGE_KEY = 'lumia_magic_academy_save_v1';

export function createInitialSave(): PlayerSaveState {
  const now = Date.now();
  return {
    version: 1,
    playerName: '견습 마법사',
    grade: 1,
    starterElement: null,
    level: 1,
    exp: 0,
    gold: 80,
    credits: 0,
    currentZoneId: 'hill_trail',
    autoDeckMode: 'balanced',
    battleSpeed: 1,
    spellLevels: {
      fire_ball: 1,
      ice_shard: 1,
      earth_boulder: 1,
      lightning_bolt: 1,
    },
    equippedSpells: ['fire_ball', 'ice_shard', 'earth_boulder', 'lightning_bolt'],
    ownedPets: {},
    activePetId: null,
    ownedGearIds: ['staff_apprentice', 'gear_robe'],
    equippedGear: {
      staff: 'staff_apprentice',
      robe: 'gear_robe',
    },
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
    },
    completedStories: [],
    monsterKills: {},
    zoneKills: {},
    lastSavedAt: now,
    createdAt: now,
  };
}

export function loadSave(): PlayerSaveState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialSave();
    const parsed = JSON.parse(raw) as Partial<PlayerSaveState>;
    const base = createInitialSave();
    return {
      ...base,
      ...parsed,
      lessonLevels: { ...base.lessonLevels, ...(parsed.lessonLevels ?? {}) },
      teacherAffinity: { ...base.teacherAffinity, ...(parsed.teacherAffinity ?? {}) },
      materials: { ...base.materials, ...(parsed.materials ?? {}) },
      spellLevels: { ...base.spellLevels, ...(parsed.spellLevels ?? {}) },
      equippedGear: { ...base.equippedGear, ...(parsed.equippedGear ?? {}) },
    };
  } catch {
    return createInitialSave();
  }
}

export function persistSave(save: PlayerSaveState): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...save, lastSavedAt: Date.now() })
    );
  } catch {
    // Ignore Safari private browsing quota errors gracefully
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function encodeSaveCode(save: PlayerSaveState): string {
  const json = JSON.stringify(save);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return 'LUMIA1:' + btoa(binary);
}

export function decodeSaveCode(code: string): PlayerSaveState | null {
  try {
    const trimmed = code.trim();
    const payload = trimmed.startsWith('LUMIA1:') ? trimmed.slice(7) : trimmed;
    const binary = atob(payload);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<PlayerSaveState>;
    if (typeof parsed.level !== 'number' || typeof parsed.gold !== 'number') {
      return null;
    }
    const base = createInitialSave();
    return {
      ...base,
      ...parsed,
      lessonLevels: { ...base.lessonLevels, ...(parsed.lessonLevels ?? {}) },
      teacherAffinity: { ...base.teacherAffinity, ...(parsed.teacherAffinity ?? {}) },
      materials: { ...base.materials, ...(parsed.materials ?? {}) },
      spellLevels: { ...base.spellLevels, ...(parsed.spellLevels ?? {}) },
      equippedGear: { ...base.equippedGear, ...(parsed.equippedGear ?? {}) },
      lastSavedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

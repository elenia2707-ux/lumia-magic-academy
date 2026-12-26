import { ZONE_MAP } from '../data/monsters';
import type { PlayerSaveState } from '../types/game';
import { decodeSaveCode, encodeSaveCode } from './storage';

const VAULT_STORAGE_KEY = 'lumia_save_vault_v1';
export const MAX_VAULT_SLOTS = 3;

export interface SaveVaultSnapshot {
  id: string;
  label: string;
  savedAt: number;
  grade: number;
  level: number;
  starlightMasteryLv: number;
  zoneId: string;
  zoneName: string;
  powerScore?: number;
  gold: number;
  code: string;
}

// In-memory fallback so headless Node audits work cleanly without localStorage.
let memoryVaultRaw: string | null = null;

function readVaultRaw(): string | null {
  if (typeof localStorage === 'undefined') {
    return memoryVaultRaw;
  }
  try {
    return localStorage.getItem(VAULT_STORAGE_KEY);
  } catch {
    return memoryVaultRaw;
  }
}

function writeVaultRaw(raw: string): void {
  memoryVaultRaw = raw;
  if (typeof localStorage === 'undefined') {
    return;
  }
  try {
    localStorage.setItem(VAULT_STORAGE_KEY, raw);
  } catch {
    // Keep in-memory copy when storage quota or private mode blocks writes.
  }
}

function removeVaultRaw(): void {
  memoryVaultRaw = null;
  if (typeof localStorage === 'undefined') {
    return;
  }
  try {
    localStorage.removeItem(VAULT_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors.
  }
}

function isValidSnapshot(entry: unknown): entry is SaveVaultSnapshot {
  if (!entry || typeof entry !== 'object') return false;
  const s = entry as Partial<SaveVaultSnapshot>;
  if (
    typeof s.id !== 'string' ||
    typeof s.label !== 'string' ||
    typeof s.savedAt !== 'number' ||
    !Number.isFinite(s.savedAt) ||
    typeof s.grade !== 'number' ||
    !Number.isFinite(s.grade) ||
    typeof s.level !== 'number' ||
    !Number.isFinite(s.level) ||
    typeof s.starlightMasteryLv !== 'number' ||
    !Number.isFinite(s.starlightMasteryLv) ||
    typeof s.zoneId !== 'string' ||
    typeof s.zoneName !== 'string' ||
    typeof s.gold !== 'number' ||
    !Number.isFinite(s.gold) ||
    typeof s.code !== 'string' ||
    s.code.trim().length === 0
  ) {
    return false;
  }
  if (s.powerScore !== undefined && (typeof s.powerScore !== 'number' || !Number.isFinite(s.powerScore))) {
    return false;
  }
  return true;
}

export function listVaultSnapshots(): SaveVaultSnapshot[] {
  const raw = readVaultRaw();
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isValidSnapshot)
      .slice(0, MAX_VAULT_SLOTS)
      .map((s) => ({ ...s }));
  } catch {
    return [];
  }
}

export function createVaultSnapshot(
  save: PlayerSaveState,
  label = '수동 백업',
  powerScore?: number
): SaveVaultSnapshot[] {
  const savedAt = Date.now();
  const safeLabel = label.trim() || '수동 백업';
  const safeZoneName = ZONE_MAP[save.currentZoneId]?.name ?? save.currentZoneId;
  const snapshot: SaveVaultSnapshot = {
    id: `vault_${savedAt}_${Math.random().toString(36).slice(2, 8)}`,
    label: safeLabel,
    savedAt,
    grade: save.grade,
    level: save.level,
    starlightMasteryLv: save.starlightMasteryLv,
    zoneId: save.currentZoneId,
    zoneName: safeZoneName,
    ...(typeof powerScore === 'number' && Number.isFinite(powerScore)
      ? { powerScore: Math.max(0, Math.round(powerScore)) }
      : {}),
    gold: save.gold,
    code: encodeSaveCode(save),
  };

  const next = [snapshot, ...listVaultSnapshots()].slice(0, MAX_VAULT_SLOTS);
  writeVaultRaw(JSON.stringify(next));
  return next.map((s) => ({ ...s }));
}

export function restoreVaultSnapshot(slotIndex: number): PlayerSaveState | null {
  if (!Number.isInteger(slotIndex) || slotIndex < 0) return null;
  const snapshots = listVaultSnapshots();
  const target = snapshots[slotIndex];
  if (!target) return null;
  return decodeSaveCode(target.code);
}

export function clearVaultSnapshots(): void {
  removeVaultRaw();
}

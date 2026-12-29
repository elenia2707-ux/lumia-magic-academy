import type { BossProjectileSpriteId, ClassmateId, ElementType } from '../types/game';
import {
  BOSS_PROJECTILE_SPRITES,
  getBossVfxSheetSrc,
  getHeroAegisVfxSheetSrc,
  getSpellVfxSheetSrc,
  getStrikerVfxSheetSrc,
  PET_PROJECTILE_SPRITES,
  STRIKER_PROJECTILE_SPRITES,
} from './assets';

/**
 * Shared singleton LRU texture pool for 1440×960 RGBA VFX sprite sheets and
 * tiny 256×256 projectile cutouts.
 *
 * Eliminates duplicate per-channel/per-modal `new Image()` decoders that
 * previously inflated iOS Safari decoded texture RAM (~547 MB -> ~45-100 MB peak,
 * strictly bounded at MAX_CACHED_VFX_SHEETS = 18 active 1440×960 sheets).
 */
export const MAX_CACHED_VFX_SHEETS = 18;

interface CachedSheetEntry {
  img: HTMLImageElement;
  src: string;
  lastUsedTick: number;
}

const vfxSheetPool = new Map<string, CachedSheetEntry>();
const projectileSpritePool = new Map<string, HTMLImageElement>();
let accessTick = 0;

function hasImageConstructor(): boolean {
  return typeof Image !== 'undefined';
}

function touchSheetEntry(key: string, entry: CachedSheetEntry): HTMLImageElement {
  accessTick += 1;
  entry.lastUsedTick = accessTick;
  // Refresh Map insertion order so the first key is always least-recently-used.
  vfxSheetPool.delete(key);
  vfxSheetPool.set(key, entry);
  return entry.img;
}

export function acquireVfxSheet(key: string, src: string): HTMLImageElement | null {
  if (!hasImageConstructor() || !key || !src) return null;

  const existing = vfxSheetPool.get(key);
  if (existing && existing.src === src) {
    return touchSheetEntry(key, existing);
  }
  if (existing) {
    existing.img.onload = null;
    existing.img.onerror = null;
    vfxSheetPool.delete(key);
  }

  while (vfxSheetPool.size >= MAX_CACHED_VFX_SHEETS) {
    const oldestKey = vfxSheetPool.keys().next().value;
    if (oldestKey === undefined) break;
    const evicted = vfxSheetPool.get(oldestKey);
    if (evicted) {
      evicted.img.onload = null;
      evicted.img.onerror = null;
    }
    vfxSheetPool.delete(oldestKey);
  }

  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  accessTick += 1;
  vfxSheetPool.set(key, { img, src, lastUsedTick: accessTick });
  return img;
}

export function acquireProjectileSprite(key: string, src: string): HTMLImageElement | null {
  if (!hasImageConstructor() || !key || !src) return null;

  const existing = projectileSpritePool.get(key);
  if (existing && existing.getAttribute('data-lumia-src') === src) {
    return existing;
  }

  const img = new Image();
  img.decoding = 'async';
  img.setAttribute('data-lumia-src', src);
  img.src = src;
  projectileSpritePool.set(key, img);
  return img;
}

export function warmupProjectileSprites(): void {
  if (!hasImageConstructor()) return;
  (Object.keys(BOSS_PROJECTILE_SPRITES) as BossProjectileSpriteId[]).forEach((id) => {
    acquireProjectileSprite(`boss:${id}`, BOSS_PROJECTILE_SPRITES[id]);
  });
  (Object.keys(STRIKER_PROJECTILE_SPRITES) as ClassmateId[]).forEach((id) => {
    acquireProjectileSprite(`striker:${id}`, STRIKER_PROJECTILE_SPRITES[id]);
  });
  (Object.keys(PET_PROJECTILE_SPRITES) as ElementType[]).forEach((el) => {
    acquireProjectileSprite(`pet:${el}`, PET_PROJECTILE_SPRITES[el]);
  });
}

export interface WarmupCombatSheetsOptions {
  deckElements: ElementType[];
  heroElement: ElementType;
  heroGrade?: 1 | 2 | 3 | 4;
  deckTiers?: Array<{ element: ElementType; tier: number }>;
  activeStrikerId?: ClassmateId | null;
  isBossEncounter?: boolean;
  bossElement?: ElementType;
}

function clampTier(tier: number): number {
  if (tier >= 5) return 5;
  if (tier === 4) return 4;
  if (tier === 3) return 3;
  if (tier === 2) return 2;
  return 1;
}

export function warmupActiveCombatSheets(opts: WarmupCombatSheetsOptions): void {
  if (!hasImageConstructor()) return;

  const {
    deckElements,
    heroElement,
    heroGrade = 1,
    deckTiers,
    activeStrikerId = null,
    isBossEncounter = false,
    bossElement,
  } = opts;

  // Always warm the hero's base t1 sheet + shared Aegis shield barrier sheet.
  acquireVfxSheet(`${heroElement}_t1`, getSpellVfxSheetSrc(heroElement, 1));
  acquireVfxSheet('hero_aegis', getHeroAegisVfxSheetSrc());

  const seen = new Set<string>();
  const warmSpellSheet = (el: ElementType, tier: number) => {
    const t = clampTier(tier);
    const key = `${el}_t${t}`;
    if (seen.has(key)) return;
    seen.add(key);
    acquireVfxSheet(key, getSpellVfxSheetSrc(el, t));
  };

  if (deckTiers && deckTiers.length > 0) {
    for (const entry of deckTiers) {
      warmSpellSheet(entry.element, entry.tier);
      if (heroGrade >= 2 && clampTier(entry.tier) === 1) {
        warmSpellSheet(entry.element, heroGrade >= 3 ? 3 : 2);
      }
    }
  } else {
    for (const el of deckElements) {
      warmSpellSheet(el, 1);
      if (heroGrade >= 2) {
        warmSpellSheet(el, heroGrade >= 3 ? 3 : 2);
      }
    }
  }

  if (activeStrikerId) {
    acquireVfxSheet(`striker_${activeStrikerId}`, getStrikerVfxSheetSrc(activeStrikerId));
  }

  if (isBossEncounter && bossElement) {
    acquireVfxSheet(`boss_${bossElement}_signature`, getBossVfxSheetSrc(bossElement, 'signature'));
    acquireVfxSheet(`boss_${bossElement}_ultimate`, getBossVfxSheetSrc(bossElement, 'ultimate'));
    acquireVfxSheet(`${bossElement}_t2`, getSpellVfxSheetSrc(bossElement, 2));
  }
}

export function getVfxTexturePoolSize(): number {
  return vfxSheetPool.size;
}

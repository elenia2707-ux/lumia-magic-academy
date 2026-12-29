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
export const MAX_CACHED_STAGE_ASSETS = 24;
export const MAX_PINNED_UI_ASSETS = 24;

interface CachedSheetEntry {
  img: HTMLImageElement;
  src: string;
  lastUsedTick: number;
}

interface CachedStageAssetEntry {
  img: HTMLImageElement;
  src: string;
  decoded: boolean;
  lastUsedTick: number;
}

type StageAssetDecodedListener = (src: string, img: HTMLImageElement) => void;

const vfxSheetPool = new Map<string, CachedSheetEntry>();
const projectileSpritePool = new Map<string, HTMLImageElement>();
const stageAssetDecodePool = new Map<string, CachedStageAssetEntry>();
const stageAssetWaiters = new Map<string, Set<StageAssetDecodedListener>>();
const pinnedUiAssetPool = new Map<string, HTMLImageElement>();
let accessTick = 0;

function hasImageConstructor(): boolean {
  return typeof Image !== 'undefined';
}

function primeAsyncDecode(img: HTMLImageElement, onDecoded?: () => void): void {
  img.decoding = 'async';
  let notified = false;
  const notify = () => {
    if (notified) return;
    notified = true;
    onDecoded?.();
  };
  const runDecode = () => {
    if (typeof img.decode === 'function') {
      img
        .decode()
        .then(() => {
          notify();
        })
        .catch(() => {
          if (img.complete && img.naturalWidth > 0) {
            notify();
          }
        });
    } else if (img.complete && img.naturalWidth > 0) {
      notify();
    }
  };

  if (img.complete && img.naturalWidth > 0) {
    runDecode();
    return;
  }

  const prevOnload = img.onload;
  img.onload = (ev) => {
    if (typeof prevOnload === 'function') {
      prevOnload.call(img, ev);
    }
    if (typeof img.decode === 'function') {
      img
        .decode()
        .then(() => {
          notify();
        })
        .catch(() => {
          if (img.complete && img.naturalWidth > 0) {
            notify();
          }
        });
    } else {
      notify();
    }
  };

  if (typeof img.decode === 'function') {
    img
      .decode()
      .then(() => {
        notify();
      })
      .catch(() => {
        if (img.complete && img.naturalWidth > 0) {
          notify();
        }
      });
  }
}

function touchSheetEntry(key: string, entry: CachedSheetEntry): HTMLImageElement {
  accessTick += 1;
  entry.lastUsedTick = accessTick;
  // Refresh Map insertion order so the first key is always least-recently-used.
  vfxSheetPool.delete(key);
  vfxSheetPool.set(key, entry);
  return entry.img;
}

function touchStageAssetEntry(key: string, entry: CachedStageAssetEntry): HTMLImageElement {
  accessTick += 1;
  entry.lastUsedTick = accessTick;
  stageAssetDecodePool.delete(key);
  stageAssetDecodePool.set(key, entry);
  return entry.img;
}

function resolveStageAssetWaiters(key: string, entry: CachedStageAssetEntry): void {
  // Ignore completions from evicted or replaced entries.
  if (stageAssetDecodePool.get(key) !== entry) return;
  entry.decoded = true;
  const waiters = stageAssetWaiters.get(key);
  if (!waiters) return;
  stageAssetWaiters.delete(key);
  waiters.forEach((cb) => {
    cb(entry.src, entry.img);
  });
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
  primeAsyncDecode(img);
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
  primeAsyncDecode(img);
  projectileSpritePool.set(key, img);
  return img;
}

export function prewarmStageAsset(
  key: string,
  src: string,
  onDecoded?: StageAssetDecodedListener
): HTMLImageElement | null {
  if (!hasImageConstructor() || !key || !src) return null;

  const existing = stageAssetDecodePool.get(key);
  if (existing && existing.src === src) {
    touchStageAssetEntry(key, existing);
    if (existing.decoded) {
      onDecoded?.(src, existing.img);
    } else if (onDecoded) {
      let waiters = stageAssetWaiters.get(key);
      if (!waiters) {
        waiters = new Set();
        stageAssetWaiters.set(key, waiters);
      }
      waiters.add(onDecoded);
      if (existing.img.complete && existing.img.naturalWidth > 0) {
        if (typeof existing.img.decode === 'function') {
          existing.img
            .decode()
            .then(() => resolveStageAssetWaiters(key, existing))
            .catch(() => resolveStageAssetWaiters(key, existing));
        } else {
          resolveStageAssetWaiters(key, existing);
        }
      }
    }
    return existing.img;
  }

  if (existing) {
    existing.img.onload = null;
    existing.img.onerror = null;
    stageAssetDecodePool.delete(key);
    stageAssetWaiters.delete(key);
  }

  while (stageAssetDecodePool.size >= MAX_CACHED_STAGE_ASSETS) {
    const oldestKey = stageAssetDecodePool.keys().next().value;
    if (oldestKey === undefined) break;
    const evicted = stageAssetDecodePool.get(oldestKey);
    if (evicted) {
      evicted.img.onload = null;
      evicted.img.onerror = null;
    }
    stageAssetDecodePool.delete(oldestKey);
    stageAssetWaiters.delete(oldestKey);
  }

  const img = new Image();
  img.decoding = 'async';
  accessTick += 1;
  const entry: CachedStageAssetEntry = {
    img,
    src,
    decoded: false,
    lastUsedTick: accessTick,
  };
  stageAssetDecodePool.set(key, entry);
  if (onDecoded) {
    stageAssetWaiters.set(key, new Set([onDecoded]));
  }
  img.src = src;
  primeAsyncDecode(img, () => resolveStageAssetWaiters(key, entry));
  return img;
}

export interface WarmupZoneStageAssetsOptions {
  zoneBackgroundSrc: string;
  monsterSheetSrcs: string[];
  heroSheetSrc?: string;
  petSheetSrcs?: string[];
  strikerSpriteSrc?: string | null;
  originDomainSrcs?: string[];
}

export function warmupZoneStageAssets(opts: WarmupZoneStageAssetsOptions): void {
  if (!hasImageConstructor()) return;
  const warmed = new Set<string>();
  const warm = (key: string, src?: string | null) => {
    if (!src || warmed.has(src) || warmed.size >= MAX_CACHED_STAGE_ASSETS) return;
    warmed.add(src);
    prewarmStageAsset(key, src);
  };

  warm(`bg:${opts.zoneBackgroundSrc}`, opts.zoneBackgroundSrc);
  warm(opts.heroSheetSrc ?? '', opts.heroSheetSrc);
  warm(opts.strikerSpriteSrc ?? '', opts.strikerSpriteSrc);
  if (opts.petSheetSrcs) {
    for (const src of opts.petSheetSrcs) {
      warm(src, src);
    }
  }
  for (const src of opts.monsterSheetSrcs) {
    warm(src, src);
  }
  if (opts.originDomainSrcs) {
    for (const src of opts.originDomainSrcs) {
      warm(src, src);
    }
  }
}

export function isStageAssetDecoded(src: string): boolean {
  if (!src) return false;
  for (const entry of stageAssetDecodePool.values()) {
    if (entry.src === src && entry.decoded) {
      return true;
    }
  }
  return false;
}

export function getStageAssetPoolSize(): number {
  return stageAssetDecodePool.size;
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

export function pinUiAsset(src: string): void {
  if (!hasImageConstructor() || !src) return;

  const existing = pinnedUiAssetPool.get(src);
  if (existing) {
    pinnedUiAssetPool.delete(src);
    pinnedUiAssetPool.set(src, existing);
    return;
  }

  while (pinnedUiAssetPool.size >= MAX_PINNED_UI_ASSETS) {
    const oldestKey = pinnedUiAssetPool.keys().next().value;
    if (oldestKey === undefined) break;
    const evicted = pinnedUiAssetPool.get(oldestKey);
    if (evicted) {
      evicted.onload = null;
      evicted.onerror = null;
    }
    pinnedUiAssetPool.delete(oldestKey);
  }

  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  primeAsyncDecode(img);
  pinnedUiAssetPool.set(src, img);
}

export function getVfxTexturePoolSize(): number {
  return vfxSheetPool.size;
}

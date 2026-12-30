import React, { useCallback, useEffect, useRef } from 'react';
import {
  BOSS_PROJECTILE_SPRITES,
  PET_PROJECTILE_SPRITES,
  STRIKER_PROJECTILE_SPRITES,
} from '../engine/assets';
import type { BossOverlayEffect, BossVfxSpawnContext } from '../engine/bossVfxChoreography';
import {
  getLoadedBossVfxSync,
  loadBossVfxChoreography,
  scheduleIdleBossVfxPrefetch,
} from '../engine/bossVfxLoader';
import { acquireProjectileSprite } from '../engine/vfxTexturePool';
import type {
  BattleVfx,
  BossProjectileSpriteId,
  BossSkillRank,
  ClassmateId,
  ElementType,
  EnemyChargingVisualState,
  OriginSequenceState,
} from '../types/game';

export interface BattleCanvasFxProps {
  zoneId: string;
  activeVfx: BattleVfx | null;
  strikerActiveVfx?: BattleVfx | null;
  enemyActiveVfx?: BattleVfx | null;
  battleSpeed?: 1 | 1.5 | 2;
  originSequence?: OriginSequenceState;
  enemyBound?: boolean;
  enemyCharging?: EnemyChargingVisualState;
  paused?: boolean;
  lowPowerOverlay?: boolean;
  hasOriginDock?: boolean;
  hasSubPet?: boolean;
}

export interface SpellGradeVisualProfile {
  spellId: string;
  tier: number;
  heroGrade: 1 | 2 | 3 | 4;
  sigilRings: 1 | 2 | 3 | 4;
  projectileCount: number;
  beamOrSpireCount: number;
  hasRimGlow: boolean;
  hasArchmageWings: boolean;
  hasGroundCrater: boolean;
  particleBudget: number;
}

const PROJECTILE_SPELL_BASE: Record<string, number> = {
  fire_ball: 1,
  fire_arrow: 1,
  fire_phoenix: 2,
  ice_shard: 1,
  ice_blizzard: 3,
  earth_boulder: 1,
  lightning_bolt: 1,
};

const AREA_SPELL_BEAMS_BY_GRADE: Record<string, readonly [number, number, number, number]> = {
  fire_shield: [1, 2, 3, 4],
  fire_tempest: [2, 3, 4, 5],
  fire_meteor_strike: [2, 3, 4, 5],
  fire_crimson_supernova: [1, 2, 3, 5],
  origin_fire_prominence_genesis: [5, 6, 7, 8],
  ice_nova: [1, 2, 3, 4],
  ice_barrier: [1, 2, 3, 4],
  ice_glacier_fang: [3, 4, 5, 7],
  ice_absolute_zero: [3, 4, 5, 7],
  ice_eternal_blizzard_core: [1, 2, 3, 5],
  origin_ice_eternal_palace: [5, 6, 7, 8],
  earth_vine: [3, 4, 5, 6],
  earth_heal: [1, 2, 3, 4],
  earth_poison: [1, 2, 3, 4],
  earth_briar_burst: [4, 5, 6, 7],
  earth_gaia_wrath: [3, 4, 5, 7],
  earth_avalon_sanctuary: [1, 2, 4, 6],
  origin_earth_eden_tree: [5, 6, 7, 8],
  lightning_chain: [2, 3, 4, 5],
  lightning_haste: [1, 2, 3, 4],
  lightning_storm: [3, 4, 5, 6],
  lightning_twin_thunder: [2, 3, 4, 5],
  lightning_thunder_judgment: [3, 4, 5, 6],
  lightning_astral_thunder_god: [5, 6, 7, 8],
  origin_lightning_chronos_spear: [6, 7, 8, 9],
};

// oxlint-disable-next-line react/only-export-components
export function computeSpellGradeVisualProfile(
  spellId: string,
  tier: number,
  heroGrade: 1 | 2 | 3 | 4,
  spellLv = 1,
  bonusProjectiles = 0
): SpellGradeVisualProfile {
  const g: 1 | 2 | 3 | 4 =
    heroGrade >= 4 ? 4 : heroGrade === 3 ? 3 : heroGrade === 2 ? 2 : 1;
  const safeTier = Math.max(1, Math.min(5, Math.floor(Number.isFinite(tier) ? tier : 1)));
  const safeLv = Math.max(1, Math.min(50, Math.floor(Number.isFinite(spellLv) ? spellLv : 1)));
  const bonusProj = Math.max(0, Math.floor(Number.isFinite(bonusProjectiles) ? bonusProjectiles : 0));
  const lvStage = safeLv >= 20 ? 2 : safeLv >= 10 ? 1 : 0;

  let projectileCount = 0;
  let beamOrSpireCount = 0;

  if (Object.prototype.hasOwnProperty.call(PROJECTILE_SPELL_BASE, spellId)) {
    const base = PROJECTILE_SPELL_BASE[spellId];
    projectileCount = base + (g - 1) + bonusProj;
    if (spellId === 'lightning_bolt') {
      beamOrSpireCount = g;
    } else if (spellId === 'ice_blizzard') {
      beamOrSpireCount = g >= 3 ? g - 2 : 0;
    } else if (spellId === 'fire_phoenix') {
      beamOrSpireCount = g >= 4 ? 1 : 0;
    } else {
      beamOrSpireCount = 0;
    }
  } else if (Object.prototype.hasOwnProperty.call(AREA_SPELL_BEAMS_BY_GRADE, spellId)) {
    const row = AREA_SPELL_BEAMS_BY_GRADE[spellId];
    beamOrSpireCount = row[g - 1];
    projectileCount =
      spellId === 'ice_eternal_blizzard_core' ? 4 + bonusProj : bonusProj;
  } else {
    projectileCount = 1 + (g - 1) + bonusProj;
    beamOrSpireCount = safeTier >= 3 ? g : 0;
  }

  const tierBase =
    safeTier >= 5 ? 110 : safeTier === 4 ? 86 : safeTier === 3 ? 68 : safeTier === 2 ? 52 : 36;
  const particleBudget = Math.min(
    MAX_PARTICLES,
    tierBase + (g - 1) * 38 + lvStage * 18 + Math.min(40, bonusProj * 8)
  );

  return {
    spellId,
    tier: safeTier,
    heroGrade: g,
    sigilRings: g,
    projectileCount,
    beamOrSpireCount,
    hasRimGlow: g >= 3,
    hasArchmageWings: g === 4,
    hasGroundCrater: g === 4,
    particleBudget,
  };
}

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
  color: string;
  kind?: 'dot' | 'firefly' | 'petal' | 'star' | 'bubble' | 'droplet' | 'scroll_mote' | 'sparkle';
  rot?: number;
  vrot?: number;
  driftAmp?: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  delay?: number;
  maxLife: number;
  color: string;
  gravity: number;
  shape?: 'dot' | 'shard' | 'leaf' | 'prism';
  rot?: number;
  vrot?: number;
  groundY?: number;
}

interface RibbonProjectile {
  x: number;
  y: number;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  arcHeight: number;
  t: number;
  delay: number;
  duration: number;
  color: string;
  coreColor: string;
  element: ElementType;
  radius: number;
  style: 'orb' | 'lance' | 'wing' | 'boulder' | 'wisp';
  trailX: Float32Array;
  trailY: Float32Array;
  trailHead: number;
  trailLen: number;
  burstCount: number;
  burstDone: boolean;
  projectileSprite?: BossProjectileSpriteId;
  allyProjectileKind?: 'striker' | 'pet';
  strikerSpriteId?: ClassmateId;
  spinSpeed?: number;
  shieldBlocked?: boolean;
  isBossRank?: BossSkillRank;
}

interface ShockRing {
  x: number;
  y: number;
  maxR: number;
  life: number;
  delay: number;
  maxLife: number;
  color: string;
  lineWidth: number;
  squashY?: number;
}

interface MagicSigil {
  x: number;
  y: number;
  radius: number;
  squashY: number;
  tier: number;
  gradeRings: 1 | 2 | 3 | 4;
  isZodiac?: boolean;
  isStaffRing?: boolean;
  color: string;
  coreColor: string;
  life: number;
  delay?: number;
  maxLife: number;
  rotSpeed: number;
  phase: number;
}

interface RimGlowPulse {
  color: string;
  secondaryColor: string;
  life: number;
  maxLife: number;
  intensity: number;
}

interface ArchmageWingEffect {
  x: number;
  y: number;
  color: string;
  coreColor: string;
  element: ElementType;
  life: number;
  maxLife: number;
}

interface GroundCraterDecal {
  x: number;
  y: number;
  radius: number;
  element: ElementType;
  color: string;
  coreColor: string;
  life: number;
  delay: number;
  maxLife: number;
  seed: number;
}

interface OrbitingOrbEffect {
  cx: number;
  cy: number;
  orbitRx: number;
  orbitRy: number;
  count: number;
  color: string;
  coreColor: string;
  life: number;
  maxLife: number;
}

interface StrikerFxEffect {
  strikerId: ClassmateId;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  heroX: number;
  heroY: number;
  life: number;
  maxLife: number;
}

interface LightningBolt {
  sx: number;
  sy: number;
  mx?: number;
  my?: number;
  tx: number;
  ty: number;
  color: string;
  coreColor: string;
  width: number;
  branches: number;
  life: number;
  delay: number;
  maxLife: number;
  seed: number;
}

interface OriginStrikeBeam {
  element: ElementType;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  width: number;
  life: number;
  delay: number;
  maxLife: number;
  isFinisher: boolean;
  kind: 'pillar' | 'meteor' | 'vortex' | 'supernova';
  seed: number;
}

interface GroundSpire {
  x: number;
  y: number;
  width: number;
  height: number;
  tilt: number;
  kind: 'ice' | 'monolith' | 'thorn' | 'worldtree';
  color: string;
  coreColor: string;
  life: number;
  delay: number;
  maxLife: number;
}

interface HeroWardEffect {
  x: number;
  y: number;
  kind: 'shield' | 'heal' | 'haste';
  ringCount?: number;
  color: string;
  coreColor: string;
  life: number;
  maxLife: number;
}

interface StarFlash {
  x: number;
  y: number;
  radius: number;
  points: 4 | 8;
  color: string;
  secondaryColor: string;
  life: number;
  delay: number;
  maxLife: number;
}

const MAX_PARTICLES = 340;
const MAX_BOSS_OVERLAYS = 24;
const TRAIL_CAPACITY = 14;
const MAX_GLOW_STAMPS = 32;
const HERO_RELEASE_DELAY_SEC = 0.068;
const PET_RELEASE_DELAY_SEC = 0.055;

const BOLT_SCRATCH_X = new Float32Array(8);
const BOLT_SCRATCH_Y = new Float32Array(8);
const glowStampCache = new Map<string, HTMLCanvasElement>();

function createTrailFields(): Pick<
  RibbonProjectile,
  'trailX' | 'trailY' | 'trailHead' | 'trailLen'
> {
  return {
    trailX: new Float32Array(TRAIL_CAPACITY),
    trailY: new Float32Array(TRAIL_CAPACITY),
    trailHead: 0,
    trailLen: 0,
  };
}

function pushParticleBounded(
  arr: BurstParticle[],
  cursorRef: { current: number },
  pt: BurstParticle,
  cap = MAX_PARTICLES
): void {
  const safeCap = Math.max(1, Math.min(MAX_PARTICLES, Math.floor(cap)));
  if (arr.length > safeCap) {
    arr.length = safeCap;
  }
  if (arr.length >= safeCap) {
    const idx = cursorRef.current % safeCap;
    arr[idx] = pt;
    cursorRef.current = (idx + 1) % safeCap;
  } else {
    arr.push(pt);
  }
}

function pushBossOverlayBounded(
  arr: BossOverlayEffect[],
  cursorRef: { current: number },
  effect: BossOverlayEffect
): void {
  if (arr.length >= MAX_BOSS_OVERLAYS) {
    const idx = cursorRef.current % MAX_BOSS_OVERLAYS;
    arr[idx] = effect;
    cursorRef.current = (idx + 1) % MAX_BOSS_OVERLAYS;
  } else {
    arr.push(effect);
  }
}

function getGlowStamp(colorHex: string, coreHex = '#ffffff'): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${coreHex}|${colorHex}`;
  const existing = glowStampCache.get(key);
  if (existing) {
    // Refresh Map insertion order so the first key is always least-recently-used.
    glowStampCache.delete(key);
    glowStampCache.set(key, existing);
    return existing;
  }
  while (glowStampCache.size >= MAX_GLOW_STAMPS) {
    const oldestKey = glowStampCache.keys().next().value;
    if (oldestKey === undefined) break;
    glowStampCache.delete(oldestKey);
  }
  const stamp = document.createElement('canvas');
  stamp.width = 64;
  stamp.height = 64;
  const sctx = stamp.getContext('2d');
  if (!sctx) return null;
  const grad = sctx.createRadialGradient(32, 32, 2, 32, 32, 31);
  grad.addColorStop(0, coreHex);
  grad.addColorStop(0.45, colorHex);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 64, 64);
  glowStampCache.set(key, stamp);
  return stamp;
}

const ELEMENT_PALETTE: Record<
  ElementType,
  { main: string; core: string; deep: string; sparks: string[] }
> = {
  fire: {
    main: '#ff6e30',
    core: '#fff5c8',
    deep: '#d83a1e',
    sparks: ['#ffb347', '#ff5722', '#ffe082', '#ff8a50'],
  },
  ice: {
    main: '#66c8ff',
    core: '#f2fcff',
    deep: '#2980b9',
    sparks: ['#b3e5fc', '#81d4fa', '#ffffff', '#4fc3f7'],
  },
  earth: {
    main: '#72cb50',
    core: '#f4ffd8',
    deep: '#388e3c',
    sparks: ['#a5d6a7', '#dce775', '#81c784', '#ffe082'],
  },
  lightning: {
    main: '#ffd54f',
    core: '#ffffff',
    deep: '#9b6bff',
    sparks: ['#fff59d', '#80d8ff', '#ffd740', '#d1b3ff'],
  },
};

function createAmbientMotes(zoneId: string, w: number, h: number): AmbientMote[] {
  const newPreset = (() => {
    switch (zoneId) {
      case 'firefly_willow_creek':
        return {
          count: 26,
          kind: 'firefly' as const,
          colors: ['rgba(255,232,118,0.92)', 'rgba(206,255,134,0.88)', 'rgba(255,204,108,0.84)'],
          vx: () => (Math.random() - 0.5) * 14,
          vy: () => -(2 + Math.random() * 6),
          r: () => 1.5 + Math.random() * 1.9,
          alpha: () => 0.42 + Math.random() * 0.45,
          driftAmp: 9,
        };
      case 'sundial_rose_labyrinth':
        return {
          count: 24,
          kind: 'petal' as const,
          colors: ['rgba(255,168,194,0.88)', 'rgba(248,128,158,0.84)', 'rgba(255,222,228,0.82)'],
          vx: () => 8 + Math.random() * 12,
          vy: () => 10 + Math.random() * 11,
          r: () => 2.4 + Math.random() * 2.2,
          alpha: () => 0.48 + Math.random() * 0.36,
          driftAmp: 12,
        };
      case 'milkyway_glass_conservatory':
        return {
          count: 26,
          kind: 'star' as const,
          colors: ['rgba(226,246,255,0.92)', 'rgba(182,228,255,0.86)', 'rgba(224,200,255,0.84)'],
          vx: () => (Math.random() - 0.5) * 6,
          vy: () => -(3 + Math.random() * 7),
          r: () => 1.8 + Math.random() * 2.1,
          alpha: () => 0.42 + Math.random() * 0.44,
          driftAmp: 5,
        };
      case 'aetheria_rainbow_cloud_dock':
      case 'aetheria_windsong_plateau':
        return {
          count: 24,
          kind: 'bubble' as const,
          colors: [
            'rgba(255,208,225,0.84)',
            'rgba(188,238,255,0.84)',
            'rgba(255,242,188,0.82)',
            'rgba(206,252,224,0.82)',
            'rgba(226,204,255,0.84)',
          ],
          vx: () => (zoneId === 'aetheria_windsong_plateau' ? 7 + Math.random() * 10 : (Math.random() - 0.5) * 8),
          vy: () => -(6 + Math.random() * 10),
          r: () => 2.4 + Math.random() * 3.0,
          alpha: () => 0.36 + Math.random() * 0.36,
          driftAmp: 8,
        };
      case 'aetheria_inverted_starfall':
        return {
          count: 28,
          kind: 'droplet' as const,
          colors: ['rgba(168,232,255,0.92)', 'rgba(214,188,255,0.88)', 'rgba(255,240,180,0.9)'],
          vx: () => (Math.random() - 0.5) * 4,
          vy: () => -(28 + Math.random() * 26),
          r: () => 1.6 + Math.random() * 1.9,
          alpha: () => 0.48 + Math.random() * 0.42,
          driftAmp: 3,
        };
      case 'aetheria_jade_sky_library':
      case 'aetheria_equinox_scale_temple':
        return {
          count: 24,
          kind: 'scroll_mote' as const,
          colors: ['rgba(255,226,138,0.9)', 'rgba(154,240,210,0.84)', 'rgba(255,248,214,0.86)'],
          vx: () => (Math.random() - 0.5) * 7,
          vy: () => -(6 + Math.random() * 9),
          r: () => 1.8 + Math.random() * 1.8,
          alpha: () => 0.4 + Math.random() * 0.42,
          driftAmp: 6,
        };
      case 'aetheria_skywhale_nebula_sea':
      case 'aetheria_empyrean_crown_sanctum':
        return {
          count: 28,
          kind: 'sparkle' as const,
          colors: [
            'rgba(138,255,232,0.9)',
            'rgba(255,172,228,0.86)',
            'rgba(255,236,150,0.92)',
            'rgba(196,178,255,0.88)',
          ],
          vx: () => (Math.random() - 0.5) * 10,
          vy: () => -(7 + Math.random() * 12),
          r: () => 2.0 + Math.random() * 2.4,
          alpha: () => 0.45 + Math.random() * 0.45,
          driftAmp: 8,
        };
      case 'clover_honey_orchard':
        return {
          count: 24,
          kind: 'petal' as const,
          colors: ['rgba(255,226,120,0.88)', 'rgba(255,196,138,0.84)', 'rgba(210,248,186,0.82)'],
          vx: () => 6 + Math.random() * 10,
          vy: () => 8 + Math.random() * 10,
          r: () => 2.2 + Math.random() * 2.0,
          alpha: () => 0.45 + Math.random() * 0.36,
          driftAmp: 10,
        };
      case 'starlight_stained_gallery':
        return {
          count: 26,
          kind: 'star' as const,
          colors: [
            'rgba(255,196,214,0.88)',
            'rgba(176,228,255,0.9)',
            'rgba(255,236,156,0.9)',
            'rgba(218,188,255,0.86)',
          ],
          vx: () => (Math.random() - 0.5) * 6,
          vy: () => -(3 + Math.random() * 7),
          r: () => 1.8 + Math.random() * 2.2,
          alpha: () => 0.44 + Math.random() * 0.44,
          driftAmp: 5,
        };
      case 'celestial_orrery_dome':
        return {
          count: 24,
          kind: 'scroll_mote' as const,
          colors: ['rgba(255,224,132,0.9)', 'rgba(178,214,255,0.88)', 'rgba(244,200,126,0.84)'],
          vx: () => (Math.random() - 0.5) * 7,
          vy: () => -(5 + Math.random() * 9),
          r: () => 1.9 + Math.random() * 1.9,
          alpha: () => 0.44 + Math.random() * 0.42,
          driftAmp: 6,
        };
      case 'demon_ashen_catacombs':
        return {
          count: 26,
          kind: 'firefly' as const,
          colors: ['rgba(255,142,88,0.88)', 'rgba(202,162,255,0.8)', 'rgba(232,208,186,0.78)'],
          vx: () => (Math.random() - 0.5) * 10,
          vy: () => -(5 + Math.random() * 10),
          r: () => 1.5 + Math.random() * 1.9,
          alpha: () => 0.38 + Math.random() * 0.42,
          driftAmp: 7,
        };
      case 'demon_eclipse_treasury':
        return {
          count: 26,
          kind: 'sparkle' as const,
          colors: ['rgba(255,214,108,0.92)', 'rgba(196,138,255,0.86)', 'rgba(255,124,116,0.82)'],
          vx: () => (Math.random() - 0.5) * 8,
          vy: () => -(5 + Math.random() * 10),
          r: () => 1.9 + Math.random() * 2.2,
          alpha: () => 0.44 + Math.random() * 0.44,
          driftAmp: 6,
        };
      case 'aetheria_prism_aurora_ridge':
        return {
          count: 28,
          kind: 'sparkle' as const,
          colors: [
            'rgba(136,255,238,0.92)',
            'rgba(255,176,232,0.88)',
            'rgba(174,218,255,0.9)',
            'rgba(255,244,166,0.88)',
          ],
          vx: () => 4 + Math.random() * 8,
          vy: () => -(6 + Math.random() * 11),
          r: () => 2.0 + Math.random() * 2.4,
          alpha: () => 0.46 + Math.random() * 0.44,
          driftAmp: 8,
        };
      case 'aetheria_sunken_starship_ruins':
        return {
          count: 24,
          kind: 'bubble' as const,
          colors: ['rgba(164,234,255,0.86)', 'rgba(206,192,255,0.82)', 'rgba(255,222,158,0.82)'],
          vx: () => (Math.random() - 0.5) * 7,
          vy: () => -(8 + Math.random() * 12),
          r: () => 2.2 + Math.random() * 2.8,
          alpha: () => 0.38 + Math.random() * 0.36,
          driftAmp: 7,
        };
      case 'aetheria_chronos_garden':
        return {
          count: 26,
          kind: 'petal' as const,
          colors: ['rgba(255,232,148,0.9)', 'rgba(255,190,214,0.86)', 'rgba(178,242,218,0.84)'],
          vx: () => 5 + Math.random() * 9,
          vy: () => 7 + Math.random() * 10,
          r: () => 2.2 + Math.random() * 2.1,
          alpha: () => 0.46 + Math.random() * 0.38,
          driftAmp: 11,
        };
      case 'aetheria_astral_forge_sanctum':
        return {
          count: 28,
          kind: 'firefly' as const,
          colors: ['rgba(255,174,88,0.94)', 'rgba(255,236,142,0.92)', 'rgba(148,224,255,0.84)'],
          vx: () => (Math.random() - 0.5) * 12,
          vy: () => -(12 + Math.random() * 16),
          r: () => 1.6 + Math.random() * 2.0,
          alpha: () => 0.46 + Math.random() * 0.44,
          driftAmp: 7,
        };
      case 'aetheria_genesis_star_sea':
        return {
          count: 30,
          kind: 'droplet' as const,
          colors: [
            'rgba(166,240,255,0.94)',
            'rgba(255,242,172,0.92)',
            'rgba(222,188,255,0.9)',
            'rgba(142,255,224,0.88)',
          ],
          vx: () => (Math.random() - 0.5) * 5,
          vy: () => -(24 + Math.random() * 24),
          r: () => 1.7 + Math.random() * 2.1,
          alpha: () => 0.48 + Math.random() * 0.42,
          driftAmp: 4,
        };
      case 'cherry_clock_promenade':
        return {
          count: 28,
          kind: 'petal' as const,
          colors: [
            'rgba(255,192,216,0.92)',
            'rgba(255,222,235,0.9)',
            'rgba(255,232,162,0.86)',
            'rgba(248,164,198,0.88)',
          ],
          vx: () => 9 + Math.random() * 11,
          vy: () => 9 + Math.random() * 10,
          r: () => 2.3 + Math.random() * 2.2,
          alpha: () => 0.48 + Math.random() * 0.4,
          driftAmp: 12,
        };
      case 'iceflower_crystal_falls':
        return {
          count: 28,
          kind: 'star' as const,
          colors: [
            'rgba(218,248,255,0.94)',
            'rgba(162,228,255,0.9)',
            'rgba(226,210,255,0.86)',
            'rgba(255,255,255,0.92)',
          ],
          vx: () => (Math.random() - 0.5) * 6,
          vy: () => -(4 + Math.random() * 8),
          r: () => 1.9 + Math.random() * 2.2,
          alpha: () => 0.48 + Math.random() * 0.42,
          driftAmp: 6,
        };
      case 'golden_wheat_ridge':
        return {
          count: 28,
          kind: 'firefly' as const,
          colors: [
            'rgba(255,224,116,0.94)',
            'rgba(255,244,174,0.9)',
            'rgba(244,196,94,0.86)',
            'rgba(226,246,162,0.82)',
          ],
          vx: () => 4 + Math.random() * 9,
          vy: () => -(2 + Math.random() * 6),
          r: () => 1.6 + Math.random() * 2.0,
          alpha: () => 0.46 + Math.random() * 0.42,
          driftAmp: 10,
        };
      default:
        return null;
    }
  })();

  if (zoneId.startsWith('tirnanog_')) {
    const fairyPalette = [
      'rgba(255,196,226,0.9)',
      'rgba(255,234,132,0.92)',
      'rgba(168,248,208,0.86)',
      'rgba(216,188,255,0.88)',
      'rgba(255,246,196,0.9)',
    ];
    return Array.from({ length: 30 }, (_, idx) => {
      const mode = idx % 3;
      const kind: AmbientMote['kind'] =
        mode === 0 ? 'petal' : mode === 1 ? 'firefly' : 'sparkle';
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: mode === 0 ? 7 + Math.random() * 10 : (Math.random() - 0.5) * 9,
        vy: mode === 0 ? 8 + Math.random() * 9 : -(3 + Math.random() * 8),
        r: mode === 0 ? 2.2 + Math.random() * 2.2 : 1.6 + Math.random() * 2.0,
        alpha: 0.44 + Math.random() * 0.44,
        phase: Math.random() * Math.PI * 2,
        color: fairyPalette[idx % fairyPalette.length],
        kind,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 2.4,
        driftAmp: mode === 0 ? 12 : 9,
      };
    });
  }

  if (zoneId.startsWith('starsea_')) {
    const seaPalette = [
      'rgba(125,232,255,0.9)',
      'rgba(165,180,252,0.88)',
      'rgba(253,230,138,0.92)',
      'rgba(103,245,226,0.86)',
      'rgba(216,180,254,0.84)',
    ];
    return Array.from({ length: 30 }, (_, idx) => {
      const mode = idx % 3;
      const kind: AmbientMote['kind'] =
        mode === 0 ? 'bubble' : mode === 1 ? 'sparkle' : 'star';
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * (mode === 0 ? 7 : 5),
        vy: mode === 0 ? -(7 + Math.random() * 11) : -(3 + Math.random() * 8),
        r: mode === 0 ? 2.1 + Math.random() * 2.9 : 1.7 + Math.random() * 2.2,
        alpha: 0.42 + Math.random() * 0.44,
        phase: Math.random() * Math.PI * 2,
        color: seaPalette[idx % seaPalette.length],
        kind,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 2.2,
        driftAmp: mode === 0 ? 9 : 6,
      };
    });
  }

  if (newPreset) {
    return Array.from({ length: newPreset.count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: newPreset.vx(),
      vy: newPreset.vy(),
      r: newPreset.r(),
      alpha: newPreset.alpha(),
      phase: Math.random() * Math.PI * 2,
      color: newPreset.colors[Math.floor(Math.random() * newPreset.colors.length)],
      kind: newPreset.kind,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 2.4,
      driftAmp: newPreset.driftAmp,
    }));
  }

  const count =
    zoneId === 'frozen_lake' ||
    zoneId === 'blizzard_spire_wall' ||
    zoneId === 'sky_floating_garden' ||
    zoneId === 'moonlight_alchemy_attic' ||
    zoneId === 'fairy_herb_pond' ||
    zoneId === 'astral_abyss_archive' ||
    zoneId === 'temporal_rift_corridor' ||
    zoneId === 'genesis_constellation_altar' ||
    zoneId === 'demon_obsidian_frontier' ||
    zoneId === 'demon_lava_forge' ||
    zoneId === 'demon_eclipse_barracks' ||
    zoneId === 'demon_king_citadel' ||
    zoneId === 'festival_lantern_street' ||
    zoneId === 'misty_forest' ||
    zoneId === 'starlight_observatory' ||
    zoneId === 'ancient_altar'
      ? 24
      : 18;
  const colors =
    zoneId === 'fairy_herb_pond'
      ? ['rgba(255,244,185,0.85)', 'rgba(185,248,210,0.8)', 'rgba(255,205,228,0.78)']
      : zoneId === 'moonlight_alchemy_attic'
        ? ['rgba(175,232,255,0.84)', 'rgba(255,222,145,0.82)', 'rgba(218,188,255,0.76)']
        : zoneId === 'sky_floating_garden'
          ? ['rgba(255,248,205,0.9)', 'rgba(195,236,255,0.85)', 'rgba(255,212,175,0.82)']
          : zoneId === 'demon_lava_forge'
            ? ['rgba(255,132,64,0.9)', 'rgba(255,206,112,0.86)', 'rgba(255,92,68,0.8)']
            : zoneId === 'demon_eclipse_barracks'
              ? ['rgba(255,118,108,0.86)', 'rgba(192,142,255,0.84)', 'rgba(255,210,138,0.8)']
              : zoneId === 'coral_beach_cove'
                ? ['rgba(185,245,255,0.82)', 'rgba(255,205,225,0.75)', 'rgba(255,248,215,0.78)']
      : zoneId === 'festival_lantern_street'
        ? ['rgba(255,214,125,0.86)', 'rgba(255,168,120,0.76)', 'rgba(255,242,195,0.8)']
        : zoneId === 'blizzard_spire_wall'
          ? ['rgba(235,248,255,0.88)', 'rgba(185,225,255,0.78)', 'rgba(255,255,255,0.9)']
          : zoneId === 'temporal_rift_corridor'
            ? ['rgba(255,228,150,0.88)', 'rgba(168,235,255,0.84)', 'rgba(210,185,255,0.8)']
            : zoneId === 'demon_obsidian_frontier'
              ? ['rgba(255,156,96,0.86)', 'rgba(196,148,255,0.8)', 'rgba(255,218,155,0.82)']
              : zoneId === 'demon_king_citadel'
                ? ['rgba(255,214,132,0.9)', 'rgba(198,142,255,0.86)', 'rgba(255,124,118,0.8)']
                : zoneId === 'genesis_constellation_altar'
                  ? ['rgba(255,244,185,0.92)', 'rgba(255,210,140,0.85)', 'rgba(195,228,255,0.85)']
                  : zoneId === 'astral_abyss_archive'
                    ? ['rgba(255,235,165,0.85)', 'rgba(195,175,255,0.8)', 'rgba(165,228,255,0.78)']
                    : zoneId === 'starlight_observatory'
                      ? ['rgba(255,244,190,0.85)', 'rgba(186,214,255,0.8)', 'rgba(220,190,255,0.75)']
                      : zoneId === 'clocktower_interior'
                        ? ['rgba(255,220,130,0.78)', 'rgba(235,188,110,0.68)', 'rgba(255,245,215,0.65)']
                        : zoneId === 'ancient_altar'
                          ? ['rgba(255,232,155,0.82)', 'rgba(188,162,255,0.78)', 'rgba(155,230,255,0.76)']
                          : zoneId === 'crystal_cave'
                            ? ['rgba(235,195,255,0.75)', 'rgba(175,225,255,0.75)', 'rgba(255,245,255,0.8)']
                            : zoneId === 'library_depths'
                              ? ['rgba(255,220,145,0.7)', 'rgba(180,150,245,0.65)', 'rgba(255,242,205,0.6)']
                              : zoneId === 'frozen_lake'
                                ? ['rgba(220,245,255,0.82)', 'rgba(165,215,255,0.72)', 'rgba(255,255,255,0.85)']
                                : zoneId === 'abandoned_greenhouse'
                                  ? ['rgba(178,245,165,0.68)', 'rgba(228,175,255,0.62)', 'rgba(245,240,180,0.68)']
                                  : zoneId === 'misty_forest'
                                    ? ['rgba(220,242,205,0.65)', 'rgba(255,244,195,0.75)', 'rgba(198,225,215,0.6)']
                                    : ['rgba(255,246,210,0.78)', 'rgba(255,226,185,0.7)', 'rgba(255,235,235,0.65)'];

  return Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx:
      zoneId === 'frozen_lake'
        ? -8 - Math.random() * 12
        : zoneId === 'hill_trail'
          ? 6 + Math.random() * 10
          : zoneId === 'misty_forest'
            ? 4 + Math.random() * 8
            : (Math.random() - 0.5) * 6,
    vy:
      zoneId === 'crystal_cave' ||
      zoneId === 'library_depths' ||
      zoneId === 'moonlight_alchemy_attic' ||
      zoneId === 'demon_lava_forge' ||
      zoneId === 'demon_eclipse_barracks' ||
      zoneId === 'ancient_altar' ||
      zoneId === 'starlight_observatory'
        ? -(4 + Math.random() * 8)
        : zoneId === 'frozen_lake'
          ? 8 + Math.random() * 14
          : 2 + Math.random() * 6,
    r: 1.1 + Math.random() * 2.1,
    alpha: 0.28 + Math.random() * 0.45,
    phase: Math.random() * Math.PI * 2,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));
}

export const BattleCanvasFx: React.FC<BattleCanvasFxProps> = ({
  zoneId,
  activeVfx,
  strikerActiveVfx = null,
  enemyActiveVfx = null,
  battleSpeed = 1,
  originSequence,
  enemyBound = false,
  enemyCharging,
  paused = false,
  lowPowerOverlay = false,
  hasOriginDock = false,
  hasSubPet = false,
}) => {
  const canvasSleeping = Boolean(paused || lowPowerOverlay);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastCanvasSizeRef = useRef<{ w: number; h: number; dpr: number }>({ w: 0, h: 0, dpr: 0 });
  const particlesRef = useRef<BurstParticle[]>([]);
  const orbsRef = useRef<RibbonProjectile[]>([]);
  const ringsRef = useRef<ShockRing[]>([]);
  const sigilsRef = useRef<MagicSigil[]>([]);
  const boltsRef = useRef<LightningBolt[]>([]);
  const beamsRef = useRef<OriginStrikeBeam[]>([]);
  const spiresRef = useRef<GroundSpire[]>([]);
  const wardsRef = useRef<HeroWardEffect[]>([]);
  const starsRef = useRef<StarFlash[]>([]);
  const rimGlowsRef = useRef<RimGlowPulse[]>([]);
  const wingsRef = useRef<ArchmageWingEffect[]>([]);
  const cratersRef = useRef<GroundCraterDecal[]>([]);
  const orbitingOrbsRef = useRef<OrbitingOrbEffect[]>([]);
  const strikersRef = useRef<StrikerFxEffect[]>([]);
  const bossOverlaysRef = useRef<BossOverlayEffect[]>([]);
  const ambientRef = useRef<AmbientMote[]>([]);
  const bossProjImgsRef = useRef<Partial<Record<BossProjectileSpriteId, HTMLImageElement>>>({});
  const strikerProjImgsRef = useRef<Partial<Record<ClassmateId, HTMLImageElement>>>({});
  const petProjImgsRef = useRef<Partial<Record<ElementType, HTMLImageElement>>>({});
  const originSeqRef = useRef<OriginSequenceState | undefined>(originSequence);
  const enemyBoundRef = useRef<boolean>(enemyBound);
  const enemyChargingRef = useRef<EnemyChargingVisualState | undefined>(enemyCharging);
  const lastAllyVfxIdRef = useRef<number>(0);
  const lastStrikerVfxIdRef = useRef<number>(0);
  const lastEnemyVfxIdRef = useRef<number>(0);
  const particleOverwriteIdxRef = useRef<number>(0);
  const bossOverlayOverwriteIdxRef = useRef<number>(0);
  const adaptiveParticleScaleRef = useRef<number>(1);
  const emaFrameMsRef = useRef<number>(16.6);
  const rafTickRef = useRef<number>(0);
  const battleSpeedRef = useRef<1 | 1.5 | 2>(battleSpeed);

  useEffect(() => {
    (Object.keys(BOSS_PROJECTILE_SPRITES) as BossProjectileSpriteId[]).forEach((id) => {
      const img = acquireProjectileSprite(`boss:${id}`, BOSS_PROJECTILE_SPRITES[id]);
      if (img) bossProjImgsRef.current[id] = img;
    });
    (Object.keys(STRIKER_PROJECTILE_SPRITES) as ClassmateId[]).forEach((id) => {
      const img = acquireProjectileSprite(`striker:${id}`, STRIKER_PROJECTILE_SPRITES[id]);
      if (img) strikerProjImgsRef.current[id] = img;
    });
    (Object.keys(PET_PROJECTILE_SPRITES) as ElementType[]).forEach((el) => {
      const img = acquireProjectileSprite(`pet:${el}`, PET_PROJECTILE_SPRITES[el]);
      if (img) petProjImgsRef.current[el] = img;
    });
  }, []);

  useEffect(() => scheduleIdleBossVfxPrefetch(1500), []);

  useEffect(() => {
    if (
      enemyCharging?.active ||
      Boolean(activeVfx?.bossMonsterId) ||
      Boolean(enemyActiveVfx?.bossMonsterId)
    ) {
      void loadBossVfxChoreography().catch(() => undefined);
    }
  }, [enemyCharging?.active, activeVfx?.bossMonsterId, enemyActiveVfx?.bossMonsterId]);

  useEffect(() => {
    originSeqRef.current = originSequence;
    enemyBoundRef.current = enemyBound;
  }, [originSequence, enemyBound]);

  useEffect(() => {
    enemyChargingRef.current = enemyCharging;
  }, [enemyCharging]);

  useEffect(() => {
    battleSpeedRef.current = battleSpeed;
  }, [battleSpeed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const w = canvas?.clientWidth || 390;
    const h = canvas?.clientHeight || 286;
    ambientRef.current = createAmbientMotes(zoneId, w, h);
  }, [zoneId]);

  // Orchestrate spell-specific Retina 60fps choreography across all 32 spells, 4 grades & 56 bosses!
  const spawnVfxEffect = useCallback((vfx: BattleVfx) => {
    const canvas = canvasRef.current;
    const w = canvas?.clientWidth || 390;
    const h = canvas?.clientHeight || 286;
    const pal = ELEMENT_PALETTE[vfx.element];
    const rawSpellLv = vfx.spellLevel ?? 1;
    const lv = rawSpellLv >= 20 ? 3 : rawSpellLv >= 10 ? 2 : 1;
    const tier = vfx.spellTier ?? 1;
    const spellId = vfx.spellId ?? '';
    const spdScale = battleSpeed === 2 ? 0.65 : battleSpeed === 1.5 ? 0.82 : 1.0;

    const heroGrade: 1 | 2 | 3 | 4 =
      vfx.caster === 'hero' ? (vfx.heroGrade ?? 1) : 1;
    const bonusProj =
      vfx.caster === 'hero' ? Math.max(0, vfx.bonusProjectiles ?? 0) : 0;
    const profile = computeSpellGradeVisualProfile(
      spellId,
      tier,
      heroGrade,
      rawSpellLv,
      bonusProj
    );
    const projScale =
      heroGrade === 4 ? 1.46 : heroGrade === 3 ? 1.32 : heroGrade === 2 ? 1.18 : 1.0;
    const extraEscorts = (heroGrade - 1) + bonusProj;

    const lvMult =
      (lv === 3 ? 1.75 : lv === 2 ? 1.35 : 1.0) *
      (tier >= 5 ? 1.9 : tier >= 4 ? 1.65 : tier >= 3 ? 1.45 : tier >= 2 ? 1.25 : 1.0) *
      (1 + (heroGrade - 1) * 0.16);

    const releaseBeat = vfx.caster === 'hero' && tier < 5 ? HERO_RELEASE_DELAY_SEC : 0;

    let heroFootX: number;
    let heroFootY: number;
    let heroCenterX: number;
    let heroCenterY: number;
    let heroStaffX: number;
    let heroStaffY: number;
    let petX: number;
    let petY: number;
    let subPetX: number;
    let subPetY: number;
    let enemyX: number;
    let enemyY: number;
    let enemyFootY: number;

    if (h >= 260) {
      const floorY = hasOriginDock ? h - 62 : h - 33;
      const subShiftX = hasSubPet ? (w <= 380 ? 18 : 26) : 0;
      heroFootX = 4 + subShiftX + 132 * 0.475;
      heroFootY = floorY - 2;
      heroCenterX = heroFootX + 4;
      heroCenterY = floorY - 58;
      heroStaffX = 4 + subShiftX + 255 * 0.475 + 5;
      heroStaffY = floorY - 72;
      petX = 136 + subShiftX;
      petY = floorY - 28;
      subPetX = 50;
      subPetY = floorY - 40;
      enemyX = Math.max(w * 0.68, w - 84);
      enemyFootY = floorY - 2;
      enemyY = floorY - 62;
    } else {
      heroFootX = w * 0.21;
      heroFootY = h * 0.82;
      heroCenterX = w * 0.22;
      heroCenterY = h * 0.64;
      heroStaffX = w * 0.32;
      heroStaffY = h * 0.54;
      petX = w * 0.35;
      petY = h * 0.76;
      subPetX = w * 0.11;
      subPetY = h * 0.70;
      enemyX = w * 0.78;
      enemyY = h * 0.60;
      enemyFootY = h * 0.82;
    }

    const spawnRuntimeCap = Math.max(
      60,
      Math.round((battleSpeed === 2 ? 220 : 300) * adaptiveParticleScaleRef.current)
    );
    const pushParticle = (pt: BurstParticle) => {
      pushParticleBounded(particlesRef.current, particleOverwriteIdxRef, pt, spawnRuntimeCap);
    };

    const spawnBurst = (
      cx: number,
      cy: number,
      count: number,
      speed: number,
      shape: BurstParticle['shape'] = 'dot',
      withGroundBounce = false,
      delaySec = 0
    ) => {
      const budgetCap = Math.min(72, Math.max(12, Math.round(profile.particleBudget * 0.42)));
      const capped = Math.min(budgetCap, Math.max(6, Math.round(count)));
      for (let i = 0; i < capped; i += 1) {
        const angle = (Math.PI * 2 * i) / capped + (Math.random() - 0.5) * 0.5;
        const mag = speed * (0.42 + Math.random() * 0.88);
        pushParticle({
          x: cx + (Math.random() - 0.5) * 12,
          y: cy + (Math.random() - 0.5) * 12,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag - (shape === 'leaf' ? 26 : 18),
          r:
            (1.6 + Math.random() * 2.5) *
            (tier >= 4 ? 1.45 : tier >= 3 ? 1.3 : tier >= 2 ? 1.18 : 1.0) *
            (1 + (heroGrade - 1) * 0.08),
          life: 0,
          delay: delaySec > 0 ? delaySec : undefined,
          maxLife: (0.36 + Math.random() * 0.36) * (shape === 'prism' ? 1.35 : 1),
          color: pal.sparks[Math.floor(Math.random() * pal.sparks.length)],
          gravity:
            shape === 'leaf'
              ? -28
              : vfx.element === 'fire' && shape === 'dot'
                ? -48
                : 115,
          shape,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 9,
          groundY: withGroundBounce ? enemyFootY + 4 : undefined,
        });
      }
    };

    const spawnRing = (
      cx: number,
      cy: number,
      maxR: number,
      maxLife: number,
      lineWidth: number,
      color = pal.main,
      delay = 0,
      squashY = 1
    ) => {
      ringsRef.current.push({
        x: cx,
        y: cy,
        maxR,
        life: 0,
        delay,
        maxLife: maxLife * spdScale,
        color,
        lineWidth,
        squashY,
      });
    };

    const spawnSigil = (
      cx: number,
      cy: number,
      radius: number,
      squashY: number,
      sigilTier: number,
      maxLife: number,
      color = pal.main,
      coreColor = pal.core,
      gradeRings: 1 | 2 | 3 | 4 = heroGrade,
      isZodiac = false,
      isStaffRing = false,
      delay = 0
    ) => {
      sigilsRef.current.push({
        x: cx,
        y: cy,
        radius,
        squashY,
        tier: sigilTier,
        gradeRings,
        isZodiac,
        isStaffRing,
        color,
        coreColor,
        life: 0,
        delay: delay * spdScale,
        maxLife: maxLife * spdScale,
        rotSpeed:
          (gradeRings >= 3 || sigilTier >= 3 ? 2.6 : 1.9) *
          ((sigilTier + gradeRings) % 2 === 0 ? -1 : 1),
        phase: Math.random() * Math.PI,
      });
    };

    const spawnEscortBolts = (
      style: RibbonProjectile['style'],
      baseArc: number,
      baseDuration: number,
      baseDelay: number,
      baseRadius: number,
      sx: number,
      sy: number,
      tx: number,
      ty: number,
      count: number
    ) => {
      if (count <= 0) return;
      const safeCount = Math.min(8, count);
      for (let eIdx = 0; eIdx < safeCount; eIdx += 1) {
        const side = eIdx % 2 === 0 ? 1 : -1;
        const rank = Math.floor(eIdx / 2);
        const arc = baseArc + side * (18 + rank * 13);
        orbsRef.current.push({
          x: sx,
          y: sy,
          sx: sx + side * (rank * 3),
          sy: sy + side * (6 + rank * 4),
          tx: tx + side * (4 + rank * 3),
          ty: ty + side * (3 + rank * 2),
          arcHeight: arc,
          t: 0,
          delay: (baseDelay + releaseBeat + (eIdx + 1) * 0.04) * spdScale,
          duration: (baseDuration + 0.025 + rank * 0.015) * spdScale,
          color: eIdx % 3 === 2 ? '#ffd978' : pal.main,
          coreColor: '#ffffff',
          element: vfx.element,
          radius: Math.max(8, baseRadius * 0.68 * projScale),
          style,
          ...createTrailFields(),
          burstCount: Math.max(10, Math.round(11 * projScale)),
          burstDone: false,
        });
      }
    };

    const spawnBonusHomingBolts = (count: number) => {
      if (count <= 0 || vfx.target !== 'enemy') return;
      spawnEscortBolts('wisp', 24, 0.23, 0.02, 12, heroStaffX, heroStaffY, enemyX, enemyY - 4, count);
    };

    const spawnGradeImpactPolish = (impactDelaySec: number, skipPillar = false) => {
      if (vfx.caster !== 'hero' || vfx.target !== 'enemy') return;
      const syncedImpactDelay = impactDelaySec + releaseBeat;
      if (heroGrade >= 3) {
        starsRef.current.push({
          x: enemyX,
          y: enemyY - 8,
          radius: heroGrade === 4 ? 72 : 56,
          points: 8,
          color: heroGrade === 4 ? '#fff8d6' : pal.core,
          secondaryColor: heroGrade === 4 ? '#ffd978' : pal.main,
          life: 0,
          delay: syncedImpactDelay * spdScale,
          maxLife: (heroGrade === 4 ? 0.50 : 0.40) * spdScale,
        });
        spawnRing(
          enemyX,
          enemyY - 4,
          heroGrade === 4 ? 108 : 84,
          0.46,
          heroGrade === 4 ? 4.4 : 3.6,
          heroGrade === 4 ? '#ffd978' : pal.main,
          syncedImpactDelay * spdScale
        );
        spawnRing(
          enemyX,
          enemyY - 4,
          heroGrade === 4 ? 76 : 58,
          0.38,
          heroGrade === 4 ? 3.2 : 2.6,
          pal.core,
          (syncedImpactDelay + 0.05) * spdScale
        );
      }
      if (heroGrade === 4) {
        if (!skipPillar) {
          beamsRef.current.push({
            element: vfx.element,
            sx: enemyX,
            sy: -10,
            tx: enemyX,
            ty: enemyFootY + 4,
            width: 26,
            life: 0,
            delay: syncedImpactDelay * spdScale,
            maxLife: 0.46 * spdScale,
            isFinisher: false,
            kind: 'pillar',
            seed: vfx.id * 1.13 + 3.2,
          });
        }
        spawnBurst(enemyX, enemyY - 6, 20, 122, 'prism', true, syncedImpactDelay * spdScale);
        spawnBurst(enemyX, enemyY - 4, 16, 108, 'shard', true, syncedImpactDelay * spdScale);
      }
    };

    const spawnKeystoneAndStriker = () => {
      // Astral Meteor Keystone delayed golden follow-up beam
      if (vfx.caster === 'hero' && vfx.astralMeteorFollowup) {
        const gateX = w * 0.56;
        const gateY = 22;
        spawnSigil(gateX, gateY, 44, 0.34, 4, 0.72, '#ffd978', '#fff8d6', 3, true, false, 0.10 + releaseBeat);
        beamsRef.current.push({
          element: vfx.element,
          sx: gateX,
          sy: gateY,
          tx: enemyX,
          ty: enemyY + 2,
          width: 36,
          life: 0,
          delay: (0.18 + releaseBeat) * spdScale,
          maxLife: 0.50 * spdScale,
          isFinisher: true,
          kind: 'meteor',
          seed: vfx.id * 0.91 + 7,
        });
        spawnRing(enemyX, enemyFootY, 96, 0.48, 4.0, '#ffd978', (0.34 + releaseBeat) * spdScale, 0.32);
        starsRef.current.push({
          x: enemyX,
          y: enemyY - 8,
          radius: 58,
          points: 8,
          color: '#fff8d6',
          secondaryColor: '#ffbe42',
          life: 0,
          delay: (0.30 + releaseBeat) * spdScale,
          maxLife: 0.42 * spdScale,
        });
      }

      // Dedicated 60fps Ally-to-Enemy Striker Signature Choreography (hand-painted rightward sprite projectile!)
      const activeStrikerId =
        vfx.strikerId ?? (vfx.caster === 'striker' ? 'leon' : undefined);
      if (activeStrikerId) {
        const sid = activeStrikerId;
        const cameoX = w * 0.16;
        const cameoY = h * 0.62;
        const strikerElem: ElementType =
          sid === 'leon'
            ? 'fire'
            : sid === 'yuna'
              ? 'ice'
              : sid === 'toby'
                ? 'earth'
                : 'lightning';
        const sPal = ELEMENT_PALETTE[strikerElem];
        const sRadius = sid === 'leon' ? 31 : sid === 'yuna' ? 30 : sid === 'toby' ? 29 : 28;
        const sDur = (sid === 'fina' ? 0.28 : sid === 'toby' ? 0.34 : 0.30) * spdScale;

        strikersRef.current.push({
          strikerId: sid,
          sx: cameoX,
          sy: cameoY,
          tx: enemyX,
          ty: enemyY,
          heroX: heroCenterX,
          heroY: heroCenterY,
          life: 0,
          maxLife: (sid === 'toby' ? 0.72 : 0.64) * spdScale,
        });

        // Rightward hand-painted watercolor striker projectile (natively facing ->, rotated via atan2(vy, vx))
        orbsRef.current.push({
          x: cameoX,
          y: cameoY,
          sx: cameoX,
          sy: cameoY,
          tx: enemyX,
          ty: enemyY,
          arcHeight: sid === 'leon' ? 14 : sid === 'yuna' ? 22 : sid === 'toby' ? 18 : 10,
          t: 0,
          delay: 0.02 * spdScale,
          duration: sDur,
          color: sPal.main,
          coreColor: sPal.core,
          element: strikerElem,
          radius: sRadius,
          style: 'orb',
          ...createTrailFields(),
          burstCount: 24,
          burstDone: false,
          allyProjectileKind: 'striker',
          strikerSpriteId: sid,
        });

        // Soft caster sigil at cameo launch point + Toby hero ward ring + elemental arrival cues
        spawnSigil(
          cameoX,
          cameoY + 12,
          sid === 'toby' ? 30 : 28,
          0.42,
          3,
          0.56,
          sPal.main,
          sPal.core,
          3,
          true
        );

        if (sid === 'leon') {
          spawnRing(enemyX, enemyY, 84, 0.44, 3.8, '#ff5252', sDur);
          spawnBurst(cameoX, cameoY, 12, 54, 'shard');
        } else if (sid === 'yuna') {
          spawnRing(enemyX, enemyFootY, 86, 0.48, 3.6, '#81d4fa', sDur, 0.34);
          spawnBurst(cameoX, cameoY, 12, 52, 'shard');
        } else if (sid === 'toby') {
          wardsRef.current.push({
            x: heroCenterX,
            y: heroCenterY,
            kind: 'shield',
            ringCount: 2,
            color: '#66bb6a',
            coreColor: '#fff59d',
            life: 0,
            maxLife: 0.62 * spdScale,
          });
          spawnBurst(heroCenterX, heroCenterY, 16, 62, 'leaf');
          spawnRing(heroCenterX, heroCenterY, 64, 0.54, 3.4, '#81c784', 0.05 * spdScale);
          spawnRing(enemyX, enemyY, 76, 0.44, 3.2, '#a5d6a7', sDur);
        } else {
          spawnRing(enemyX, enemyY, 82, 0.42, 3.8, '#ffd54f', sDur);
          spawnBurst(cameoX, cameoY, 12, 58, 'prism');
        }
      }
    };

    // 1. 4-Stage Hero Caster Sigil, Rim Glow, Astral Wings & Ground Crater
    if (vfx.caster === 'hero') {
      const baseGroundR = tier >= 5 ? 84 : tier === 4 ? 66 : tier === 3 ? 54 : tier === 2 ? 44 : 34;
      const groundR = baseGroundR + (heroGrade - 1) * 10;
      const sigilColor = heroGrade >= 3 || tier >= 3 ? '#ffd978' : pal.main;
      spawnSigil(
        heroFootX,
        heroFootY,
        groundR,
        0.31,
        Math.max(tier, heroGrade),
        heroGrade >= 4 || tier >= 4 ? 0.88 : 0.64,
        sigilColor,
        pal.core,
        profile.sigilRings,
        heroGrade >= 3
      );

      // Primary staff-tip ring (G1: single, G2+: dual counter-rotating concentric rings)
      spawnSigil(
        heroStaffX,
        heroStaffY,
        (tier >= 3 ? 24 : 18) + (heroGrade - 1) * 3,
        0.85,
        Math.max(1, Math.min(4, tier - 1 + (heroGrade >= 3 ? 1 : 0))),
        0.42 + (heroGrade - 1) * 0.05,
        pal.core,
        pal.main,
        Math.min(2, profile.sigilRings) as 1 | 2,
        heroGrade >= 3,
        true
      );
      if (heroGrade >= 2) {
        spawnSigil(
          heroStaffX,
          heroStaffY,
          (tier >= 3 ? 33 : 26) + (heroGrade - 2) * 3,
          0.85,
          heroGrade + 1,
          0.46 + (heroGrade - 2) * 0.05,
          heroGrade >= 3 ? '#ffd978' : pal.main,
          pal.core,
          1,
          false,
          true
        );
      }

      // G3 & G4: Pre-impact target summon sigil + inner-canvas elemental rim-light vignette pulse
      if (profile.hasRimGlow) {
        if (vfx.target === 'enemy') {
          spawnSigil(
            enemyX,
            enemyFootY,
            heroGrade === 4 ? 66 : 52,
            0.31,
            heroGrade,
            heroGrade === 4 ? 0.78 : 0.60,
            heroGrade === 4 ? '#ffd978' : pal.main,
            pal.core,
            heroGrade === 4 ? 3 : 2,
            true
          );
        }
        rimGlowsRef.current.push({
          color: pal.main,
          secondaryColor: heroGrade === 4 ? '#ffd978' : pal.deep,
          life: 0,
          maxLife: (heroGrade === 4 ? 0.62 : 0.48) * spdScale,
          intensity: heroGrade === 4 ? 0.46 : 0.32,
        });
      }

      // G4: 4 orbiting astral mana orbs + 0.55s golden-elemental archmage light-wing silhouette (NO face cut-in!)
      if (profile.hasArchmageWings) {
        wingsRef.current.push({
          x: heroCenterX - 14,
          y: heroCenterY - 12,
          color: '#ffd978',
          coreColor: pal.core,
          element: vfx.element,
          life: 0,
          maxLife: 0.55 * spdScale,
        });
        orbitingOrbsRef.current.push({
          cx: heroFootX,
          cy: heroFootY - 4,
          orbitRx: Math.max(38, groundR * 0.72),
          orbitRy: Math.max(12, groundR * 0.22),
          count: 4,
          color: pal.main,
          coreColor: '#fff6c8',
          life: 0,
          maxLife: 0.85 * spdScale,
        });
      }

      // G4: 0.75s elemental GroundCraterDecal at impact site
      if (profile.hasGroundCrater && vfx.target === 'enemy') {
        cratersRef.current.push({
          x: enemyX,
          y: enemyFootY + 2,
          radius: tier >= 5 ? 64 : tier >= 3 ? 54 : 46,
          element: vfx.element,
          color: pal.main,
          coreColor: vfx.element === 'lightning' ? '#ffd978' : pal.core,
          life: 0,
          delay: (0.14 + releaseBeat) * spdScale,
          maxLife: 0.75 * spdScale,
          seed: vfx.id * 1.47,
        });
      }

      spawnBurst(
        heroStaffX,
        heroStaffY,
        8 + tier * 4 + (heroGrade - 1) * 5,
        46 + tier * 10 + (heroGrade - 1) * 10,
        vfx.element === 'ice' ? 'shard' : heroGrade === 4 ? 'prism' : 'dot',
        false,
        releaseBeat * spdScale
      );
    }

    // 2. Critical Strike Star Flash & 4-Element Combo Reaction Dual-Spiral Burst!
    if (vfx.isCrit && vfx.target === 'enemy') {
      starsRef.current.push({
        x: enemyX,
        y: enemyY - 8,
        radius: (tier >= 3 ? 52 : 38) + (heroGrade - 1) * 6,
        points: heroGrade >= 3 ? 8 : 4,
        color: '#fff6c4',
        secondaryColor: '#ffbe42',
        life: 0,
        delay: (0.14 + releaseBeat) * spdScale,
        maxLife: 0.36 * spdScale,
      });
    }

    if (vfx.reactionLabel) {
      const lbl = vfx.reactionLabel;
      const secColor = lbl.includes('❄️')
        ? '#66c8ff'
        : lbl.includes('⚡')
          ? '#ffd54f'
          : lbl.includes('🌿')
            ? '#72cb50'
            : '#ff6e30';
      starsRef.current.push({
        x: enemyX,
        y: enemyY - 6,
        radius: 68 + (heroGrade - 1) * 6,
        points: 8,
        color: pal.main,
        secondaryColor: secColor,
        life: 0,
        delay: (0.16 + releaseBeat) * spdScale,
        maxLife: 0.52 * spdScale,
      });
      spawnRing(enemyX, enemyY, 96, 0.48, 4.2, pal.main, (0.15 + releaseBeat) * spdScale);
      spawnRing(enemyX, enemyY, 74, 0.40, 3.4, secColor, (0.20 + releaseBeat) * spdScale);
    }

    spawnKeystoneAndStriker();

    if (vfx.caster === 'striker') {
      return;
    }

    // 3. Tier-5 Manual Origin Multi-Hit Mythic Domain Choreography (ZERO hero face cut-in!)
    if (tier >= 5 && vfx.caster === 'hero') {
      const hitIdx = vfx.originHitIndex ?? 1;
      const isFin = Boolean(vfx.isOriginFinisher);
      const angleSpread =
        ((hitIdx % 3) - 1) * 30 + (isFin ? 0 : hitIdx % 2 === 0 ? 16 : -16);
      const skyStartX =
        vfx.element === 'lightning'
          ? w * 0.40 + (hitIdx - 1) * 24
          : Math.max(w * 0.32, Math.min(w * 0.94, enemyX + angleSpread));

      // Upper-sky celestial gate sigil
      spawnSigil(
        skyStartX,
        26,
        (isFin ? 62 : 40) + (heroGrade - 1) * 4,
        0.34,
        5,
        isFin ? 0.65 : 0.4,
        '#ffe28a',
        pal.core,
        profile.sigilRings,
        true
      );

      if (vfx.element === 'lightning') {
        const boltCount = isFin ? Math.min(3, 1 + Math.floor(heroGrade / 2)) : 1;
        for (let bIdx = 0; bIdx < boltCount; bIdx += 1) {
          boltsRef.current.push({
            sx: skyStartX + (bIdx - (boltCount - 1) * 0.5) * 26,
            sy: -8,
            tx: enemyX + (isFin ? 0 : ((hitIdx % 3) - 1) * 9),
            ty: enemyY + 4,
            color: bIdx % 2 === 1 ? '#80d8ff' : '#ffd54f',
            coreColor: '#ffffff',
            width: isFin ? 9 : 5.5 + (heroGrade - 1) * 0.8,
            branches: (isFin ? 5 : 3) + (heroGrade - 1),
            life: 0,
            delay: bIdx * 0.04 * spdScale,
            maxLife: isFin ? 0.52 : 0.34,
            seed: hitIdx * 2.37 + bIdx * 1.9,
          });
        }
      } else {
        beamsRef.current.push({
          element: vfx.element,
          sx: skyStartX,
          sy: -12,
          tx: enemyX + (isFin ? 0 : ((hitIdx % 3) - 1) * 8),
          ty: enemyY + 6,
          width: (isFin ? 52 : 28) * (1 + (heroGrade - 1) * 0.1),
          life: 0,
          delay: 0,
          maxLife: isFin ? 0.58 : 0.36,
          isFinisher: isFin,
          kind: vfx.element === 'fire' && isFin ? 'supernova' : 'pillar',
          seed: hitIdx * 1.71,
        });
      }

      if (vfx.element === 'ice') {
        const spireCount = isFin ? 1 + Math.floor(heroGrade / 2) : 1;
        for (let sIdx = 0; sIdx < spireCount; sIdx += 1) {
          const ox = spireCount === 1 ? ((hitIdx % 3) - 1) * 20 : (sIdx - (spireCount - 1) * 0.5) * 26;
          spiresRef.current.push({
            x: enemyX + ox,
            y: enemyFootY + 2,
            width: isFin ? 42 : 26,
            height: (isFin ? 112 : 76) + (heroGrade - 1) * 6,
            tilt: ox * -0.007,
            kind: 'ice',
            color: pal.main,
            coreColor: pal.core,
            life: 0,
            delay: 0.04 + sIdx * 0.03,
            maxLife: isFin ? 0.62 : 0.42,
          });
        }
      } else if (vfx.element === 'earth' && (hitIdx === 1 || isFin)) {
        spiresRef.current.push({
          x: enemyX,
          y: enemyFootY + 4,
          width: (isFin ? 74 : 52) + (heroGrade - 1) * 6,
          height: (isFin ? 132 : 98) + (heroGrade - 1) * 6,
          tilt: 0,
          kind: 'worldtree',
          color: pal.main,
          coreColor: '#fff3b0',
          life: 0,
          delay: 0,
          maxLife: isFin ? 0.78 : 0.5,
        });
      }

      spawnBonusHomingBolts(bonusProj);
      spawnBurst(
        enemyX,
        enemyY - 4,
        (isFin ? 48 : 24) + (heroGrade - 1) * 6,
        isFin ? 168 : 112,
        isFin ? 'prism' : vfx.element === 'ice' ? 'shard' : 'dot',
        true
      );
      if (isFin) {
        starsRef.current.push({
          x: enemyX,
          y: enemyY - 8,
          radius: 92 + (heroGrade - 1) * 6,
          points: 8,
          color: '#fff8d6',
          secondaryColor: pal.main,
          life: 0,
          delay: 0,
          maxLife: 0.62,
        });
        spawnRing(enemyX, enemyY, 148, 0.64, 5.8, '#fff0a6');
        spawnRing(enemyX, enemyY, 106, 0.50, 4.4, pal.main, 0.05);
        spawnRing(enemyX, enemyFootY, 118, 0.58, 3.8, '#ffe28a', 0.02, 0.32);
      } else {
        spawnRing(enemyX, enemyY, 88, 0.38, 3.8, '#ffe899');
        spawnRing(enemyX, enemyY, 52, 0.28, 2.8, pal.core);
      }
      return;
    }

    // 4. Companion Pet & Enemy Attacks
    if (vfx.style === 'pet_orb') {
      const ox = vfx.caster === 'subPet' ? subPetX : petX;
      const oy = vfx.caster === 'subPet' ? subPetY : petY;
      orbsRef.current.push({
        x: ox,
        y: oy - 6,
        sx: ox,
        sy: oy - 6,
        tx: enemyX,
        ty: enemyY,
        arcHeight: 22,
        t: 0,
        delay: PET_RELEASE_DELAY_SEC * spdScale,
        duration: 0.28 * spdScale,
        color: pal.main,
        coreColor: pal.core,
        element: vfx.element,
        radius: vfx.caster === 'subPet' ? 11 : 13,
        style: 'orb',
        ...createTrailFields(),
        burstCount: 18,
        burstDone: false,
        allyProjectileKind: vfx.caster === 'pet' || vfx.caster === 'subPet' ? 'pet' : undefined,
      });
      return;
    }

    if (vfx.style === 'enemy_bolt') {
      if (vfx.caster === 'enemy' && vfx.bossMonsterId) {
        const bossCtx: BossVfxSpawnContext = {
          w,
          h,
          enemyX,
          enemyY,
          enemyFootY,
          heroCenterX,
          heroCenterY,
          heroFootY,
          spdScale,
          spawnOrb: (opts) => {
            orbsRef.current.push({
              x: opts.sx,
              y: opts.sy,
              sx: opts.sx,
              sy: opts.sy,
              tx: opts.tx,
              ty: opts.ty,
              arcHeight: opts.arcHeight,
              t: 0,
              delay: opts.delay,
              duration: opts.projectileSprite ? Math.max(0.28, opts.duration) : opts.duration,
              color: opts.color,
              coreColor: opts.coreColor,
              element: opts.element,
              radius: opts.radius,
              style: opts.style,
              ...createTrailFields(),
              burstCount: opts.burstCount,
              burstDone: false,
              projectileSprite: opts.projectileSprite,
              spinSpeed: opts.spinSpeed,
              shieldBlocked: opts.shieldBlocked ?? vfx.shieldBlocked,
              isBossRank: vfx.bossSkillRank,
            });
          },
          spawnRing,
          spawnSigil: (cx, cy, radius, squashY, sigilTier, maxLife, color, coreColor) => {
            const bossRings = Math.max(1, Math.min(4, sigilTier)) as 1 | 2 | 3 | 4;
            spawnSigil(
              cx,
              cy,
              radius,
              squashY,
              sigilTier,
              maxLife,
              color,
              coreColor,
              bossRings,
              sigilTier >= 3
            );
          },
          spawnBolt: (opts) => {
            boltsRef.current.push({
              sx: opts.sx,
              sy: opts.sy,
              mx: opts.mx,
              my: opts.my,
              tx: opts.tx,
              ty: opts.ty,
              color: opts.color,
              coreColor: opts.coreColor,
              width: opts.width,
              branches: opts.branches,
              life: 0,
              delay: opts.delay,
              maxLife: opts.maxLife,
              seed: vfx.id * 1.37 + boltsRef.current.length * 0.73,
            });
          },
          spawnBeam: (opts) => {
            beamsRef.current.push({
              element: opts.element,
              sx: opts.sx,
              sy: opts.sy,
              tx: opts.tx,
              ty: opts.ty,
              width: opts.width,
              life: 0,
              delay: opts.delay,
              maxLife: opts.maxLife,
              isFinisher: opts.isFinisher,
              kind: opts.kind,
              seed: vfx.id * 1.19 + beamsRef.current.length * 0.87,
            });
          },
          spawnSpire: (opts) => {
            spiresRef.current.push({
              x: opts.x,
              y: opts.y,
              width: opts.width,
              height: opts.height,
              tilt: opts.tilt,
              kind: opts.kind,
              color: opts.color,
              coreColor: opts.coreColor,
              life: 0,
              delay: opts.delay,
              maxLife: opts.maxLife,
            });
          },
          spawnStar: (cx, cy, radius, points, color, secondaryColor, delay = 0, maxLife = 0.42) => {
            starsRef.current.push({
              x: cx,
              y: cy,
              radius,
              points,
              color,
              secondaryColor,
              life: 0,
              delay,
              maxLife,
            });
          },
          spawnBurst: (cx, cy, count, speed, shape) => {
            spawnBurst(cx, cy, count, speed, shape);
          },
          pushOverlay: (effect) => {
            pushBossOverlayBounded(bossOverlaysRef.current, bossOverlayOverwriteIdxRef, effect);
          },
        };
        const mod = getLoadedBossVfxSync();
        if (mod) {
          mod.spawnBossAttackChoreography(vfx, bossCtx);
        } else {
          void loadBossVfxChoreography()
            .then((loaded) => loaded.spawnBossAttackChoreography(vfx, bossCtx))
            .catch(() => undefined);
        }
        return;
      }

      orbsRef.current.push({
        x: enemyX,
        y: enemyY,
        sx: enemyX,
        sy: enemyY,
        tx: heroCenterX,
        ty: heroCenterY,
        arcHeight: 18,
        t: 0,
        delay: 0,
        duration: 0.24 * spdScale,
        color: pal.main,
        coreColor: pal.core,
        element: vfx.element,
        radius: tier >= 3 ? 24 : tier >= 2 ? 19 : 13,
        style: tier >= 2 ? 'lance' : 'orb',
        ...createTrailFields(),
        burstCount: tier >= 3 ? 34 : 18,
        burstDone: false,
      });
      if (tier >= 2) {
        spawnRing(heroCenterX, heroCenterY, tier >= 3 ? 82 : 60, 0.44, 3.6, pal.main, 0.2 * spdScale);
      }
      return;
    }

    // 5. Defensive / Support Wards (Shield, Heal, Haste) — scale hex rings/columns with heroGrade!
    if (
      vfx.style === 'shield_aura' ||
      vfx.style === 'heal_aura' ||
      vfx.style === 'buff_aura'
    ) {
      const tx = vfx.target === 'enemy' ? enemyX : heroCenterX;
      const ty = vfx.target === 'enemy' ? enemyY : heroCenterY;
      const kind: HeroWardEffect['kind'] =
        vfx.style === 'shield_aura'
          ? 'shield'
          : vfx.style === 'heal_aura'
            ? 'heal'
            : 'haste';
      wardsRef.current.push({
        x: tx,
        y: ty,
        kind,
        ringCount: profile.beamOrSpireCount,
        color: pal.main,
        coreColor: pal.core,
        life: 0,
        maxLife: (0.76 + (heroGrade - 1) * 0.08) * spdScale,
      });
      if (heroGrade >= 2) {
        spawnRing(
          tx,
          ty,
          56 + heroGrade * 12,
          0.48,
          2.8 + heroGrade * 0.4,
          heroGrade >= 3 ? '#ffd978' : pal.core,
          0.08 * spdScale
        );
      }
      spawnBurst(
        tx,
        ty + 10,
        18 + (heroGrade - 1) * 8,
        54 + (heroGrade - 1) * 10,
        kind === 'heal' ? 'leaf' : kind === 'shield' ? 'shard' : 'dot'
      );
      return;
    }

    // 6. Dedicated 32-Spell Attack Choreography by spellId & Element!
    const spawnLifestealReturn = (delaySec: number) => {
      const wispCount = 2 + Math.floor(heroGrade / 2);
      for (let wIdx = 0; wIdx < wispCount; wIdx += 1) {
        orbsRef.current.push({
          x: enemyX,
          y: enemyY,
          sx: enemyX,
          sy: enemyY,
          tx: heroCenterX,
          ty: heroCenterY,
          arcHeight: (wIdx % 2 === 0 ? -1 : 1) * (24 + Math.floor(wIdx / 2) * 14),
          t: 0,
          delay: (delaySec + wIdx * 0.06) * spdScale,
          duration: 0.28 * spdScale,
          color: '#72cb50',
          coreColor: '#fff6b8',
          element: 'earth',
          radius: 9 * (1 + (heroGrade - 1) * 0.08),
          style: 'wisp',
          ...createTrailFields(),
          burstCount: 8,
          burstDone: false,
        });
      }
    };

    switch (spellId) {
      // ===== 🔥 FIRE SPELLS =====
      case 'fire_arrow': {
        orbsRef.current.push({
          x: heroStaffX,
          y: heroStaffY,
          sx: heroStaffX,
          sy: heroStaffY,
          tx: enemyX,
          ty: enemyY - 4,
          arcHeight: 6,
          t: 0,
          delay: releaseBeat * spdScale,
          duration: 0.17 * spdScale,
          color: pal.main,
          coreColor: pal.core,
          element: 'fire',
          radius: 18 * projScale,
          style: 'lance',
          ...createTrailFields(),
          burstCount: Math.round(20 * lvMult),
          burstDone: false,
        });
        spawnEscortBolts('lance', 8, 0.17, 0.01, 15, heroStaffX, heroStaffY, enemyX, enemyY - 4, extraEscorts);
        spawnRing(enemyX, enemyY - 4, 62 + (heroGrade - 1) * 10, 0.36, 3.0, pal.core, (0.16 + releaseBeat) * spdScale);
        spawnGradeImpactPolish(0.17);
        break;
      }
      case 'fire_phoenix': {
        // Twin sweeping flaming phoenix wing arcs converging onto enemy!
        [-34, 28].forEach((arc, idx) => {
          orbsRef.current.push({
            x: heroStaffX,
            y: heroStaffY,
            sx: heroStaffX,
            sy: heroStaffY,
            tx: enemyX,
            ty: enemyY - 6,
            arcHeight: arc,
            t: 0,
            delay: (idx * 0.03 + releaseBeat) * spdScale,
            duration: 0.24 * spdScale,
            color: '#ff6e30',
            coreColor: '#fff3b0',
            element: 'fire',
            radius: 22 * projScale,
            style: 'wing',
            ...createTrailFields(),
            burstCount: Math.round(18 * lvMult),
            burstDone: false,
          });
        });
        spawnEscortBolts('wing', 0, 0.22, 0.04, 16, heroStaffX, heroStaffY, enemyX, enemyY - 6, extraEscorts);
        if (heroGrade >= 4) {
          beamsRef.current.push({
            element: 'fire',
            sx: enemyX,
            sy: enemyFootY + 4,
            tx: enemyX,
            ty: enemyY - 88,
            width: 34,
            life: 0,
            delay: (0.20 + releaseBeat) * spdScale,
            maxLife: 0.48 * spdScale,
            isFinisher: true,
            kind: 'pillar',
            seed: vfx.id * 2.1,
          });
        }
        spawnRing(enemyX, enemyY - 6, 86 + (heroGrade - 1) * 12, 0.46, 3.8, '#ffb347', (0.22 + releaseBeat) * spdScale);
        spawnGradeImpactPolish(0.22, heroGrade >= 4);
        break;
      }
      case 'fire_tempest': {
        // Tier-2 Spiraling Flame Vortex Columns (scales 2 -> 3 -> 4 -> 5!)
        const count = profile.beamOrSpireCount;
        for (let idx = 0; idx < count; idx += 1) {
          const offset = (idx - (count - 1) * 0.5) * 14;
          beamsRef.current.push({
            element: 'fire',
            sx: enemyX + offset,
            sy: enemyFootY + 6,
            tx: enemyX - offset * 0.65,
            ty: enemyY - 78 - (idx % 2) * 14,
            width: 34 * (1 + (heroGrade - 1) * 0.08),
            life: 0,
            delay: (idx * 0.075 + releaseBeat) * spdScale,
            maxLife: 0.48 * spdScale,
            isFinisher: idx === count - 1,
            kind: 'vortex',
            seed: idx * 3.1 + 1,
          });
        }
        spawnSigil(enemyX, enemyFootY, 54 + (heroGrade - 1) * 8, 0.32, Math.max(2, heroGrade), 0.56, '#ff7033', '#ffe082', profile.sigilRings, heroGrade >= 3, false, releaseBeat);
        spawnBurst(enemyX, enemyY, Math.round(28 * lvMult), 108, 'dot', true, releaseBeat * spdScale);
        spawnBonusHomingBolts(bonusProj);
        spawnGradeImpactPolish(0.14);
        break;
      }
      case 'fire_meteor_strike': {
        // Tier-3 Blazing Sky Meteors crashing diagonally from upper-left astral portal (2 -> 3 -> 4 -> 5!)
        const count = profile.beamOrSpireCount;
        spawnSigil(w * 0.36, 26, 48 + (heroGrade - 1) * 8, 0.36, Math.max(3, heroGrade), 0.64, '#ffb347', '#fff5c8', profile.sigilRings, heroGrade >= 3, false, releaseBeat);
        for (let idx = 0; idx < count; idx += 1) {
          const d = idx * 0.095;
          const spread = (idx - (count - 1) * 0.5) * 18;
          beamsRef.current.push({
            element: 'fire',
            sx: w * 0.30 + idx * 18,
            sy: 18,
            tx: enemyX + spread * 0.55,
            ty: enemyY + 6,
            width: (idx === count - 1 ? 38 : 30) * (1 + (heroGrade - 1) * 0.08),
            life: 0,
            delay: (d + releaseBeat) * spdScale,
            maxLife: 0.42 * spdScale,
            isFinisher: idx === count - 1,
            kind: 'meteor',
            seed: idx * 2.7,
          });
          spawnRing(
            enemyX + spread * 0.3,
            enemyFootY,
            88 + idx * 14,
            0.48,
            4.0,
            idx === count - 1 ? '#ffe082' : '#ff6e30',
            (d + 0.16 + releaseBeat) * spdScale,
            0.34
          );
        }
        spawnBurst(enemyX, enemyY, Math.round(36 * lvMult), 132, 'shard', true, releaseBeat * spdScale);
        spawnBonusHomingBolts(bonusProj);
        spawnGradeImpactPolish(0.20);
        break;
      }
      case 'fire_crimson_supernova': {
        // Tier-4 Imploding Dark-Sun & Solar Corona Supernova (scales with heroGrade!)
        beamsRef.current.push({
          element: 'fire',
          sx: enemyX,
          sy: enemyY - 18,
          tx: enemyX,
          ty: enemyY - 18,
          width: 68 * (1 + (heroGrade - 1) * 0.10),
          life: 0,
          delay: releaseBeat * spdScale,
          maxLife: 0.68 * spdScale,
          isFinisher: true,
          kind: 'supernova',
          seed: 4.2,
        });
        const extraFlares = Math.max(0, profile.beamOrSpireCount - 1);
        for (let fIdx = 0; fIdx < extraFlares; fIdx += 1) {
          const ox = (fIdx - (extraFlares - 1) * 0.5) * 28;
          beamsRef.current.push({
            element: 'fire',
            sx: enemyX + ox * 0.85,
            sy: -10,
            tx: enemyX + ox * 0.35,
            ty: enemyY - 8,
            width: 24 + (heroGrade - 1) * 3,
            life: 0,
            delay: (0.08 + fIdx * 0.06 + releaseBeat) * spdScale,
            maxLife: 0.44 * spdScale,
            isFinisher: false,
            kind: 'meteor',
            seed: fIdx * 3.3 + 4,
          });
        }
        spawnSigil(enemyX, enemyFootY, 76 + (heroGrade - 1) * 8, 0.32, 4, 0.72, '#ff5722', '#fff3b0', profile.sigilRings, heroGrade >= 3, false, releaseBeat);
        [0.08, 0.2, 0.32].forEach((d, idx) => {
          spawnRing(
            enemyX,
            enemyY - 14,
            78 + idx * 26 + (heroGrade - 1) * 8,
            0.46,
            4.6 - idx * 0.6,
            idx === 2 ? '#fff3b0' : '#ff6e30',
            (d + releaseBeat) * spdScale
          );
        });
        spawnBurst(enemyX, enemyY - 10, 44 + (heroGrade - 1) * 6, 152, 'prism', true, releaseBeat * spdScale);
        spawnBonusHomingBolts(bonusProj);
        spawnGradeImpactPolish(0.22);
        break;
      }

      // ===== ❄️ ICE SPELLS =====
      case 'ice_shard': {
        orbsRef.current.push({
          x: heroStaffX,
          y: heroStaffY,
          sx: heroStaffX,
          sy: heroStaffY,
          tx: enemyX,
          ty: enemyY - 2,
          arcHeight: 8,
          t: 0,
          delay: releaseBeat * spdScale,
          duration: 0.18 * spdScale,
          color: pal.main,
          coreColor: '#ffffff',
          element: 'ice',
          radius: 17 * projScale,
          style: 'lance',
          ...createTrailFields(),
          burstCount: Math.round(18 * lvMult),
          burstDone: false,
        });
        spawnEscortBolts('lance', 10, 0.18, 0.015, 14, heroStaffX, heroStaffY, enemyX, enemyY - 2, extraEscorts);
        spawnGradeImpactPolish(0.18);
        break;
      }
      case 'ice_nova': {
        spawnSigil(enemyX, enemyFootY, 52 + (heroGrade - 1) * 8, 0.33, Math.max(2, heroGrade), 0.52, '#81d4fa', '#ffffff', profile.sigilRings, heroGrade >= 3, false, releaseBeat);
        const spireCount = profile.beamOrSpireCount;
        for (let sIdx = 0; sIdx < spireCount; sIdx += 1) {
          const ox = (sIdx - (spireCount - 1) * 0.5) * 20;
          spiresRef.current.push({
            x: enemyX + ox,
            y: enemyFootY + 3,
            width: 16 + (heroGrade - 1) * 3,
            height: 44 + (heroGrade - 1) * 12 + (sIdx % 2) * 10,
            tilt: ox * -0.01,
            kind: 'ice',
            color: '#81d4fa',
            coreColor: '#ffffff',
            life: 0,
            delay: (sIdx * 0.035 + releaseBeat) * spdScale,
            maxLife: 0.48 * spdScale,
          });
        }
        starsRef.current.push({
          x: enemyX,
          y: enemyY,
          radius: 56 + (heroGrade - 1) * 8,
          points: 8,
          color: '#b3e5fc',
          secondaryColor: '#ffffff',
          life: 0,
          delay: (0.05 + releaseBeat) * spdScale,
          maxLife: 0.42 * spdScale,
        });
        spawnBurst(enemyX, enemyY, Math.round(24 * lvMult), 96, 'shard', true, releaseBeat * spdScale);
        spawnRing(enemyX, enemyY, 68 + (heroGrade - 1) * 10, 0.4, 3.2, '#b3e5fc', releaseBeat * spdScale);
        spawnBonusHomingBolts(bonusProj);
        spawnGradeImpactPolish(0.10);
        break;
      }
      case 'ice_blizzard': {
        // Sweeping diagonal frost-storm lances across the right battlefield (3 + (g-1) + bonusProj!)
        const count = profile.projectileCount;
        for (let bIdx = 0; bIdx < count; bIdx += 1) {
          const spread = (bIdx - (count - 1) * 0.5) * 15;
          orbsRef.current.push({
            x: w * 0.44 + (bIdx % 4) * 18,
            y: 16,
            sx: w * 0.44 + (bIdx % 4) * 18,
            sy: 16,
            tx: enemyX + spread,
            ty: enemyFootY - 6,
            arcHeight: -10 + (bIdx % 2) * 6,
            t: 0,
            delay: (bIdx * 0.045 + releaseBeat) * spdScale,
            duration: 0.22 * spdScale,
            color: '#81d4fa',
            coreColor: '#ffffff',
            element: 'ice',
            radius: 16 * Math.min(1.3, projScale * 0.94),
            style: 'lance',
            ...createTrailFields(),
            burstCount: 12,
            burstDone: false,
          });
        }
        for (let sIdx = 0; sIdx < profile.beamOrSpireCount; sIdx += 1) {
          const ox = (sIdx - (profile.beamOrSpireCount - 1) * 0.5) * 28;
          spiresRef.current.push({
            x: enemyX + ox,
            y: enemyFootY + 3,
            width: 24,
            height: 68 + sIdx * 10,
            tilt: ox * -0.008,
            kind: 'ice',
            color: '#66c8ff',
            coreColor: '#ffffff',
            life: 0,
            delay: (0.14 + sIdx * 0.04 + releaseBeat) * spdScale,
            maxLife: 0.50 * spdScale,
          });
        }
        spawnSigil(enemyX, enemyFootY, 56 + (heroGrade - 1) * 8, 0.32, Math.max(2, heroGrade), 0.58, '#66c8ff', '#ffffff', profile.sigilRings, heroGrade >= 3, false, releaseBeat);
        spawnGradeImpactPolish(0.20);
        break;
      }
      case 'ice_glacier_fang': {
        // Tier-2 Sequential Jagged Translucent Glacier Spires erupting left -> right (3 -> 4 -> 5 -> 7!)
        const count = profile.beamOrSpireCount;
        for (let sIdx = 0; sIdx < count; sIdx += 1) {
          const frac = count === 1 ? 1 : sIdx / (count - 1);
          spiresRef.current.push({
            x: w * 0.48 + frac * (enemyX - w * 0.45 + 20),
            y: enemyFootY + 3,
            width: 18 + frac * 18,
            height: 44 + frac * 54 + (heroGrade - 1) * 6,
            tilt: 0.14 - frac * 0.2,
            kind: 'ice',
            color: '#66c8ff',
            coreColor: '#f2fcff',
            life: 0,
            delay: (sIdx * 0.038 + releaseBeat) * spdScale,
            maxLife: 0.54 * spdScale,
          });
        }
        spawnRing(enemyX, enemyFootY, 82 + (heroGrade - 1) * 10, 0.46, 3.6, '#b3e5fc', (0.14 + releaseBeat) * spdScale, 0.33);
        spawnBurst(enemyX, enemyY, Math.round(28 * lvMult), 108, 'shard', true, releaseBeat * spdScale);
        spawnBonusHomingBolts(bonusProj);
        spawnGradeImpactPolish(0.18);
        break;
      }
      case 'ice_absolute_zero': {
        // Tier-3 Grand Cathedral Snowflake Seal + Towering Glacier Spires (3 -> 4 -> 5 -> 7!)
        const count = profile.beamOrSpireCount;
        spawnSigil(enemyX, enemyFootY, 74 + (heroGrade - 1) * 8, 0.32, Math.max(3, heroGrade), 0.68, '#81d4fa', '#ffffff', profile.sigilRings, heroGrade >= 3, false, releaseBeat);
        for (let idx = 0; idx < count; idx += 1) {
          const frac = count === 1 ? 0 : idx - (count - 1) * 0.5;
          const ox = frac * (count >= 6 ? 15 : 21);
          const isCenter = Math.abs(frac) < 0.6;
          spiresRef.current.push({
            x: enemyX + ox,
            y: enemyFootY + 4,
            width: isCenter ? 38 : 24,
            height: (isCenter ? 108 : 74) + (heroGrade - 1) * 7,
            tilt: ox * -0.008,
            kind: 'ice',
            color: '#4fc3f7',
            coreColor: '#ffffff',
            life: 0,
            delay: (idx * 0.032 + releaseBeat) * spdScale,
            maxLife: 0.62 * spdScale,
          });
        }
        starsRef.current.push({
          x: enemyX,
          y: enemyY - 12,
          radius: 76 + (heroGrade - 1) * 8,
          points: 8,
          color: '#ffffff',
          secondaryColor: '#66c8ff',
          life: 0,
          delay: (0.08 + releaseBeat) * spdScale,
          maxLife: 0.54 * spdScale,
        });
        spawnRing(enemyX, enemyY - 6, 104 + (heroGrade - 1) * 10, 0.52, 4.4, '#e1f5fe', (0.06 + releaseBeat) * spdScale);
        spawnBurst(enemyX, enemyY, 38 + (heroGrade - 1) * 6, 128, 'prism', true, releaseBeat * spdScale);
        spawnBonusHomingBolts(bonusProj);
        spawnGradeImpactPolish(0.16);
        break;
      }
      case 'ice_eternal_blizzard_core': {
        // Tier-4 4 Orbiting Cryo-Prism Nodes firing converging glacier lances + scaled glacier spires!
        const offsets = [
          [-56, -54],
          [56, -50],
          [-60, 18],
          [58, 20],
        ];
        offsets.forEach(([ox, oy], idx) => {
          const sx = Math.min(w - 16, Math.max(16, enemyX + ox));
          const sy = Math.max(22, enemyY + oy);
          spawnSigil(sx, sy, 16 + (heroGrade - 1) * 2, 0.85, 2, 0.36, '#b3e5fc', '#ffffff', Math.min(2, profile.sigilRings) as 1 | 2, false, false, releaseBeat);
          orbsRef.current.push({
            x: sx,
            y: sy,
            sx,
            sy,
            tx: enemyX,
            ty: enemyY - 4,
            arcHeight: 0,
            t: 0,
            delay: (idx * 0.055 + releaseBeat) * spdScale,
            duration: 0.16 * spdScale,
            color: '#66c8ff',
            coreColor: '#ffffff',
            element: 'ice',
            radius: 16 * Math.min(1.25, projScale * 0.9),
            style: 'lance',
            ...createTrailFields(),
            burstCount: 12,
            burstDone: false,
          });
        });
        const spireCount = profile.beamOrSpireCount;
        for (let sIdx = 0; sIdx < spireCount; sIdx += 1) {
          const ox = (sIdx - (spireCount - 1) * 0.5) * 18;
          spiresRef.current.push({
            x: enemyX + ox,
            y: enemyFootY + 4,
            width: Math.abs(ox) < 4 ? 44 : 26,
            height: (Math.abs(ox) < 4 ? 116 : 82) + (heroGrade - 1) * 5,
            tilt: ox * -0.008,
            kind: 'ice',
            color: '#66c8ff',
            coreColor: '#ffffff',
            life: 0,
            delay: (0.20 + sIdx * 0.03 + releaseBeat) * spdScale,
            maxLife: 0.56 * spdScale,
          });
        }
        spawnRing(enemyX, enemyY - 4, 114 + (heroGrade - 1) * 10, 0.54, 4.6, '#ffffff', (0.22 + releaseBeat) * spdScale);
        spawnBurst(enemyX, enemyY - 4, 42 + (heroGrade - 1) * 6, 142, 'prism', true, releaseBeat * spdScale);
        spawnBonusHomingBolts(bonusProj);
        spawnGradeImpactPolish(0.22);
        break;
      }

      // ===== 🌿 EARTH SPELLS =====
      case 'earth_boulder': {
        orbsRef.current.push({
          x: heroStaffX,
          y: heroStaffY,
          sx: heroStaffX,
          sy: heroStaffY,
          tx: enemyX,
          ty: enemyY,
          arcHeight: 46,
          t: 0,
          delay: releaseBeat * spdScale,
          duration: 0.25 * spdScale,
          color: '#8bc34a',
          coreColor: '#f4ffd8',
          element: 'earth',
          radius: 19 * projScale,
          style: 'boulder',
          ...createTrailFields(),
          burstCount: Math.round(20 * lvMult),
          burstDone: false,
        });
        spawnEscortBolts('boulder', 38, 0.25, 0.02, 14, heroStaffX, heroStaffY, enemyX, enemyY, extraEscorts);
        spawnRing(enemyX, enemyFootY, 64 + (heroGrade - 1) * 10, 0.38, 3.2, '#a5d6a7', (0.24 + releaseBeat) * spdScale, 0.34);
        spawnGradeImpactPolish(0.24);
        break;
      }
      case 'earth_vine': {
        const count = profile.beamOrSpireCount;
        for (let idx = 0; idx < count; idx += 1) {
          const frac = idx - (count - 1) * 0.5;
          spiresRef.current.push({
            x: enemyX + frac * 14,
            y: enemyFootY + 3,
            width: 16 + (heroGrade - 1) * 2,
            height: 68 + (Math.abs(frac) < 0.6 ? 16 : 0) + (heroGrade - 1) * 6,
            tilt: frac * 0.14,
            kind: 'thorn',
            color: '#66bb6a',
            coreColor: '#e6ee9c',
            life: 0,
            delay: (idx * 0.036 + releaseBeat) * spdScale,
            maxLife: 0.48 * spdScale,
          });
        }
        spawnBurst(enemyX, enemyY, 20 + (heroGrade - 1) * 5, 78, 'leaf', false, releaseBeat * spdScale);
        spawnBonusHomingBolts(bonusProj);
        spawnGradeImpactPolish(0.14);
        break;
      }
      case 'earth_poison': {
        spawnSigil(enemyX, enemyFootY, 54 + (heroGrade - 1) * 8, 0.32, Math.max(2, heroGrade), 0.56, '#9ccc65', '#e1bee7', profile.sigilRings, heroGrade >= 3, false, releaseBeat);
        const count = profile.beamOrSpireCount;
        for (let rIdx = 0; rIdx < count; rIdx += 1) {
          spawnRing(
            enemyX + (rIdx - (count - 1) * 0.5) * 10,
            enemyY + (rIdx % 2 === 0 ? -4 : 6),
            62 + rIdx * 14,
            0.46,
            3.4 - rIdx * 0.3,
            rIdx % 2 === 0 ? '#aed581' : '#ce93d8',
            (rIdx * 0.055 + releaseBeat) * spdScale
          );
        }
        spawnBurst(enemyX, enemyY, 30 + (heroGrade - 1) * 8, 82, 'dot', false, releaseBeat * spdScale);
        spawnBonusHomingBolts(bonusProj);
        spawnGradeImpactPolish(0.12);
        break;
      }
      case 'earth_briar_burst': {
        // Tier-2 Multi-thorn Briar Eruption (4 -> 5 -> 6 -> 7!) + Lifesteal Return Wisps!
        const count = profile.beamOrSpireCount;
        for (let idx = 0; idx < count; idx += 1) {
          const frac = idx - (count - 1) * 0.5;
          spiresRef.current.push({
            x: enemyX + frac * (count >= 6 ? 12 : 15),
            y: enemyFootY + 4,
            width: 20 + (heroGrade - 1) * 2,
            height: 76 + (idx % 2) * 18 + (heroGrade - 1) * 5,
            tilt: frac * 0.12,
            kind: 'thorn',
            color: '#558b2f',
            coreColor: '#dce775',
            life: 0,
            delay: (idx * 0.032 + releaseBeat) * spdScale,
            maxLife: 0.54 * spdScale,
          });
        }
        spawnRing(enemyX, enemyFootY, 84 + (heroGrade - 1) * 10, 0.46, 3.8, '#81c784', (0.08 + releaseBeat) * spdScale, 0.34);
        spawnBurst(enemyX, enemyY, 28 + (heroGrade - 1) * 6, 102, 'leaf', true, releaseBeat * spdScale);
        spawnLifestealReturn(0.18 + releaseBeat);
        spawnBonusHomingBolts(bonusProj);
        spawnGradeImpactPolish(0.16);
        break;
      }
      case 'earth_gaia_wrath': {
        // Tier-3 Towering Rune Stone Monoliths (3 -> 4 -> 5 -> 7!) + Tectonic Shockwave + Lifesteal!
        const count = profile.beamOrSpireCount;
        spawnSigil(enemyX, enemyFootY, 74 + (heroGrade - 1) * 8, 0.32, Math.max(3, heroGrade), 0.68, '#dce775', '#f4ffd8', profile.sigilRings, heroGrade >= 3, false, releaseBeat);
        for (let idx = 0; idx < count; idx += 1) {
          const frac = idx - (count - 1) * 0.5;
          const isCenter = Math.abs(frac) < 0.6;
          spiresRef.current.push({
            x: enemyX + frac * (count >= 6 ? 14 : 21),
            y: enemyFootY + 5,
            width: isCenter ? 36 : 24,
            height: (isCenter ? 106 : 78) + (heroGrade - 1) * 6,
            tilt: frac * 0.06,
            kind: 'monolith',
            color: '#7cb342',
            coreColor: '#fff59d',
            life: 0,
            delay: (idx * 0.038 + releaseBeat) * spdScale,
            maxLife: 0.62 * spdScale,
          });
        }
        spawnRing(enemyX, enemyFootY, 106 + (heroGrade - 1) * 10, 0.52, 4.4, '#dce775', (0.1 + releaseBeat) * spdScale, 0.34);
        spawnBurst(enemyX, enemyY, 36 + (heroGrade - 1) * 6, 122, 'shard', true, releaseBeat * spdScale);
        spawnLifestealReturn(0.22 + releaseBeat);
        spawnBonusHomingBolts(bonusProj);
        spawnGradeImpactPolish(0.16);
        break;
      }
      case 'earth_avalon_sanctuary': {
        // Tier-4 Luminous World-Tree Canopy + Golden Sanctuary Light Pillars & Fireflies!
        spawnSigil(enemyX, enemyFootY, 82 + (heroGrade - 1) * 8, 0.32, 4, 0.78, '#aed581', '#fff8c4', profile.sigilRings, heroGrade >= 3, false, releaseBeat);
        spiresRef.current.push({
          x: enemyX,
          y: enemyFootY + 4,
          width: 66 + (heroGrade - 1) * 6,
          height: 126 + (heroGrade - 1) * 6,
          tilt: 0,
          kind: 'worldtree',
          color: '#72cb50',
          coreColor: '#fff59d',
          life: 0,
          delay: releaseBeat * spdScale,
          maxLife: 0.76 * spdScale,
        });
        const extraPillars = Math.max(0, profile.beamOrSpireCount - 1);
        for (let pIdx = 0; pIdx < extraPillars; pIdx += 1) {
          const ox = (pIdx - (extraPillars - 1) * 0.5) * 26;
          beamsRef.current.push({
            element: 'earth',
            sx: enemyX + ox,
            sy: enemyFootY + 4,
            tx: enemyX + ox,
            ty: enemyY - 92,
            width: 14,
            life: 0,
            delay: (0.06 + pIdx * 0.045 + releaseBeat) * spdScale,
            maxLife: 0.52 * spdScale,
            isFinisher: false,
            kind: 'pillar',
            seed: pIdx * 2.1 + 5,
          });
        }
        spawnRing(enemyX, enemyY - 12, 112 + (heroGrade - 1) * 10, 0.56, 4.4, '#fff59d', (0.12 + releaseBeat) * spdScale);
        spawnBurst(enemyX, enemyY - 18, 42 + (heroGrade - 1) * 8, 116, 'leaf', false, releaseBeat * spdScale);
        spawnLifestealReturn(0.2 + releaseBeat);
        spawnBonusHomingBolts(bonusProj);
        spawnGradeImpactPolish(0.20, true);
        break;
      }

      // ===== ⚡ LIGHTNING SPELLS =====
      case 'lightning_bolt': {
        const boltCount = profile.beamOrSpireCount;
        if (heroGrade >= 3) {
          spawnSigil(enemyX, 24, 38 + (heroGrade - 2) * 12, 0.34, heroGrade, 0.50, '#ffd54f', '#ffffff', heroGrade === 4 ? 3 : 2, true, false, releaseBeat);
        }
        for (let bIdx = 0; bIdx < boltCount; bIdx += 1) {
          const ox = (bIdx - (boltCount - 1) * 0.5) * 20;
          boltsRef.current.push({
            sx: enemyX - 18 + ox,
            sy: 8,
            tx: enemyX + ox * 0.35,
            ty: enemyY,
            color: bIdx % 2 === 1 ? '#80d8ff' : '#ffd54f',
            coreColor: '#ffffff',
            width: (bIdx === 0 ? 4.4 : 3.6) + (heroGrade - 1) * 0.6,
            branches: 2 + (heroGrade - 1),
            life: 0,
            delay: (bIdx * 0.045 + releaseBeat) * spdScale,
            maxLife: 0.32 * spdScale,
            seed: vfx.id * 1.3 + bIdx * 2.2,
          });
        }
        spawnEscortBolts('lance', 12, 0.16, 0, 12, heroStaffX, heroStaffY, enemyX, enemyY, profile.projectileCount);
        spawnBurst(enemyX, enemyY, Math.round(18 * lvMult), 96, 'dot', false, releaseBeat * spdScale);
        spawnRing(enemyX, enemyY, 54 + (heroGrade - 1) * 10, 0.32, 2.8, '#fff59d', releaseBeat * spdScale);
        spawnGradeImpactPolish(0.10);
        break;
      }
      case 'lightning_chain': {
        // High-voltage relay chain arcs snapping from Hero Staff -> Mid-Air Relay Node -> Enemy (2 -> 3 -> 4 -> 5!)
        const relayX = (heroStaffX + enemyX) * 0.52;
        const relayY = h * 0.38;
        const count = profile.beamOrSpireCount;
        spawnSigil(relayX, relayY, 18 + (heroGrade - 1) * 4, 0.85, Math.max(2, heroGrade), 0.38, '#80d8ff', '#ffffff', heroGrade >= 3 ? 3 : 2, heroGrade >= 3, false, releaseBeat);
        for (let idx = 0; idx < count; idx += 1) {
          boltsRef.current.push({
            sx: heroStaffX,
            sy: heroStaffY,
            mx: relayX + (idx - (count - 1) * 0.5) * 12,
            my: relayY + (idx % 2 === 0 ? -6 : 12),
            tx: enemyX,
            ty: enemyY + ((idx % 3) - 1) * 6,
            color: idx % 2 === 0 ? '#80d8ff' : '#ffd54f',
            coreColor: '#ffffff',
            width: idx === 0 ? 4.8 : 3.5,
            branches: 2 + (heroGrade - 1),
            life: 0,
            delay: (idx * 0.042 + releaseBeat) * spdScale,
            maxLife: 0.34 * spdScale,
            seed: vfx.id * 1.9 + idx * 1.3,
          });
        }
        spawnBurst(enemyX, enemyY, 24 + (heroGrade - 1) * 5, 106, 'dot', false, releaseBeat * spdScale);
        spawnBonusHomingBolts(bonusProj);
        spawnGradeImpactPolish(0.12);
        break;
      }
      case 'lightning_storm': {
        const count = profile.beamOrSpireCount;
        spawnSigil(enemyX, 24, 44 + (heroGrade - 1) * 8, 0.34, Math.max(2, heroGrade), 0.58, '#ffd54f', '#80d8ff', profile.sigilRings, heroGrade >= 3, false, releaseBeat);
        for (let idx = 0; idx < count; idx += 1) {
          const ox = (idx - (count - 1) * 0.5) * 16;
          boltsRef.current.push({
            sx: enemyX + ox * 0.85,
            sy: 24,
            tx: enemyX + ox * 0.45,
            ty: enemyY + 4,
            color: idx % 2 === 1 ? '#ffd54f' : '#80d8ff',
            coreColor: '#ffffff',
            width: (idx === Math.floor(count / 2) ? 5.4 : 3.8) + (heroGrade - 1) * 0.5,
            branches: 2 + (heroGrade - 1),
            life: 0,
            delay: (idx * 0.05 + releaseBeat) * spdScale,
            maxLife: 0.32 * spdScale,
            seed: vfx.id + idx * 3.1,
          });
        }
        spawnRing(enemyX, enemyFootY, 76 + (heroGrade - 1) * 10, 0.42, 3.4, '#ffd54f', (0.1 + releaseBeat) * spdScale, 0.34);
        spawnBurst(enemyX, enemyY, 28 + (heroGrade - 1) * 6, 112, 'dot', true, releaseBeat * spdScale);
        spawnBonusHomingBolts(bonusProj);
        spawnGradeImpactPolish(0.14);
        break;
      }
      case 'lightning_twin_thunder': {
        // Tier-2 X-Cross Synchronized Golden-Cyan Thunderbolts (2 -> 3 -> 4 -> 5!)
        const count = profile.beamOrSpireCount;
        [-38, 38].forEach((ox, idx) => {
          spawnSigil(enemyX + ox, 24, 28 + (heroGrade - 1) * 4, 0.35, Math.max(2, heroGrade), 0.48, idx === 0 ? '#ffd54f' : '#80d8ff', '#ffffff', heroGrade >= 3 ? 3 : 2, heroGrade >= 3, false, releaseBeat);
        });
        for (let idx = 0; idx < count; idx += 1) {
          const ox = count === 2 ? (idx === 0 ? -38 : 38) : (idx - (count - 1) * 0.5) * 26;
          boltsRef.current.push({
            sx: enemyX + ox,
            sy: 24,
            tx: enemyX - ox * 0.22,
            ty: enemyY + 6,
            color: idx % 2 === 0 ? '#ffd54f' : '#80d8ff',
            coreColor: '#ffffff',
            width: 5.4 + (heroGrade - 1) * 0.5,
            branches: 2 + (heroGrade - 1),
            life: 0,
            delay: (idx * 0.055 + releaseBeat) * spdScale,
            maxLife: 0.36 * spdScale,
            seed: vfx.id + idx * 4.4,
          });
        }
        spawnRing(enemyX, enemyY, 86 + (heroGrade - 1) * 10, 0.44, 3.8, '#fff59d', (0.07 + releaseBeat) * spdScale);
        spawnBurst(enemyX, enemyY, 32 + (heroGrade - 1) * 6, 118, 'shard', true, releaseBeat * spdScale);
        spawnBonusHomingBolts(bonusProj);
        spawnGradeImpactPolish(0.14);
        break;
      }
      case 'lightning_thunder_judgment': {
        // Tier-3 Giant Sky Clockwork Astrolabe dropping Judgment Thunder-Spears (3 -> 4 -> 5 -> 6!)
        const count = profile.beamOrSpireCount;
        spawnSigil(enemyX, 24, 62 + (heroGrade - 1) * 8, 0.34, Math.max(3, heroGrade), 0.64, '#ffd54f', '#ffffff', profile.sigilRings, true, false, releaseBeat);
        spawnSigil(enemyX, enemyFootY, 68 + (heroGrade - 1) * 6, 0.32, Math.max(3, heroGrade), 0.64, '#ffd54f', '#80d8ff', heroGrade >= 3 ? 3 : 2, heroGrade >= 3, false, releaseBeat);
        for (let idx = 0; idx < count; idx += 1) {
          const d = idx * 0.068;
          const ox = (idx - (count - 1) * 0.5) * 15;
          boltsRef.current.push({
            sx: enemyX + ox,
            sy: 24,
            tx: enemyX + ox * 0.35,
            ty: enemyY + 6,
            color: idx === count - 1 ? '#ffd54f' : '#80d8ff',
            coreColor: '#ffffff',
            width: idx === count - 1 ? 7.4 : 5.2,
            branches: 3 + (heroGrade - 1),
            life: 0,
            delay: (d + releaseBeat) * spdScale,
            maxLife: 0.36 * spdScale,
            seed: vfx.id + idx * 5.3,
          });
          spawnRing(enemyX, enemyY, 66 + idx * 14, 0.38, 3.6, '#ffe082', (d + releaseBeat) * spdScale);
        }
        spawnBurst(enemyX, enemyY, 38 + (heroGrade - 1) * 6, 134, 'prism', true, releaseBeat * spdScale);
        spawnBonusHomingBolts(bonusProj);
        spawnGradeImpactPolish(0.18);
        break;
      }
      case 'lightning_astral_thunder_god': {
        // Tier-4 Omnidirectional Astral Thunder-God Slashes (5 -> 6 -> 7 -> 8!) + ATB Surge!
        const count = profile.beamOrSpireCount;
        spawnSigil(enemyX, enemyY - 4, 68 + (heroGrade - 1) * 8, 0.88, 4, 0.66, '#ffd54f', '#d1b3ff', profile.sigilRings, true, false, releaseBeat);
        const baseAngles = [-0.65, 0.65, -1.25, 1.25, 0, -0.32, 0.32, 0.95];
        for (let idx = 0; idx < count; idx += 1) {
          const ang = baseAngles[idx % baseAngles.length];
          const len = 76 + (heroGrade - 1) * 8;
          const sx = enemyX - Math.sin(ang) * len;
          const sy = enemyY - Math.cos(ang) * len;
          const tx = enemyX + Math.sin(ang) * len * 0.72;
          const ty = enemyY + Math.cos(ang) * len * 0.72;
          boltsRef.current.push({
            sx,
            sy,
            tx,
            ty,
            color: idx === 4 ? '#ffd54f' : idx % 2 === 0 ? '#80d8ff' : '#d1b3ff',
            coreColor: '#ffffff',
            width: idx === 4 ? 7.8 : 5.2,
            branches: 3 + (heroGrade - 1),
            life: 0,
            delay: (idx * 0.048 + releaseBeat) * spdScale,
            maxLife: 0.32 * spdScale,
            seed: vfx.id + idx * 6.1,
          });
        }
        starsRef.current.push({
          x: enemyX,
          y: enemyY - 4,
          radius: 82 + (heroGrade - 1) * 8,
          points: 8,
          color: '#ffffff',
          secondaryColor: '#ffd54f',
          life: 0,
          delay: (0.22 + releaseBeat) * spdScale,
          maxLife: 0.48 * spdScale,
        });
        spawnRing(enemyX, enemyY - 4, 114 + (heroGrade - 1) * 10, 0.52, 4.6, '#ffd54f', (0.22 + releaseBeat) * spdScale);
        spawnBurst(enemyX, enemyY - 4, 46 + (heroGrade - 1) * 6, 148, 'prism', true, releaseBeat * spdScale);
        spawnBonusHomingBolts(bonusProj);
        spawnGradeImpactPolish(0.22);
        break;
      }

      // Default / Basic Fireball & Wand Strike fallback
      default: {
        if (vfx.element === 'lightning') {
          boltsRef.current.push({
            sx: heroStaffX,
            sy: heroStaffY,
            tx: enemyX,
            ty: enemyY,
            color: pal.main,
            coreColor: pal.core,
            width: 3.8 + (heroGrade - 1) * 0.7,
            branches: 2 + (heroGrade - 1),
            life: 0,
            delay: releaseBeat * spdScale,
            maxLife: 0.26 * spdScale,
            seed: vfx.id * 1.7,
          });
          spawnEscortBolts('lance', 14, 0.18, 0.01, 12, heroStaffX, heroStaffY, enemyX, enemyY, extraEscorts);
          spawnBurst(enemyX, enemyY, 16 + (heroGrade - 1) * 5, 86, 'dot', false, releaseBeat * spdScale);
        } else {
          orbsRef.current.push({
            x: heroStaffX,
            y: heroStaffY,
            sx: heroStaffX,
            sy: heroStaffY,
            tx: enemyX,
            ty: enemyY,
            arcHeight: vfx.element === 'earth' ? 34 : 20,
            t: 0,
            delay: releaseBeat * spdScale,
            duration: 0.22 * spdScale,
            color: pal.main,
            coreColor: pal.core,
            element: vfx.element,
            radius: (tier >= 3 ? 26 : tier >= 2 ? 21 : lv >= 2 ? 17 : 14) * projScale,
            style: vfx.element === 'ice' ? 'lance' : 'orb',
            ...createTrailFields(),
            burstCount: Math.round(18 * lvMult),
            burstDone: false,
          });
          spawnEscortBolts(
            vfx.element === 'ice' ? 'lance' : 'orb',
            vfx.element === 'earth' ? 28 : 18,
            0.22,
            0.02,
            13,
            heroStaffX,
            heroStaffY,
            enemyX,
            enemyY,
            extraEscorts
          );
        }
        if (lv >= 2 || tier >= 2 || heroGrade >= 2) {
          spawnRing(
            enemyX,
            enemyY,
            54 + tier * 14 + (heroGrade - 1) * 10,
            0.38,
            2.8 + tier * 0.4,
            pal.main,
            (0.2 + releaseBeat) * spdScale
          );
        }
        spawnGradeImpactPolish(0.21);
        break;
      }
    }
  }, [battleSpeed, hasOriginDock, hasSubPet]);

  // Independent ally, striker & enemy VFX channels so simultaneous/2x-speed casts never drop projectiles!
  useEffect(() => {
    if (
      !activeVfx ||
      activeVfx.caster === 'enemy' ||
      activeVfx.caster === 'striker'
    ) {
      return;
    }
    if (canvasSleeping) {
      lastAllyVfxIdRef.current = activeVfx.id;
      return;
    }
    if (activeVfx.id === lastAllyVfxIdRef.current) return;
    lastAllyVfxIdRef.current = activeVfx.id;
    spawnVfxEffect(activeVfx);
  }, [activeVfx, canvasSleeping, spawnVfxEffect]);

  useEffect(() => {
    const strikerVfxCandidate =
      strikerActiveVfx ?? (activeVfx?.caster === 'striker' ? activeVfx : null);
    if (!strikerVfxCandidate) return;
    if (canvasSleeping) {
      lastStrikerVfxIdRef.current = strikerVfxCandidate.id;
      return;
    }
    if (strikerVfxCandidate.id === lastStrikerVfxIdRef.current) return;
    lastStrikerVfxIdRef.current = strikerVfxCandidate.id;
    spawnVfxEffect(strikerVfxCandidate);
  }, [strikerActiveVfx, activeVfx, canvasSleeping, spawnVfxEffect]);

  useEffect(() => {
    const enemyVfxCandidate =
      enemyActiveVfx ?? (activeVfx?.caster === 'enemy' ? activeVfx : null);
    if (!enemyVfxCandidate) return;
    if (canvasSleeping) {
      lastEnemyVfxIdRef.current = enemyVfxCandidate.id;
      return;
    }
    if (enemyVfxCandidate.id === lastEnemyVfxIdRef.current) return;
    lastEnemyVfxIdRef.current = enemyVfxCandidate.id;
    spawnVfxEffect(enemyVfxCandidate);
  }, [enemyActiveVfx, activeVfx, canvasSleeping, spawnVfxEffect]);

  // Retina High-DPI 60fps Master Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvasSleeping) {
      particlesRef.current.length = 0;
      orbsRef.current.length = 0;
      ringsRef.current.length = 0;
      sigilsRef.current.length = 0;
      boltsRef.current.length = 0;
      beamsRef.current.length = 0;
      spiresRef.current.length = 0;
      wardsRef.current.length = 0;
      starsRef.current.length = 0;
      rimGlowsRef.current.length = 0;
      wingsRef.current.length = 0;
      cratersRef.current.length = 0;
      orbitingOrbsRef.current.length = 0;
      strikersRef.current.length = 0;
      bossOverlaysRef.current.length = 0;
      particleOverwriteIdxRef.current = 0;
      bossOverlayOverwriteIdxRef.current = 0;
      if (canvas) {
        const sleepCtx = canvas.getContext('2d');
        if (sleepCtx) {
          sleepCtx.save();
          sleepCtx.setTransform(1, 0, 0, 1, 0, 0);
          sleepCtx.clearRect(0, 0, canvas.width, canvas.height);
          sleepCtx.restore();
        }
      }
      return;
    }
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const resize = (forceMeasure = false) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let w = lastCanvasSizeRef.current.w;
      let h = lastCanvasSizeRef.current.h;
      if (forceMeasure || w <= 0 || h <= 0) {
        w = canvas.clientWidth || 390;
        h = canvas.clientHeight || 286;
      }
      const nextPxW = Math.round(w * dpr);
      const nextPxH = Math.round(h * dpr);
      const sizeChanged =
        canvas.width !== nextPxW ||
        canvas.height !== nextPxH ||
        lastCanvasSizeRef.current.dpr !== dpr;
      lastCanvasSizeRef.current = { w, h, dpr };
      if (sizeChanged) {
        canvas.width = nextPxW;
        canvas.height = nextPxH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (ambientRef.current.length === 0) {
        ambientRef.current = createAmbientMotes(zoneId, w, h);
      }
    };

    const handleResize = () => resize(true);
    resize(false);
    window.addEventListener('resize', handleResize);

    const drawMagicSigil = (
      cx: number,
      cy: number,
      radius: number,
      squashY: number,
      tier: number,
      rot: number,
      alpha: number,
      color: string,
      coreColor: string,
      gradeRings: 1 | 2 | 3 | 4 = tier >= 5 ? 4 : tier >= 3 ? 3 : tier >= 2 ? 2 : 1,
      isZodiac = false
    ) => {
      if (alpha <= 0.01 || radius <= 2) return;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, squashY);

      const drawPoly = (rPoly: number, sides: number, angOffset: number) => {
        ctx.beginPath();
        for (let k = 0; k <= sides; k += 1) {
          const a = angOffset + (k * Math.PI * 2) / sides;
          const px = Math.cos(a) * rPoly;
          const py = Math.sin(a) * rPoly;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      };

      // Ring 1: Outer luminous arcane circle
      ctx.globalAlpha = alpha * 0.9;
      ctx.strokeStyle = color;
      ctx.lineWidth = gradeRings >= 4 || tier >= 4 ? 2.9 : 2.1;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();

      if (gradeRings === 1) {
        // G1: Clean 1-ring arcane circle with minimal sparks
        ctx.globalAlpha = alpha * 0.52;
        ctx.strokeStyle = coreColor;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.86, rot, rot + Math.PI * 1.45);
        ctx.stroke();
      } else {
        // Ring 2: Counter-rotating concentric rune ring + inner hexagram star
        ctx.globalAlpha = alpha * 0.78;
        ctx.strokeStyle = coreColor;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.76, 0, Math.PI * 2);
        ctx.stroke();

        // Hexagram star (two counter-rotated inscribed triangles)
        ctx.globalAlpha = alpha * 0.72;
        ctx.strokeStyle = coreColor;
        ctx.lineWidth = 1.3;
        drawPoly(radius * 0.74, 3, -rot * 1.1);
        ctx.strokeStyle = color;
        drawPoly(radius * 0.74, 3, -rot * 1.1 + Math.PI);
      }

      if (gradeRings >= 3 || isZodiac) {
        // Ring 3: Golden Astrolabe zodiac ring + 12-zodiac inscribed polygon & ticks
        ctx.globalAlpha = alpha * 0.84;
        ctx.strokeStyle = '#ffd978';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.58, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = alpha * 0.68;
        ctx.lineWidth = 1.15;
        drawPoly(radius * 0.92, 12, rot * 0.85);

        // 12 Astrolabe dial ticks
        for (let t = 0; t < 12; t += 1) {
          const a = rot * 0.65 + (t * Math.PI * 2) / 12;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * radius * 0.88, Math.sin(a) * radius * 0.88);
          ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
          ctx.stroke();
        }
      }

      if (gradeRings >= 4) {
        // Ring 4: 4-layer Golden Zodiac Array crown & inner astral core ring
        ctx.globalAlpha = alpha * 0.86;
        ctx.strokeStyle = '#fff3b0';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 1.13, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = alpha * 0.72;
        ctx.strokeStyle = coreColor;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.36, 0, Math.PI * 2);
        ctx.stroke();

        drawPoly(radius * 0.58, 6, rot * 1.45);
        ctx.strokeStyle = '#ffd978';
        drawPoly(radius * 0.58, 6, -rot * 1.45 + Math.PI / 6);

        const coreGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, radius * 0.52);
        coreGlow.addColorStop(0, coreColor);
        coreGlow.addColorStop(0.55, color);
        coreGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = alpha * 0.36;
        ctx.fillStyle = coreGlow;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.52, 0, Math.PI * 2);
        ctx.fill();
      }

      // Orbiting constellation jewel nodes
      const nodes = gradeRings >= 3 || isZodiac ? 12 : gradeRings === 2 ? 6 : 4;
      for (let k = 0; k < nodes; k += 1) {
        const a = -rot * 1.15 + (k * Math.PI * 2) / nodes;
        const rNode = gradeRings >= 4 && k % 2 === 1 ? radius * 1.13 : radius;
        const nx = Math.cos(a) * rNode;
        const ny = Math.sin(a) * rNode;
        ctx.fillStyle = k % 2 === 0 ? coreColor : gradeRings >= 3 ? '#ffd978' : color;
        ctx.globalAlpha = alpha * 0.94;
        ctx.beginPath();
        ctx.arc(nx, ny, gradeRings >= 4 ? 3.2 : 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawStageRimGlow = (rg: RimGlowPulse, w: number, h: number) => {
      const p = rg.life / rg.maxLife;
      const env = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8;
      const alpha = env * rg.intensity;
      if (alpha <= 0.01) return;

      const edge = Math.min(w, h) * 0.24;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const drawEdge = (x0: number, y0: number, x1: number, y1: number, rx: number, ry: number, rw: number, rh: number, c: string) => {
        const grad = ctx.createLinearGradient(x0, y0, x1, y1);
        grad.addColorStop(0, c);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = alpha * 0.52;
        ctx.fillStyle = grad;
        ctx.fillRect(rx, ry, rw, rh);
      };

      drawEdge(0, 0, 0, edge, 0, 0, w, edge, rg.secondaryColor);
      drawEdge(0, h, 0, h - edge, 0, h - edge, w, edge, rg.color);
      drawEdge(0, 0, edge, 0, 0, 0, edge, h, rg.color);
      drawEdge(w, 0, w - edge, 0, w - edge, 0, edge, h, rg.secondaryColor);
      ctx.restore();
    };

    const drawArchmageAstralWings = (wg: ArchmageWingEffect) => {
      const p = wg.life / wg.maxLife;
      const spread = p < 0.24 ? 0.55 + 0.45 * (1 - Math.pow(1 - p / 0.24, 3)) : 1 + (p - 0.24) * 0.14;
      const alpha = p < 0.18 ? p / 0.18 : (1 - (p - 0.18) / 0.82);
      if (alpha <= 0.01) return;
      const pal = ELEMENT_PALETTE[wg.element];

      ctx.save();
      ctx.translate(wg.x, wg.y);
      ctx.globalCompositeOperation = 'lighter';

      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side * spread, spread);

        // Soft aura backdrop glow
        const wingGlow = ctx.createRadialGradient(22, -16, 4, 32, -14, 62);
        wingGlow.addColorStop(0, 'rgba(255, 240, 170, 0.72)');
        wingGlow.addColorStop(0.5, pal.main);
        wingGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = alpha * 0.34;
        ctx.fillStyle = wingGlow;
        ctx.beginPath();
        ctx.arc(28, -14, 62, 0, Math.PI * 2);
        ctx.fill();

        // 3 layered translucent watercolor light-wing feather plumes
        const feathers = [
          { tipX: 74, tipY: -46, ctrlX: 46, ctrlY: -56, baseY: -6, width: 16, col: wg.color, op: 0.52 },
          { tipX: 64, tipY: -18, ctrlX: 42, ctrlY: -26, baseY: 8, width: 14, col: pal.main, op: 0.46 },
          { tipX: 48, tipY: 10, ctrlX: 30, ctrlY: -2, baseY: 20, width: 12, col: wg.coreColor, op: 0.48 },
        ];
        for (const f of feathers) {
          ctx.globalAlpha = alpha * f.op;
          ctx.fillStyle = f.col;
          ctx.beginPath();
          ctx.moveTo(4, f.baseY);
          ctx.quadraticCurveTo(f.ctrlX, f.ctrlY, f.tipX, f.tipY);
          ctx.quadraticCurveTo(f.ctrlX * 0.88, f.tipY + f.width * 1.45, 8, f.baseY + f.width * 0.7);
          ctx.closePath();
          ctx.fill();

          ctx.globalAlpha = alpha * (f.op + 0.25);
          ctx.strokeStyle = '#fff8d6';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(4, f.baseY);
          ctx.quadraticCurveTo(f.ctrlX, f.ctrlY, f.tipX, f.tipY);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    };

    const drawGroundCraterDecal = (cr: GroundCraterDecal) => {
      const p = cr.life / cr.maxLife;
      const env = p < 0.14 ? p / 0.14 : Math.max(0, 1 - (p - 0.14) / 0.86);
      if (env <= 0.01) return;

      ctx.save();
      ctx.translate(cr.x, cr.y);
      ctx.scale(1, 0.32);

      // Scorched/luminous crater base wash
      const bg = ctx.createRadialGradient(0, 0, 4, 0, 0, cr.radius);
      bg.addColorStop(0, cr.coreColor);
      bg.addColorStop(0.5, cr.color);
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = env * 0.42;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(0, 0, cr.radius, 0, Math.PI * 2);
      ctx.fill();

      if (cr.element === 'fire') {
        // Lava fissure cracks radiating from center
        ctx.strokeStyle = '#ff9800';
        ctx.lineWidth = 3.2;
        ctx.globalAlpha = env * 0.9;
        for (let k = 0; k < 7; k += 1) {
          const a = cr.seed + (k * Math.PI * 2) / 7;
          const r1 = cr.radius * 0.55;
          const r2 = cr.radius * (0.95 + (k % 2) * 0.18);
          const jitter = Math.sin(cr.seed + k * 4.3) * 0.18;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a + jitter) * r1, Math.sin(a + jitter) * r1);
          ctx.lineTo(Math.cos(a - jitter * 0.6) * r2, Math.sin(a - jitter * 0.6) * r2);
          ctx.stroke();
        }
        ctx.strokeStyle = '#fff5c8';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, cr.radius * 0.35, 0, Math.PI * 2);
        ctx.stroke();
      } else if (cr.element === 'ice') {
        // Crystalline 6-petal frost ice-flower
        ctx.strokeStyle = '#e1f5fe';
        ctx.fillStyle = 'rgba(129, 212, 250, 0.55)';
        ctx.lineWidth = 2.0;
        for (let k = 0; k < 6; k += 1) {
          const a = cr.seed + (k * Math.PI) / 3;
          ctx.save();
          ctx.rotate(a);
          ctx.globalAlpha = env * 0.85;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(cr.radius * 0.45, -cr.radius * 0.18);
          ctx.lineTo(cr.radius * 0.96, 0);
          ctx.lineTo(cr.radius * 0.45, cr.radius * 0.18);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      } else if (cr.element === 'earth') {
        // Blooming world-tree blossom seal
        ctx.strokeStyle = '#fff59d';
        ctx.fillStyle = 'rgba(129, 199, 132, 0.55)';
        ctx.lineWidth = 2.0;
        for (let k = 0; k < 8; k += 1) {
          const a = cr.seed + (k * Math.PI) / 4;
          ctx.save();
          ctx.rotate(a);
          ctx.globalAlpha = env * 0.82;
          ctx.beginPath();
          ctx.ellipse(cr.radius * 0.54, 0, cr.radius * 0.34, cr.radius * 0.16, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.globalAlpha = env * 0.92;
        ctx.fillStyle = '#fff59d';
        ctx.beginPath();
        ctx.arc(0, 0, cr.radius * 0.18, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Golden thunder seal
        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 2.8;
        ctx.globalAlpha = env * 0.92;
        ctx.beginPath();
        ctx.arc(0, 0, cr.radius * 0.92, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#80d8ff';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let k = 0; k <= 8; k += 1) {
          const a = cr.seed + (k * Math.PI * 3) / 4;
          const r = k % 2 === 0 ? cr.radius * 0.86 : cr.radius * 0.38;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.stroke();
      }

      ctx.restore();
    };

    const drawStrikerFx = (st: StrikerFxEffect) => {
      const p = st.life / st.maxLife;
      const env = p < 0.18 ? p / 0.18 : 1 - (p - 0.18) / 0.82;
      if (env <= 0.01) return;

      ctx.save();
      const waveT = Math.min(1, p * 1.45);
      const auraX = st.sx + (st.tx - st.sx) * waveT;
      const auraY = st.sy + (st.ty - st.sy) * waveT;

      if (st.strikerId === 'leon') {
        // Soft crimson-gold dragon-flame ignition halo at cameo + drifting ember aura wake
        const originGlow = ctx.createRadialGradient(st.sx, st.sy, 4, st.sx, st.sy, 46 + p * 14);
        originGlow.addColorStop(0, '#fff5c8');
        originGlow.addColorStop(0.45, '#ff5722aa');
        originGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = env * 0.72;
        ctx.fillStyle = originGlow;
        ctx.beginPath();
        ctx.arc(st.sx, st.sy, 46 + p * 14, 0, Math.PI * 2);
        ctx.fill();

        const wakeGlow = ctx.createRadialGradient(auraX, auraY, 4, auraX, auraY, 36);
        wakeGlow.addColorStop(0, '#ffd54f');
        wakeGlow.addColorStop(0.55, '#ff3d0066');
        wakeGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = env * 0.56;
        ctx.fillStyle = wakeGlow;
        ctx.beginPath();
        ctx.arc(auraX, auraY, 36, 0, Math.PI * 2);
        ctx.fill();
      } else if (st.strikerId === 'yuna') {
        // Soft crystalline frost aura glow + translucent curved frost crescent wake
        const originGlow = ctx.createRadialGradient(st.sx, st.sy, 4, st.sx, st.sy, 44);
        originGlow.addColorStop(0, '#ffffff');
        originGlow.addColorStop(0.5, '#66c8ff88');
        originGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = env * 0.65;
        ctx.fillStyle = originGlow;
        ctx.beginPath();
        ctx.arc(st.sx, st.sy, 44, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(auraX, auraY);
        ctx.globalAlpha = env * 0.72;
        ctx.strokeStyle = '#80d8ff';
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, 26 + p * 22, -Math.PI * 0.42, Math.PI * 0.42);
        ctx.stroke();
      } else if (st.strikerId === 'toby') {
        // Soft emerald sanctuary aura + curved world-tree shield arc protecting hero
        const heroGlow = ctx.createRadialGradient(st.heroX, st.heroY, 8, st.heroX, st.heroY, 54);
        heroGlow.addColorStop(0, '#fff59d66');
        heroGlow.addColorStop(0.6, '#66bb6a44');
        heroGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = env * 0.78;
        ctx.fillStyle = heroGlow;
        ctx.beginPath();
        ctx.arc(st.heroX, st.heroY, 54, 0, Math.PI * 2);
        ctx.fill();

        const arcR = 38 + p * 16;
        ctx.globalAlpha = env * 0.8;
        ctx.strokeStyle = '#66bb6a';
        ctx.lineWidth = 4.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(st.heroX, st.heroY, arcR, -Math.PI * 0.46, Math.PI * 0.46);
        ctx.stroke();

        ctx.strokeStyle = '#dce775';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(auraX, auraY, 22 + p * 10, -Math.PI * 0.36, Math.PI * 0.36);
        ctx.stroke();

        for (let m = 0; m < 5; m += 1) {
          const mx = st.heroX + (m - 2) * 14;
          const my = st.heroY + 24 - p * (36 + (m % 3) * 16);
          ctx.fillStyle = m % 2 === 0 ? '#a5d6a7' : '#fff59d';
          ctx.beginPath();
          ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Fina: Soft golden-cyan magitech aura bloom + translucent curved shockwave arcs (NO railgun lines!)
        const originGlow = ctx.createRadialGradient(st.sx, st.sy, 4, st.sx, st.sy, 44);
        originGlow.addColorStop(0, '#fff59d');
        originGlow.addColorStop(0.5, '#80d8ff88');
        originGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = env * 0.7;
        ctx.fillStyle = originGlow;
        ctx.beginPath();
        ctx.arc(st.sx, st.sy, 44, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(auraX, auraY);
        ctx.globalAlpha = env * 0.74;
        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 3.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, 22 + p * 20, -Math.PI * 0.38, Math.PI * 0.38);
        ctx.stroke();
        ctx.strokeStyle = '#80d8ff';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(-8, 0, 16 + p * 18, -Math.PI * 0.32, Math.PI * 0.32);
        ctx.stroke();
      }
      ctx.restore();
    };

    const frame = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      rafTickRef.current += 1;
      canvas.dataset.rafTick = String(rafTickRef.current);

      const navAt = (window as unknown as { __lumiaNavAt?: number }).__lumiaNavAt ?? -1000;
      if (now - navAt >= 0 && now - navAt < 48) {
        lastTime = now;
        rafId = requestAnimationFrame(frame);
        return;
      }

      const rawDtMs = now - lastTime;
      if (rawDtMs > 0 && rawDtMs < 120) {
        emaFrameMsRef.current = emaFrameMsRef.current * 0.9 + rawDtMs * 0.1;
        adaptiveParticleScaleRef.current =
          emaFrameMsRef.current <= 20 ? 1 : emaFrameMsRef.current <= 28 ? 0.72 : 0.5;
      }
      const runtimeCap = Math.max(
        60,
        Math.round((battleSpeedRef.current === 2 ? 220 : 300) * adaptiveParticleScaleRef.current)
      );

      const dt = Math.max(0, Math.min(0.05, rawDtMs / 1000));
      lastTime = Math.max(lastTime, now);

      const w = canvas.clientWidth || 390;
      const h = canvas.clientHeight || 286;
      ctx.clearRect(0, 0, w, h);

      // 1. Living ambient watercolor motes
      ctx.globalCompositeOperation = 'source-over';
      for (const m of ambientRef.current) {
        m.phase += dt * (m.kind === 'firefly' ? 2.8 : m.kind === 'sparkle' ? 2.6 : 1.8);
        const driftAmp = m.driftAmp ?? 4;
        const kind = m.kind ?? 'dot';
        if (kind === 'petal' || kind === 'bubble') {
          m.x += (m.vx + Math.sin(m.phase * 0.9) * driftAmp) * dt;
          m.y += m.vy * dt;
        } else {
          m.x += (m.vx + (kind === 'firefly' ? Math.cos(m.phase * 0.7) * driftAmp : 0)) * dt;
          m.y += (m.vy + Math.sin(m.phase) * (kind === 'droplet' ? 1.5 : driftAmp)) * dt;
        }
        if (m.rot !== undefined && m.vrot !== undefined) {
          m.rot += m.vrot * dt;
        }
        if (m.x > w + 12) m.x = -12;
        if (m.x < -12) m.x = w + 12;
        if (m.y > h + 12) m.y = -12;
        if (m.y < -12) m.y = h + 12;

        const twinkle = 0.62 + 0.38 * Math.sin(m.phase);
        ctx.globalAlpha = m.alpha * twinkle;

        if (kind === 'firefly') {
          // Warm firefly outer halo (cached 64x64 radial stamp) + crisp bright core
          const haloR = m.r * 2.8;
          const fireflyStamp = getGlowStamp(m.color, m.color);
          ctx.globalAlpha = m.alpha * twinkle * 0.28;
          if (fireflyStamp) {
            ctx.drawImage(fireflyStamp, m.x - haloR, m.y - haloR, haloR * 2, haloR * 2);
          } else {
            ctx.fillStyle = m.color;
            ctx.beginPath();
            ctx.arc(m.x, m.y, haloR, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = m.color;
          ctx.globalAlpha = m.alpha * (0.75 + 0.25 * Math.sin(m.phase));
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r * 0.95, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === 'petal') {
          ctx.save();
          ctx.translate(m.x, m.y);
          ctx.rotate(m.rot ?? 0);
          ctx.fillStyle = m.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, m.r * 1.45, m.r * 0.78, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (kind === 'bubble') {
          ctx.strokeStyle = m.color;
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = m.alpha * twinkle * 0.26;
          ctx.fillStyle = m.color;
          ctx.fill();
          ctx.globalAlpha = Math.min(1, m.alpha * 0.95);
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.beginPath();
          ctx.arc(m.x - m.r * 0.3, m.y - m.r * 0.3, Math.max(0.6, m.r * 0.24), 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === 'droplet') {
          // Upward-rising starfall droplet with slender tail below
          ctx.strokeStyle = m.color;
          ctx.lineWidth = Math.max(1, m.r * 0.7);
          ctx.globalAlpha = m.alpha * twinkle * 0.45;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(m.x - m.vx * 0.14, m.y + m.r * 4.8);
          ctx.stroke();
          ctx.globalAlpha = m.alpha * twinkle;
          ctx.fillStyle = m.color;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === 'scroll_mote') {
          ctx.save();
          ctx.translate(m.x, m.y);
          ctx.rotate((m.rot ?? 0) * 0.5);
          ctx.fillStyle = m.color;
          ctx.beginPath();
          ctx.moveTo(0, -m.r * 1.4);
          ctx.lineTo(m.r * 0.95, 0);
          ctx.lineTo(0, m.r * 1.4);
          ctx.lineTo(-m.r * 0.95, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else if (kind === 'star' || kind === 'sparkle') {
          const arm = m.r * (kind === 'sparkle' ? 2.3 : 1.9) * (0.78 + 0.22 * twinkle);
          const inner = m.r * 0.42;
          ctx.save();
          ctx.translate(m.x, m.y);
          ctx.rotate(kind === 'sparkle' ? (m.rot ?? 0) * 0.25 : 0);
          ctx.fillStyle = m.color;
          ctx.beginPath();
          ctx.moveTo(0, -arm);
          ctx.quadraticCurveTo(inner, -inner, arm, 0);
          ctx.quadraticCurveTo(inner, inner, 0, arm);
          ctx.quadraticCurveTo(-inner, inner, -arm, 0);
          ctx.quadraticCurveTo(-inner, -inner, 0, -arm);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = m.color;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 1.1. Boss Charging Vortex & Astral Eclipse Barrier Telegraph (behind projectiles/overlays)
      if (enemyChargingRef.current?.active) {
        const bossMod = getLoadedBossVfxSync();
        if (bossMod) {
          bossMod.drawBossChargingVortex(ctx, enemyChargingRef.current, now * 0.001, {
            enemyX: w * 0.77,
            enemyY: h * 0.66,
            enemyFootY: h * 0.79,
            w,
            h,
          });
        } else {
          void loadBossVfxChoreography().catch(() => undefined);
        }
      }

      // 1.2. Inner-canvas elemental rim-light vignette pulse (G3/G4, 0px layout shift)
      const rimGlows = rimGlowsRef.current;
      let rimW = 0;
      for (let i = 0; i < rimGlows.length; i += 1) {
        const rg = rimGlows[i];
        rg.life += dt;
        if (rg.life >= rg.maxLife) continue;
        drawStageRimGlow(rg, w, h);
        rimGlows[rimW] = rg;
        rimW += 1;
      }
      rimGlows.length = rimW;

      // 1.3. G4 Archmage Astral Light-Wing Silhouette behind hero (NO face cut-in!)
      const wings = wingsRef.current;
      let wingW = 0;
      for (let i = 0; i < wings.length; i += 1) {
        const wg = wings[i];
        wg.life += dt;
        if (wg.life >= wg.maxLife) continue;
        drawArchmageAstralWings(wg);
        wings[wingW] = wg;
        wingW += 1;
      }
      wings.length = wingW;

      ctx.globalCompositeOperation = 'lighter';

      // 1.5. Full-Stage Golden Celestial Zodiac Grand Domain Array during Manual Tier-5 Origin (NO face cut-in!)
      if (originSeqRef.current) {
        const oPal = ELEMENT_PALETTE[originSeqRef.current.element];
        const rot = now * 0.0018;
        drawMagicSigil(w * 0.5, h * 0.77, w * 0.42, 0.24, 5, rot, 0.72, '#ffd978', oPal.main, 4, true);
        drawMagicSigil(w * 0.77, h * 0.78, 62, 0.30, 4, -rot * 1.6, 0.88, oPal.main, '#fff6d1', 3, true);
      } else if (enemyBoundRef.current) {
        drawMagicSigil(w * 0.77, h * 0.78, 54, 0.31, 3, now * 0.0022, 0.7, '#ffd978', '#fff4c4', 3, true);
      }

      // 1.8. G4 Elemental Ground Crater Decals (lava fissure / frost ice-flower / blossom / thunder seal)
      const craters = cratersRef.current;
      let craterW = 0;
      for (let i = 0; i < craters.length; i += 1) {
        const cr = craters[i];
        if (cr.delay > 0) {
          cr.delay -= dt;
          craters[craterW] = cr;
          craterW += 1;
          continue;
        }
        cr.life += dt;
        if (cr.life >= cr.maxLife) continue;
        drawGroundCraterDecal(cr);
        craters[craterW] = cr;
        craterW += 1;
      }
      craters.length = craterW;

      // 2. Rotating Caster, Staff-Tip & Target Magic Sigils
      const sigils = sigilsRef.current;
      let sigilW = 0;
      for (let i = 0; i < sigils.length; i += 1) {
        const sg = sigils[i];
        if (sg.delay && sg.delay > 0) {
          sg.delay -= dt;
          sigils[sigilW] = sg;
          sigilW += 1;
          continue;
        }
        sg.life += dt;
        if (sg.life >= sg.maxLife) continue;
        const p = sg.life / sg.maxLife;
        const scale = p < 0.18 ? 0.55 + 0.45 * (p / 0.18) : 1 + (p - 0.18) * 0.08;
        const alpha = p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85;
        drawMagicSigil(
          sg.x,
          sg.y,
          sg.radius * scale,
          sg.squashY,
          sg.tier,
          sg.phase + sg.life * sg.rotSpeed,
          alpha,
          sg.color,
          sg.coreColor,
          sg.gradeRings,
          Boolean(sg.isZodiac)
        );
        sigils[sigilW] = sg;
        sigilW += 1;
      }
      sigils.length = sigilW;

      // 2.5. G4 Orbiting Astral Mana Orbs at hero feet
      const orbitOrbs = orbitingOrbsRef.current;
      let orbitW = 0;
      for (let i = 0; i < orbitOrbs.length; i += 1) {
        const oo = orbitOrbs[i];
        oo.life += dt;
        if (oo.life >= oo.maxLife) continue;
        const p = oo.life / oo.maxLife;
        const env = p < 0.18 ? p / 0.18 : 1 - (p - 0.18) / 0.82;
        const orbStamp = getGlowStamp(oo.color, oo.coreColor);
        ctx.globalAlpha = env * 0.92;
        for (let k = 0; k < oo.count; k += 1) {
          const a = oo.life * 4.4 + (k * Math.PI * 2) / oo.count;
          const ox = oo.cx + Math.cos(a) * oo.orbitRx;
          const oy = oo.cy + Math.sin(a) * oo.orbitRy - Math.abs(Math.sin(a * 1.5)) * 6;
          if (orbStamp) {
            ctx.drawImage(orbStamp, ox - 9, oy - 9, 18, 18);
          } else {
            const og = ctx.createRadialGradient(ox, oy, 1, ox, oy, 9);
            og.addColorStop(0, oo.coreColor);
            og.addColorStop(0.5, oo.color);
            og.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = og;
            ctx.beginPath();
            ctx.arc(ox, oy, 9, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        orbitOrbs[orbitW] = oo;
        orbitW += 1;
      }
      orbitOrbs.length = orbitW;

      // 2.8. Ally-to-Enemy Striker Signature Choreography
      const strikers = strikersRef.current;
      let strikerW = 0;
      for (let i = 0; i < strikers.length; i += 1) {
        const st = strikers[i];
        st.life += dt;
        if (st.life >= st.maxLife) continue;
        drawStrikerFx(st);
        strikers[strikerW] = st;
        strikerW += 1;
      }
      strikers.length = strikerW;

      // 3. Ground Eruption Spires (Glacier Fangs, Rune Monoliths, Thorn Briars, World-Tree Canopy)
      const spires = spiresRef.current;
      let spireW = 0;
      for (let i = 0; i < spires.length; i += 1) {
        const sp = spires[i];
        if (sp.delay > 0) {
          sp.delay -= dt;
          spires[spireW] = sp;
          spireW += 1;
          continue;
        }
        sp.life += dt;
        if (sp.life >= sp.maxLife) continue;
        const p = sp.life / sp.maxLife;
        // Fast jut-up in first 22%, hold, then dissolve
        const rise = p < 0.22 ? 1 - Math.pow(1 - p / 0.22, 3) : 1;
        const alpha = p < 0.65 ? 0.92 : (1 - (p - 0.65) / 0.35) * 0.92;
        const curH = sp.height * rise;
        const hw = sp.width * 0.5;

        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.rotate(sp.tilt);

        if (sp.kind === 'worldtree') {
          // Luminous World-Tree trunk + glowing astral canopy crown
          ctx.globalAlpha = alpha * 0.72;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.moveTo(-hw * 0.34, 0);
          ctx.lineTo(-hw * 0.16, -curH * 0.65);
          ctx.lineTo(hw * 0.16, -curH * 0.65);
          ctx.lineTo(hw * 0.34, 0);
          ctx.closePath();
          ctx.fill();

          const crownR = Math.max(0.5, hw * 1.15 * rise);
          const cg = ctx.createRadialGradient(0, -curH * 0.75, 4, 0, -curH * 0.75, crownR);
          cg.addColorStop(0, sp.coreColor);
          cg.addColorStop(0.5, sp.color);
          cg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = alpha * 0.85;
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(0, -curH * 0.75, crownR, 0, Math.PI * 2);
          ctx.fill();
        } else if (sp.kind === 'thorn') {
          ctx.globalAlpha = alpha * 0.88;
          ctx.strokeStyle = sp.color;
          ctx.lineWidth = Math.max(3, hw * 0.48);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(hw * 0.9, -curH * 0.5, -hw * 0.2, -curH);
          ctx.stroke();

          ctx.strokeStyle = sp.coreColor;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        } else {
          // Faceted crystal glacier spire or tectonic rune monolith
          ctx.globalAlpha = alpha * (sp.kind === 'ice' ? 0.75 : 0.82);
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.moveTo(-hw, 0);
          ctx.lineTo(-hw * 0.62, -curH * 0.72);
          ctx.lineTo(0, -curH);
          ctx.lineTo(hw * 0.62, -curH * 0.72);
          ctx.lineTo(hw, 0);
          ctx.closePath();
          ctx.fill();

          // Bright center facet highlight
          ctx.globalAlpha = alpha * 0.9;
          ctx.fillStyle = sp.coreColor;
          ctx.beginPath();
          ctx.moveTo(-hw * 0.28, 0);
          ctx.lineTo(0, -curH * 0.96);
          ctx.lineTo(hw * 0.32, 0);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        spires[spireW] = sp;
        spireW += 1;
      }
      spires.length = spireW;

      // 4. Hero Defensive Wards, Sanctuary Heal & Haste Streaks (scaled by heroGrade!)
      const wards = wardsRef.current;
      let wardW = 0;
      for (let i = 0; i < wards.length; i += 1) {
        const wd = wards[i];
        wd.life += dt;
        if (wd.life >= wd.maxLife) continue;
        const p = wd.life / wd.maxLife;
        const env = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8;
        const ringCount = Math.max(1, wd.ringCount ?? 1);
        ctx.save();
        ctx.translate(wd.x, wd.y);
        if (wd.kind === 'shield') {
          for (let rIdx = 0; rIdx < ringCount; rIdx += 1) {
            const r = (36 + rIdx * 10) * (0.88 + 0.14 * Math.sin(p * Math.PI));
            const dir = rIdx % 2 === 0 ? 1 : -1;
            ctx.globalAlpha = env * Math.max(0.45, 0.82 - rIdx * 0.1);
            ctx.strokeStyle = rIdx >= 2 ? '#ffd978' : wd.color;
            ctx.lineWidth = rIdx === 0 ? 2.6 : 1.9;
            ctx.beginPath();
            for (let k = 0; k <= 6; k += 1) {
              const a = wd.life * 2.4 * dir + (k * Math.PI) / 3;
              const px = Math.cos(a) * r;
              const py = Math.sin(a) * r * 1.12;
              if (k === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }

          const outerR = 38 + (ringCount - 1) * 10;
          const g = ctx.createRadialGradient(0, 0, outerR * 0.3, 0, 0, outerR * 1.15);
          g.addColorStop(0, 'rgba(0,0,0,0)');
          g.addColorStop(0.75, wd.color);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = env * 0.32;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, outerR * 1.15, 0, Math.PI * 2);
          ctx.fill();
        } else if (wd.kind === 'heal') {
          const colW = 28 + (ringCount - 1) * 8;
          const g = ctx.createLinearGradient(0, 42, 0, -68 - (ringCount - 1) * 8);
          g.addColorStop(0, wd.color);
          g.addColorStop(0.5, wd.coreColor);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = env * 0.52;
          ctx.fillStyle = g;
          ctx.fillRect(-colW, -68 - (ringCount - 1) * 8, colW * 2, 110 + (ringCount - 1) * 8);
          for (let cIdx = 1; cIdx < ringCount; cIdx += 1) {
            ctx.strokeStyle = cIdx >= 2 ? '#fff59d' : wd.coreColor;
            ctx.lineWidth = 1.6;
            ctx.globalAlpha = env * 0.7;
            ctx.beginPath();
            ctx.ellipse(0, 26 - p * (36 + cIdx * 16), 24 + cIdx * 8, 7, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else {
          // Haste golden speed streaks (multiple layered waves)
          for (let wIdx = 0; wIdx < ringCount; wIdx += 1) {
            ctx.strokeStyle = wIdx >= 2 ? '#ffd978' : wd.coreColor;
            ctx.lineWidth = 2.2;
            ctx.globalAlpha = env * Math.max(0.45, 0.85 - wIdx * 0.12);
            for (let s = -2; s <= 2; s += 1) {
              const sy = s * 14 + (wIdx - (ringCount - 1) * 0.5) * 3;
              const sx = -42 + p * (48 + wIdx * 16) - wIdx * 14;
              ctx.beginPath();
              ctx.moveTo(sx, sy);
              ctx.lineTo(sx + 34, sy);
              ctx.stroke();
            }
          }
        }
        ctx.restore();
        wards[wardW] = wd;
        wardW += 1;
      }
      wards.length = wardW;

      // 5. Sky Pillars, Blazing Meteors, Spiraling Fire Vortexes & Crimson Supernova
      const beams = beamsRef.current;
      let beamW = 0;
      for (let i = 0; i < beams.length; i += 1) {
        const bm = beams[i];
        if (bm.delay > 0) {
          bm.delay -= dt;
          beams[beamW] = bm;
          beamW += 1;
          continue;
        }
        bm.life += dt;
        if (bm.life >= bm.maxLife) continue;
        const prog = bm.life / bm.maxLife;
        const env = prog < 0.22 ? prog / 0.22 : 1 - (prog - 0.22) / 0.78;
        const pal = ELEMENT_PALETTE[bm.element];

        ctx.save();
        if (bm.kind === 'meteor') {
          const headT = Math.min(1, prog * 2.1);
          const hx = bm.sx + (bm.tx - bm.sx) * headT;
          const hy = bm.sy + (bm.ty - bm.sy) * headT;
          const tailT = Math.max(0, headT - 0.55);
          const tx0 = bm.sx + (bm.tx - bm.sx) * tailT;
          const ty0 = bm.sy + (bm.ty - bm.sy) * tailT;

          ctx.globalAlpha = env * 0.85;
          ctx.strokeStyle = pal.main;
          ctx.lineCap = 'round';
          ctx.lineWidth = bm.width * 0.68;
          ctx.beginPath();
          ctx.moveTo(tx0, ty0);
          ctx.lineTo(hx, hy);
          ctx.stroke();

          ctx.strokeStyle = pal.core;
          ctx.lineWidth = bm.width * 0.28;
          ctx.stroke();

          const mg = ctx.createRadialGradient(hx, hy, 2, hx, hy, bm.width * 0.9);
          mg.addColorStop(0, '#ffffff');
          mg.addColorStop(0.45, pal.main);
          mg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.arc(hx, hy, bm.width * 0.9, 0, Math.PI * 2);
          ctx.fill();
        } else if (bm.kind === 'vortex') {
          // Spiraling twin flame-tornado helixes
          ctx.lineCap = 'round';
          for (let strand = 0; strand < 2; strand += 1) {
            ctx.beginPath();
            for (let step = 0; step <= 18; step += 1) {
              const u = step / 18;
              const py = bm.sy + (bm.ty - bm.sy) * u;
              const radiusX = (10 + u * 24) * (0.7 + 0.3 * env);
              const px =
                bm.sx + Math.sin(u * 8.5 - prog * 14 + strand * Math.PI + bm.seed) * radiusX;
              if (step === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.globalAlpha = env * 0.78;
            ctx.strokeStyle = strand === 0 ? pal.main : pal.core;
            ctx.lineWidth = strand === 0 ? 7 : 3.2;
            ctx.stroke();
          }
        } else if (bm.kind === 'supernova') {
          // Imploding dark-crimson core -> exploding 12-ray solar supernova!
          const rCore = prog < 0.26 ? bm.width * (1.1 - prog * 2.2) : bm.width * (0.5 + (prog - 0.26) * 1.6);
          const sg = ctx.createRadialGradient(bm.tx, bm.ty, 2, bm.tx, bm.ty, Math.max(6, rCore));
          sg.addColorStop(0, '#ffffff');
          sg.addColorStop(0.38, '#ffd54f');
          sg.addColorStop(0.72, pal.main);
          sg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = env * 0.95;
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(bm.tx, bm.ty, Math.max(6, rCore), 0, Math.PI * 2);
          ctx.fill();

          if (prog >= 0.2) {
            ctx.strokeStyle = pal.core;
            ctx.lineWidth = 2.4;
            ctx.globalAlpha = env * 0.85;
            for (let ray = 0; ray < 12; ray += 1) {
              const a = prog * 1.8 + (ray * Math.PI) / 6;
              const r1 = rCore * 1.35;
              ctx.beginPath();
              ctx.moveTo(bm.tx + Math.cos(a) * 8, bm.ty + Math.sin(a) * 8);
              ctx.lineTo(bm.tx + Math.cos(a) * r1, bm.ty + Math.sin(a) * r1);
              ctx.stroke();
            }
          }
        } else {
          // Mythic Sky Pillar
          const bw = bm.width * (0.65 + 0.45 * env);
          const dx = bm.tx - bm.sx;
          const dy = bm.ty - bm.sy;
          const len = Math.max(1, Math.hypot(dx, dy));
          const nx = -dy / len;
          const ny = dx / len;

          ctx.globalAlpha = Math.max(0, env * 0.5);
          ctx.fillStyle = pal.main;
          ctx.beginPath();
          ctx.moveTo(bm.sx - nx * bw * 0.55, bm.sy - ny * bw * 0.55);
          ctx.lineTo(bm.sx + nx * bw * 0.55, bm.sy + ny * bw * 0.55);
          ctx.lineTo(bm.tx + nx * bw, bm.ty + ny * bw);
          ctx.lineTo(bm.tx - nx * bw, bm.ty - ny * bw);
          ctx.closePath();
          ctx.fill();

          ctx.globalAlpha = Math.max(0, env * 0.82);
          ctx.fillStyle = pal.core;
          ctx.beginPath();
          ctx.moveTo(bm.sx - nx * bw * 0.22, bm.sy - ny * bw * 0.22);
          ctx.lineTo(bm.sx + nx * bw * 0.22, bm.sy + ny * bw * 0.22);
          ctx.lineTo(bm.tx + nx * bw * 0.38, bm.ty + ny * bw * 0.38);
          ctx.lineTo(bm.tx - nx * bw * 0.38, bm.ty - ny * bw * 0.38);
          ctx.closePath();
          ctx.fill();

          const flareR = (bm.isFinisher ? 56 : 34) * (0.6 + 0.5 * env);
          const g = ctx.createRadialGradient(bm.tx, bm.ty - 6, 2, bm.tx, bm.ty - 6, flareR);
          g.addColorStop(0, '#ffffff');
          g.addColorStop(0.45, pal.main);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = Math.max(0, env * 0.92);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(bm.tx, bm.ty - 6, flareR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        beams[beamW] = bm;
        beamW += 1;
      }
      beams.length = beamW;

      // 6. Real-Time Multi-Branched Jagged Lightning Bolts, Chains & Thunder-God Slashes
      const bolts = boltsRef.current;
      let boltW = 0;
      for (let i = 0; i < bolts.length; i += 1) {
        const bt = bolts[i];
        if (bt.delay > 0) {
          bt.delay -= dt;
          bolts[boltW] = bt;
          boltW += 1;
          continue;
        }
        bt.life += dt;
        if (bt.life >= bt.maxLife) continue;
        const p = bt.life / bt.maxLife;
        const env = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8;

        const drawJaggedSegment = (
          x0: number,
          y0: number,
          x1: number,
          y1: number,
          wLine: number,
          seedOffset: number
        ) => {
          const segs = 7;
          const dx = x1 - x0;
          const dy = y1 - y0;
          const len = Math.max(1, Math.hypot(dx, dy));
          const px = -dy / len;
          const py = dx / len;
          BOLT_SCRATCH_X[0] = x0;
          BOLT_SCRATCH_Y[0] = y0;
          for (let s = 1; s < segs; s += 1) {
            const f = s / segs;
            const jitter = Math.sin(bt.seed * 7.3 + seedOffset + s * 3.7 + p * 26) * 11;
            BOLT_SCRATCH_X[s] = x0 + dx * f + px * jitter;
            BOLT_SCRATCH_Y[s] = y0 + dy * f + py * jitter;
          }
          BOLT_SCRATCH_X[segs] = x1;
          BOLT_SCRATCH_Y[segs] = y1;

          ctx.beginPath();
          for (let idx = 0; idx <= segs; idx += 1) {
            if (idx === 0) ctx.moveTo(BOLT_SCRATCH_X[idx], BOLT_SCRATCH_Y[idx]);
            else ctx.lineTo(BOLT_SCRATCH_X[idx], BOLT_SCRATCH_Y[idx]);
          }
          ctx.globalAlpha = env * 0.92;
          ctx.strokeStyle = bt.color;
          ctx.lineWidth = wLine;
          ctx.lineJoin = 'bevel';
          ctx.stroke();

          ctx.strokeStyle = bt.coreColor;
          ctx.lineWidth = Math.max(1.4, wLine * 0.42);
          ctx.stroke();

          // Fork branches
          for (let b = 0; b < bt.branches; b += 1) {
            const anchorIdx = Math.min(segs - 1, 2 + b * 2);
            const ax = BOLT_SCRATCH_X[anchorIdx];
            const ay = BOLT_SCRATCH_Y[anchorIdx];
            const bAng = Math.atan2(dy, dx) + (b % 2 === 0 ? 0.55 : -0.55);
            const bLen = 18 + b * 6;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(ax + Math.cos(bAng) * bLen, ay + Math.sin(bAng) * bLen);
            ctx.globalAlpha = env * 0.65;
            ctx.strokeStyle = bt.color;
            ctx.lineWidth = Math.max(1.2, wLine * 0.35);
            ctx.stroke();
          }
        };

        ctx.save();
        if (bt.mx !== undefined && bt.my !== undefined) {
          drawJaggedSegment(bt.sx, bt.sy, bt.mx, bt.my, bt.width, 0);
          drawJaggedSegment(bt.mx, bt.my, bt.tx, bt.ty, bt.width, 4.1);
        } else {
          drawJaggedSegment(bt.sx, bt.sy, bt.tx, bt.ty, bt.width, 0);
        }

        // Endpoint electric flash (cached 64x64 radial stamp)
        const flashR = bt.width * 5.2;
        const flashStamp = getGlowStamp(bt.color, '#ffffff');
        ctx.globalAlpha = env * 0.88;
        if (flashStamp) {
          ctx.drawImage(flashStamp, bt.tx - flashR, bt.ty - flashR, flashR * 2, flashR * 2);
        } else {
          const fg = ctx.createRadialGradient(bt.tx, bt.ty, 1, bt.tx, bt.ty, flashR);
          fg.addColorStop(0, '#ffffff');
          fg.addColorStop(0.45, bt.color);
          fg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(bt.tx, bt.ty, flashR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        bolts[boltW] = bt;
        boltW += 1;
      }
      bolts.length = boltW;

      // 7. Tapered Ribbon-Trail Projectiles, Watercolor Boss Weapon Cutouts, Spears, Boulders & Wisps
      const orbs = orbsRef.current;
      let orbW = 0;
      for (let i = 0; i < orbs.length; i += 1) {
        const orb = orbs[i];
        if (orb.delay > 0) {
          orb.delay -= dt;
          orbs[orbW] = orb;
          orbW += 1;
          continue;
        }
        orb.t += dt;
        const p = Math.min(1, orb.t / orb.duration);
        const ease = orb.style === 'lance' ? p * (2 - p) : 1 - (1 - p) * (1 - p);
        const arcY = -Math.sin(p * Math.PI) * orb.arcHeight;
        const prevX = orb.x;
        const prevY = orb.y;
        orb.x = orb.sx + (orb.tx - orb.sx) * ease;
        orb.y = orb.sy + (orb.ty - orb.sy) * ease + arcY;

        const isSpriteProj = Boolean(orb.projectileSprite || orb.allyProjectileKind);
        const maxTrail = isSpriteProj ? TRAIL_CAPACITY : 10;
        orb.trailX[orb.trailHead] = orb.x;
        orb.trailY[orb.trailHead] = orb.y;
        orb.trailHead = (orb.trailHead + 1) % maxTrail;
        if (orb.trailLen < maxTrail) {
          orb.trailLen += 1;
        }

        // Draw smooth tapered glowing mana ribbon wake (oldest -> newest)
        if (orb.trailLen >= 2) {
          const baseTrailW =
            orb.allyProjectileKind === 'striker'
              ? Math.max(14, orb.radius * 0.56)
              : orb.allyProjectileKind === 'pet'
                ? Math.max(10, orb.radius * 0.95)
                : orb.projectileSprite
                  ? Math.max(12, orb.radius * 1.15)
                  : orb.radius * 0.78;
          const startIdx = (orb.trailHead - orb.trailLen + maxTrail) % maxTrail;
          let prevTx = orb.trailX[startIdx];
          let prevTy = orb.trailY[startIdx];
          for (let k = 1; k < orb.trailLen; k += 1) {
            const idx = (startIdx + k) % maxTrail;
            const curTx = orb.trailX[idx];
            const curTy = orb.trailY[idx];
            const tf = k / orb.trailLen;
            ctx.beginPath();
            ctx.moveTo(prevTx, prevTy);
            ctx.lineTo(curTx, curTy);
            ctx.strokeStyle = tf > 0.72 ? orb.coreColor : orb.color;
            ctx.lineWidth = baseTrailW * tf;
            ctx.lineCap = 'round';
            ctx.globalAlpha = tf * (isSpriteProj ? 0.56 : 0.62);
            ctx.stroke();
            prevTx = curTx;
            prevTy = curTy;
          }
        }

        const pal = ELEMENT_PALETTE[orb.element];
        if (particlesRef.current.length < runtimeCap && Math.random() < 0.75) {
          particlesRef.current.push({
            x: orb.x + (Math.random() - 0.5) * 6,
            y: orb.y + (Math.random() - 0.5) * 6,
            vx: (Math.random() - 0.5) * 26,
            vy: (Math.random() - 0.5) * 26 - 8,
            r: 1.5 + Math.random() * 1.9,
            life: 0,
            maxLife: 0.22,
            color: pal.sparks[Math.floor(Math.random() * pal.sparks.length)],
            gravity: 0,
            shape: orb.element === 'ice' ? 'shard' : orb.allyProjectileKind ? 'prism' : 'dot',
          });
        }

        const isAllyRightwardSprite = Boolean(orb.allyProjectileKind);
        const spriteImg =
          orb.allyProjectileKind === 'striker' && orb.strikerSpriteId
            ? strikerProjImgsRef.current[orb.strikerSpriteId]
            : orb.allyProjectileKind === 'pet'
              ? petProjImgsRef.current[orb.element]
              : orb.projectileSprite
                ? bossProjImgsRef.current[orb.projectileSprite]
                : undefined;
        const hasSprite = Boolean(spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0);

        ctx.save();
        ctx.translate(orb.x, orb.y);
        if (hasSprite && spriteImg) {
          const drawSize =
            orb.allyProjectileKind === 'striker'
              ? orb.strikerSpriteId === 'leon'
                ? 62
                : orb.strikerSpriteId === 'yuna'
                  ? 60
                  : orb.strikerSpriteId === 'toby'
                    ? 58
                    : 56
              : orb.allyProjectileKind === 'pet'
                ? orb.radius <= 11
                  ? 36
                  : 42
                : orb.isBossRank === 'ultimate'
                  ? 64
                  : orb.isBossRank === 'signature'
                    ? 50
                    : 38;
          // Soft multi-layered radial aura halo behind watercolor projectile (cached 64x64 stamp)
          const haloR = drawSize * 0.85;
          const haloStamp = getGlowStamp(orb.color, orb.coreColor);
          ctx.globalAlpha = orb.allyProjectileKind === 'striker' ? 0.68 : 0.62;
          if (haloStamp) {
            ctx.drawImage(haloStamp, -haloR, -haloR, haloR * 2, haloR * 2);
          } else {
            const outerHalo = ctx.createRadialGradient(0, 0, drawSize * 0.08, 0, 0, haloR);
            outerHalo.addColorStop(0, orb.coreColor);
            outerHalo.addColorStop(0.45, orb.color);
            outerHalo.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = outerHalo;
            ctx.beginPath();
            ctx.arc(0, 0, haloR, 0, Math.PI * 2);
            ctx.fill();
          }

          let vx = orb.x - prevX;
          let vy = orb.y - prevY;
          if (Math.hypot(vx, vy) < 0.01) {
            vx = orb.tx - orb.sx;
            vy = orb.ty - orb.sy;
          }
          // Ally striker/pet sprites natively face RIGHT (->): atan2(vy, vx).
          // proj_boss_*.webp natively faces LEFT (<-): atan2(vy, vx) - PI.
          const rot = isAllyRightwardSprite
            ? Math.atan2(vy, vx)
            : orb.spinSpeed
              ? orb.t * orb.spinSpeed
              : Math.atan2(vy, vx) - Math.PI;
          ctx.rotate(rot);
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 0.98;
          ctx.drawImage(spriteImg, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
          ctx.globalCompositeOperation = 'lighter';
        } else if (orb.style === 'lance' || orb.style === 'wing') {
          const ang = Math.atan2(orb.y - prevY, orb.x - prevX);
          ctx.rotate(ang);
          const rl = orb.radius * (orb.style === 'wing' ? 1.55 : 1.75);
          const rw = orb.radius * (orb.style === 'wing' ? 0.68 : 0.44);
          ctx.globalAlpha = 0.92;
          ctx.fillStyle = orb.color;
          ctx.beginPath();
          ctx.moveTo(rl, 0);
          ctx.lineTo(-rl * 0.55, -rw);
          ctx.lineTo(-rl * 0.25, 0);
          ctx.lineTo(-rl * 0.55, rw);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = orb.coreColor;
          ctx.beginPath();
          ctx.moveTo(rl * 0.85, 0);
          ctx.lineTo(-rl * 0.3, -rw * 0.45);
          ctx.lineTo(-rl * 0.3, rw * 0.45);
          ctx.closePath();
          ctx.fill();
        } else if (orb.style === 'boulder') {
          ctx.rotate(p * 11);
          const rb = orb.radius * 0.82;
          ctx.globalAlpha = 0.92;
          ctx.fillStyle = '#8d6e63';
          ctx.beginPath();
          for (let k = 0; k < 7; k += 1) {
            const a = (k * Math.PI * 2) / 7;
            const rk = rb * (k % 2 === 0 ? 1.05 : 0.82);
            if (k === 0) ctx.moveTo(Math.cos(a) * rk, Math.sin(a) * rk);
            else ctx.lineTo(Math.cos(a) * rk, Math.sin(a) * rk);
          }
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = orb.coreColor;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        } else {
          const rHead = orb.radius;
          const headStamp = getGlowStamp(orb.color, orb.coreColor);
          ctx.globalAlpha = 0.95;
          if (headStamp) {
            ctx.drawImage(headStamp, -rHead, -rHead, rHead * 2, rHead * 2);
          } else {
            const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, rHead);
            grad.addColorStop(0, orb.coreColor);
            grad.addColorStop(0.45, orb.color);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(0, 0, rHead, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();

        if (p < 1) {
          orbs[orbW] = orb;
          orbW += 1;
        } else if (!orb.burstDone) {
          orb.burstDone = true;
          const cnt = Math.min(36, orb.burstCount);
          if (orb.shieldBlocked) {
            // Hexagonal sapphire-gold Aegis deflect shockring + rightward-rebounding prism sparks (vx > 0)
            ringsRef.current.push({
              x: orb.tx,
              y: orb.ty,
              maxR: orb.isBossRank === 'ultimate' ? 76 : 56,
              life: 0,
              delay: 0,
              maxLife: 0.34,
              color: '#38bdf8',
              lineWidth: 4.4,
            });
            ringsRef.current.push({
              x: orb.tx,
              y: orb.ty,
              maxR: orb.isBossRank === 'ultimate' ? 54 : 38,
              life: 0,
              delay: 0.03,
              maxLife: 0.28,
              color: '#fde047',
              lineWidth: 3.2,
            });
            if (wardsRef.current.length < 4) {
              wardsRef.current.push({
                x: orb.tx,
                y: orb.ty,
                kind: 'shield',
                ringCount: 2,
                color: '#38bdf8',
                coreColor: '#fef08a',
                life: 0,
                maxLife: 0.34,
              });
            }
            const deflectColors = ['#38bdf8', '#fde047', '#e0f2fe', '#93c5fd'];
            for (let k = 0; k < Math.max(12, cnt); k += 1) {
              const a = (Math.random() - 0.5) * Math.PI * 0.84; // guaranteed cos(a) > 0 => vx > 0!
              const spd = 72 + Math.random() * 116;
              pushParticleBounded(particlesRef.current, particleOverwriteIdxRef, {
                x: orb.tx,
                y: orb.ty,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd - 14,
                r: 2.0 + Math.random() * 2.5,
                life: 0,
                maxLife: 0.34 + Math.random() * 0.26,
                color: deflectColors[k % deflectColors.length],
                gravity: 65,
                shape: 'prism',
                rot: Math.random() * Math.PI,
                vrot: (Math.random() - 0.5) * 11,
              }, runtimeCap);
            }
          } else {
            if (isSpriteProj && ringsRef.current.length < 18) {
              ringsRef.current.push({
                x: orb.tx,
                y: orb.ty,
                maxR:
                  orb.allyProjectileKind === 'striker'
                    ? 66
                    : orb.allyProjectileKind === 'pet'
                      ? orb.radius <= 11
                        ? 42
                        : 50
                      : orb.isBossRank === 'ultimate'
                        ? 72
                        : orb.isBossRank === 'signature'
                          ? 54
                          : 40,
                life: 0,
                delay: 0,
                maxLife: 0.34,
                color: orb.color,
                lineWidth:
                  orb.allyProjectileKind === 'striker'
                    ? 4.0
                    : orb.isBossRank === 'ultimate'
                      ? 4.2
                      : 3.0,
              });
            }
            for (let k = 0; k < cnt; k += 1) {
              const a = (Math.PI * 2 * k) / cnt + (Math.random() - 0.5) * 0.4;
              const spd = 48 + Math.random() * 88;
              pushParticleBounded(particlesRef.current, particleOverwriteIdxRef, {
                x: orb.tx,
                y: orb.ty,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd - 16,
                r: 1.6 + Math.random() * 2.6,
                life: 0,
                maxLife: 0.34 + Math.random() * 0.28,
                color: pal.sparks[Math.floor(Math.random() * pal.sparks.length)],
                gravity: orb.element === 'fire' ? -40 : 105,
                shape:
                  isSpriteProj && k % 2 === 0
                    ? 'prism'
                    : orb.element === 'ice' || orb.style === 'boulder'
                      ? 'shard'
                      : orb.style === 'wisp'
                        ? 'leaf'
                        : 'dot',
                rot: Math.random() * Math.PI,
                vrot: (Math.random() - 0.5) * 8,
                groundY: orb.style === 'boulder' ? h * 0.80 : undefined,
              }, runtimeCap);
            }
          }
        }
      }
      orbs.length = orbW;

      // 8. Critical Cross-Stars & 4-Element Combo Reaction Starbursts
      const stars = starsRef.current;
      let starW = 0;
      for (let i = 0; i < stars.length; i += 1) {
        const st = stars[i];
        if (st.delay > 0) {
          st.delay -= dt;
          stars[starW] = st;
          starW += 1;
          continue;
        }
        st.life += dt;
        if (st.life >= st.maxLife) continue;
        const p = st.life / st.maxLife;
        const env = p < 0.18 ? p / 0.18 : 1 - (p - 0.18) / 0.82;
        const curR = st.radius * (0.65 + 0.55 * (1 - Math.pow(1 - p, 2)));

        ctx.save();
        ctx.translate(st.x, st.y);
        ctx.rotate(p * 0.55);
        for (let pass = 0; pass < 2; pass += 1) {
          const rOuter = pass === 0 ? curR : curR * 0.62;
          const rInner = rOuter * 0.16;
          ctx.beginPath();
          const totalVerts = st.points * 2;
          for (let v = 0; v < totalVerts; v += 1) {
            const a = (v * Math.PI) / st.points + pass * (Math.PI / st.points);
            const r = v % 2 === 0 ? rOuter : rInner;
            if (v === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.globalAlpha = env * (pass === 0 ? 0.86 : 0.94);
          ctx.fillStyle = pass === 0 ? st.secondaryColor : st.color;
          ctx.fill();
        }
        ctx.restore();
        stars[starW] = st;
        starW += 1;
      }
      stars.length = starW;

      // 9. Expanding Shockwave & Ground Perspective Rings
      const rings = ringsRef.current;
      let ringW = 0;
      for (let i = 0; i < rings.length; i += 1) {
        const rg = rings[i];
        if (rg.delay > 0) {
          rg.delay -= dt;
          rings[ringW] = rg;
          ringW += 1;
          continue;
        }
        rg.life += dt;
        if (rg.life >= rg.maxLife) continue;
        const prog = rg.life / rg.maxLife;
        const ease = 1 - Math.pow(1 - prog, 3);
        const rad = 6 + rg.maxR * ease;
        ctx.save();
        ctx.translate(rg.x, rg.y);
        if (rg.squashY && rg.squashY !== 1) {
          ctx.scale(1, rg.squashY);
        }
        ctx.globalAlpha = (1 - prog) * 0.8;
        ctx.strokeStyle = rg.color;
        ctx.lineWidth = rg.lineWidth * (1 - prog * 0.55);
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        rings[ringW] = rg;
        ringW += 1;
      }
      rings.length = ringW;

      // 9.5. Boss Signature Bespoke Overlay Choreography (obsidian eclipse / scythe / chains, capped at 24)
      if (bossOverlaysRef.current.length > 0) {
        const bossMod = getLoadedBossVfxSync();
        if (bossMod) {
          ctx.globalCompositeOperation = 'source-over';
          bossMod.stepAndDrawBossOverlayEffects(ctx, bossOverlaysRef.current, dt);
          ctx.globalCompositeOperation = 'lighter';
        }
      }

      // 10. Physics Particles (Embers, Crystal Shards, World-Tree Leaves & Dimensional Prism Shards with Ground Bounce!)
      const particles = particlesRef.current;
      let partW = 0;
      for (let i = 0; i < particles.length; i += 1) {
        const pt = particles[i];
        if (pt.delay && pt.delay > 0) {
          pt.delay -= dt;
          particles[partW] = pt;
          partW += 1;
          continue;
        }
        pt.life += dt;
        if (pt.life >= pt.maxLife) continue;
        pt.vy += pt.gravity * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.groundY !== undefined && pt.y > pt.groundY && pt.vy > 0) {
          pt.y = pt.groundY;
          pt.vy = -pt.vy * 0.45;
          pt.vx *= 0.78;
        }
        if (pt.rot !== undefined && pt.vrot !== undefined) {
          pt.rot += pt.vrot * dt;
        }

        const alpha = 1 - pt.life / pt.maxLife;
        const size = pt.r * (0.45 + 0.55 * alpha);
        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle = pt.color;

        if (pt.shape === 'shard' || pt.shape === 'prism') {
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot ?? 0);
          const mul = pt.shape === 'prism' ? 1.85 : 1.35;
          ctx.beginPath();
          ctx.moveTo(0, -size * mul);
          ctx.lineTo(size * 0.75 * mul, 0);
          ctx.lineTo(0, size * mul);
          ctx.lineTo(-size * 0.75 * mul, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else if (pt.shape === 'leaf') {
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot ?? 0);
          ctx.beginPath();
          ctx.ellipse(0, 0, size * 1.35, size * 0.62, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, size, 0, Math.PI * 2);
          ctx.fill();
        }
        particles[partW] = pt;
        partW += 1;
      }
      const finalPartLen = partW > runtimeCap ? runtimeCap : partW;
      particles.length = finalPartLen;
      if (particleOverwriteIdxRef.current >= finalPartLen) {
        particleOverwriteIdxRef.current = 0;
      }
      ctx.globalAlpha = 1;

      rafId = document.hidden ? 0 : requestAnimationFrame(frame);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (rafId !== 0) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (rafId === 0) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    if (!document.hidden) {
      rafId = requestAnimationFrame(frame);
    }
    return () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
      }
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [zoneId, canvasSleeping]);

  return (
    <canvas
      ref={canvasRef}
      className="battle-fx-canvas"
      data-gpu-sleep={canvasSleeping ? 'true' : 'false'}
      aria-hidden="true"
    />
  );
};

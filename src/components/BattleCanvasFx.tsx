import React, { useEffect, useRef } from 'react';
import type { BattleVfx, ElementType, OriginSequenceState } from '../types/game';

interface BattleCanvasFxProps {
  zoneId: string;
  activeVfx: BattleVfx | null;
  battleSpeed?: 1 | 1.5 | 2;
  originSequence?: OriginSequenceState;
  enemyBound?: boolean;
  paused?: boolean;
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
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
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
  trail: Array<{ x: number; y: number }>;
  burstCount: number;
  burstDone: boolean;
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
  color: string;
  coreColor: string;
  life: number;
  maxLife: number;
  rotSpeed: number;
  phase: number;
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

const MAX_PARTICLES = 240;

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
  battleSpeed = 1,
  originSequence,
  enemyBound = false,
  paused = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<BurstParticle[]>([]);
  const orbsRef = useRef<RibbonProjectile[]>([]);
  const ringsRef = useRef<ShockRing[]>([]);
  const sigilsRef = useRef<MagicSigil[]>([]);
  const boltsRef = useRef<LightningBolt[]>([]);
  const beamsRef = useRef<OriginStrikeBeam[]>([]);
  const spiresRef = useRef<GroundSpire[]>([]);
  const wardsRef = useRef<HeroWardEffect[]>([]);
  const starsRef = useRef<StarFlash[]>([]);
  const ambientRef = useRef<AmbientMote[]>([]);
  const originSeqRef = useRef<OriginSequenceState | undefined>(originSequence);
  const enemyBoundRef = useRef<boolean>(enemyBound);
  const lastVfxIdRef = useRef<number>(0);

  useEffect(() => {
    originSeqRef.current = originSequence;
    enemyBoundRef.current = enemyBound;
  }, [originSequence, enemyBound]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const w = canvas?.clientWidth || 390;
    const h = canvas?.clientHeight || 286;
    ambientRef.current = createAmbientMotes(zoneId, w, h);
  }, [zoneId]);

  // Orchestrate spell-specific Retina 60fps choreography across all 32 spells!
  useEffect(() => {
    if (paused || !activeVfx || activeVfx.id === lastVfxIdRef.current) return;
    lastVfxIdRef.current = activeVfx.id;

    const canvas = canvasRef.current;
    const w = canvas?.clientWidth || 390;
    const h = canvas?.clientHeight || 286;
    const pal = ELEMENT_PALETTE[activeVfx.element];
    const rawSpellLv = activeVfx.spellLevel ?? 1;
    const lv = rawSpellLv >= 20 ? 3 : rawSpellLv >= 10 ? 2 : 1;
    const tier = activeVfx.spellTier ?? 1;
    const spellId = activeVfx.spellId ?? '';
    const spdScale = battleSpeed === 2 ? 0.72 : battleSpeed === 1.5 ? 0.85 : 1.0;

    const lvMult =
      (lv === 3 ? 1.75 : lv === 2 ? 1.35 : 1.0) *
      (tier >= 5 ? 1.9 : tier >= 4 ? 1.65 : tier >= 3 ? 1.45 : tier >= 2 ? 1.25 : 1.0);

    const heroStaffX = w * 0.30;
    const heroStaffY = h * 0.61;
    const heroFootX = w * 0.21;
    const heroFootY = h * 0.79;
    const heroCenterX = w * 0.21;
    const heroCenterY = h * 0.68;
    const petX = w * 0.35;
    const petY = h * 0.76;
    const subPetX = w * 0.11;
    const subPetY = h * 0.70;
    const enemyX = w * 0.77;
    const enemyY = h * 0.66;
    const enemyFootY = h * 0.79;

    const pushParticle = (pt: BurstParticle) => {
      if (particlesRef.current.length >= MAX_PARTICLES) {
        particlesRef.current.shift();
      }
      particlesRef.current.push(pt);
    };

    const spawnBurst = (
      cx: number,
      cy: number,
      count: number,
      speed: number,
      shape: BurstParticle['shape'] = 'dot',
      withGroundBounce = false
    ) => {
      const capped = Math.min(52, Math.max(6, Math.round(count)));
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
            (tier >= 4 ? 1.45 : tier >= 3 ? 1.3 : tier >= 2 ? 1.18 : 1.0),
          life: 0,
          maxLife: (0.36 + Math.random() * 0.36) * (shape === 'prism' ? 1.35 : 1),
          color: pal.sparks[Math.floor(Math.random() * pal.sparks.length)],
          gravity:
            shape === 'leaf'
              ? -28
              : activeVfx.element === 'fire' && shape === 'dot'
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
      coreColor = pal.core
    ) => {
      sigilsRef.current.push({
        x: cx,
        y: cy,
        radius,
        squashY,
        tier: sigilTier,
        color,
        coreColor,
        life: 0,
        maxLife: maxLife * spdScale,
        rotSpeed: (sigilTier >= 3 ? 2.6 : 1.9) * (sigilTier % 2 === 0 ? -1 : 1),
        phase: Math.random() * Math.PI,
      });
    };

    // 1. Hero Caster Ground Magic Circle & Staff Muzzle Sigil (scales Tier 1 -> Tier 5!)
    if (activeVfx.caster === 'hero') {
      const groundR = tier >= 5 ? 88 : tier === 4 ? 68 : tier === 3 ? 56 : tier === 2 ? 46 : 36;
      spawnSigil(
        heroFootX,
        heroFootY,
        groundR,
        0.31,
        tier,
        tier >= 4 ? 0.85 : 0.62,
        tier >= 3 ? '#ffd978' : pal.main,
        pal.core
      );
      // Mini vertical arcane seal at staff crystal tip
      spawnSigil(
        heroStaffX,
        heroStaffY,
        tier >= 3 ? 26 : 18,
        0.85,
        Math.max(1, tier - 1),
        0.38,
        pal.core,
        pal.main
      );
      spawnBurst(
        heroStaffX,
        heroStaffY,
        8 + tier * 4,
        46 + tier * 10,
        activeVfx.element === 'ice' ? 'shard' : 'dot'
      );
    }

    // 2. Critical Strike Star Flash & 4-Element Combo Reaction Dual-Spiral Burst!
    if (activeVfx.isCrit && activeVfx.target === 'enemy') {
      starsRef.current.push({
        x: enemyX,
        y: enemyY - 8,
        radius: tier >= 3 ? 52 : 38,
        points: 4,
        color: '#fff6c4',
        secondaryColor: '#ffbe42',
        life: 0,
        delay: 0.14 * spdScale,
        maxLife: 0.34 * spdScale,
      });
    }

    if (activeVfx.reactionLabel) {
      const lbl = activeVfx.reactionLabel;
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
        radius: 68,
        points: 8,
        color: pal.main,
        secondaryColor: secColor,
        life: 0,
        delay: 0.16 * spdScale,
        maxLife: 0.52 * spdScale,
      });
      spawnRing(enemyX, enemyY, 96, 0.48, 4.2, pal.main, 0.15 * spdScale);
      spawnRing(enemyX, enemyY, 74, 0.40, 3.4, secColor, 0.20 * spdScale);
    }

    // 3. Tier-5 Manual Origin Multi-Hit Mythic Domain Choreography (ZERO hero face cut-in!)
    if (tier >= 5 && activeVfx.caster === 'hero') {
      const hitIdx = activeVfx.originHitIndex ?? 1;
      const isFin = Boolean(activeVfx.isOriginFinisher);
      const angleSpread =
        ((hitIdx % 3) - 1) * 30 + (isFin ? 0 : hitIdx % 2 === 0 ? 16 : -16);
      const skyStartX =
        activeVfx.element === 'lightning'
          ? w * 0.40 + (hitIdx - 1) * 24
          : Math.max(w * 0.32, Math.min(w * 0.94, enemyX + angleSpread));

      // Upper-sky celestial gate sigil
      spawnSigil(skyStartX, 26, isFin ? 62 : 40, 0.34, 5, isFin ? 0.65 : 0.4, '#ffe28a', pal.core);

      if (activeVfx.element === 'lightning') {
        boltsRef.current.push({
          sx: skyStartX,
          sy: -8,
          tx: enemyX + (isFin ? 0 : ((hitIdx % 3) - 1) * 9),
          ty: enemyY + 4,
          color: '#ffd54f',
          coreColor: '#ffffff',
          width: isFin ? 9 : 5.5,
          branches: isFin ? 5 : 3,
          life: 0,
          delay: 0,
          maxLife: isFin ? 0.52 : 0.34,
          seed: hitIdx * 2.37,
        });
      } else {
        beamsRef.current.push({
          element: activeVfx.element,
          sx: skyStartX,
          sy: -12,
          tx: enemyX + (isFin ? 0 : ((hitIdx % 3) - 1) * 8),
          ty: enemyY + 6,
          width: isFin ? 52 : 28,
          life: 0,
          delay: 0,
          maxLife: isFin ? 0.58 : 0.36,
          isFinisher: isFin,
          kind: activeVfx.element === 'fire' && isFin ? 'supernova' : 'pillar',
          seed: hitIdx * 1.71,
        });
      }

      if (activeVfx.element === 'ice') {
        spiresRef.current.push({
          x: enemyX + ((hitIdx % 3) - 1) * 20,
          y: enemyFootY + 2,
          width: isFin ? 42 : 26,
          height: isFin ? 112 : 76,
          tilt: ((hitIdx % 3) - 1) * 0.16,
          kind: 'ice',
          color: pal.main,
          coreColor: pal.core,
          life: 0,
          delay: 0.04,
          maxLife: isFin ? 0.62 : 0.42,
        });
      } else if (activeVfx.element === 'earth' && (hitIdx === 1 || isFin)) {
        spiresRef.current.push({
          x: enemyX,
          y: enemyFootY + 4,
          width: isFin ? 74 : 52,
          height: isFin ? 132 : 98,
          tilt: 0,
          kind: 'worldtree',
          color: pal.main,
          coreColor: '#fff3b0',
          life: 0,
          delay: 0,
          maxLife: isFin ? 0.78 : 0.5,
        });
      }

      spawnBurst(
        enemyX,
        enemyY - 4,
        isFin ? 48 : 24,
        isFin ? 168 : 112,
        isFin ? 'prism' : activeVfx.element === 'ice' ? 'shard' : 'dot',
        true
      );
      if (isFin) {
        // Dimensional Prism Shatter Finisher!
        starsRef.current.push({
          x: enemyX,
          y: enemyY - 8,
          radius: 92,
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
    if (activeVfx.style === 'pet_orb') {
      const ox = activeVfx.caster === 'subPet' ? subPetX : petX;
      const oy = activeVfx.caster === 'subPet' ? subPetY : petY;
      orbsRef.current.push({
        x: ox,
        y: oy,
        sx: ox,
        sy: oy,
        tx: enemyX,
        ty: enemyY,
        arcHeight: 22,
        t: 0,
        delay: 0,
        duration: 0.23 * spdScale,
        color: pal.main,
        coreColor: pal.core,
        element: activeVfx.element,
        radius: activeVfx.caster === 'subPet' ? 11 : 13,
        style: 'orb',
        trail: [],
        burstCount: 16,
        burstDone: false,
      });
      return;
    }

    if (activeVfx.style === 'enemy_bolt') {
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
        element: activeVfx.element,
        radius: tier >= 3 ? 24 : tier >= 2 ? 19 : 13,
        style: tier >= 2 ? 'lance' : 'orb',
        trail: [],
        burstCount: tier >= 3 ? 34 : 18,
        burstDone: false,
      });
      if (tier >= 2) {
        spawnRing(heroCenterX, heroCenterY, tier >= 3 ? 82 : 60, 0.44, 3.6, pal.main, 0.2 * spdScale);
      }
      return;
    }

    // 5. Defensive / Support Wards (Shield, Heal, Haste)
    if (
      activeVfx.style === 'shield_aura' ||
      activeVfx.style === 'heal_aura' ||
      activeVfx.style === 'buff_aura'
    ) {
      const tx = activeVfx.target === 'enemy' ? enemyX : heroCenterX;
      const ty = activeVfx.target === 'enemy' ? enemyY : heroCenterY;
      const kind: HeroWardEffect['kind'] =
        activeVfx.style === 'shield_aura'
          ? 'shield'
          : activeVfx.style === 'heal_aura'
            ? 'heal'
            : 'haste';
      wardsRef.current.push({
        x: tx,
        y: ty,
        kind,
        color: pal.main,
        coreColor: pal.core,
        life: 0,
        maxLife: 0.76 * spdScale,
      });
      spawnBurst(
        tx,
        ty + 10,
        18,
        54,
        kind === 'heal' ? 'leaf' : kind === 'shield' ? 'shard' : 'dot'
      );
      return;
    }

    // 6. Dedicated 32-Spell Attack Choreography by spellId & Element!
    const spawnLifestealReturn = (delaySec: number) => {
      for (let wIdx = 0; wIdx < 2; wIdx += 1) {
        orbsRef.current.push({
          x: enemyX,
          y: enemyY,
          sx: enemyX,
          sy: enemyY,
          tx: heroCenterX,
          ty: heroCenterY,
          arcHeight: (wIdx === 0 ? -1 : 1) * 26,
          t: 0,
          delay: (delaySec + wIdx * 0.07) * spdScale,
          duration: 0.28 * spdScale,
          color: '#72cb50',
          coreColor: '#fff6b8',
          element: 'earth',
          radius: 9,
          style: 'wisp',
          trail: [],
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
          delay: 0,
          duration: 0.17 * spdScale,
          color: pal.main,
          coreColor: pal.core,
          element: 'fire',
          radius: 18,
          style: 'lance',
          trail: [],
          burstCount: Math.round(20 * lvMult),
          burstDone: false,
        });
        spawnRing(enemyX, enemyY - 4, 62, 0.36, 3.0, pal.core, 0.16 * spdScale);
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
            delay: idx * 0.03 * spdScale,
            duration: 0.24 * spdScale,
            color: '#ff6e30',
            coreColor: '#fff3b0',
            element: 'fire',
            radius: 22,
            style: 'wing',
            trail: [],
            burstCount: Math.round(18 * lvMult),
            burstDone: false,
          });
        });
        spawnRing(enemyX, enemyY - 6, 86, 0.46, 3.8, '#ffb347', 0.22 * spdScale);
        break;
      }
      case 'fire_tempest': {
        // Tier-2 Spiraling Dual Flame Vortex Columns!
        [0, 0.11].forEach((d, idx) => {
          beamsRef.current.push({
            element: 'fire',
            sx: enemyX + (idx === 0 ? -10 : 10),
            sy: enemyFootY + 6,
            tx: enemyX + (idx === 0 ? 8 : -8),
            ty: enemyY - 78,
            width: 34,
            life: 0,
            delay: d * spdScale,
            maxLife: 0.48 * spdScale,
            isFinisher: idx === 1,
            kind: 'vortex',
            seed: idx * 3.1 + 1,
          });
        });
        spawnSigil(enemyX, enemyFootY, 54, 0.32, 2, 0.56, '#ff7033', '#ffe082');
        spawnBurst(enemyX, enemyY, Math.round(28 * lvMult), 108, 'dot', true);
        break;
      }
      case 'fire_meteor_strike': {
        // Tier-3 Twin Blazing Sky Meteors crashing diagonally from upper-left astral portal!
        spawnSigil(w * 0.36, 26, 48, 0.36, 3, 0.58, '#ffb347', '#fff5c8');
        [0, 0.14].forEach((d, idx) => {
          beamsRef.current.push({
            element: 'fire',
            sx: w * 0.34 + idx * 24,
            sy: 18,
            tx: enemyX + (idx === 0 ? -8 : 8),
            ty: enemyY + 6,
            width: 34,
            life: 0,
            delay: d * spdScale,
            maxLife: 0.42 * spdScale,
            isFinisher: idx === 1,
            kind: 'meteor',
            seed: idx * 2.7,
          });
          spawnRing(
            enemyX,
            enemyFootY,
            96 + idx * 18,
            0.48,
            4.2,
            idx === 1 ? '#ffe082' : '#ff6e30',
            (d + 0.16) * spdScale,
            0.34
          );
        });
        spawnBurst(enemyX, enemyY, Math.round(36 * lvMult), 132, 'shard', true);
        break;
      }
      case 'fire_crimson_supernova': {
        // Tier-4 Imploding Dark-Sun & Triple Solar Corona Supernova!
        beamsRef.current.push({
          element: 'fire',
          sx: enemyX,
          sy: enemyY - 18,
          tx: enemyX,
          ty: enemyY - 18,
          width: 68,
          life: 0,
          delay: 0,
          maxLife: 0.68 * spdScale,
          isFinisher: true,
          kind: 'supernova',
          seed: 4.2,
        });
        spawnSigil(enemyX, enemyFootY, 76, 0.32, 4, 0.72, '#ff5722', '#fff3b0');
        [0.08, 0.2, 0.32].forEach((d, idx) => {
          spawnRing(
            enemyX,
            enemyY - 14,
            78 + idx * 26,
            0.46,
            4.6 - idx * 0.6,
            idx === 2 ? '#fff3b0' : '#ff6e30',
            d * spdScale
          );
        });
        spawnBurst(enemyX, enemyY - 10, 44, 152, 'prism', true);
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
          delay: 0,
          duration: 0.18 * spdScale,
          color: pal.main,
          coreColor: '#ffffff',
          element: 'ice',
          radius: 17,
          style: 'lance',
          trail: [],
          burstCount: Math.round(18 * lvMult),
          burstDone: false,
        });
        break;
      }
      case 'ice_nova': {
        spawnSigil(enemyX, enemyFootY, 52, 0.33, 2, 0.52, '#81d4fa', '#ffffff');
        starsRef.current.push({
          x: enemyX,
          y: enemyY,
          radius: 56,
          points: 8,
          color: '#b3e5fc',
          secondaryColor: '#ffffff',
          life: 0,
          delay: 0.05 * spdScale,
          maxLife: 0.42 * spdScale,
        });
        spawnBurst(enemyX, enemyY, Math.round(24 * lvMult), 96, 'shard', true);
        spawnRing(enemyX, enemyY, 68, 0.4, 3.2, '#b3e5fc');
        break;
      }
      case 'ice_blizzard': {
        // Sweeping diagonal frost-storm lances across the right battlefield!
        for (let bIdx = 0; bIdx < 3; bIdx += 1) {
          orbsRef.current.push({
            x: w * 0.46 + bIdx * 18,
            y: 16,
            sx: w * 0.46 + bIdx * 18,
            sy: 16,
            tx: enemyX + (bIdx - 1) * 20,
            ty: enemyFootY - 6,
            arcHeight: -10,
            t: 0,
            delay: bIdx * 0.06 * spdScale,
            duration: 0.22 * spdScale,
            color: '#81d4fa',
            coreColor: '#ffffff',
            element: 'ice',
            radius: 16,
            style: 'lance',
            trail: [],
            burstCount: 12,
            burstDone: false,
          });
        }
        spawnSigil(enemyX, enemyFootY, 56, 0.32, 2, 0.58, '#66c8ff', '#ffffff');
        break;
      }
      case 'ice_glacier_fang': {
        // Tier-2 Sequential Jagged Translucent Glacier Spires erupting left -> right!
        for (let sIdx = 0; sIdx < 4; sIdx += 1) {
          const frac = sIdx / 3;
          spiresRef.current.push({
            x: w * 0.52 + frac * (enemyX - w * 0.5 + 14),
            y: enemyFootY + 3,
            width: 20 + sIdx * 5,
            height: 46 + sIdx * 17,
            tilt: 0.14 - sIdx * 0.06,
            kind: 'ice',
            color: '#66c8ff',
            coreColor: '#f2fcff',
            life: 0,
            delay: sIdx * 0.045 * spdScale,
            maxLife: 0.52 * spdScale,
          });
        }
        spawnRing(enemyX, enemyFootY, 82, 0.46, 3.6, '#b3e5fc', 0.14 * spdScale, 0.33);
        spawnBurst(enemyX, enemyY, 28, 108, 'shard', true);
        break;
      }
      case 'ice_absolute_zero': {
        // Tier-3 Grand Cathedral Snowflake Seal + Triple Towering Glacier Spires!
        spawnSigil(enemyX, enemyFootY, 74, 0.32, 3, 0.68, '#81d4fa', '#ffffff');
        [-22, 0, 22].forEach((ox, idx) => {
          spiresRef.current.push({
            x: enemyX + ox,
            y: enemyFootY + 4,
            width: idx === 1 ? 38 : 26,
            height: idx === 1 ? 108 : 82,
            tilt: ox * -0.008,
            kind: 'ice',
            color: '#4fc3f7',
            coreColor: '#ffffff',
            life: 0,
            delay: idx * 0.04 * spdScale,
            maxLife: 0.62 * spdScale,
          });
        });
        starsRef.current.push({
          x: enemyX,
          y: enemyY - 12,
          radius: 76,
          points: 8,
          color: '#ffffff',
          secondaryColor: '#66c8ff',
          life: 0,
          delay: 0.08 * spdScale,
          maxLife: 0.54 * spdScale,
        });
        spawnRing(enemyX, enemyY - 6, 104, 0.52, 4.4, '#e1f5fe', 0.06 * spdScale);
        spawnBurst(enemyX, enemyY, 38, 128, 'prism', true);
        break;
      }
      case 'ice_eternal_blizzard_core': {
        // Tier-4 4 Orbiting Cryo-Prism Nodes firing converging glacier lances into enemy core!
        const offsets = [
          [-56, -54],
          [56, -50],
          [-60, 18],
          [58, 20],
        ];
        offsets.forEach(([ox, oy], idx) => {
          const sx = Math.min(w - 16, Math.max(16, enemyX + ox));
          const sy = Math.max(22, enemyY + oy);
          spawnSigil(sx, sy, 16, 0.85, 2, 0.36, '#b3e5fc', '#ffffff');
          orbsRef.current.push({
            x: sx,
            y: sy,
            sx,
            sy,
            tx: enemyX,
            ty: enemyY - 4,
            arcHeight: 0,
            t: 0,
            delay: idx * 0.055 * spdScale,
            duration: 0.16 * spdScale,
            color: '#66c8ff',
            coreColor: '#ffffff',
            element: 'ice',
            radius: 16,
            style: 'lance',
            trail: [],
            burstCount: 12,
            burstDone: false,
          });
        });
        spiresRef.current.push({
          x: enemyX,
          y: enemyFootY + 4,
          width: 44,
          height: 116,
          tilt: 0,
          kind: 'ice',
          color: '#66c8ff',
          coreColor: '#ffffff',
          life: 0,
          delay: 0.22 * spdScale,
          maxLife: 0.56 * spdScale,
        });
        spawnRing(enemyX, enemyY - 4, 114, 0.54, 4.6, '#ffffff', 0.22 * spdScale);
        spawnBurst(enemyX, enemyY - 4, 42, 142, 'prism', true);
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
          delay: 0,
          duration: 0.25 * spdScale,
          color: '#8bc34a',
          coreColor: '#f4ffd8',
          element: 'earth',
          radius: 19,
          style: 'boulder',
          trail: [],
          burstCount: Math.round(20 * lvMult),
          burstDone: false,
        });
        spawnRing(enemyX, enemyFootY, 64, 0.38, 3.2, '#a5d6a7', 0.24 * spdScale, 0.34);
        break;
      }
      case 'earth_vine': {
        [-16, 0, 16].forEach((ox, idx) => {
          spiresRef.current.push({
            x: enemyX + ox,
            y: enemyFootY + 3,
            width: 16,
            height: 68 + (idx === 1 ? 14 : 0),
            tilt: (idx - 1) * 0.22,
            kind: 'thorn',
            color: '#66bb6a',
            coreColor: '#e6ee9c',
            life: 0,
            delay: idx * 0.04 * spdScale,
            maxLife: 0.48 * spdScale,
          });
        });
        spawnBurst(enemyX, enemyY, 20, 78, 'leaf');
        break;
      }
      case 'earth_poison': {
        spawnSigil(enemyX, enemyFootY, 54, 0.32, 2, 0.56, '#9ccc65', '#e1bee7');
        spawnBurst(enemyX, enemyY, 30, 82, 'dot');
        spawnRing(enemyX, enemyY, 72, 0.46, 3.4, '#aed581');
        break;
      }
      case 'earth_briar_burst': {
        // Tier-2 Multi-thorn Briar Eruption + Lifesteal Return Wisps!
        [-24, -8, 8, 24].forEach((ox, idx) => {
          spiresRef.current.push({
            x: enemyX + ox,
            y: enemyFootY + 4,
            width: 20,
            height: 76 + (idx % 2) * 18,
            tilt: (idx - 1.5) * 0.16,
            kind: 'thorn',
            color: '#558b2f',
            coreColor: '#dce775',
            life: 0,
            delay: idx * 0.035 * spdScale,
            maxLife: 0.54 * spdScale,
          });
        });
        spawnRing(enemyX, enemyFootY, 84, 0.46, 3.8, '#81c784', 0.08 * spdScale, 0.34);
        spawnBurst(enemyX, enemyY, 28, 102, 'leaf', true);
        spawnLifestealReturn(0.18);
        break;
      }
      case 'earth_gaia_wrath': {
        // Tier-3 3 Towering Rune Stone Monoliths + Tectonic Shockwave + Lifesteal!
        spawnSigil(enemyX, enemyFootY, 74, 0.32, 3, 0.68, '#dce775', '#f4ffd8');
        [-24, 0, 24].forEach((ox, idx) => {
          spiresRef.current.push({
            x: enemyX + ox,
            y: enemyFootY + 5,
            width: idx === 1 ? 36 : 26,
            height: idx === 1 ? 106 : 82,
            tilt: (idx - 1) * 0.08,
            kind: 'monolith',
            color: '#7cb342',
            coreColor: '#fff59d',
            life: 0,
            delay: idx * 0.05 * spdScale,
            maxLife: 0.62 * spdScale,
          });
        });
        spawnRing(enemyX, enemyFootY, 106, 0.52, 4.4, '#dce775', 0.1 * spdScale, 0.34);
        spawnBurst(enemyX, enemyY, 36, 122, 'shard', true);
        spawnLifestealReturn(0.22);
        break;
      }
      case 'earth_avalon_sanctuary': {
        // Tier-4 Luminous World-Tree Yggdrasil Canopy & Golden Sanctuary Seal!
        spawnSigil(enemyX, enemyFootY, 82, 0.32, 4, 0.78, '#aed581', '#fff8c4');
        spiresRef.current.push({
          x: enemyX,
          y: enemyFootY + 4,
          width: 66,
          height: 126,
          tilt: 0,
          kind: 'worldtree',
          color: '#72cb50',
          coreColor: '#fff59d',
          life: 0,
          delay: 0,
          maxLife: 0.76 * spdScale,
        });
        spawnRing(enemyX, enemyY - 12, 112, 0.56, 4.4, '#fff59d', 0.12 * spdScale);
        spawnBurst(enemyX, enemyY - 18, 42, 116, 'leaf');
        spawnLifestealReturn(0.2);
        break;
      }

      // ===== ⚡ LIGHTNING SPELLS =====
      case 'lightning_bolt': {
        boltsRef.current.push({
          sx: enemyX - 18,
          sy: 8,
          tx: enemyX,
          ty: enemyY,
          color: '#ffd54f',
          coreColor: '#ffffff',
          width: 4.2,
          branches: 2,
          life: 0,
          delay: 0,
          maxLife: 0.3 * spdScale,
          seed: activeVfx.id * 1.3,
        });
        spawnBurst(enemyX, enemyY, Math.round(18 * lvMult), 96, 'dot');
        spawnRing(enemyX, enemyY, 54, 0.32, 2.8, '#fff59d');
        break;
      }
      case 'lightning_chain': {
        // High-voltage relay chain arc snapping from Hero Staff -> Mid-Air Relay Node -> Enemy!
        const relayX = (heroStaffX + enemyX) * 0.52;
        const relayY = h * 0.38;
        spawnSigil(relayX, relayY, 18, 0.85, 2, 0.34, '#80d8ff', '#ffffff');
        boltsRef.current.push({
          sx: heroStaffX,
          sy: heroStaffY,
          mx: relayX,
          my: relayY,
          tx: enemyX,
          ty: enemyY - 4,
          color: '#80d8ff',
          coreColor: '#ffffff',
          width: 4.6,
          branches: 3,
          life: 0,
          delay: 0,
          maxLife: 0.34 * spdScale,
          seed: activeVfx.id * 1.9,
        });
        boltsRef.current.push({
          sx: heroStaffX,
          sy: heroStaffY,
          mx: relayX + 8,
          my: relayY + 14,
          tx: enemyX,
          ty: enemyY + 6,
          color: '#ffd54f',
          coreColor: '#ffffff',
          width: 3.4,
          branches: 2,
          life: 0,
          delay: 0.05 * spdScale,
          maxLife: 0.32 * spdScale,
          seed: activeVfx.id * 2.7,
        });
        spawnBurst(enemyX, enemyY, 24, 106, 'dot');
        break;
      }
      case 'lightning_storm': {
        spawnSigil(enemyX, 24, 44, 0.34, 2, 0.52, '#ffd54f', '#80d8ff');
        [-18, 0, 18].forEach((ox, idx) => {
          boltsRef.current.push({
            sx: enemyX + ox * 0.8,
            sy: 24,
            tx: enemyX + ox * 0.5,
            ty: enemyY + 4,
            color: idx === 1 ? '#ffd54f' : '#80d8ff',
            coreColor: '#ffffff',
            width: idx === 1 ? 5.2 : 3.8,
            branches: 3,
            life: 0,
            delay: idx * 0.06 * spdScale,
            maxLife: 0.32 * spdScale,
            seed: activeVfx.id + idx * 3.1,
          });
        });
        spawnRing(enemyX, enemyFootY, 76, 0.42, 3.4, '#ffd54f', 0.1 * spdScale, 0.34);
        spawnBurst(enemyX, enemyY, 28, 112, 'dot', true);
        break;
      }
      case 'lightning_twin_thunder': {
        // Tier-2 X-Cross Synchronized Twin Golden-Cyan Thunderbolts!
        [-38, 38].forEach((ox, idx) => {
          spawnSigil(enemyX + ox, 24, 28, 0.35, 2, 0.44, idx === 0 ? '#ffd54f' : '#80d8ff', '#ffffff');
          boltsRef.current.push({
            sx: enemyX + ox,
            sy: 24,
            tx: enemyX - ox * 0.22,
            ty: enemyY + 6,
            color: idx === 0 ? '#ffd54f' : '#80d8ff',
            coreColor: '#ffffff',
            width: 5.6,
            branches: 3,
            life: 0,
            delay: idx * 0.07 * spdScale,
            maxLife: 0.36 * spdScale,
            seed: activeVfx.id + idx * 4.4,
          });
        });
        spawnRing(enemyX, enemyY, 86, 0.44, 3.8, '#fff59d', 0.07 * spdScale);
        spawnBurst(enemyX, enemyY, 32, 118, 'shard', true);
        break;
      }
      case 'lightning_thunder_judgment': {
        // Tier-3 Giant Sky Clockwork Astrolabe dropping 3 Heavy Judgment Thunder-Spears!
        spawnSigil(enemyX, 24, 62, 0.34, 3, 0.64, '#ffd54f', '#ffffff');
        spawnSigil(enemyX, enemyFootY, 68, 0.32, 3, 0.64, '#ffd54f', '#80d8ff');
        [0, 0.09, 0.18].forEach((d, idx) => {
          const ox = (idx - 1) * 16;
          boltsRef.current.push({
            sx: enemyX + ox,
            sy: 24,
            tx: enemyX + ox * 0.35,
            ty: enemyY + 6,
            color: idx === 2 ? '#ffd54f' : '#80d8ff',
            coreColor: '#ffffff',
            width: idx === 2 ? 7.2 : 5.2,
            branches: 4,
            life: 0,
            delay: d * spdScale,
            maxLife: 0.36 * spdScale,
            seed: activeVfx.id + idx * 5.3,
          });
          spawnRing(enemyX, enemyY, 72 + idx * 18, 0.38, 3.6, '#ffe082', d * spdScale);
        });
        spawnBurst(enemyX, enemyY, 38, 134, 'prism', true);
        break;
      }
      case 'lightning_astral_thunder_god': {
        // Tier-4 5-Hit Omnidirectional Astral Thunder-God Slashes + ATB Surge!
        spawnSigil(enemyX, enemyY - 4, 68, 0.88, 4, 0.66, '#ffd54f', '#d1b3ff');
        const angles = [-0.65, 0.65, -1.25, 1.25, 0];
        angles.forEach((ang, idx) => {
          const len = 76;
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
            branches: 3,
            life: 0,
            delay: idx * 0.055 * spdScale,
            maxLife: 0.32 * spdScale,
            seed: activeVfx.id + idx * 6.1,
          });
        });
        starsRef.current.push({
          x: enemyX,
          y: enemyY - 4,
          radius: 82,
          points: 8,
          color: '#ffffff',
          secondaryColor: '#ffd54f',
          life: 0,
          delay: 0.22 * spdScale,
          maxLife: 0.48 * spdScale,
        });
        spawnRing(enemyX, enemyY - 4, 114, 0.52, 4.6, '#ffd54f', 0.22 * spdScale);
        spawnBurst(enemyX, enemyY - 4, 46, 148, 'prism', true);
        break;
      }

      // Default / Basic Fireball & Wand Strike fallback
      default: {
        if (activeVfx.element === 'lightning') {
          boltsRef.current.push({
            sx: heroStaffX,
            sy: heroStaffY,
            tx: enemyX,
            ty: enemyY,
            color: pal.main,
            coreColor: pal.core,
            width: 3.8,
            branches: 2,
            life: 0,
            delay: 0,
            maxLife: 0.26 * spdScale,
            seed: activeVfx.id * 1.7,
          });
          spawnBurst(enemyX, enemyY, 16, 86);
        } else {
          orbsRef.current.push({
            x: heroStaffX,
            y: heroStaffY,
            sx: heroStaffX,
            sy: heroStaffY,
            tx: enemyX,
            ty: enemyY,
            arcHeight: activeVfx.element === 'earth' ? 34 : 20,
            t: 0,
            delay: 0,
            duration: 0.22 * spdScale,
            color: pal.main,
            coreColor: pal.core,
            element: activeVfx.element,
            radius: tier >= 3 ? 26 : tier >= 2 ? 21 : lv >= 2 ? 17 : 14,
            style: activeVfx.element === 'ice' ? 'lance' : 'orb',
            trail: [],
            burstCount: Math.round(18 * lvMult),
            burstDone: false,
          });
        }
        if (lv >= 2 || tier >= 2) {
          spawnRing(enemyX, enemyY, 54 + tier * 14, 0.38, 2.8 + tier * 0.4, pal.main, 0.2 * spdScale);
        }
        break;
      }
    }
  }, [activeVfx, battleSpeed, paused]);

  // Retina High-DPI 60fps Master Render Loop
  useEffect(() => {
    if (paused) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 390;
      const h = canvas.clientHeight || 286;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (ambientRef.current.length === 0) {
        ambientRef.current = createAmbientMotes(zoneId, w, h);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const drawMagicSigil = (
      cx: number,
      cy: number,
      radius: number,
      squashY: number,
      tier: number,
      rot: number,
      alpha: number,
      color: string,
      coreColor: string
    ) => {
      if (alpha <= 0.01 || radius <= 2) return;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, squashY);

      // Outer luminous ring
      ctx.globalAlpha = alpha * 0.88;
      ctx.strokeStyle = color;
      ctx.lineWidth = tier >= 4 ? 2.8 : 2.1;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Inner rune ring
      ctx.globalAlpha = alpha * 0.72;
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.74, 0, Math.PI * 2);
      ctx.stroke();

      // Inscribed rotating polygon / hexagram star for Tier 2+
      const polySides = tier >= 4 ? 6 : tier >= 2 ? 3 : 4;
      const drawPoly = (rPoly: number, angOffset: number) => {
        ctx.beginPath();
        for (let k = 0; k <= polySides; k += 1) {
          const a = rot + angOffset + (k * Math.PI * 2) / polySides;
          const px = Math.cos(a) * rPoly;
          const py = Math.sin(a) * rPoly;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      };

      ctx.globalAlpha = alpha * 0.68;
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = 1.35;
      drawPoly(radius * 0.74, 0);
      if (tier >= 2) {
        ctx.strokeStyle = color;
        drawPoly(radius * 0.74, Math.PI / polySides);
      }

      // Orbiting constellation nodes
      const nodes = tier >= 5 ? 12 : tier >= 3 ? 8 : 4;
      for (let k = 0; k < nodes; k += 1) {
        const a = -rot * 1.15 + (k * Math.PI * 2) / nodes;
        const nx = Math.cos(a) * radius;
        const ny = Math.sin(a) * radius;
        ctx.fillStyle = k % 2 === 0 ? coreColor : color;
        ctx.globalAlpha = alpha * 0.94;
        ctx.beginPath();
        ctx.arc(nx, ny, tier >= 4 ? 3.1 : 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const frame = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        rafId = requestAnimationFrame(frame);
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const w = canvas.clientWidth || 390;
      const h = canvas.clientHeight || 286;
      ctx.clearRect(0, 0, w, h);

      // 1. Living ambient watercolor motes
      ctx.globalCompositeOperation = 'source-over';
      for (const m of ambientRef.current) {
        m.phase += dt * 1.8;
        m.x += m.vx * dt;
        m.y += (m.vy + Math.sin(m.phase) * 4) * dt;
        if (m.x > w + 8) m.x = -8;
        if (m.x < -8) m.x = w + 8;
        if (m.y > h + 8) m.y = -8;
        if (m.y < -8) m.y = h + 8;

        ctx.globalAlpha = m.alpha * (0.65 + 0.35 * Math.sin(m.phase));
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'lighter';

      // 1.5. Full-Stage Golden Celestial Zodiac Grand Domain Array during Manual Tier-5 Origin (NO face cut-in!)
      if (originSeqRef.current) {
        const oPal = ELEMENT_PALETTE[originSeqRef.current.element];
        const rot = now * 0.0018;
        drawMagicSigil(w * 0.5, h * 0.77, w * 0.42, 0.24, 5, rot, 0.72, '#ffd978', oPal.main);
        drawMagicSigil(w * 0.77, h * 0.78, 62, 0.30, 4, -rot * 1.6, 0.88, oPal.main, '#fff6d1');
      } else if (enemyBoundRef.current) {
        drawMagicSigil(w * 0.77, h * 0.78, 54, 0.31, 3, now * 0.0022, 0.7, '#ffd978', '#fff4c4');
      }

      // 2. Rotating Caster & Target Magic Sigils
      const nextSigils: MagicSigil[] = [];
      for (const sg of sigilsRef.current) {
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
          sg.coreColor
        );
        nextSigils.push(sg);
      }
      sigilsRef.current = nextSigils;

      // 3. Ground Eruption Spires (Glacier Fangs, Rune Monoliths, Thorn Briars, World-Tree Canopy)
      const nextSpires: GroundSpire[] = [];
      for (const sp of spiresRef.current) {
        if (sp.delay > 0) {
          sp.delay -= dt;
          nextSpires.push(sp);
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

          const crownR = hw * 1.15 * rise;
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
        nextSpires.push(sp);
      }
      spiresRef.current = nextSpires;

      // 4. Hero Defensive Wards, Sanctuary Heal & Haste Streaks
      const nextWards: HeroWardEffect[] = [];
      for (const wd of wardsRef.current) {
        wd.life += dt;
        if (wd.life >= wd.maxLife) continue;
        const p = wd.life / wd.maxLife;
        const env = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8;
        ctx.save();
        ctx.translate(wd.x, wd.y);
        if (wd.kind === 'shield') {
          const r = 42 * (0.88 + 0.14 * Math.sin(p * Math.PI));
          ctx.globalAlpha = env * 0.78;
          ctx.strokeStyle = wd.color;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          for (let k = 0; k <= 6; k += 1) {
            const a = wd.life * 2.4 + (k * Math.PI) / 3;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r * 1.12;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();

          const g = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.15);
          g.addColorStop(0, 'rgba(0,0,0,0)');
          g.addColorStop(0.75, wd.color);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = env * 0.32;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
          ctx.fill();
        } else if (wd.kind === 'heal') {
          const colW = 36;
          const g = ctx.createLinearGradient(0, 42, 0, -68);
          g.addColorStop(0, wd.color);
          g.addColorStop(0.5, wd.coreColor);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = env * 0.52;
          ctx.fillStyle = g;
          ctx.fillRect(-colW, -68, colW * 2, 110);
        } else {
          // Haste golden speed streaks
          ctx.strokeStyle = wd.coreColor;
          ctx.lineWidth = 2.2;
          ctx.globalAlpha = env * 0.85;
          for (let s = -2; s <= 2; s += 1) {
            const sy = s * 14;
            const sx = -36 + p * 46;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + 34, sy);
            ctx.stroke();
          }
        }
        ctx.restore();
        nextWards.push(wd);
      }
      wardsRef.current = nextWards;

      // 5. Sky Pillars, Blazing Meteors, Spiraling Fire Vortexes & Crimson Supernova
      const nextBeams: OriginStrikeBeam[] = [];
      for (const bm of beamsRef.current) {
        if (bm.delay > 0) {
          bm.delay -= dt;
          nextBeams.push(bm);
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
        nextBeams.push(bm);
      }
      beamsRef.current = nextBeams;

      // 6. Real-Time Multi-Branched Jagged Lightning Bolts, Chains & Thunder-God Slashes
      const nextBolts: LightningBolt[] = [];
      for (const bt of boltsRef.current) {
        if (bt.delay > 0) {
          bt.delay -= dt;
          nextBolts.push(bt);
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
          const pts: Array<{ x: number; y: number }> = [{ x: x0, y: y0 }];
          for (let s = 1; s < segs; s += 1) {
            const f = s / segs;
            const jitter = Math.sin(bt.seed * 7.3 + seedOffset + s * 3.7 + p * 26) * 11;
            pts.push({ x: x0 + dx * f + px * jitter, y: y0 + dy * f + py * jitter });
          }
          pts.push({ x: x1, y: y1 });

          ctx.beginPath();
          pts.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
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
            const anchor = pts[Math.min(pts.length - 2, 2 + b * 2)];
            const bAng = Math.atan2(dy, dx) + (b % 2 === 0 ? 0.55 : -0.55);
            const bLen = 18 + b * 6;
            ctx.beginPath();
            ctx.moveTo(anchor.x, anchor.y);
            ctx.lineTo(anchor.x + Math.cos(bAng) * bLen, anchor.y + Math.sin(bAng) * bLen);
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

        // Endpoint electric flash
        const fg = ctx.createRadialGradient(bt.tx, bt.ty, 1, bt.tx, bt.ty, bt.width * 5.2);
        fg.addColorStop(0, '#ffffff');
        fg.addColorStop(0.45, bt.color);
        fg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = env * 0.88;
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(bt.tx, bt.ty, bt.width * 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        nextBolts.push(bt);
      }
      boltsRef.current = nextBolts;

      // 7. Tapered Ribbon-Trail Projectiles, Spears, Phoenix Wings, Boulders & Lifesteal Wisps
      const nextOrbs: RibbonProjectile[] = [];
      for (const orb of orbsRef.current) {
        if (orb.delay > 0) {
          orb.delay -= dt;
          nextOrbs.push(orb);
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

        orb.trail.push({ x: orb.x, y: orb.y });
        if (orb.trail.length > 10) orb.trail.shift();

        // Draw smooth tapered glowing mana ribbon trail
        if (orb.trail.length >= 2) {
          for (let k = 1; k < orb.trail.length; k += 1) {
            const tf = k / orb.trail.length;
            ctx.beginPath();
            ctx.moveTo(orb.trail[k - 1].x, orb.trail[k - 1].y);
            ctx.lineTo(orb.trail[k].x, orb.trail[k].y);
            ctx.strokeStyle = tf > 0.72 ? orb.coreColor : orb.color;
            ctx.lineWidth = orb.radius * 0.78 * tf;
            ctx.lineCap = 'round';
            ctx.globalAlpha = tf * 0.62;
            ctx.stroke();
          }
        }

        const pal = ELEMENT_PALETTE[orb.element];
        if (particlesRef.current.length < MAX_PARTICLES && Math.random() < 0.75) {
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
            shape: orb.element === 'ice' ? 'shard' : 'dot',
          });
        }

        ctx.save();
        ctx.translate(orb.x, orb.y);
        if (orb.style === 'lance' || orb.style === 'wing') {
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
          const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, rHead);
          grad.addColorStop(0, orb.coreColor);
          grad.addColorStop(0.45, orb.color);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, rHead, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        if (p < 1) {
          nextOrbs.push(orb);
        } else if (!orb.burstDone) {
          orb.burstDone = true;
          const cnt = Math.min(36, orb.burstCount);
          for (let i = 0; i < cnt; i += 1) {
            if (particlesRef.current.length >= MAX_PARTICLES) particlesRef.current.shift();
            const a = (Math.PI * 2 * i) / cnt + (Math.random() - 0.5) * 0.4;
            const spd = 48 + Math.random() * 88;
            particlesRef.current.push({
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
                orb.element === 'ice' || orb.style === 'boulder'
                  ? 'shard'
                  : orb.style === 'wisp'
                    ? 'leaf'
                    : 'dot',
              rot: Math.random() * Math.PI,
              vrot: (Math.random() - 0.5) * 8,
              groundY: orb.style === 'boulder' ? h * 0.80 : undefined,
            });
          }
        }
      }
      orbsRef.current = nextOrbs;

      // 8. Critical Cross-Stars & 4-Element Combo Reaction Starbursts
      const nextStars: StarFlash[] = [];
      for (const st of starsRef.current) {
        if (st.delay > 0) {
          st.delay -= dt;
          nextStars.push(st);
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
        nextStars.push(st);
      }
      starsRef.current = nextStars;

      // 9. Expanding Shockwave & Ground Perspective Rings
      const nextRings: ShockRing[] = [];
      for (const rg of ringsRef.current) {
        if (rg.delay > 0) {
          rg.delay -= dt;
          nextRings.push(rg);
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
        nextRings.push(rg);
      }
      ringsRef.current = nextRings;

      // 10. Physics Particles (Embers, Crystal Shards, World-Tree Leaves & Dimensional Prism Shards with Ground Bounce!)
      const nextParticles: BurstParticle[] = [];
      for (const pt of particlesRef.current) {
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
        nextParticles.push(pt);
      }
      particlesRef.current = nextParticles;
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [zoneId, paused]);

  return <canvas ref={canvasRef} className="battle-fx-canvas" aria-hidden="true" />;
};

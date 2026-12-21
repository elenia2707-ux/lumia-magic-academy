import React, { useEffect, useRef } from 'react';
import type { BattleVfx, ElementType, OriginSequenceState } from '../types/game';

interface BattleCanvasFxProps {
  zoneId: string;
  activeVfx: BattleVfx | null;
  originSequence?: OriginSequenceState;
  enemyBound?: boolean;
  paused?: boolean;
}

interface OriginStrikeBeam {
  element: ElementType;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  width: number;
  life: number;
  maxLife: number;
  isFinisher: boolean;
  seed: number;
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
}

interface TravelingOrb {
  x: number;
  y: number;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  t: number;
  duration: number;
  color: string;
  coreColor: string;
  element: ElementType;
  radius: number;
  burstCount: number;
  burstDone: boolean;
}

interface ShockRing {
  x: number;
  y: number;
  maxR: number;
  life: number;
  maxLife: number;
  color: string;
  lineWidth: number;
}

const ELEMENT_PALETTE: Record<ElementType, { main: string; core: string; sparks: string[] }> = {
  fire: {
    main: '#ff7033',
    core: '#fff4c2',
    sparks: ['#ffae42', '#ff5722', '#ffe082', '#ff8a50'],
  },
  ice: {
    main: '#6ec6ff',
    core: '#f0fbff',
    sparks: ['#b3e5fc', '#81d4fa', '#ffffff', '#4fc3f7'],
  },
  earth: {
    main: '#7ec850',
    core: '#f4ffd6',
    sparks: ['#a5d6a7', '#dce775', '#81c784', '#ffe082'],
  },
  lightning: {
    main: '#ffd54f',
    core: '#ffffff',
    sparks: ['#fff59d', '#80d8ff', '#ffd740', '#ffffff'],
  },
};

function createAmbientMotes(zoneId: string, w: number, h: number): AmbientMote[] {
  const count =
    zoneId === 'frozen_lake' ||
    zoneId === 'blizzard_spire_wall' ||
    zoneId === 'astral_abyss_archive' ||
    zoneId === 'temporal_rift_corridor' ||
    zoneId === 'genesis_constellation_altar' ||
    zoneId === 'demon_obsidian_frontier' ||
    zoneId === 'demon_king_citadel' ||
    zoneId === 'festival_lantern_street' ||
    zoneId === 'misty_forest' ||
    zoneId === 'starlight_observatory' ||
    zoneId === 'ancient_altar'
      ? 24
      : 18;
  const colors =
    zoneId === 'coral_beach_cove'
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
  originSequence,
  enemyBound = false,
  paused = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<BurstParticle[]>([]);
  const orbsRef = useRef<TravelingOrb[]>([]);
  const ringsRef = useRef<ShockRing[]>([]);
  const beamsRef = useRef<OriginStrikeBeam[]>([]);
  const ambientRef = useRef<AmbientMote[]>([]);
  const originSeqRef = useRef<OriginSequenceState | undefined>(originSequence);
  const enemyBoundRef = useRef<boolean>(enemyBound);
  const lastVfxIdRef = useRef<number>(0);

  useEffect(() => {
    originSeqRef.current = originSequence;
    enemyBoundRef.current = enemyBound;
  }, [originSequence, enemyBound]);

  // Re-seed ambient motes when switching zone
  useEffect(() => {
    const canvas = canvasRef.current;
    const w = canvas?.clientWidth || 390;
    const h = canvas?.clientHeight || 278;
    ambientRef.current = createAmbientMotes(zoneId, w, h);
  }, [zoneId]);

  // Spawn high-craft physics particles & Tier-1/Tier-2/Tier-3 escalated rings (ZERO screen shake!)
  useEffect(() => {
    if (paused || !activeVfx || activeVfx.id === lastVfxIdRef.current) return;
    lastVfxIdRef.current = activeVfx.id;

    const canvas = canvasRef.current;
    const w = canvas?.clientWidth || 390;
    const h = canvas?.clientHeight || 278;
    const pal = ELEMENT_PALETTE[activeVfx.element];
    const rawSpellLv = activeVfx.spellLevel ?? 1;
    const lv = rawSpellLv >= 20 ? 3 : rawSpellLv >= 10 ? 2 : 1;
    const tier = activeVfx.spellTier ?? 1;
    const lvMult =
      (lv === 3 ? 2.1 : lv === 2 ? 1.5 : 1.0) *
      (tier >= 5 ? 2.2 : tier >= 4 ? 1.85 : tier >= 3 ? 1.65 : tier >= 2 ? 1.35 : 1.0);

    const heroStaffX = w * 0.31;
    const heroStaffY = h * 0.62;
    const petX = w * 0.35;
    const petY = h * 0.78;
    const subPetX = w * 0.11;
    const subPetY = h * 0.71;
    const enemyX = w * 0.77;
    const enemyY = h * 0.69;
    const heroCenterX = w * 0.21;
    const heroCenterY = h * 0.72;

    const spawnBurst = (cx: number, cy: number, count: number, speed: number) => {
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const mag = speed * (0.45 + Math.random() * 0.85);
        particlesRef.current.push({
          x: cx + (Math.random() - 0.5) * 14,
          y: cy + (Math.random() - 0.5) * 14,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag - 18,
          r:
            (1.5 + Math.random() * 2.6) *
            (tier >= 3 ? 1.45 : tier >= 2 ? 1.3 : lv === 3 ? 1.2 : lv === 2 ? 1.1 : 1),
          life: 0,
          maxLife: 0.38 + Math.random() * 0.38,
          color: pal.sparks[Math.floor(Math.random() * pal.sparks.length)],
          gravity: activeVfx.element === 'fire' ? -45 : 75,
        });
      }
    };

    const spawnRing = (
      cx: number,
      cy: number,
      maxR: number,
      maxLife: number,
      lineWidth: number,
      color = pal.main
    ) => {
      ringsRef.current.push({
        x: cx,
        y: cy,
        maxR,
        life: 0,
        maxLife,
        color,
        lineWidth,
      });
    };

    // Staff-tip charging sparkles & multi-wave rings for Tier-2 / Tier-3 / Lv.2+
    if (activeVfx.caster === 'hero') {
      spawnBurst(heroStaffX, heroStaffY, Math.round(10 * lvMult), 44 * (lv >= 2 || tier >= 2 ? 1.25 : 1));
      if (tier >= 3) {
        spawnRing(heroStaffX, heroStaffY, 56, 0.36, 4.2, '#ffe899');
        spawnRing(heroStaffX, heroStaffY, 38, 0.28, 3.0, pal.core);
        spawnRing(heroStaffX, heroStaffY, 22, 0.2, 2.4, pal.main);
      } else if (tier >= 2) {
        spawnRing(heroStaffX, heroStaffY, 44, 0.3, 3.6, pal.core);
        spawnRing(heroStaffX, heroStaffY, 26, 0.22, 2.6, pal.main);
      } else if (lv >= 2) {
        spawnRing(heroStaffX, heroStaffY, lv === 3 ? 34 : 24, 0.26, lv === 3 ? 3.2 : 2.2);
      }
    }

    // Dedicated 6th-Job Origin Multi-Hit Heaven-to-Enemy Strike Choreography!
    if (tier >= 5 && activeVfx.caster === 'hero') {
      const hitIdx = activeVfx.originHitIndex ?? 1;
      const isFin = Boolean(activeVfx.isOriginFinisher);
      // Slight horizontal spread across hits 1..6 so spears/pillars rain from varied sky angles onto the enemy
      const angleSpread = ((hitIdx % 3) - 1) * 28 + (isFin ? 0 : (hitIdx % 2 === 0 ? 14 : -14));
      const skyStartX =
        activeVfx.element === 'lightning'
          ? w * 0.44 + (hitIdx - 1) * 22
          : Math.max(w * 0.35, Math.min(w * 0.94, enemyX + angleSpread));

      beamsRef.current.push({
        element: activeVfx.element,
        sx: skyStartX,
        sy: -10,
        tx: enemyX + (isFin ? 0 : ((hitIdx % 3) - 1) * 8),
        ty: enemyY + 6,
        width: isFin ? 46 : 26,
        life: 0,
        maxLife: isFin ? 0.56 : 0.34,
        isFinisher: isFin,
        seed: hitIdx * 1.71,
      });

      spawnBurst(enemyX, enemyY - 4, isFin ? 44 : 24, isFin ? 155 : 108);
      if (isFin) {
        spawnRing(enemyX, enemyY, 138, 0.62, 5.6, '#fff0a6');
        spawnRing(enemyX, enemyY, 96, 0.48, 4.4, pal.main);
        spawnRing(enemyX, enemyY, 56, 0.34, 3.2, pal.core);
      } else {
        spawnRing(enemyX, enemyY, 88, 0.38, 4.0, '#ffe899');
        spawnRing(enemyX, enemyY, 52, 0.28, 2.8, pal.core);
      }
      return;
    }

    if (activeVfx.style === 'fire_projectile') {
      orbsRef.current.push({
        x: heroStaffX,
        y: heroStaffY,
        sx: heroStaffX,
        sy: heroStaffY,
        tx: enemyX,
        ty: enemyY,
        t: 0,
        duration: 0.24,
        color: pal.main,
        coreColor: pal.core,
        element: activeVfx.element,
        radius: tier >= 3 ? 32 : tier >= 2 ? 27 : lv === 3 ? 23 : lv === 2 ? 19 : 16,
        burstCount: Math.round(22 * lvMult),
        burstDone: false,
      });
      if (tier >= 3) {
        spawnRing(enemyX, enemyY, 102, 0.54, 4.6, '#ffe899');
        spawnRing(enemyX, enemyY, 76, 0.42, 3.6, pal.main);
        spawnRing(enemyX, enemyY, 46, 0.3, 2.6, pal.core);
      } else if (tier >= 2) {
        spawnRing(enemyX, enemyY, 84, 0.46, 4.0, pal.main);
        spawnRing(enemyX, enemyY, 54, 0.32, 2.8, pal.core);
      } else if (lv >= 2) {
        spawnRing(enemyX, enemyY, lv === 3 ? 72 : 52, 0.42, lv === 3 ? 3.6 : 2.4);
      }
    } else if (activeVfx.style === 'pet_orb') {
      const originX = activeVfx.caster === 'subPet' ? subPetX : petX;
      const originY = activeVfx.caster === 'subPet' ? subPetY : petY;
      orbsRef.current.push({
        x: originX,
        y: originY,
        sx: originX,
        sy: originY,
        tx: enemyX,
        ty: enemyY,
        t: 0,
        duration: 0.26,
        color: pal.main,
        coreColor: pal.core,
        element: activeVfx.element,
        radius: activeVfx.caster === 'subPet' ? 12 : 14,
        burstCount: activeVfx.caster === 'subPet' ? 14 : 18,
        burstDone: false,
      });
    } else if (activeVfx.style === 'enemy_bolt') {
      orbsRef.current.push({
        x: enemyX,
        y: enemyY,
        sx: enemyX,
        sy: enemyY,
        tx: heroCenterX,
        ty: heroCenterY,
        t: 0,
        duration: 0.26,
        color: pal.main,
        coreColor: pal.core,
        element: activeVfx.element,
        radius: tier >= 3 ? 28 : tier >= 2 ? 22 : 14,
        burstCount: tier >= 3 ? 38 : tier >= 2 ? 28 : 16,
        burstDone: false,
      });
      if (tier >= 2) {
        spawnRing(heroCenterX, heroCenterY, tier >= 3 ? 82 : 64, 0.44, 3.6, pal.main);
      }
    } else if (
      activeVfx.style === 'ice_lance' ||
      activeVfx.style === 'earth_rise' ||
      activeVfx.style === 'lightning_strike'
    ) {
      spawnBurst(
        enemyX,
        enemyY,
        Math.round(24 * lvMult),
        94 * (tier >= 3 ? 1.38 : tier >= 2 ? 1.25 : lv === 3 ? 1.2 : 1)
      );
      if (tier >= 3) {
        spawnRing(enemyX, enemyY, 104, 0.54, 4.6, '#ffe899');
        spawnRing(enemyX, enemyY, 76, 0.42, 3.6, pal.main);
        spawnRing(enemyX, enemyY, 46, 0.3, 2.6, pal.core);
      } else if (tier >= 2) {
        spawnRing(enemyX, enemyY, 86, 0.46, 4.0, pal.main);
        spawnRing(enemyX, enemyY, 54, 0.32, 2.8, pal.core);
      } else if (lv >= 2) {
        spawnRing(enemyX, enemyY, lv === 3 ? 74 : 52, 0.4, lv === 3 ? 3.5 : 2.2);
      }
      if (lv === 3 && tier < 2) {
        spawnRing(enemyX, enemyY, 46, 0.28, 2.2);
      }
    } else {
      const targetX = activeVfx.target === 'enemy' ? enemyX : heroCenterX;
      const targetY = activeVfx.target === 'enemy' ? enemyY : heroCenterY;
      spawnBurst(targetX, targetY, Math.round(18 * lvMult), 62);
      if (lv >= 2 || tier >= 2) {
        spawnRing(targetX, targetY, tier >= 3 ? 78 : lv === 3 || tier >= 2 ? 64 : 44, 0.44, 3);
      }
    }
  }, [activeVfx, paused]);

  // 60fps animation loop — completely paused when modals are open or tab is hidden to save iPhone battery!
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
      const h = canvas.clientHeight || 278;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (ambientRef.current.length === 0) {
        ambientRef.current = createAmbientMotes(zoneId, w, h);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const frame = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        rafId = requestAnimationFrame(frame);
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const w = canvas.clientWidth || 390;
      const h = canvas.clientHeight || 278;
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

        const pulse = m.alpha * (0.65 + 0.35 * Math.sin(m.phase));
        ctx.globalAlpha = pulse;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 1.5. Golden Rotating Constellation Bind Seal around Enemy Feet (active during Origin & 2-turn astral_bind!)
      if (enemyBoundRef.current || originSeqRef.current) {
        const bx = w * 0.77;
        const by = h * 0.76;
        const rot = now * 0.0022;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.translate(bx, by);

        // Outer & inner golden brass astrolabe ellipses
        ctx.globalAlpha = originSeqRef.current ? 0.88 : 0.68;
        ctx.strokeStyle = '#ffd978';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 54, 17, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = originSeqRef.current ? 0.72 : 0.5;
        ctx.strokeStyle = '#fff4c4';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, 39, 12, 0, 0, Math.PI * 2);
        ctx.stroke();

        // 6 orbiting constellation starlight nodes locking the enemy
        for (let k = 0; k < 6; k += 1) {
          const ang = rot + (k * Math.PI) / 3;
          const nx = Math.cos(ang) * 54;
          const ny = Math.sin(ang) * 17;
          ctx.fillStyle = '#fff8dc';
          ctx.globalAlpha = 0.9;
          ctx.beginPath();
          ctx.arc(nx, ny, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 2. Additive glowing spell orbs, Origin sky-beams & impact sparks
      ctx.globalCompositeOperation = 'lighter';

      const nextBeams: OriginStrikeBeam[] = [];
      for (const bm of beamsRef.current) {
        bm.life += dt;
        if (bm.life >= bm.maxLife) continue;
        const prog = bm.life / bm.maxLife;
        const env = prog < 0.22 ? prog / 0.22 : 1 - (prog - 0.22) / 0.78;
        const pal = ELEMENT_PALETTE[bm.element];

        ctx.save();
        if (bm.element === 'lightning') {
          // Jagged Clock-Hand Lightning Spear Bolt + golden core
          ctx.globalAlpha = Math.max(0, env * 0.95);
          ctx.strokeStyle = pal.main;
          ctx.lineWidth = bm.isFinisher ? 8 : 5;
          ctx.beginPath();
          ctx.moveTo(bm.sx, bm.sy);
          const segs = 6;
          for (let s = 1; s < segs; s += 1) {
            const f = s / segs;
            const jx = Math.sin(bm.seed * 7 + s * 2.9 + prog * 18) * (bm.isFinisher ? 16 : 11);
            ctx.lineTo(bm.sx + (bm.tx - bm.sx) * f + jx, bm.sy + (bm.ty - bm.sy) * f);
          }
          ctx.lineTo(bm.tx, bm.ty);
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = bm.isFinisher ? 3.5 : 2.2;
          ctx.stroke();
        } else {
          // Translucent Watercolor Sky Pillar / Glacier Lance / World-Tree Sunbeam
          const bw = bm.width * (0.65 + 0.45 * env);
          const dx = bm.tx - bm.sx;
          const dy = bm.ty - bm.sy;
          const len = Math.max(1, Math.hypot(dx, dy));
          const nx = -dy / len;
          const ny = dx / len;

          ctx.globalAlpha = Math.max(0, env * 0.48);
          ctx.fillStyle = pal.main;
          ctx.beginPath();
          ctx.moveTo(bm.sx - nx * bw * 0.55, bm.sy - ny * bw * 0.55);
          ctx.lineTo(bm.sx + nx * bw * 0.55, bm.sy + ny * bw * 0.55);
          ctx.lineTo(bm.tx + nx * bw, bm.ty + ny * bw);
          ctx.lineTo(bm.tx - nx * bw, bm.ty - ny * bw);
          ctx.closePath();
          ctx.fill();

          ctx.globalAlpha = Math.max(0, env * 0.78);
          ctx.fillStyle = pal.core;
          ctx.beginPath();
          ctx.moveTo(bm.sx - nx * bw * 0.22, bm.sy - ny * bw * 0.22);
          ctx.lineTo(bm.sx + nx * bw * 0.22, bm.sy + ny * bw * 0.22);
          ctx.lineTo(bm.tx + nx * bw * 0.38, bm.ty + ny * bw * 0.38);
          ctx.lineTo(bm.tx - nx * bw * 0.38, bm.ty - ny * bw * 0.38);
          ctx.closePath();
          ctx.fill();
        }

        // Ground impact flare
        const flareR = (bm.isFinisher ? 54 : 34) * (0.6 + 0.5 * env);
        const g = ctx.createRadialGradient(bm.tx, bm.ty - 6, 2, bm.tx, bm.ty - 6, flareR);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.45, pal.main);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = Math.max(0, env * 0.9);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bm.tx, bm.ty - 6, flareR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        nextBeams.push(bm);
      }
      beamsRef.current = nextBeams;

      const nextOrbs: TravelingOrb[] = [];
      for (const orb of orbsRef.current) {
        orb.t += dt;
        const p = Math.min(1, orb.t / orb.duration);
        const ease = 1 - (1 - p) * (1 - p);
        const arcY = -Math.sin(p * Math.PI) * 24;
        orb.x = orb.sx + (orb.tx - orb.sx) * ease;
        orb.y = orb.sy + (orb.ty - orb.sy) * ease + arcY;

        const pal = ELEMENT_PALETTE[orb.element];
        particlesRef.current.push({
          x: orb.x + (Math.random() - 0.5) * 6,
          y: orb.y + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 28,
          vy: (Math.random() - 0.5) * 28 - 10,
          r: 1.8 + Math.random() * 2.2,
          life: 0,
          maxLife: 0.24,
          color: pal.sparks[Math.floor(Math.random() * pal.sparks.length)],
          gravity: 0,
        });

        const rHead = orb.radius;
        const grad = ctx.createRadialGradient(orb.x, orb.y, 1, orb.x, orb.y, rHead);
        grad.addColorStop(0, orb.coreColor);
        grad.addColorStop(0.42, orb.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, rHead, 0, Math.PI * 2);
        ctx.fill();

        if (p < 1) {
          nextOrbs.push(orb);
        } else if (!orb.burstDone) {
          orb.burstDone = true;
          const cnt = orb.burstCount;
          for (let i = 0; i < cnt; i += 1) {
            const a = (Math.PI * 2 * i) / cnt + (Math.random() - 0.5) * 0.4;
            const spd = 45 + Math.random() * 82;
            particlesRef.current.push({
              x: orb.tx,
              y: orb.ty,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd - 15,
              r: 1.6 + Math.random() * 2.8,
              life: 0,
              maxLife: 0.34 + Math.random() * 0.28,
              color: pal.sparks[Math.floor(Math.random() * pal.sparks.length)],
              gravity: orb.element === 'fire' ? -40 : 60,
            });
          }
        }
      }
      orbsRef.current = nextOrbs;

      const nextRings: ShockRing[] = [];
      for (const rg of ringsRef.current) {
        rg.life += dt;
        if (rg.life >= rg.maxLife) continue;
        const prog = rg.life / rg.maxLife;
        const ease = 1 - Math.pow(1 - prog, 3);
        const rad = 6 + rg.maxR * ease;
        ctx.globalAlpha = (1 - prog) * 0.78;
        ctx.strokeStyle = rg.color;
        ctx.lineWidth = rg.lineWidth * (1 - prog * 0.55);
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rad, 0, Math.PI * 2);
        ctx.stroke();
        nextRings.push(rg);
      }
      ringsRef.current = nextRings;

      const nextParticles: BurstParticle[] = [];
      for (const pt of particlesRef.current) {
        pt.life += dt;
        if (pt.life >= pt.maxLife) continue;
        pt.vy += pt.gravity * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        const alpha = 1 - pt.life / pt.maxLife;
        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * (0.45 + 0.55 * alpha), 0, Math.PI * 2);
        ctx.fill();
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

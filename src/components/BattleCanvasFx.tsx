import React, { useEffect, useRef } from 'react';
import type { BattleVfx, ElementType } from '../types/game';

interface BattleCanvasFxProps {
  zoneId: string;
  activeVfx: BattleVfx | null;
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
  const count = zoneId === 'misty_forest' ? 22 : 18;
  const colors =
    zoneId === 'crystal_cave'
      ? ['rgba(235,195,255,0.75)', 'rgba(175,225,255,0.75)', 'rgba(255,245,255,0.8)']
      : zoneId === 'misty_forest'
        ? ['rgba(220,242,205,0.65)', 'rgba(255,244,195,0.75)', 'rgba(198,225,215,0.6)']
        : ['rgba(255,246,210,0.78)', 'rgba(255,226,185,0.7)', 'rgba(255,235,235,0.65)'];

  return Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx:
      zoneId === 'hill_trail'
        ? 6 + Math.random() * 10
        : zoneId === 'misty_forest'
          ? 4 + Math.random() * 8
          : (Math.random() - 0.5) * 6,
    vy:
      zoneId === 'crystal_cave'
        ? -(4 + Math.random() * 8)
        : 2 + Math.random() * 6,
    r: 1.1 + Math.random() * 2.1,
    alpha: 0.28 + Math.random() * 0.45,
    phase: Math.random() * Math.PI * 2,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));
}

export const BattleCanvasFx: React.FC<BattleCanvasFxProps> = ({ zoneId, activeVfx }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<BurstParticle[]>([]);
  const orbsRef = useRef<TravelingOrb[]>([]);
  const ringsRef = useRef<ShockRing[]>([]);
  const ambientRef = useRef<AmbientMote[]>([]);
  const lastVfxIdRef = useRef<number>(0);

  // Re-seed ambient motes when switching zone
  useEffect(() => {
    const canvas = canvasRef.current;
    const w = canvas?.clientWidth || 390;
    const h = canvas?.clientHeight || 278;
    ambientRef.current = createAmbientMotes(zoneId, w, h);
  }, [zoneId]);

  // Spawn high-craft physics particles & Lv.1-3 escalated rings whenever a new spell triggers
  useEffect(() => {
    if (!activeVfx || activeVfx.id === lastVfxIdRef.current) return;
    lastVfxIdRef.current = activeVfx.id;

    const canvas = canvasRef.current;
    const w = canvas?.clientWidth || 390;
    const h = canvas?.clientHeight || 278;
    const pal = ELEMENT_PALETTE[activeVfx.element];
    const lv = Math.max(1, Math.min(3, activeVfx.spellLevel ?? 1));
    const lvMult = lv === 3 ? 2.2 : lv === 2 ? 1.55 : 1.0;

    const heroStaffX = w * 0.31;
    const heroStaffY = h * 0.62;
    const petX = w * 0.35;
    const petY = h * 0.78;
    const enemyX = w * 0.77;
    const enemyY = h * 0.69;
    const heroCenterX = w * 0.21;
    const heroCenterY = h * 0.72;

    const spawnBurst = (cx: number, cy: number, count: number, speed: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const mag = speed * (0.45 + Math.random() * 0.85);
        particlesRef.current.push({
          x: cx + (Math.random() - 0.5) * 14,
          y: cy + (Math.random() - 0.5) * 14,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag - 18,
          r: (1.5 + Math.random() * 2.6) * (lv === 3 ? 1.25 : lv === 2 ? 1.1 : 1),
          life: 0,
          maxLife: 0.38 + Math.random() * 0.36,
          color: pal.sparks[Math.floor(Math.random() * pal.sparks.length)],
          gravity: activeVfx.element === 'fire' ? -45 : 75,
        });
      }
    };

    const spawnRing = (cx: number, cy: number, maxR: number, maxLife: number, lineWidth: number) => {
      ringsRef.current.push({
        x: cx,
        y: cy,
        maxR,
        life: 0,
        maxLife,
        color: pal.main,
        lineWidth,
      });
    };

    // Casting sparkles & Lv.2/Lv.3 staff-tip charging ring around hero's staff
    if (activeVfx.caster === 'hero') {
      spawnBurst(heroStaffX, heroStaffY, Math.round(10 * lvMult), 42 * (lv >= 2 ? 1.15 : 1));
      if (lv >= 2) {
        spawnRing(heroStaffX, heroStaffY, lv === 3 ? 34 : 24, 0.26, lv === 3 ? 3.2 : 2.2);
      }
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
        radius: lv === 3 ? 23 : lv === 2 ? 19 : 16,
        burstCount: Math.round(22 * lvMult),
        burstDone: false,
      });
      if (lv >= 2) {
        spawnRing(enemyX, enemyY, lv === 3 ? 72 : 52, 0.42, lv === 3 ? 3.6 : 2.4);
      }
    } else if (activeVfx.style === 'pet_orb') {
      orbsRef.current.push({
        x: petX,
        y: petY,
        sx: petX,
        sy: petY,
        tx: enemyX,
        ty: enemyY,
        t: 0,
        duration: 0.26,
        color: pal.main,
        coreColor: pal.core,
        element: activeVfx.element,
        radius: 14,
        burstCount: 18,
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
        radius: 14,
        burstCount: 16,
        burstDone: false,
      });
    } else if (
      activeVfx.style === 'ice_lance' ||
      activeVfx.style === 'earth_rise' ||
      activeVfx.style === 'lightning_strike'
    ) {
      spawnBurst(enemyX, enemyY, Math.round(24 * lvMult), 92 * (lv === 3 ? 1.2 : 1));
      if (lv >= 2) {
        spawnRing(enemyX, enemyY, lv === 3 ? 74 : 52, 0.4, lv === 3 ? 3.5 : 2.2);
      }
      if (lv === 3) {
        spawnRing(enemyX, enemyY, 46, 0.28, 2.2);
      }
    } else {
      // Heal / Shield / Buff around Hero
      spawnBurst(heroCenterX, heroCenterY, Math.round(18 * lvMult), 62);
      if (lv >= 2) {
        spawnRing(heroCenterX, heroCenterY, lv === 3 ? 62 : 44, 0.44, lv === 3 ? 3 : 2);
      }
    }
  }, [activeVfx]);

  // 60fps animation loop
  useEffect(() => {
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
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const w = canvas.clientWidth || 390;
      const h = canvas.clientHeight || 278;
      ctx.clearRect(0, 0, w, h);

      // 1. Living ambient watercolor dust / crystal glints / forest motes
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

      // 2. Additive glowing spell orbs & impact sparks
      ctx.globalCompositeOperation = 'lighter';

      const nextOrbs: TravelingOrb[] = [];
      for (const orb of orbsRef.current) {
        orb.t += dt;
        const p = Math.min(1, orb.t / orb.duration);
        const ease = 1 - (1 - p) * (1 - p);
        const arcY = -Math.sin(p * Math.PI) * 24;
        orb.x = orb.sx + (orb.tx - orb.sx) * ease;
        orb.y = orb.sy + (orb.ty - orb.sy) * ease + arcY;

        // Trail spark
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

        // Draw luminous orb head (scales with spell level!)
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
          for (let i = 0; i < cnt; i++) {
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

      // 2.5) Expanding Lv.2 / Lv.3 elemental charge & impact rings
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
  }, [zoneId]);

  return <canvas ref={canvasRef} className="battle-fx-canvas" aria-hidden="true" />;
};

import React, { useEffect, useRef, useState } from 'react';
import { ELEMENTS, STATUS_META } from '../data/elements';
import { ZONE_MAP } from '../data/monsters';
import { soundEngine } from '../engine/sound';
import type { BattleState, BattleVfx } from '../types/game';
import { BattleCanvasFx } from './BattleCanvasFx';

interface BattleStageProps {
  battle: BattleState;
  battleSpeed: 1 | 1.5 | 2;
  soundOn: boolean;
  onToggleSound: () => void;
  onCycleSpeed: () => void;
  onOpenZonePicker: () => void;
  onRetreatExam?: () => void;
}

const SHEET_COLS = 6;
const HERO_CELL_W = 320;
const HERO_CELL_H = 280;
const VFX_CELL_S = 240;

const VFX_SHEET_SRCS: Record<BattleVfx['element'], string> = {
  fire: './assets/vfx/vfx_fire_24f_sheet.webp',
  ice: './assets/vfx/vfx_ice_24f_sheet.webp',
  earth: './assets/vfx/vfx_earth_24f_sheet.webp',
  lightning: './assets/vfx/vfx_lightning_24f_sheet.webp',
};

// Cumulative anime-eased timeline (ms at 1x) across all 24 hero frames:
// Snappy wind-up (1..13) -> dramatic thrust impact hold (14..17) -> smooth recovery (18..23 -> 0)
const FRAME_DURATIONS_MS = [
  0, // 0: idle
  20, 20, 20, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, // 1..13: ~280ms snappy wind-up & staff raise
  52, 48, 46, 44, // 14..17: dramatic peak thrust + coat flare (synced with 24f spell impact!)
  42, 40, 40, 38, 38, 36, // 18..23: graceful follow-through back to ready
];

const FRAME_TIMESTAMPS_MS: number[] = (() => {
  const out: number[] = [0];
  let acc = 0;
  for (let i = 1; i < FRAME_DURATIONS_MS.length; i += 1) {
    acc += FRAME_DURATIONS_MS[i];
    out.push(acc);
  }
  return out;
})();
const TOTAL_CAST_MS = FRAME_TIMESTAMPS_MS[FRAME_TIMESTAMPS_MS.length - 1] + 34;

const HeroSprite24f: React.FC<{
  element: BattleVfx['element'];
  castTriggerId: number;
  battleSpeed: 1 | 1.5 | 2;
  isHit: boolean;
}> = ({ element, castTriggerId, battleSpeed, isHit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sheetRef = useRef<HTMLImageElement | null>(null);
  const lastTriggerRef = useRef<number>(0);
  const [isCasting, setIsCasting] = useState(false);

  const drawFrame = (frameIdx: number) => {
    const canvas = canvasRef.current;
    const img = sheetRef.current;
    if (!canvas || !img || !img.complete || img.naturalWidth === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const clamped = Math.max(0, Math.min(23, frameIdx));
    const col = clamped % SHEET_COLS;
    const row = Math.floor(clamped / SHEET_COLS);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      img,
      col * HERO_CELL_W,
      row * HERO_CELL_H,
      HERO_CELL_W,
      HERO_CELL_H,
      0,
      0,
      canvas.width,
      canvas.height
    );
  };

  // Load the matching 4-element freshman uniform & staff 24-frame WebP sheet
  useEffect(() => {
    let active = true;
    const img = new Image();
    img.src = `./assets/hero/hero_cast_24f_${element}.webp`;
    img.onload = () => {
      if (!active) return;
      sheetRef.current = img;
      drawFrame(0);
    };
    if (img.complete && img.naturalWidth > 0) {
      sheetRef.current = img;
      drawFrame(0);
    }
    return () => {
      active = false;
    };
  }, [element]);

  // Drive silky 24-frame playback with requestAnimationFrame (zero React re-renders per frame!)
  useEffect(() => {
    if (castTriggerId === 0 || castTriggerId === lastTriggerRef.current) return;
    lastTriggerRef.current = castTriggerId;
    setIsCasting(true);

    const speedDiv = battleSpeed === 2 ? 1.55 : battleSpeed === 1.5 ? 1.25 : 1;
    const startTime = performance.now();
    let rafId = 0;
    let lastDrawn = -1;

    const tick = (now: number) => {
      const elapsed = (now - startTime) * speedDiv;
      if (elapsed >= TOTAL_CAST_MS) {
        drawFrame(0);
        setIsCasting(false);
        return;
      }

      let frameIdx = 1;
      for (let i = FRAME_TIMESTAMPS_MS.length - 1; i >= 1; i -= 1) {
        if (elapsed >= FRAME_TIMESTAMPS_MS[i - 1]) {
          frameIdx = i;
          break;
        }
      }

      if (frameIdx !== lastDrawn) {
        lastDrawn = frameIdx;
        drawFrame(frameIdx);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [castTriggerId, battleSpeed]);

  return (
    <canvas
      ref={canvasRef}
      width={HERO_CELL_W}
      height={HERO_CELL_H}
      className={`hero-anim-frame stage-actor-img ${
        !isCasting ? 'frame-idle-breath' : ''
      } ${isHit ? 'anim-hit' : ''}`}
      aria-label="주인공 전투 애니메이션"
    />
  );
};

// Anime-eased 24-frame curve for Pets & Monsters:
// Snappy anticipation & wind-up (1..11) -> peak strike hold (12..15) -> smooth recovery (16..23 -> 0)
const ACTOR_DURATIONS_MS = [
  0,
  20, 20, 20, 22, 22, 22, 22, 22, 22, 22, 24, // 1..11: ~238ms anticipation & leap/raise
  48, 46, 44, 42, // 12..15: peak strike / cast hold
  38, 36, 36, 34, 34, 32, 32, 30, // 16..23: agile landing & return to idle
];

const ACTOR_TIMESTAMPS_MS: number[] = (() => {
  const out: number[] = [0];
  let acc = 0;
  for (let i = 1; i < ACTOR_DURATIONS_MS.length; i += 1) {
    acc += ACTOR_DURATIONS_MS[i];
    out.push(acc);
  }
  return out;
})();
const TOTAL_ACTOR_MS = ACTOR_TIMESTAMPS_MS[ACTOR_TIMESTAMPS_MS.length - 1] + 30;

const ActorSprite24f: React.FC<{
  sheetSrc: string;
  cellSize: number;
  castTriggerId: number;
  battleSpeed: 1 | 1.5 | 2;
  baseClass: string;
  idleClass: string;
  stateClass?: string;
  ariaLabel: string;
}> = ({
  sheetSrc,
  cellSize,
  castTriggerId,
  battleSpeed,
  baseClass,
  idleClass,
  stateClass = '',
  ariaLabel,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sheetRef = useRef<HTMLImageElement | null>(null);
  const lastTriggerRef = useRef<number>(0);
  const [isActing, setIsActing] = useState(false);

  const drawFrame = (frameIdx: number) => {
    const canvas = canvasRef.current;
    const img = sheetRef.current;
    if (!canvas || !img || !img.complete || img.naturalWidth === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const clamped = Math.max(0, Math.min(23, frameIdx));
    const col = clamped % SHEET_COLS;
    const row = Math.floor(clamped / SHEET_COLS);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      img,
      col * cellSize,
      row * cellSize,
      cellSize,
      cellSize,
      0,
      0,
      canvas.width,
      canvas.height
    );
  };

  useEffect(() => {
    let active = true;
    setIsActing(false);
    const img = new Image();
    img.src = sheetSrc;
    img.onload = () => {
      if (!active) return;
      sheetRef.current = img;
      drawFrame(0);
    };
    if (img.complete && img.naturalWidth > 0) {
      sheetRef.current = img;
      drawFrame(0);
    }
    return () => {
      active = false;
    };
  }, [sheetSrc, cellSize]);

  useEffect(() => {
    if (castTriggerId === 0 || castTriggerId === lastTriggerRef.current) return;
    lastTriggerRef.current = castTriggerId;
    setIsActing(true);

    const speedDiv = battleSpeed === 2 ? 1.55 : battleSpeed === 1.5 ? 1.25 : 1;
    const startTime = performance.now();
    let rafId = 0;
    let lastDrawn = -1;

    const tick = (now: number) => {
      const elapsed = (now - startTime) * speedDiv;
      if (elapsed >= TOTAL_ACTOR_MS) {
        drawFrame(0);
        setIsActing(false);
        return;
      }

      let frameIdx = 1;
      for (let i = ACTOR_TIMESTAMPS_MS.length - 1; i >= 1; i -= 1) {
        if (elapsed >= ACTOR_TIMESTAMPS_MS[i - 1]) {
          frameIdx = i;
          break;
        }
      }

      if (frameIdx !== lastDrawn) {
        lastDrawn = frameIdx;
        drawFrame(frameIdx);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [castTriggerId, battleSpeed]);

  return (
    <canvas
      ref={canvasRef}
      width={cellSize}
      height={cellSize}
      className={`${baseClass} stage-actor-img ${!isActing ? idleClass : ''} ${stateClass}`}
      aria-label={ariaLabel}
    />
  );
};

// Preload all 4 true-RGBA 24-frame elemental VFX sheets once for instant zero-lag playback
const SpellVfx24f: React.FC<{
  vfx: BattleVfx | null;
  battleSpeed: 1 | 1.5 | 2;
}> = ({ vfx, battleSpeed }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sheetsRef = useRef<Partial<Record<BattleVfx['element'], HTMLImageElement>>>({});
  const lastVfxIdRef = useRef<number>(0);

  useEffect(() => {
    (Object.keys(VFX_SHEET_SRCS) as BattleVfx['element'][]).forEach((el) => {
      const img = new Image();
      img.src = VFX_SHEET_SRCS[el];
      sheetsRef.current[el] = img;
    });
  }, []);

  // Determine placement class based on current spell style
  const placementClass = !vfx
    ? 'vfx-canvas-enemy'
    : vfx.style === 'lightning_strike'
      ? 'vfx-canvas-lightning'
      : vfx.style === 'earth_rise'
        ? 'vfx-canvas-earth'
        : vfx.style === 'ice_lance'
          ? 'vfx-canvas-ice'
          : vfx.style === 'pet_orb'
            ? 'vfx-canvas-pet'
            : vfx.style === 'enemy_bolt'
              ? 'vfx-canvas-hero-hit'
              : vfx.style === 'heal_aura' ||
                  vfx.style === 'shield_aura' ||
                  vfx.style === 'buff_aura'
                ? 'vfx-canvas-hero'
                : 'vfx-canvas-enemy';

  const spellLv = Math.max(1, Math.min(3, vfx?.spellLevel ?? 1));
  const lvClass = vfx?.caster === 'hero' ? `vfx-lv-${spellLv}` : 'vfx-lv-1';
  const showMasterCallout = Boolean(
    vfx && vfx.caster === 'hero' && spellLv >= 3 && vfx.spellName
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !vfx || vfx.id === lastVfxIdRef.current) return;
    lastVfxIdRef.current = vfx.id;

    const sheetEl: BattleVfx['element'] =
      vfx.style === 'heal_aura'
        ? 'earth'
        : vfx.style === 'shield_aura'
          ? 'ice'
          : vfx.element;

    const speedDiv = battleSpeed === 2 ? 1.5 : battleSpeed === 1.5 ? 1.25 : 1;
    // Sync onset right with Hero Frame 14 / Pet & Monster Frame 12 peak strike!
    const onsetDelayMs =
      vfx.caster === 'hero'
        ? 210 / speedDiv
        : vfx.caster === 'pet'
          ? 200 / speedDiv
          : 230 / speedDiv;
    const totalAnimMs =
      (vfx.style === 'lightning_strike'
        ? 660
        : vfx.style === 'enemy_bolt'
          ? 560
          : 760) / speedDiv;

    const startTime = performance.now();
    let rafId = 0;
    let lastDrawn = -1;
    let sfxPlayed = false;

    const clearCanvas = () => {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    clearCanvas();

    const tick = (now: number) => {
      const sinceStart = now - startTime;
      if (sinceStart < onsetDelayMs) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (!sfxPlayed) {
        sfxPlayed = true;
        soundEngine.playSpellSfx(vfx.element, vfx.style, vfx.spellLevel ?? 1);
      }

      const elapsed = sinceStart - onsetDelayMs;
      if (elapsed >= totalAnimMs) {
        clearCanvas();
        return;
      }

      const frameIdx = Math.min(23, Math.floor((elapsed / totalAnimMs) * 24));
      if (frameIdx !== lastDrawn) {
        const img = sheetsRef.current[sheetEl];
        const ctx = canvas.getContext('2d');
        if (ctx && img && img.complete && img.naturalWidth > 0) {
          lastDrawn = frameIdx;
          const col = frameIdx % SHEET_COLS;
          const row = Math.floor(frameIdx / SHEET_COLS);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(
            img,
            col * VFX_CELL_S,
            row * VFX_CELL_S,
            VFX_CELL_S,
            VFX_CELL_S,
            0,
            0,
            canvas.width,
            canvas.height
          );
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      clearCanvas();
    };
  }, [vfx, battleSpeed]);

  return (
    <div className="stage-vfx-layer" aria-hidden="true">
      {showMasterCallout && vfx && (
        <div key={`callout-${vfx.id}`} className={`spell-callout-pill elem-${vfx.element}`}>
          ✨ {ELEMENTS[vfx.element].emoji} {vfx.spellName} Lv.{spellLv}!
        </div>
      )}
      <canvas
        ref={canvasRef}
        width={VFX_CELL_S}
        height={VFX_CELL_S}
        className={`vfx-24f-canvas ${placementClass} ${lvClass}`}
      />
    </div>
  );
};

export const BattleStage: React.FC<BattleStageProps> = ({
  battle,
  battleSpeed,
  soundOn,
  onToggleSound,
  onCycleSpeed,
  onOpenZonePicker,
  onRetreatExam,
}) => {
  const heroCastId =
    battle.activeVfx && battle.activeVfx.caster === 'hero' ? battle.activeVfx.id : 0;
  const petCastId =
    battle.activeVfx && battle.activeVfx.caster === 'pet' ? battle.activeVfx.id : 0;
  const enemyCastId =
    battle.activeVfx && battle.activeVfx.caster === 'enemy' ? battle.activeVfx.id : 0;

  const petSheetSrc = battle.pet
    ? battle.pet.sprite.replace('.webp', '_24f_sheet.webp')
    : '';
  const enemySheetSrc = battle.enemy.sprite.replace('.webp', '_24f_sheet.webp');

  const zone = ZONE_MAP[battle.zoneId] ?? ZONE_MAP.hill_trail;
  const heroHpPct = Math.max(
    0,
    Math.min(100, (battle.hero.hp / Math.max(1, battle.hero.maxHp)) * 100)
  );
  const heroMpPct = Math.max(
    0,
    Math.min(100, (battle.hero.mp / Math.max(1, battle.hero.maxMp)) * 100)
  );
  const enemyHpPct = Math.max(
    0,
    Math.min(100, (battle.enemy.hp / Math.max(1, battle.enemy.maxHp)) * 100)
  );
  const enemyElem = ELEMENTS[battle.enemy.element];
  const heroElem = ELEMENTS[battle.hero.element];

  return (
    <section
      className={`battle-stage zone-mood-${battle.zoneId}`}
      aria-label="실시간 자동 전투 스테이지"
    >
      {/* Dedicated softened watercolor backdrop layer */}
      <div
        className="stage-bg-layer"
        style={{ backgroundImage: `url(${zone.background})` }}
      />

      {/* 1. Top Zone, Audio & Speed Bar */}
      <div className="stage-top-bar">
        <button
          type="button"
          className={`zone-badge ${battle.mode === 'exam' ? 'boss-mode' : ''}`}
          onClick={battle.mode === 'exam' ? onRetreatExam : onOpenZonePicker}
        >
          <span>{battle.mode === 'exam' ? '🎓 시험 보스전' : `🗺️ ${zone.name}`}</span>
          {battle.mode === 'exam' ? (
            <span style={{ opacity: 0.85 }}>· 포기</span>
          ) : (
            <span>▾</span>
          )}
        </button>

        <div className="stage-controls">
          <button
            type="button"
            className="speed-pill"
            onClick={onToggleSound}
            aria-label={soundOn ? '소리 끄기' : '소리 켜기'}
            title={soundOn ? 'BGM·효과음 끄기' : 'BGM·효과음 켜기'}
          >
            {soundOn ? '🔊' : '🔇'}
          </button>
          <button type="button" className="speed-pill" onClick={onCycleSpeed}>
            ⏩ {battleSpeed}x
          </button>
        </div>
      </div>

      {/* 2. Sleek Top Dual-HUD */}
      <div className="stage-hud-row">
        <div className="unit-hud compact">
          <div className="unit-hud-top">
            <span className="unit-name">
              {heroElem.emoji} {battle.hero.name}
            </span>
            <span>
              {battle.hero.hp}/{battle.hero.maxHp}
            </span>
          </div>
          <div className="bar-track">
            <div className="bar-fill hp" style={{ width: `${heroHpPct}%` }} />
          </div>
          <div className="bar-track thin" style={{ marginBottom: 2 }}>
            <div className="bar-fill mp" style={{ width: `${heroMpPct}%` }} />
          </div>
          <div className="bar-track thin">
            <div className="bar-fill atb" style={{ width: `${battle.hero.atb}%` }} />
          </div>
          {(battle.hero.shield > 0 ||
            battle.hero.statuses.some((s) => s.id !== 'shield')) && (
            <div className="status-row">
              {battle.hero.shield > 0 && (
                <span className="status-tag" style={{ background: '#3574a3' }}>
                  🛡️{battle.hero.shield}
                </span>
              )}
              {battle.hero.statuses
                .filter((s) => s.id !== 'shield')
                .map((s) => (
                  <span
                    key={s.id}
                    className="status-tag"
                    style={{ background: STATUS_META[s.id].color }}
                  >
                    {STATUS_META[s.id].badge}
                    {STATUS_META[s.id].label}
                  </span>
                ))}
            </div>
          )}
        </div>

        <div className="unit-hud compact">
          <div className="unit-hud-top">
            <span className="unit-name">
              {enemyElem.emoji} {battle.enemy.name}
            </span>
            <span>
              {battle.enemy.hp}/{battle.enemy.maxHp}
            </span>
          </div>
          <div className="bar-track">
            <div className="bar-fill hp" style={{ width: `${enemyHpPct}%` }} />
          </div>
          <div className="bar-track thin">
            <div className="bar-fill atb" style={{ width: `${battle.enemy.atb}%` }} />
          </div>
          {battle.enemy.statuses.length > 0 && (
            <div className="status-row">
              {battle.enemy.statuses.map((s) => (
                <span
                  key={s.id}
                  className="status-tag"
                  style={{ background: STATUS_META[s.id].color }}
                >
                  {STATUS_META[s.id].badge}
                  {STATUS_META[s.id].label}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 3. Grounded Foreground Watercolor Arena */}
      <div className="stage-arena grounded">
        {/* Hero + Pet planted directly on the foreground road */}
        <div className="hero-group grounded-actors">
          <div className="hero-sprite-wrap">
            <div className="ground-shadow-ambient hero-shadow-wide" />
            <div className="ground-shadow hero-shadow" />
            <HeroSprite24f
              element={battle.hero.element}
              castTriggerId={heroCastId}
              battleSpeed={battleSpeed}
              isHit={battle.heroAnim === 'hit'}
            />
            <div className="floating-layer">
              {battle.floatingTexts
                .filter((f) => f.target === 'hero')
                .map((f) => (
                  <div key={f.id} className={`floating-text ${f.kind}`}>
                    {f.text}
                  </div>
                ))}
            </div>
          </div>

          {battle.pet && (
            <div className="pet-sprite-wrap">
              <div className="ground-shadow-ambient pet-shadow-wide" />
              <div className="ground-shadow pet-shadow" />
              <ActorSprite24f
                sheetSrc={petSheetSrc}
                cellSize={180}
                castTriggerId={petCastId}
                battleSpeed={battleSpeed}
                baseClass="pet-anim-frame"
                idleClass="pet-idle-bob"
                ariaLabel={battle.pet.name}
              />
            </div>
          )}
        </div>

        {/* Enemy planted on the right road */}
        <div className="enemy-sprite-wrap">
          <div
            className={`ground-shadow-ambient ${
              battle.enemy.isBoss ? 'boss-shadow-wide' : 'enemy-shadow-wide'
            }`}
          />
          <div
            className={`ground-shadow ${
              battle.enemy.isBoss ? 'boss-shadow' : 'enemy-shadow'
            }`}
          />
          <ActorSprite24f
            sheetSrc={enemySheetSrc}
            cellSize={battle.enemy.isBoss ? 280 : 220}
            castTriggerId={enemyCastId}
            battleSpeed={battleSpeed}
            baseClass={`enemy-anim-frame ${battle.enemy.isBoss ? 'is-boss' : ''}`}
            idleClass="enemy-idle-breath"
            stateClass={
              battle.enemyAnim === 'defeated'
                ? 'anim-defeated'
                : battle.enemyAnim === 'hit'
                  ? 'anim-hit'
                  : ''
            }
            ariaLabel={battle.enemy.name}
          />
          <div className="floating-layer">
            {battle.floatingTexts
              .filter((f) => f.target === 'enemy')
              .map((f) => (
                <div key={f.id} className={`floating-text ${f.kind}`}>
                  {f.text}
                </div>
              ))}
          </div>
        </div>

        {/* True RGBA 24-frame animated spell VFX (NO magic circle, NO black boxes!) */}
        <SpellVfx24f vfx={battle.activeVfx} battleSpeed={battleSpeed} />
      </div>

      {/* Subtle foreground ground-bounce veil */}
      <div className="stage-ground-veil" aria-hidden="true" />

      {/* Living 60fps Canvas Particles & Ambient Atmosphere */}
      <BattleCanvasFx zoneId={battle.zoneId} activeVfx={battle.activeVfx} />

      {/* 4. Bottom Action Ticker */}
      <div className="stage-ticker">
        <span className="stage-ticker-text">{battle.lastActionText}</span>
        <span style={{ opacity: 0.9, flexShrink: 0 }}>
          약점 {ELEMENTS[enemyElem.weakTo].emoji}
          {ELEMENTS[enemyElem.weakTo].label}
        </span>
      </div>
    </section>
  );
};

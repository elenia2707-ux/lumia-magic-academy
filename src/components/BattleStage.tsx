import React, { useEffect, useRef, useState } from 'react';
import { ELEMENTS, STATUS_META } from '../data/elements';
import { ZONE_MAP } from '../data/monsters';
import type { BattleState, BattleVfx } from '../types/game';
import { BattleCanvasFx } from './BattleCanvasFx';

interface BattleStageProps {
  battle: BattleState;
  battleSpeed: 1 | 1.5 | 2;
  onCycleSpeed: () => void;
  onOpenZonePicker: () => void;
  onRetreatExam?: () => void;
}

const HERO_SHEET_SRC = './assets/hero/hero_cast_24f_sheet.webp';
const SHEET_COLS = 6;
const CELL_W = 320;
const CELL_H = 280;

// Cumulative anime-eased timeline (ms at 1x) across all 24 frames:
// Snappy wind-up (1..13) -> dramatic thrust impact hold (14..17) -> smooth recovery (18..23 -> 0)
const FRAME_DURATIONS_MS = [
  0, // 0: idle
  20, 20, 20, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, // 1..13: ~280ms snappy wind-up & staff raise
  52, 48, 46, 44, // 14..17: dramatic peak thrust + coat flare (synced with spell impact!)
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
  castTriggerId: number;
  battleSpeed: 1 | 1.5 | 2;
  isHit: boolean;
}> = ({ castTriggerId, battleSpeed, isHit }) => {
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
      col * CELL_W,
      row * CELL_H,
      CELL_W,
      CELL_H,
      0,
      0,
      canvas.width,
      canvas.height
    );
  };

  // Preload the single 24-frame WebP sprite sheet once
  useEffect(() => {
    const img = new Image();
    img.src = HERO_SHEET_SRC;
    img.onload = () => {
      sheetRef.current = img;
      drawFrame(0);
    };
    if (img.complete) {
      sheetRef.current = img;
      drawFrame(0);
    }
  }, []);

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

      // Find current frame index on the 24-frame curve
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
      width={320}
      height={280}
      className={`hero-anim-frame stage-actor-img ${
        !isCasting ? 'frame-idle-breath' : ''
      } ${isHit ? 'anim-hit' : ''}`}
      aria-label="주인공 전투 애니메이션"
    />
  );
};

const RgbaVfxOverlay: React.FC<{ vfx: BattleVfx }> = ({ vfx }) => {
  return (
    <div key={vfx.id} className="stage-vfx-layer" aria-hidden="true">
      {/* True RGBA transparent spell VFX (zero mix-blend-mode, zero black box on iOS Safari!) */}
      {vfx.style === 'fire_projectile' && (
        <img
          src="./assets/vfx/vfx_fire_burst.webp"
          alt=""
          className="vfx-rgba-img vfx-sprite-enemy vfx-anim-fire"
        />
      )}

      {vfx.style === 'ice_lance' && (
        <img
          src="./assets/vfx/vfx_ice_spears.webp"
          alt=""
          className="vfx-rgba-img vfx-sprite-enemy vfx-anim-ice"
        />
      )}

      {vfx.style === 'earth_rise' && (
        <img
          src="./assets/vfx/vfx_earth_eruption.webp"
          alt=""
          className="vfx-rgba-img vfx-sprite-enemy vfx-anim-earth"
        />
      )}

      {vfx.style === 'lightning_strike' && (
        <img
          src="./assets/vfx/vfx_lightning_strike.webp"
          alt=""
          className="vfx-rgba-img vfx-sprite-enemy vfx-anim-lightning"
        />
      )}

      {vfx.style === 'pet_orb' && (
        <img
          src={
            vfx.element === 'fire'
              ? './assets/vfx/vfx_fire_burst.webp'
              : vfx.element === 'ice'
                ? './assets/vfx/vfx_ice_spears.webp'
                : vfx.element === 'earth'
                  ? './assets/vfx/vfx_earth_eruption.webp'
                  : './assets/vfx/vfx_lightning_strike.webp'
          }
          alt=""
          className="vfx-rgba-img vfx-sprite-enemy vfx-anim-pet-hit"
        />
      )}

      {(vfx.style === 'heal_aura' ||
        vfx.style === 'shield_aura' ||
        vfx.style === 'buff_aura') && (
        <img
          src="./assets/vfx/vfx_earth_eruption.webp"
          alt=""
          className={`vfx-rgba-img vfx-sprite-hero vfx-anim-hero-aura elem-tint-${vfx.element}`}
        />
      )}
    </div>
  );
};

export const BattleStage: React.FC<BattleStageProps> = ({
  battle,
  battleSpeed,
  onCycleSpeed,
  onOpenZonePicker,
  onRetreatExam,
}) => {
  const heroCastId =
    battle.activeVfx && battle.activeVfx.caster === 'hero' ? battle.activeVfx.id : 0;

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

      {/* 1. Top Zone & Speed Bar */}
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
              <img
                src={battle.pet.sprite}
                alt={battle.pet.name}
                className={`pet-sprite stage-actor-img anim-${battle.petAnim}`}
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
          <img
            src={battle.enemy.sprite}
            alt={battle.enemy.name}
            className={`enemy-sprite stage-actor-img ${
              battle.enemy.isBoss ? 'is-boss' : ''
            } anim-${battle.enemyAnim}`}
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

        {/* True RGBA transparent spell VFX (NO magic circle, NO black boxes!) */}
        {battle.activeVfx && <RgbaVfxOverlay vfx={battle.activeVfx} />}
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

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

const HERO_ANIM_FRAMES = [
  './assets/hero/hero_anim_0.webp',
  './assets/hero/hero_anim_1.webp',
  './assets/hero/hero_anim_2.webp',
  './assets/hero/hero_anim_3.webp',
  './assets/hero/hero_anim_4.webp',
  './assets/hero/hero_anim_5.webp',
];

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
  const [heroFrame, setHeroFrame] = useState(0);
  const lastCastIdRef = useRef<number>(0);

  // Smooth 6-frame spell-casting sprite animation synced with hero spell cast!
  useEffect(() => {
    const vfx = battle.activeVfx;
    if (!vfx || vfx.caster !== 'hero' || vfx.id === lastCastIdRef.current) {
      return;
    }
    lastCastIdRef.current = vfx.id;

    const speedFactor = 1 / Math.max(1, battleSpeed * 0.75);
    const schedule: [number, number][] = [
      [0, 1],   // Brace / wind-up
      [80, 2],  // Raise staff & channel
      [165, 3], // Peak two-hand thrust forward (spell release!)
      [285, 4], // Extended follow-through coat flare
      [410, 5], // Smooth recovery
      [530, 0], // Back to ready idle
    ];

    const timers = schedule.map(([ms, frameIdx]) =>
      window.setTimeout(() => setHeroFrame(frameIdx), Math.round(ms * speedFactor))
    );

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [battle.activeVfx, battleSpeed]);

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
            {/* All 6 foot-aligned animation frames preloaded for zero-flicker smooth animation */}
            {HERO_ANIM_FRAMES.map((src, idx) => (
              <img
                key={src}
                src={src}
                alt={idx === 0 ? battle.hero.name : ''}
                aria-hidden={idx !== 0}
                className={`hero-anim-frame stage-actor-img ${
                  heroFrame === idx ? 'frame-active' : 'frame-hidden'
                } ${heroFrame === 0 ? 'frame-idle-breath' : ''} ${
                  battle.heroAnim === 'hit' ? 'anim-hit' : ''
                }`}
              />
            ))}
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

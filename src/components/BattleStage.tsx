import React from 'react';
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

const PaintedVfxOverlay: React.FC<{ vfx: BattleVfx }> = ({ vfx }) => {
  return (
    <div key={vfx.id} className="stage-vfx-layer" aria-hidden="true">
      {/* Ornate antique-gold magic circle rotating beneath Hero on cast */}
      {vfx.caster === 'hero' && (
        <div className="magic-circle-anchor">
          <img
            src="./assets/vfx/vfx_magic_circle.webp"
            alt=""
            className={`vfx-screen-img magic-circle-img elem-tint-${vfx.element}`}
          />
        </div>
      )}

      {/* Fire: Volumetric painted flame vortex blooming on impact */}
      {vfx.style === 'fire_projectile' && (
        <img
          src="./assets/vfx/vfx_fire_burst.webp"
          alt=""
          className="vfx-screen-img vfx-sprite-enemy vfx-anim-fire"
        />
      )}

      {/* Ice: Translucent refracting crystal ice lances piercing diagonally */}
      {vfx.style === 'ice_lance' && (
        <img
          src="./assets/vfx/vfx_ice_spears.webp"
          alt=""
          className="vfx-screen-img vfx-sprite-enemy vfx-anim-ice"
        />
      )}

      {/* Earth: Ancient golden-emerald rune shockwave erupting from the floor */}
      {vfx.style === 'earth_rise' && (
        <img
          src="./assets/vfx/vfx_earth_eruption.webp"
          alt=""
          className="vfx-screen-img vfx-sprite-enemy vfx-anim-earth"
        />
      )}

      {/* Lightning: Blinding white-gold & sapphire thunderbolt into plasma impact ring */}
      {vfx.style === 'lightning_strike' && (
        <img
          src="./assets/vfx/vfx_lightning_strike.webp"
          alt=""
          className="vfx-screen-img vfx-sprite-enemy vfx-anim-lightning"
        />
      )}

      {/* Pet skill impact bloom */}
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
          className="vfx-screen-img vfx-sprite-enemy vfx-anim-pet-hit"
        />
      )}

      {/* Self Heal / Shield / Buff radiant magic circle aura around Hero */}
      {(vfx.style === 'heal_aura' ||
        vfx.style === 'shield_aura' ||
        vfx.style === 'buff_aura') && (
        <img
          src={
            vfx.style === 'heal_aura'
              ? './assets/vfx/vfx_earth_eruption.webp'
              : './assets/vfx/vfx_magic_circle.webp'
          }
          alt=""
          className={`vfx-screen-img vfx-sprite-hero vfx-anim-hero-aura elem-tint-${vfx.element}`}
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

  // Show staff-extended cast pose during hero spell cast!
  const isHeroCasting =
    battle.heroAnim === 'cast' ||
    Boolean(battle.activeVfx && battle.activeVfx.caster === 'hero');

  return (
    <section
      className={`battle-stage zone-mood-${battle.zoneId}`}
      aria-label="실시간 자동 전투 스테이지"
    >
      {/* Dedicated softened watercolor backdrop layer for natural depth separation */}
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
            {/* Render both idle & cast preloaded so pose swaps instantaneously with zero flicker */}
            <img
              src={battle.hero.sprite}
              alt={battle.hero.name}
              className={`hero-sprite stage-actor-img ${
                isHeroCasting ? 'pose-hidden' : ''
              } ${battle.heroAnim === 'hit' ? 'anim-hit' : ''}`}
            />
            <img
              src="./assets/hero/hero_grade1_cast.webp"
              alt=""
              aria-hidden="true"
              className={`hero-sprite hero-cast-sprite stage-actor-img ${
                isHeroCasting ? 'pose-visible' : 'pose-hidden'
              } ${battle.heroAnim === 'hit' ? 'anim-hit' : ''}`}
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

        {/* Painted additive-blended RPG VFX sprites */}
        {battle.activeVfx && <PaintedVfxOverlay vfx={battle.activeVfx} />}
      </div>

      {/* Subtle foreground ground-bounce veil kissing the lower soles into the painted floor */}
      <div className="stage-ground-veil" aria-hidden="true" />

      {/* Living 60fps Canvas Particles & Ambient World Atmosphere (in front of characters!) */}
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

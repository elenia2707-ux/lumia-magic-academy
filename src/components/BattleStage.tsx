import React from 'react';
import { ELEMENTS, STATUS_META } from '../data/elements';
import { ZONE_MAP } from '../data/monsters';
import type { BattleState, BattleVfx } from '../types/game';

interface BattleStageProps {
  battle: BattleState;
  battleSpeed: 1 | 1.5 | 2;
  onCycleSpeed: () => void;
  onOpenZonePicker: () => void;
  onRetreatExam?: () => void;
}

const StageVfxOverlay: React.FC<{ vfx: BattleVfx }> = ({ vfx }) => {
  const elem = ELEMENTS[vfx.element];

  return (
    <div key={vfx.id} className="stage-vfx-layer" aria-hidden="true">
      {/* Rotating perspective magic circle under Hero when Hero casts */}
      {vfx.caster === 'hero' && (
        <div className="magic-circle-anchor">
          <svg
            className="magic-circle-svg"
            viewBox="0 0 120 120"
            style={{ color: elem.color }}
          >
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeDasharray="6 4"
            />
            <circle
              cx="60"
              cy="60"
              r="40"
              fill="none"
              stroke="#f7dfa0"
              strokeWidth="1.6"
            />
            <polygon
              points="60,12 102,84 18,84"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              opacity="0.85"
            />
            <polygon
              points="60,108 18,36 102,36"
              fill="none"
              stroke="#f7dfa0"
              strokeWidth="1.4"
              opacity="0.75"
            />
          </svg>
        </div>
      )}

      {/* Fire: Flying comet projectile -> crimson flame burst on enemy */}
      {vfx.style === 'fire_projectile' && (
        <>
          <div className="vfx-projectile fire-comet">
            <svg viewBox="0 0 90 36" width="84" height="34">
              <defs>
                <linearGradient id="fireGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="rgba(255,140,40,0)" />
                  <stop offset="55%" stopColor="#e85b2a" />
                  <stop offset="100%" stopColor="#fff2b2" />
                </linearGradient>
              </defs>
              <path
                d="M4,18 Q35,6 68,12 Q84,18 68,24 Q35,30 4,18 Z"
                fill="url(#fireGrad)"
              />
              <circle cx="72" cy="18" r="7" fill="#fff7cc" />
            </svg>
          </div>
          <div
            className="vfx-impact-target enemy"
            style={{ background: elem.vfxGradient }}
          />
        </>
      )}

      {/* Ice: Diagonal descending crystal lances + frost ring */}
      {vfx.style === 'ice_lance' && (
        <>
          <div className="vfx-ice-lances">
            <svg viewBox="0 0 120 110" width="120" height="110">
              <polygon
                points="95,12 46,68 58,76 104,18"
                fill="#dff4ff"
                stroke="#4b94c7"
                strokeWidth="1.6"
              />
              <polygon
                points="68,4 24,58 34,64 76,10"
                fill="#bfe6ff"
                stroke="#3a7eb0"
                strokeWidth="1.4"
              />
              <polygon
                points="110,34 62,88 72,94 116,40"
                fill="#eef9ff"
                stroke="#4b94c7"
                strokeWidth="1.4"
              />
            </svg>
          </div>
          <div
            className="vfx-impact-target enemy"
            style={{ background: elem.vfxGradient }}
          />
        </>
      )}

      {/* Earth: Rising mossy stone & thorny vine eruption beneath enemy */}
      {vfx.style === 'earth_rise' && (
        <>
          <div className="vfx-earth-erupt">
            <svg viewBox="0 0 130 90" width="130" height="90">
              <ellipse
                cx="65"
                cy="78"
                rx="50"
                ry="10"
                fill="rgba(70,128,72,0.35)"
                stroke="#a8d88a"
                strokeWidth="2"
              />
              <polygon
                points="42,78 56,22 72,78"
                fill="#6e8c58"
                stroke="#2e4a2b"
                strokeWidth="1.6"
              />
              <polygon
                points="22,78 36,38 48,78"
                fill="#88a66a"
                stroke="#2e4a2b"
                strokeWidth="1.4"
              />
              <polygon
                points="74,78 90,34 106,78"
                fill="#7b995e"
                stroke="#2e4a2b"
                strokeWidth="1.4"
              />
            </svg>
          </div>
          <div
            className="vfx-impact-target enemy"
            style={{ background: elem.vfxGradient }}
          />
        </>
      )}

      {/* Lightning: Crisp jagged sky-to-ground bolt (NO screen shake!) */}
      {vfx.style === 'lightning_strike' && (
        <>
          <div className="vfx-lightning-bolt">
            <svg viewBox="0 0 80 140" width="82" height="140">
              <polyline
                points="44,0 26,48 48,54 22,108 42,102 34,136"
                fill="none"
                stroke="#f5c842"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.55"
              />
              <polyline
                points="44,0 26,48 48,54 22,108 42,102 34,136"
                fill="none"
                stroke="#fffbe0"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div
            className="vfx-impact-target enemy"
            style={{ background: elem.vfxGradient }}
          />
        </>
      )}

      {/* Pet Elemental Orb */}
      {vfx.style === 'pet_orb' && (
        <>
          <div
            className="vfx-projectile pet-orb"
            style={{
              background: `radial-gradient(circle, #fffdf0 20%, ${elem.color} 78%, transparent 100%)`,
              boxShadow: `0 0 12px ${elem.color}`,
            }}
          />
          <div
            className="vfx-impact-target enemy"
            style={{ background: elem.vfxGradient }}
          />
        </>
      )}

      {/* Enemy Counter Bolt flying right -> left */}
      {vfx.style === 'enemy_bolt' && (
        <>
          <div
            className="vfx-enemy-bolt"
            style={{
              background: `radial-gradient(circle, #fff8e8 18%, ${elem.color} 75%, transparent 100%)`,
              boxShadow: `0 0 10px ${elem.color}`,
            }}
          />
          <div
            className="vfx-impact-target hero"
            style={{ background: elem.vfxGradient }}
          />
        </>
      )}

      {/* Hero Self Heal / Shield / Haste Aura */}
      {(vfx.style === 'heal_aura' ||
        vfx.style === 'shield_aura' ||
        vfx.style === 'buff_aura') && (
        <div
          className={`vfx-hero-aura ${vfx.style}`}
          style={{ borderColor: elem.borderColor }}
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

  return (
    <section
      className={`battle-stage zone-mood-${battle.zoneId}`}
      style={{ backgroundImage: `url(${zone.background})` }}
      aria-label="실시간 자동 전투 스테이지"
    >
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

      {/* 2. Sleek Top Dual-HUD (keeps lower foreground road 100% open!) */}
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
        {/* Hero + Pet planted directly on the foreground path */}
        <div className="hero-group grounded-actors">
          <div className="hero-sprite-wrap">
            <div className="ground-shadow hero-shadow" />
            <img
              src={battle.hero.sprite}
              alt={battle.hero.name}
              className={`hero-sprite stage-actor-img anim-${battle.heroAnim}`}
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
              <div className="ground-shadow pet-shadow" />
              <img
                src={battle.pet.sprite}
                alt={battle.pet.name}
                className={`pet-sprite stage-actor-img anim-${battle.petAnim}`}
              />
            </div>
          )}
        </div>

        {/* Enemy planted directly on the right foreground path */}
        <div className="enemy-sprite-wrap">
          <div
            className={`ground-shadow ${battle.enemy.isBoss ? 'boss-shadow' : 'enemy-shadow'}`}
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

        {/* Elemental Magic Circle & Projectile VFX Layer */}
        {battle.activeVfx && <StageVfxOverlay vfx={battle.activeVfx} />}
      </div>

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

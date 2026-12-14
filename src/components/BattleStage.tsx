import React from 'react';
import { ELEMENTS, STATUS_META } from '../data/elements';
import { ZONE_MAP } from '../data/monsters';
import type { BattleState } from '../types/game';

interface BattleStageProps {
  battle: BattleState;
  battleSpeed: 1 | 1.5 | 2;
  onCycleSpeed: () => void;
  onOpenZonePicker: () => void;
  onRetreatExam?: () => void;
}

export const BattleStage: React.FC<BattleStageProps> = ({
  battle,
  battleSpeed,
  onCycleSpeed,
  onOpenZonePicker,
  onRetreatExam,
}) => {
  const zone = ZONE_MAP[battle.zoneId] ?? ZONE_MAP.hill_trail;
  const heroHpPct = Math.max(0, Math.min(100, (battle.hero.hp / Math.max(1, battle.hero.maxHp)) * 100));
  const heroMpPct = Math.max(0, Math.min(100, (battle.hero.mp / Math.max(1, battle.hero.maxMp)) * 100));
  const enemyHpPct = Math.max(0, Math.min(100, (battle.enemy.hp / Math.max(1, battle.enemy.maxHp)) * 100));
  const enemyElem = ELEMENTS[battle.enemy.element];
  const heroElem = ELEMENTS[battle.hero.element];

  return (
    <section
      className="battle-stage"
      style={{ backgroundImage: `url(${zone.background})` }}
      aria-label="실시간 자동 전투 스테이지"
    >
      <div className="stage-top-bar">
        <button
          type="button"
          className={`zone-badge ${battle.mode === 'exam' ? 'boss-mode' : ''}`}
          onClick={battle.mode === 'exam' ? onRetreatExam : onOpenZonePicker}
        >
          <span>{battle.mode === 'exam' ? '🎓 시험 보스전' : `🗺️ ${zone.name}`}</span>
          {battle.mode === 'exam' ? <span style={{ opacity: 0.85 }}>· 포기</span> : <span>▾</span>}
        </button>

        <div className="stage-controls">
          <button type="button" className="speed-pill" onClick={onCycleSpeed}>
            ⏩ {battleSpeed}x
          </button>
        </div>
      </div>

      <div className="stage-arena">
        {/* Hero + Pet Side */}
        <div className="actor-side">
          <div className="hero-group">
            <div className="hero-sprite-wrap">
              <img
                src={battle.hero.sprite}
                alt={battle.hero.name}
                className={`hero-sprite anim-${battle.heroAnim}`}
              />
              {battle.activeVfx?.target === 'hero' && (
                <div
                  key={battle.activeVfx.id}
                  className="vfx-burst"
                  style={{ background: ELEMENTS[battle.activeVfx.element].vfxGradient }}
                />
              )}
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
                <img
                  src={battle.pet.sprite}
                  alt={battle.pet.name}
                  className={`pet-sprite anim-${battle.petAnim}`}
                />
              </div>
            )}
          </div>

          <div className="unit-hud">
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
          </div>
        </div>

        {/* Enemy Side */}
        <div className="actor-side">
          <div className="enemy-sprite-wrap">
            <img
              src={battle.enemy.sprite}
              alt={battle.enemy.name}
              className={`enemy-sprite ${battle.enemy.isBoss ? 'is-boss' : ''} anim-${battle.enemyAnim}`}
            />
            {battle.activeVfx?.target === 'enemy' && (
              <div
                key={battle.activeVfx.id}
                className="vfx-burst"
                style={{ background: ELEMENTS[battle.activeVfx.element].vfxGradient }}
              />
            )}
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

          <div className="unit-hud">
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
          </div>
        </div>
      </div>

      <div className="stage-ticker">
        <span className="stage-ticker-text">{battle.lastActionText}</span>
        <span style={{ opacity: 0.85, flexShrink: 0 }}>
          약점 {ELEMENTS[enemyElem.weakTo].emoji}
          {ELEMENTS[enemyElem.weakTo].label}
        </span>
      </div>
    </section>
  );
};

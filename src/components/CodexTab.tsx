import React, { useState } from 'react';
import { ELEMENTS } from '../data/elements';
import { CODEX_TIERS, MONSTERS } from '../data/monsters';
import { PETS } from '../data/pets';
import { SPELLS } from '../data/spells';
import { computeHeroStats, getCodexTier, isSpellUnlocked } from '../engine/progression';
import type { ElementType, PlayerSaveState } from '../types/game';

interface CodexTabProps {
  save: PlayerSaveState;
  onChangeUniformElement?: (element: ElementType) => void;
}

const BONUS_LABEL = {
  matk: '마력',
  hp: '최대 HP',
  def: '방어력',
  spd: '행동속도',
};

export const CodexTab: React.FC<CodexTabProps> = ({ save, onChangeUniformElement }) => {
  const [sub, setSub] = useState<'monsters' | 'spells' | 'stats'>('monsters');
  const stats = computeHeroStats(save);

  const discoveredMonsters = MONSTERS.filter(
    (m) => (save.monsterKills[m.id] ?? 0) > 0
  ).length;
  const unlockedSpellsCount = SPELLS.filter((s) => isSpellUnlocked(save, s.id)).length;

  return (
    <>
      <div className="subtab-row">
        <button
          type="button"
          className={`subtab-btn ${sub === 'monsters' ? 'active' : ''}`}
          onClick={() => setSub('monsters')}
        >
          👾 몬스터 ({discoveredMonsters}/{MONSTERS.length})
        </button>
        <button
          type="button"
          className={`subtab-btn ${sub === 'spells' ? 'active' : ''}`}
          onClick={() => setSub('spells')}
        >
          📚 마법·펫 ({unlockedSpellsCount}/{SPELLS.length})
        </button>
        <button
          type="button"
          className={`subtab-btn ${sub === 'stats' ? 'active' : ''}`}
          onClick={() => setSub('stats')}
        >
          📊 내 능력치
        </button>
      </div>

      {sub === 'monsters' && (
        <div className="section-card">
          <div className="section-heading">
            <h2 className="section-title">📚 미리암 사서의 몬스터 도감</h2>
            <span className="section-sub">처치 10·50·150 영구 보너스</span>
          </div>
          <div className="codex-grid">
            {MONSTERS.map((mon) => {
              const kills = save.monsterKills[mon.id] ?? 0;
              const discovered = kills > 0;
              const tier = getCodexTier(kills);
              const nextGoal = CODEX_TIERS[tier] ?? CODEX_TIERS[CODEX_TIERS.length - 1];
              const meta = ELEMENTS[mon.element];

              return (
                <div
                  key={mon.id}
                  className={`codex-card ${discovered ? '' : 'undiscovered'}`}
                >
                  <img src={mon.sprite} alt={mon.name} />
                  <div style={{ fontSize: 12, fontWeight: 800 }}>
                    {discovered ? mon.name : '???'}
                  </div>
                  <span
                    className="elem-pill"
                    style={{
                      background: meta.softBg,
                      color: meta.color,
                      borderColor: meta.borderColor,
                    }}
                  >
                    {meta.emoji} {meta.label} {mon.isBoss ? '· 보스' : ''}
                  </span>
                  <div style={{ fontSize: 10, color: 'var(--ink-secondary)' }}>
                    처치 {kills}회 · 연구 Lv.{tier}/3
                    {tier < 3 ? ` (다음 ${nextGoal})` : ' ✨MAX'}
                  </div>
                  <div style={{ fontSize: 10, fontWeight: 700, color: '#7c5821' }}>
                    영구 {BONUS_LABEL[mon.codexBonusType]} +{tier * mon.codexBonusValue}
                  </div>
                  {discovered && (
                    <div
                      style={{
                        fontSize: 10,
                        color: 'var(--ink-muted)',
                        lineHeight: 1.35,
                      }}
                    >
                      {mon.lore}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {sub === 'spells' && (
        <div className="section-card">
          <div className="section-heading">
            <h2 className="section-title">✨ 4속성 마법서 & 1학년 펫 도감</h2>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 6,
              marginBottom: 12,
            }}
          >
            {SPELLS.map((sp) => {
              const unlocked = isSpellUnlocked(save, sp.id);
              const lv = save.spellLevels[sp.id] ?? 1;
              return (
                <div
                  key={sp.id}
                  className="deck-slot"
                  style={{ opacity: unlocked ? 1 : 0.38, cursor: 'default' }}
                >
                  <img src={sp.icon} alt={sp.name} className="rpg-icon sm" />
                  {unlocked && <span className="deck-slot-lv">Lv.{lv}</span>}
                  <span className="deck-slot-name">{sp.name}</span>
                </div>
              );
            })}
          </div>

          <div className="codex-grid">
            {PETS.map((pet) => {
              const owned = save.ownedPets[pet.id];
              return (
                <div
                  key={pet.id}
                  className={`codex-card ${owned ? '' : 'undiscovered'}`}
                >
                  <img src={pet.sprite} alt={pet.name} />
                  <div style={{ fontSize: 12, fontWeight: 800 }}>
                    {pet.name} ({pet.species})
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--ink-secondary)' }}>
                    {owned ? `보유 중 · Lv.${owned.level}` : pet.unlockHint}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {sub === 'stats' && (
        <div className="section-card">
          <div className="section-heading">
            <h2 className="section-title">📊 학생 기록부 — {save.playerName}</h2>
            <span className="grade-pill">전투력 {stats.powerScore}</span>
          </div>
          <div className="item-list">
            <div className="item-row">
              <img
                src={`./assets/hero/hero_grade1_${save.starterElement ?? 'ice'}.webp`}
                alt="주인공"
                style={{ width: 66, height: 100, objectFit: 'contain' }}
              />
              <div className="item-info">
                <div className="item-name-line">
                  {save.grade >= 2 ? '🎓 1학년 진급 완료!' : '1학년 견습 마법사'} · Lv.{save.level}
                </div>
                <div className="item-stats">
                  최대 HP {stats.maxHp} · 최대 MP {stats.maxMp}
                </div>
                <div className="item-stats">
                  마력 {stats.matk} · 방어 {stats.def} · 속도 {stats.spd}
                </div>
                <div className="item-desc">
                  🔥+{stats.elementBonusPct.fire}% · ❄️+{stats.elementBonusPct.ice}% · 🌿+
                  {stats.elementBonusPct.earth}% · ⚡+{stats.elementBonusPct.lightning}%
                </div>
              </div>
            </div>

            {onChangeUniformElement && (
              <div className="item-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
                <div className="item-name-line" style={{ justifyContent: 'space-between' }}>
                  <span>🧥 1학년 신입 교복 &amp; 지팡이 속성 색상</span>
                  <span className="section-sub">전투·대사 실시간 반영</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                  {(['fire', 'ice', 'earth', 'lightning'] as ElementType[]).map((el) => {
                    const active = (save.starterElement ?? 'ice') === el;
                    const meta = ELEMENTS[el];
                    return (
                      <button
                        key={el}
                        type="button"
                        className={active ? 'btn-primary' : 'btn-secondary'}
                        style={{
                          padding: '6px 4px',
                          fontSize: 11,
                          borderColor: active ? meta.borderColor : undefined,
                        }}
                        onClick={() => onChangeUniformElement(el)}
                      >
                        {meta.emoji} {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="item-row">
              <div className="item-info">
                <div className="item-name-line">4속성 순환 상성표</div>
                <div className="item-desc">
                  🔥 불꽃 &gt; ❄️ 얼음 &gt; 🌿 대지 &gt; ⚡ 번개 &gt; 🔥 불꽃
                  <br />
                  상성 유리 시 피해 <strong>+35%</strong> 및 상태이상 확률 증가!
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

import React, { useState } from 'react';
import { ELEMENTS } from '../data/elements';
import { BOSS_CODEX_TIERS, CODEX_TIERS, MONSTERS } from '../data/monsters';
import { PETS } from '../data/pets';
import { SPELLS } from '../data/spells';
import { ALL_TEACHER_IDS, TEACHERS } from '../data/teachers';
import { getHeroPortraitSrc } from '../engine/assets';
import {
  computeHeroStats,
  expForNextStarlightMastery,
  getAffinityLevel,
  getCodexTier,
  isSpellUnlocked,
} from '../engine/progression';
import type { ElementType, PlayerSaveState } from '../types/game';

interface CodexTabProps {
  save: PlayerSaveState;
  onChangeUniformElement?: (element: ElementType) => void;
  onChangeSkinGrade?: (skinGrade: 1 | 2 | 3) => void;
}

const BONUS_LABEL = {
  matk: '마력',
  hp: '최대 HP',
  def: '방어력',
  spd: '행동속도',
};

export const CodexTab: React.FC<CodexTabProps> = React.memo(
  ({ save, onChangeUniformElement, onChangeSkinGrade }) => {
    const [sub, setSub] = useState<'monsters' | 'spells' | 'stats'>('monsters');
    const [artbookMonId, setArtbookMonId] = useState<string | null>(null);
    const stats = computeHeroStats(save);
    const artbookMon = artbookMonId ? MONSTERS.find((m) => m.id === artbookMonId) ?? null : null;

    const discoveredMonsters = MONSTERS.filter(
      (m) => (save.monsterKills[m.id] ?? 0) > 0
    ).length;
    const unlockedSpellsCount = SPELLS.filter((s) => isSpellUnlocked(save, s.id)).length;
    const ownedPetsCount = Object.keys(save.ownedPets).length;
    const totalCodexItems = MONSTERS.length + SPELLS.length + PETS.length;
    const completedCodexItems = discoveredMonsters + unlockedSpellsCount + ownedPetsCount;
    const codexPct = Math.round((completedCodexItems / Math.max(1, totalCodexItems)) * 100);

    const medal =
      codexPct >= 95
        ? { label: '🌟 루미아 수석 대마도사 훈장', tier: 'grandmaster' }
        : codexPct >= 75
          ? { label: '🥇 황금 성좌 도감 훈장', tier: 'gold' }
          : codexPct >= 45
            ? { label: '🥈 은빛 학자 도감 훈장', tier: 'silver' }
            : { label: '🥉 청동 견습 도감 배지', tier: 'bronze' };

    const isGraduated = save.grade >= 4 || save.completedStories.includes('ep_3_5');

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
            {isGraduated ? '🎓 졸업 기록' : '📊 내 능력치'}
          </button>
        </div>

        {sub === 'monsters' && (
          <div className="section-card">
            <div className="section-heading">
              <h2 className="section-title">📚 미리암 사서의 몬스터 도감</h2>
              <span className="section-sub">일반 10·50·150 / 보스 1·3·7</span>
            </div>
            <div className="codex-grid">
              {MONSTERS.map((mon) => {
                const kills = save.monsterKills[mon.id] ?? 0;
                const discovered = kills > 0;
                const tiers = mon.isBoss ? BOSS_CODEX_TIERS : CODEX_TIERS;
                const tier = getCodexTier(kills, Boolean(mon.isBoss));
                const nextGoal = tiers[tier] ?? tiers[tiers.length - 1];
                const meta = ELEMENTS[mon.element];
                const hasArtbook = Boolean(mon.artbook && discovered);

                return (
                  <div
                    key={mon.id}
                    className={`codex-card ${discovered ? '' : 'undiscovered'} ${
                      hasArtbook ? 'has-artbook' : ''
                    }`}
                    onClick={() => {
                      if (hasArtbook) setArtbookMonId(mon.id);
                    }}
                  >
                    {hasArtbook && (
                      <button
                        type="button"
                        className="artbook-pill-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setArtbookMonId(mon.id);
                        }}
                      >
                        🎨 원화 화보
                      </button>
                    )}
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

        {artbookMon && artbookMon.artbook && (
          <div
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            onClick={() => setArtbookMonId(null)}
          >
            <div className="artbook-modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="artbook-modal-header">
                <div>
                  <div className="artbook-modal-eyebrow">
                    🎨 LUMIA WATERCOLOR ARTBOOK ·{' '}
                    {ELEMENTS[artbookMon.element].emoji} {ELEMENTS[artbookMon.element].label}
                    {artbookMon.isBoss ? ' · BOSS' : ''}
                  </div>
                  <h3 className="artbook-modal-title">{artbookMon.name}</h3>
                  {artbookMon.bossTitle && (
                    <div className="artbook-modal-subtitle">{artbookMon.bossTitle}</div>
                  )}
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '5px 10px', fontSize: 12 }}
                  onClick={() => setArtbookMonId(null)}
                >
                  닫기
                </button>
              </div>
              <div className="artbook-plate-frame">
                <img
                  src={artbookMon.artbook}
                  alt={`${artbookMon.name} 수채화 원화`}
                  className="artbook-plate-img"
                />
              </div>
              <p className="artbook-modal-lore">{artbookMon.lore}</p>
              <div className="artbook-modal-meta">
                <span>HP {artbookMon.baseHp.toLocaleString()}</span>
                <span>공격 {artbookMon.baseAtk}</span>
                <span>방어 {artbookMon.baseDef}</span>
                <span>처치 {(save.monsterKills[artbookMon.id] ?? 0).toLocaleString()}회</span>
              </div>
            </div>
          </div>
        )}

        {sub === 'spells' && (
          <div className="section-card">
            <div className="section-heading">
              <h2 className="section-title">✨ 4속성 마법서 &amp; 파트너 펫 도감</h2>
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
                    {unlocked && (
                      <span className="deck-slot-lv">
                        {sp.tier === 3 ? `T3·${lv}` : sp.tier === 2 ? `T2·${lv}` : `Lv.${lv}`}
                      </span>
                    )}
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
                    <span className="grade-pill">{pet.grade}학년</span>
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
          <>
            <div className="section-card">
              <div className="section-heading">
                <h2 className="section-title">📊 학생 기록부 — {save.playerName}</h2>
                <span className="grade-pill">전투력 {stats.powerScore}</span>
              </div>

              {/* Codex Completion Graduation Medal */}
              <div className={`medal-badge medal-${medal.tier}`}>
                <span>{medal.label}</span>
                <span>
                  도감 완성도 {codexPct}% ({completedCodexItems}/{totalCodexItems})
                </span>
              </div>

              <div className="item-list">
                <div className="item-row">
                  <img
                    src={getHeroPortraitSrc(save.skinGrade, save.starterElement)}
                    alt="주인공"
                    style={{ width: 66, height: 100, objectFit: 'contain' }}
                  />
                  <div className="item-info">
                    <div className="item-name-line">
                      {save.grade >= 4
                        ? '🌟 루미아 마법학교 수석 졸업생'
                        : save.grade >= 3
                          ? '🎓 3학년 졸업반 대마도사'
                          : save.grade >= 2
                            ? '🎓 2학년 중급 마법사'
                            : '1학년 견습 마법사'}{' '}
                      · Lv.{save.level}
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
                    {stats.resonance && (
                      <div className="item-stats">{stats.resonance.label}</div>
                    )}
                    {(save.level >= 75 || save.starlightMasteryLv > 0) && (
                      <div className="item-stats" style={{ color: '#6b4785' }}>
                        ✦ 별빛 마력 각성 Lv.{save.starlightMasteryLv} (마력 +
                        {save.starlightMasteryLv * 6} · HP +{save.starlightMasteryLv * 28} · EXP{' '}
                        {save.exp.toLocaleString()}/
                        {expForNextStarlightMastery(save.starlightMasteryLv).toLocaleString()})
                      </div>
                    )}
                    {save.infiniteTowerBestFloor > 0 && (
                      <div className="item-stats">
                        ⏳ 무한 시계탑 최고 기록: {save.infiniteTowerBestFloor}층
                      </div>
                    )}
                  </div>
                </div>

                {/* Wardrobe: Grade 1 / Grade 2 / Grade 3 Mature Senior Coat */}
                {onChangeSkinGrade && (
                  <div
                    className="item-row"
                    style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}
                  >
                    <div className="item-name-line" style={{ justifyContent: 'space-between' }}>
                      <span>🎩 학생 옷장 (학년 외형 선택)</span>
                      <span className="section-sub">
                        {save.grade >= 3
                          ? '1~3학년 외형 자유 전환'
                          : save.grade >= 2
                            ? '1·2학년 전환 가능'
                            : '진급 시 해금'}
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5 }}>
                      <button
                        type="button"
                        className={save.skinGrade === 1 ? 'btn-primary' : 'btn-secondary'}
                        style={{ fontSize: 10.5, padding: '6px 4px' }}
                        onClick={() => onChangeSkinGrade(1)}
                      >
                        🎒 1학년 교복
                      </button>
                      <button
                        type="button"
                        className={save.skinGrade === 2 ? 'btn-primary' : 'btn-secondary'}
                        style={{ fontSize: 10.5, padding: '6px 4px' }}
                        disabled={save.grade < 2}
                        onClick={() => onChangeSkinGrade(2)}
                      >
                        {save.grade >= 2 ? '🧥 2학년 코트' : '🔒 2학년'}
                      </button>
                      <button
                        type="button"
                        className={save.skinGrade === 3 ? 'btn-primary' : 'btn-secondary'}
                        style={{ fontSize: 10.5, padding: '6px 4px' }}
                        disabled={save.grade < 3}
                        onClick={() => onChangeSkinGrade(3)}
                      >
                        {save.grade >= 3 ? '🌟 3학년 정복' : '🔒 3학년'}
                      </button>
                    </div>
                  </div>
                )}

                {onChangeUniformElement && (
                  <div
                    className="item-row"
                    style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}
                  >
                    <div className="item-name-line" style={{ justifyContent: 'space-between' }}>
                      <span>🧥 교복 &amp; 지팡이 속성 색상</span>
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
                    <div className="item-name-line">4속성 순환 상성 &amp; 해골 연쇄표</div>
                    <div className="item-desc">
                      🔥 불꽃 &gt; ❄️ 얼음 &gt; 🌿 대지 &gt; ⚡ 번개 &gt; 🔥 불꽃 (유리 시 피해{' '}
                      <strong>+35%</strong>)
                      <br />• 화상 + ❄️얼음 → <strong>열충격</strong> (+30% &amp; 잔여 화상 폭발)
                      <br />• 빙결/둔화 + 🌿대지 → <strong>쇄빙</strong> (+28% &amp; 파란 해골)
                      <br />• 방깎/중독 + ⚡번개 → <strong>과전도</strong> (+28% &amp; ATB +22)
                      <br />• 감전/검은 해골 + 🔥불꽃 → <strong>과부하</strong> (+32% &amp; 빨간 해골)
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 7-Teacher Graduation Letters Box (Unlocked on Grade 3 Graduation!) */}
            <div className="section-card">
              <div className="section-heading">
                <h2 className="section-title">💌 7인 선생님의 졸업 편지함</h2>
                <span className="section-sub">
                  {isGraduated ? '졸업 기념 열람 가능' : '🔒 졸업 시 개봉'}
                </span>
              </div>
              {isGraduated ? (
                <div className="item-list">
                  {ALL_TEACHER_IDS.map((id) => {
                    const t = TEACHERS[id];
                    const affLv = getAffinityLevel(save.teacherAffinity[id] ?? 0);
                    return (
                      <div key={id} className="grad-letter-card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                          <img
                            src={t.sprite}
                            alt={t.name}
                            style={{
                              width: 38,
                              height: 46,
                              objectFit: 'contain',
                              objectPosition: 'top center',
                            }}
                          />
                          <div>
                            <div style={{ fontSize: 12.5, fontWeight: 800, color: t.accentColor }}>
                              {t.name}
                            </div>
                            <div style={{ fontSize: 10, color: 'var(--ink-muted)' }}>
                              {t.title} · 호감도 Lv.{affLv}
                            </div>
                          </div>
                        </div>
                        <div className="grad-letter-body">
                          "{t.graduationLetter ?? t.affinityLines[t.affinityLines.length - 1]}"
                        </div>
                        {t.graduationPs && (
                          <div
                            className={`grad-letter-ps ${affLv >= 5 ? 'unlocked' : ''}`}
                          >
                            {affLv >= 5
                              ? `✨ ${t.graduationPs}`
                              : `🔒 호감도 Lv.5 달성 시 선생님의 특별한 추신(P.S.)이 열립니다.`}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="item-desc" style={{ margin: 0 }}>
                  🔒 3학년 최종 졸업시험(Ch.3-5)을 마치고 루미아를 졸업하면 7인 선생님 모두가 직접 써 준 졸업 편지와 호감도 Lv.5 특별 추신이 개봉됩니다.
                </p>
              )}
            </div>
          </>
        )}
      </>
    );
  }
);

CodexTab.displayName = 'CodexTab';

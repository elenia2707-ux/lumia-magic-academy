import React, { useState } from 'react';
import { ELEMENT_ORDER, ELEMENTS } from '../data/elements';
import { GEAR_ITEMS, GEAR_SLOT_LABEL } from '../data/gear';
import { MATERIALS } from '../data/monsters';
import { PETS } from '../data/pets';
import { SPELL_MAP, SPELLS } from '../data/spells';
import { expForNextPetLevel, isSpellUnlocked } from '../engine/progression';
import type { AutoDeckMode, ElementType, PlayerSaveState } from '../types/game';

interface DeckAndGearTabProps {
  save: PlayerSaveState;
  onEquipSpellSlot: (slotIndex: number, spellId: string) => void;
  onChangeAutoMode: (mode: AutoDeckMode) => void;
  onSelectPet: (petId: string) => void;
  onRecruitPet: (petId: string) => void;
  onFeedPet: (petId: string) => void;
  onBuyOrEquipGear: (gearId: string) => void;
  onBuyBiscuit: () => void;
}

export const DeckAndGearTab: React.FC<DeckAndGearTabProps> = ({
  save,
  onEquipSpellSlot,
  onChangeAutoMode,
  onSelectPet,
  onRecruitPet,
  onFeedPet,
  onBuyOrEquipGear,
  onBuyBiscuit,
}) => {
  const [subTab, setSubTab] = useState<'deck' | 'pets' | 'gear'>('deck');
  const [selectedSlot, setSelectedSlot] = useState<number>(0);
  const [elemFilter, setElemFilter] = useState<ElementType | 'all'>('all');

  const treatsHave = save.materials.item_pet_treat ?? 0;

  return (
    <>
      <div className="subtab-row">
        <button
          type="button"
          className={`subtab-btn ${subTab === 'deck' ? 'active' : ''}`}
          onClick={() => setSubTab('deck')}
        >
          ✨ 마법 덱 (4슬롯)
        </button>
        <button
          type="button"
          className={`subtab-btn ${subTab === 'pets' ? 'active' : ''}`}
          onClick={() => setSubTab('pets')}
        >
          🐾 파트너 펫 ({Object.keys(save.ownedPets).length}/4)
        </button>
        <button
          type="button"
          className={`subtab-btn ${subTab === 'gear' ? 'active' : ''}`}
          onClick={() => setSubTab('gear')}
        >
          🎒 장비 · 상점
        </button>
      </div>

      {/* 1. SPELL DECK SETUP */}
      {subTab === 'deck' && (
        <>
          <div className="section-card">
            <div className="section-heading">
              <h2 className="section-title">장착 중인 자동 마법 덱</h2>
              <span className="section-sub">슬롯을 누르고 아래에서 교체</span>
            </div>

            <div className="deck-grid">
              {[0, 1, 2, 3].map((idx) => {
                const spId = save.equippedSpells[idx];
                const sp = spId ? SPELL_MAP[spId] : null;
                const lv = sp ? save.spellLevels[sp.id] ?? 1 : 1;
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`deck-slot ${selectedSlot === idx ? 'selected' : ''}`}
                    onClick={() => setSelectedSlot(idx)}
                  >
                    {sp ? (
                      <>
                        <img src={sp.icon} alt={sp.name} className="rpg-icon" />
                        <span className="deck-slot-lv">Lv.{lv}</span>
                        <span className="deck-slot-name">
                          {ELEMENTS[sp.element].emoji} {sp.name}
                        </span>
                      </>
                    ) : (
                      <span className="deck-slot-name">빈 슬롯</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Auto-AI mode */}
            <div style={{ marginTop: 10 }}>
              <div className="section-sub" style={{ marginBottom: 5 }}>
                자동 시전 성향 (100% 자동전투 전략)
              </div>
              <div className="subtab-row">
                {(
                  [
                    ['balanced', '⚖️ 균형 (추천)'],
                    ['aggressive', '🔥 극딜 우선'],
                    ['defensive', '🛡️ 회복·방어 우선'],
                  ] as [AutoDeckMode, string][]
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    className={`btn-secondary ${save.autoDeckMode === mode ? 'active' : ''}`}
                    style={{ flex: 1, fontSize: 11, padding: '6px 4px' }}
                    onClick={() => onChangeAutoMode(mode)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="section-card">
            <div className="section-heading">
              <h3 className="section-title">보유 마법서 ({selectedSlot + 1}번 슬롯 교체)</h3>
            </div>
            <div style={{ display: 'flex', gap: 5, marginBottom: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn-secondary ${elemFilter === 'all' ? 'active' : ''}`}
                style={{ padding: '4px 9px', fontSize: 11 }}
                onClick={() => setElemFilter('all')}
              >
                전체
              </button>
              {ELEMENT_ORDER.map((el) => (
                <button
                  key={el}
                  type="button"
                  className={`btn-secondary ${elemFilter === el ? 'active' : ''}`}
                  style={{ padding: '4px 9px', fontSize: 11 }}
                  onClick={() => setElemFilter(el)}
                >
                  {ELEMENTS[el].emoji} {ELEMENTS[el].label}
                </button>
              ))}
            </div>

            <div className="item-list">
              {SPELLS.filter((s) => elemFilter === 'all' || s.element === elemFilter).map(
                (sp) => {
                  const unlocked = isSpellUnlocked(save, sp.id);
                  const equippedIdx = save.equippedSpells.indexOf(sp.id);
                  const lv = save.spellLevels[sp.id] ?? 1;
                  const meta = ELEMENTS[sp.element];
                  return (
                    <div
                      key={sp.id}
                      className={`item-row ${equippedIdx >= 0 ? 'equipped' : ''}`}
                      style={{ opacity: unlocked ? 1 : 0.55 }}
                    >
                      <img src={sp.icon} alt={sp.name} className="rpg-icon sm" />
                      <div className="item-info">
                        <div className="item-name-line">
                          <span>{sp.name}</span>
                          <span
                            className="elem-pill"
                            style={{
                              background: meta.softBg,
                              color: meta.color,
                              borderColor: meta.borderColor,
                            }}
                          >
                            {meta.emoji} {meta.label}
                          </span>
                          {unlocked && <span className="section-sub">Lv.{lv} · MP {sp.mpCost}</span>}
                        </div>
                        <div className="item-desc">
                          {unlocked
                            ? sp.description
                            : `${meta.label} 교실 수업 Lv.${sp.unlockLessonLv} 달성 시 자동 해금`}
                        </div>
                      </div>
                      {unlocked && (
                        <button
                          type="button"
                          className={equippedIdx >= 0 ? 'btn-secondary' : 'btn-primary'}
                          style={{ fontSize: 11, padding: '6px 9px' }}
                          onClick={() => onEquipSpellSlot(selectedSlot, sp.id)}
                        >
                          {equippedIdx >= 0 ? `${equippedIdx + 1}번 장착` : '장착'}
                        </button>
                      )}
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </>
      )}

      {/* 2. PARTNER PETS */}
      {subTab === 'pets' && (
        <div className="section-card">
          <div className="section-heading">
            <h2 className="section-title">🐾 1학년 4속성 파트너 펫</h2>
            <button
              type="button"
              className="btn-secondary"
              style={{ fontSize: 11, padding: '5px 8px' }}
              disabled={save.gold < 60}
              onClick={onBuyBiscuit}
            >
              ⭐ 비스킷 구매 (60G · 보유 {treatsHave})
            </button>
          </div>
          <div className="item-list">
            {PETS.map((pet) => {
              const owned = save.ownedPets[pet.id];
              const isActive = save.activePetId === pet.id;
              const meta = ELEMENTS[pet.element];
              const lessonReady = (save.lessonLevels[pet.element] ?? 0) >= 2;
              const canRecruit = !owned && (lessonReady || save.gold >= 220);

              return (
                <div
                  key={pet.id}
                  className={`item-row ${isActive ? 'equipped' : ''}`}
                  style={{ alignItems: 'flex-start' }}
                >
                  <img
                    src={pet.sprite}
                    alt={pet.name}
                    style={{
                      width: 64,
                      height: 64,
                      objectFit: 'contain',
                      filter: owned
                        ? 'drop-shadow(0 3px 4px rgba(0,0,0,0.22))'
                        : 'grayscale(0.9) opacity(0.55)',
                    }}
                  />
                  <div className="item-info">
                    <div className="item-name-line">
                      <span>{pet.name}</span>
                      <span
                        className="elem-pill"
                        style={{
                          background: meta.softBg,
                          color: meta.color,
                          borderColor: meta.borderColor,
                        }}
                      >
                        {meta.emoji} {pet.species}
                      </span>
                      {owned && <span className="grade-pill">Lv.{owned.level}</span>}
                    </div>
                    <div className="item-desc">
                      <strong>{pet.skillName}</strong>: {pet.skillDesc}
                    </div>
                    <div className="item-stats">
                      동행 패시브: {pet.passiveLabel} +{pet.passivePerLv * (owned?.level ?? 1)}
                      {owned && ` · 다음 Lv EXP ${owned.exp}/${expForNextPetLevel(owned.level)}`}
                    </div>
                    {owned && (
                      <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginTop: 2 }}>
                        "{pet.speech}"
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 6, marginTop: 7 }}>
                      {owned ? (
                        <>
                          <button
                            type="button"
                            className={isActive ? 'btn-secondary active' : 'btn-primary'}
                            style={{ fontSize: 11, padding: '5px 10px' }}
                            onClick={() => onSelectPet(pet.id)}
                          >
                            {isActive ? '동행 중' : '함께 싸우기'}
                          </button>
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ fontSize: 11, padding: '5px 10px' }}
                            disabled={treatsHave <= 0}
                            onClick={() => onFeedPet(pet.id)}
                          >
                            🍪 간식 주기 ({treatsHave})
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="btn-primary"
                          style={{ fontSize: 11, padding: '5px 10px' }}
                          disabled={!canRecruit}
                          onClick={() => onRecruitPet(pet.id)}
                        >
                          {lessonReady
                            ? `✨ ${meta.label} 수업 Lv.2 달성! 무료 영입`
                            : '친밀 영입 (220G 또는 수업 Lv.2)'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. GEAR & ACADEMY SHOP */}
      {subTab === 'gear' && (
        <div className="section-card">
          <div className="section-heading">
            <h2 className="section-title">🎒 루미아 장비 · 제작 상점</h2>
            <span className="section-sub">보유 {save.gold.toLocaleString()}G</span>
          </div>

          {/* Materials strip */}
          <div
            style={{
              display: 'flex',
              gap: 6,
              flexWrap: 'wrap',
              marginBottom: 10,
            }}
          >
            {Object.values(MATERIALS).map((m) => (
              <div
                key={m.id}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  background: 'var(--parchment-deep)',
                  border: '1px solid var(--parchment-border)',
                  borderRadius: 8,
                  padding: '3px 7px',
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                <img
                  src={m.icon}
                  alt={m.name}
                  style={{ width: 16, height: 16, borderRadius: 3 }}
                />
                <span>
                  {m.name.split(' ')[0]} {save.materials[m.id] ?? 0}
                </span>
              </div>
            ))}
          </div>

          <div className="item-list">
            {GEAR_ITEMS.map((item) => {
              const owned = save.ownedGearIds.includes(item.id);
              const equipped = save.equippedGear[item.slot] === item.id;
              const matHave = item.costMaterialId
                ? save.materials[item.costMaterialId] ?? 0
                : 999;
              const canAfford =
                save.gold >= item.costGold &&
                (!item.costMaterialQty || matHave >= item.costMaterialQty);

              const statParts = [
                item.matk > 0 ? `마력+${item.matk}` : null,
                item.hp > 0 ? `HP+${item.hp}` : null,
                item.def > 0 ? `방어+${item.def}` : null,
                item.spd > 0 ? `속도+${item.spd}` : null,
                item.elementBonus && item.elementPct
                  ? `${ELEMENTS[item.elementBonus].emoji}${ELEMENTS[item.elementBonus].label}+${item.elementPct}%`
                  : null,
              ].filter(Boolean);

              return (
                <div
                  key={item.id}
                  className={`item-row ${equipped ? 'equipped' : ''}`}
                >
                  <img src={item.icon} alt={item.name} className="rpg-icon" />
                  <div className="item-info">
                    <div className="item-name-line">
                      <span>{item.name}</span>
                      <span className="section-sub">{GEAR_SLOT_LABEL[item.slot]}</span>
                    </div>
                    <div className="item-stats">{statParts.join(' · ')}</div>
                    <div className="item-desc">{item.description}</div>
                  </div>
                  <button
                    type="button"
                    className={
                      equipped ? 'btn-secondary active' : owned ? 'btn-secondary' : 'btn-primary'
                    }
                    style={{ fontSize: 11, padding: '6px 9px', whiteSpace: 'nowrap' }}
                    disabled={!owned && !canAfford}
                    onClick={() => onBuyOrEquipGear(item.id)}
                  >
                    {equipped ? (
                      '착용중'
                    ) : owned ? (
                      '착용하기'
                    ) : (
                      <>
                        제작/구매
                        <div style={{ fontSize: 9, fontWeight: 600 }}>
                          {item.costGold}G
                          {item.costMaterialId && item.costMaterialQty
                            ? ` + ${MATERIALS[item.costMaterialId].name.split(' ')[0]}${item.costMaterialQty}`
                            : ''}
                        </div>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
};

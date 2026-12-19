import React, { useState } from 'react';
import { ELEMENT_ORDER, ELEMENTS } from '../data/elements';
import {
  GEAR_ITEMS,
  GEAR_SLOT_LABEL,
  getGearEnhanceCost,
  getMaxGearEnhanceLevel,
} from '../data/gear';
import { MATERIALS } from '../data/monsters';
import { PETS } from '../data/pets';
import { SPELL_MAP, SPELLS } from '../data/spells';
import {
  CAMPUS_SHOP_ITEMS,
  canDecodeScroll,
  expForNextPetLevel,
  getDualPetResonance,
  getMaxPetLevel,
  getPetAffinityBonus,
  getPetFeastCost,
  getRelicUpgradeCost,
  isSpellUnlocked,
} from '../engine/progression';
import type {
  AutoDeckMode,
  ElementType,
  PlayerSaveState,
  SlotCondition,
} from '../types/game';

interface DeckAndGearTabProps {
  save: PlayerSaveState;
  onEquipSpellSlot: (slotIndex: number, spellId: string) => void;
  onCycleSlotCondition: (slotIndex: number) => void;
  onChangeAutoMode: (mode: AutoDeckMode) => void;
  onSavePreset: (presetIndex: number) => void;
  onLoadPreset: (presetIndex: number) => void;
  onRenamePreset: (presetIndex: number, name: string) => void;
  onAutoRecommendDeck: () => void;
  onUpgradeSpell: (spellId: string) => void;
  onDecodeScroll: (spellId: string) => void;
  onSelectPet: (petId: string, slot?: 0 | 1) => void;
  onRecruitPet: (petId: string) => void;
  onFeedPet: (petId: string, qty?: number) => void;
  onBuyOrEquipGear: (gearId: string) => void;
  onEnhanceGear: (gearId: string) => void;
  onBuyBiscuit: () => void;
  onBuyCampusMaterial?: (materialId: string, qty?: number) => void;
  onUpgradeRelic?: () => void;
  onUpgradePetFeast?: () => void;
}

const CONDITION_LABEL: Record<SlotCondition, string> = {
  default: 'AI추천',
  priority_cd: '쿨마다',
  no_debuff: '디버프X',
  weakness_only: '약점만',
  low_hp_60: 'HP≤60%',
};

export const DeckAndGearTab: React.FC<DeckAndGearTabProps> = React.memo(
  ({
    save,
    onEquipSpellSlot,
    onCycleSlotCondition,
    onChangeAutoMode,
    onSavePreset,
    onLoadPreset,
    onRenamePreset,
    onAutoRecommendDeck,
    onUpgradeSpell,
    onDecodeScroll,
    onSelectPet,
    onRecruitPet,
    onFeedPet,
    onBuyOrEquipGear,
    onEnhanceGear,
    onBuyBiscuit,
    onBuyCampusMaterial,
    onUpgradeRelic,
    onUpgradePetFeast,
  }) => {
    const [subTab, setSubTab] = useState<'deck' | 'pets' | 'gear'>('deck');
    const [selectedSlot, setSelectedSlot] = useState<number>(0);
    const [elemFilter, setElemFilter] = useState<ElementType | 'all'>('all');
    const [gearFilter, setGearFilter] = useState<'all' | 'equipped' | 'g1' | 'g2' | 'g3'>('all');
    const [editingPreset, setEditingPreset] = useState<number | null>(null);
    const [presetDraft, setPresetDraft] = useState('');

    const treatsHave = save.materials.item_pet_treat ?? 0;
    const bulkTreatQty = Math.min(10, treatsHave);
    const maxPetLv = getMaxPetLevel(save.grade);
    const mainPetId = save.activePetIds[0] ?? save.activePetId;
    const subPetId = save.grade >= 2 ? save.activePetIds[1] : null;
    const resonance = getDualPetResonance(save);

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
            🐾 펫 ({Object.keys(save.ownedPets).length}/{PETS.length})
          </button>
          <button
            type="button"
            className={`subtab-btn ${subTab === 'gear' ? 'active' : ''}`}
            onClick={() => setSubTab('gear')}
          >
            🎒 장비 · 세공
          </button>
        </div>

        {/* 1. SPELL DECK SETUP */}
        {subTab === 'deck' && (
          <>
            {/* 3 Deck Presets + Inline Rename + Weakness Auto-Recommend */}
            <div className="section-card">
              <div className="section-heading">
                <h2 className="section-title">⚡ 덱 프리셋 &amp; 약점 세팅</h2>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ fontSize: 11, padding: '5px 9px' }}
                  onClick={onAutoRecommendDeck}
                >
                  ✨ 약점 자동 추천
                </button>
              </div>
              <div className="preset-grid">
                {[0, 1, 2].map((idx) => {
                  const preset = save.deckPresets[idx];
                  return (
                    <div key={idx} className="preset-box">
                      <button
                        type="button"
                        className={`btn-secondary ${preset ? '' : 'preset-empty'}`}
                        style={{
                          flex: 1,
                          fontSize: 11,
                          padding: '5px 4px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                        disabled={!preset}
                        onClick={() => onLoadPreset(idx)}
                      >
                        {preset ? `📂 ${preset.name}` : `프리셋 ${idx + 1}`}
                      </button>
                      {preset && (
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ fontSize: 10, padding: '5px 5px' }}
                          title={`프리셋 ${idx + 1} 이름 변경`}
                          onClick={() => {
                            setEditingPreset(idx);
                            setPresetDraft(preset.name);
                          }}
                        >
                          ✏️
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ fontSize: 10, padding: '5px 5px' }}
                        title={`현재 덱·펫·장비를 프리셋 ${idx + 1}에 저장`}
                        onClick={() => onSavePreset(idx)}
                      >
                        저장
                      </button>
                    </div>
                  );
                })}
              </div>

              {editingPreset !== null && (
                <div className="preset-rename-row">
                  <input
                    type="text"
                    value={presetDraft}
                    maxLength={8}
                    placeholder="프리셋 이름 (최대 8자)"
                    onChange={(e) => setPresetDraft(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '5px 8px',
                      borderRadius: 7,
                      border: '1px solid var(--parchment-border)',
                      background: '#fff',
                      fontSize: 16,
                    }}
                  />
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ fontSize: 11, padding: '5px 9px' }}
                    onClick={() => {
                      const trimmed = presetDraft.trim();
                      if (trimmed) onRenamePreset(editingPreset, trimmed);
                      setEditingPreset(null);
                    }}
                  >
                    변경
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ fontSize: 11, padding: '5px 8px' }}
                    onClick={() => setEditingPreset(null)}
                  >
                    취소
                  </button>
                </div>
              )}
            </div>

            <div className="section-card">
              <div className="section-heading">
                <h2 className="section-title">장착 중인 자동 마법 덱</h2>
                <span className="section-sub">조건 칩을 눌러 AI 시전 규칙 변경</span>
              </div>

              <div className="deck-grid">
                {[0, 1, 2, 3].map((idx) => {
                  const spId = save.equippedSpells[idx];
                  const sp = spId ? SPELL_MAP[spId] : null;
                  const lv = sp ? save.spellLevels[sp.id] ?? 1 : 1;
                  const cond: SlotCondition = save.slotConditions[idx] ?? 'default';
                  return (
                    <div
                      key={idx}
                      className={`deck-slot ${selectedSlot === idx ? 'selected' : ''}`}
                      onClick={() => setSelectedSlot(idx)}
                    >
                      {sp ? (
                        <>
                          <img src={sp.icon} alt={sp.name} className="rpg-icon" />
                          <span className="deck-slot-lv">
                            {sp.tier === 3 ? `T3·${lv}` : sp.tier === 2 ? `T2·${lv}` : `Lv.${lv}`}
                          </span>
                          <span className="deck-slot-name">
                            {ELEMENTS[sp.element].emoji} {sp.name}
                          </span>
                        </>
                      ) : (
                        <span className="deck-slot-name">빈 슬롯</span>
                      )}
                      <button
                        type="button"
                        className={`cond-chip ${cond !== 'default' ? 'custom' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onCycleSlotCondition(idx);
                        }}
                      >
                        {CONDITION_LABEL[cond]}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Auto-AI mode */}
              <div style={{ marginTop: 10 }}>
                <div className="section-sub" style={{ marginBottom: 5 }}>
                  자동 시전 성향 (원소 해골 연쇄 자동 노림)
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
                <span className="section-sub">
                  학점 {save.credits} · 주문서 {save.materials.item_scroll ?? 0}
                </span>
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
                    const creditCost = lv * 20;
                    const scrollCost = lv >= 2 ? 2 : 1;
                    const canUpgrade =
                      unlocked &&
                      lv < 3 &&
                      save.credits >= creditCost &&
                      (save.materials.item_scroll ?? 0) >= scrollCost;
                    const decodeCheck = sp.requiresScrollDecode
                      ? canDecodeScroll(save, sp.id)
                      : null;

                    return (
                      <div
                        key={sp.id}
                        className={`item-row ${equippedIdx >= 0 ? 'equipped' : ''}`}
                        style={{ opacity: unlocked ? 1 : 0.6 }}
                      >
                        <img src={sp.icon} alt={sp.name} className="rpg-icon sm" />
                        <div className="item-info">
                          <div className="item-name-line">
                            <span>{sp.name}</span>
                            {sp.tier === 3 && <span className="tier-pill t3">✦ T3</span>}
                            {sp.tier === 2 && <span className="tier-pill">T2</span>}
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
                            {unlocked && (
                              <span className="section-sub">
                                Lv.{lv} · MP {sp.mpCost}
                              </span>
                            )}
                          </div>
                          <div className="item-desc">
                            {unlocked
                              ? sp.description
                              : sp.requiresScrollDecode
                                ? `${sp.tier ?? 2}학년 ${meta.label} 수업 Lv.${sp.unlockLessonLv} 달성 후 도서관 주문서 해독`
                                : `${meta.label} 교실 수업 Lv.${sp.unlockLessonLv} 달성 시 자동 해금`}
                          </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          {unlocked ? (
                            <>
                              <button
                                type="button"
                                className={equippedIdx >= 0 ? 'btn-secondary' : 'btn-primary'}
                                style={{ fontSize: 11, padding: '5px 8px', whiteSpace: 'nowrap' }}
                                onClick={() => onEquipSpellSlot(selectedSlot, sp.id)}
                              >
                                {equippedIdx >= 0 ? `${equippedIdx + 1}번 장착` : '장착'}
                              </button>
                              {lv < 3 && (
                                <button
                                  type="button"
                                  className="btn-secondary"
                                  style={{ fontSize: 10, padding: '3px 6px', whiteSpace: 'nowrap' }}
                                  disabled={!canUpgrade}
                                  title={`학점 ${creditCost} + 주문서 ${scrollCost}`}
                                  onClick={() => onUpgradeSpell(sp.id)}
                                >
                                  승급 ({creditCost}학점)
                                </button>
                              )}
                            </>
                          ) : (
                            sp.requiresScrollDecode &&
                            decodeCheck && (
                              <button
                                type="button"
                                className="btn-primary"
                                style={{ fontSize: 10, padding: '5px 7px', whiteSpace: 'nowrap' }}
                                disabled={!decodeCheck.ok}
                                title={decodeCheck.reason}
                                onClick={() => onDecodeScroll(sp.id)}
                              >
                                📜 해독
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          </>
        )}

        {/* 2. PARTNER PETS (Grade 1 & Grade 2 + Dual Companion Resonance) */}
        {subTab === 'pets' && (
          <div className="section-card">
            <div className="section-heading">
              <h2 className="section-title">
                🐾 파트너 펫 {save.grade >= 2 ? '(메인 + 보조 2마리 동행!)' : '(1학년 4속성)'}
              </h2>
              <button
                type="button"
                className="btn-secondary"
                style={{ fontSize: 11, padding: '5px 8px' }}
                disabled={save.gold < 60}
                onClick={onBuyBiscuit}
              >
                ⭐ 비스킷 (60G · {treatsHave})
              </button>
            </div>

            {save.grade >= 2 && (
              <div className="resonance-banner">
                {resonance ? (
                  <span>{resonance.label}</span>
                ) : (
                  <span>
                    💡 2학년 특전: 메인·보조 펫 2마리를 동행시켜 <strong>동원소(+12% 피해)</strong>{' '}
                    또는 <strong>상성 인접(+8% 속도·마력)</strong> 원소 공명을 발동해 보세요!
                  </span>
                )}
              </div>
            )}

            {onUpgradePetFeast && (() => {
              const feastLv = save.petFeastLevel ?? 0;
              const fCost = getPetFeastCost(feastLv);
              const canFeast = treatsHave >= fCost.treats && save.gold >= fCost.gold;
              return (
                <div
                  className="item-row"
                  style={{ marginBottom: 10, borderColor: '#c99b42', background: '#fdf8ec' }}
                >
                  <div className="item-info">
                    <div className="item-name-line">
                      <span>🍰 파트너 펫 별빛 특제 만찬</span>
                      <span className="grade-pill">만찬 Lv.{feastLv}</span>
                    </div>
                    <div className="item-stats">
                      영구 효과: 마력 +{feastLv * 5} · 최대 HP +{feastLv * 40} · 속도 +{feastLv} · 펫 스킬 위력 +{feastLv * 2}%
                    </div>
                    <div className="item-desc">
                      다음 만찬 비용: 비스킷 {fCost.treats}개 + {fCost.gold.toLocaleString()}G (만렙·교감 이후 남는 비스킷 활용!)
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ fontSize: 11, padding: '6px 9px', whiteSpace: 'nowrap' }}
                    disabled={!canFeast}
                    onClick={onUpgradePetFeast}
                  >
                    만찬 열기
                  </button>
                </div>
              );
            })()}

            <div className="item-list">
              {PETS.map((pet) => {
                const owned = save.ownedPets[pet.id];
                const isMain = mainPetId === pet.id;
                const isSub = subPetId === pet.id;
                const meta = ELEMENTS[pet.element];
                const reqLesson = pet.recruitLessonLv ?? 2;
                const reqGold = pet.recruitGold ?? 220;
                const gradeLocked = pet.grade > save.grade;
                const lessonReady = !gradeLocked && (save.lessonLevels[pet.element] ?? 0) >= reqLesson;
                const canRecruit = !owned && !gradeLocked && (lessonReady || save.gold >= reqGold);

                return (
                  <div
                    key={pet.id}
                    className={`item-row ${isMain || isSub ? 'equipped' : ''}`}
                    style={{
                      alignItems: 'flex-start',
                      opacity: gradeLocked ? 0.55 : 1,
                    }}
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
                        <span className="grade-pill">{pet.grade}학년</span>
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
                        {owned && (
                          <span className="section-sub">
                            Lv.{owned.level}/{maxPetLv} · 💗교감 Lv.
                            {getPetAffinityBonus(pet, save.petAffinity?.[pet.id] ?? 0).level} (
                            {save.petAffinity?.[pet.id] ?? 0}/100)
                          </span>
                        )}
                      </div>
                      <div className="item-desc">
                        <strong>{pet.skillName}</strong>: {pet.skillDesc}
                      </div>
                      <div className="item-stats">
                        패시브: {pet.passiveLabel} +
                        {Math.round(
                          pet.passivePerLv *
                            (owned?.level ?? 1) *
                            getPetAffinityBonus(pet, save.petAffinity?.[pet.id] ?? 0).companionMult *
                            (isSub ? 0.5 : 1)
                        )}
                        {isSub ? ' (보조 50% 반영)' : ''}
                        {owned &&
                          owned.level < maxPetLv &&
                          ` · EXP ${owned.exp}/${expForNextPetLevel(owned.level)}`}
                      </div>
                      {owned && (
                        <div
                          className="item-stats"
                          style={{
                            color:
                              (save.petAffinity?.[pet.id] ?? 0) >= 20 ? '#3e7a48' : '#7c5821',
                          }}
                        >
                          💗 유대:{' '}
                          {getPetAffinityBonus(pet, save.petAffinity?.[pet.id] ?? 0).summaryLabel}
                        </div>
                      )}
                      {owned && (
                        <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginTop: 2 }}>
                          "{pet.speech}"
                        </div>
                      )}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 7 }}>
                        {owned ? (
                          <>
                            <button
                              type="button"
                              className={isMain ? 'btn-secondary active' : 'btn-primary'}
                              style={{ fontSize: 11, padding: '5px 8px' }}
                              onClick={() => onSelectPet(pet.id, 0)}
                            >
                              {isMain ? '★ 메인 동행' : '메인 배치'}
                            </button>
                            {save.grade >= 2 && (
                              <button
                                type="button"
                                className={isSub ? 'btn-secondary active' : 'btn-secondary'}
                                style={{ fontSize: 11, padding: '5px 8px' }}
                                disabled={isMain}
                                onClick={() => onSelectPet(pet.id, 1)}
                              >
                                {isSub ? '☆ 보조 동행' : '보조 배치'}
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ fontSize: 11, padding: '5px 8px' }}
                              disabled={
                                treatsHave <= 0 ||
                                (owned.level >= maxPetLv &&
                                  (save.petAffinity?.[pet.id] ?? 0) >= 100)
                              }
                              onClick={() => onFeedPet(pet.id, 1)}
                            >
                              🍪 ×1
                            </button>
                            {treatsHave >= 2 &&
                              (owned.level < maxPetLv ||
                                (save.petAffinity?.[pet.id] ?? 0) < 100) && (
                                <button
                                  type="button"
                                  className="btn-primary"
                                  style={{ fontSize: 11, padding: '5px 8px' }}
                                  onClick={() => onFeedPet(pet.id, bulkTreatQty)}
                                >
                                  {treatsHave >= 10 ? '×10' : 'MAX'}
                                </button>
                              )}
                          </>
                        ) : gradeLocked ? (
                          <span className="section-sub">🔒 {pet.unlockHint}</span>
                        ) : (
                          <button
                            type="button"
                            className="btn-primary"
                            style={{ fontSize: 11, padding: '5px 10px' }}
                            disabled={!canRecruit}
                            onClick={() => onRecruitPet(pet.id)}
                          >
                            {lessonReady
                              ? `✨ ${meta.label} 수업 Lv.${reqLesson} 달성! 무료 영입`
                              : `친밀 영입 (${reqGold}G 또는 수업 Lv.${reqLesson})`}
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

        {/* 3. GEAR, SHOP & ENHANCEMENT (+1..+5, 졸업생 +6..+10 신화 세공) */}
        {subTab === 'gear' && (
          <div className="section-card">
            <div className="section-heading">
              <h2 className="section-title">
                🎒 루미아 장비 · 마력 세공(+{getMaxGearEnhanceLevel(save.grade)}
                {save.grade >= 4 ? ' 신화' : ''})
              </h2>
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

            {/* Campus Material Shop (absorbs surplus Gold & solves early material bottlenecks) */}
            {onBuyCampusMaterial && (
              <div
                style={{
                  marginBottom: 12,
                  padding: '9px 10px',
                  borderRadius: 10,
                  background: 'var(--parchment-deep)',
                  border: '1px solid var(--parchment-border)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 6,
                  }}
                >
                  <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--ink-primary)' }}>
                    🏪 캠퍼스 채집 재료 잡화점
                  </span>
                  <span style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
                    선물·장비·연구 재료 즉시 보충
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {CAMPUS_SHOP_ITEMS.map((entry) => {
                    const mat = MATERIALS[entry.materialId];
                    if (!mat) return null;
                    const unlocked = save.grade >= entry.minGrade;
                    const can1 = unlocked && save.gold >= entry.unitGold;
                    const can5 = unlocked && save.gold >= entry.unitGold * 5;
                    return (
                      <div
                        key={entry.materialId}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 6,
                          opacity: unlocked ? 1 : 0.5,
                          fontSize: 11,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <img
                            src={mat.icon}
                            alt={mat.name}
                            style={{ width: 20, height: 20, borderRadius: 4 }}
                          />
                          <span>
                            <strong>{mat.name}</strong> ({entry.unitGold}G · 보유{' '}
                            {save.materials[entry.materialId] ?? 0})
                          </span>
                        </div>
                        {unlocked ? (
                          <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ padding: '3px 7px', fontSize: 10.5 }}
                              disabled={!can1}
                              onClick={() => onBuyCampusMaterial(entry.materialId, 1)}
                            >
                              ×1
                            </button>
                            <button
                              type="button"
                              className="btn-primary"
                              style={{ padding: '3px 7px', fontSize: 10.5 }}
                              disabled={!can5}
                              onClick={() => onBuyCampusMaterial(entry.materialId, 5)}
                            >
                              ×5
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: 10, color: 'var(--ink-muted)' }}>
                            🔒 {entry.minGrade}학년
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Graduate Clocktower Starlight Relic (Endgame Infinite Gold + Star Crystal + Clock Gear Sink) */}
            {onUpgradeRelic && (save.grade >= 4 || save.completedStories.includes('ep_3_5')) && (() => {
              const rLv = save.relicLevel ?? 0;
              const rCost = getRelicUpgradeCost(rLv);
              const canRelic =
                save.gold >= rCost.gold &&
                (save.materials.mat_star_crystal ?? 0) >= rCost.starCrystals &&
                (save.materials.mat_clock_gear ?? 0) >= rCost.clockGears;
              return (
                <div
                  className="item-row"
                  style={{ marginBottom: 12, borderColor: '#8b5cc4', background: '#f8f3ff' }}
                >
                  <div className="item-info">
                    <div className="item-name-line">
                      <span>⏳ 아스트라의 시계탑 성물 연성</span>
                      <span className="grade-pill">성물 Lv.{rLv}</span>
                    </div>
                    <div className="item-stats" style={{ color: '#5d3791' }}>
                      영구 효과: 마력 +{rLv * 9} · 최대 HP +{rLv * 65} · 방어 +{rLv * 5} · 전 속성 피해 +{rLv * 2}%
                    </div>
                    <div className="item-desc">
                      연성 비용: {rCost.gold.toLocaleString()}G · 별결정 {rCost.starCrystals} · 태엽{' '}
                      {rCost.clockGears}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ fontSize: 11, padding: '6px 9px', whiteSpace: 'nowrap' }}
                    disabled={!canRelic}
                    onClick={onUpgradeRelic}
                  >
                    성물 연성
                  </button>
                </div>
              );
            })()}

            {/* Gear filter chips */}
            <div className="gear-filter-row">
              {(
                [
                  ['all', '전체'],
                  ['equipped', '착용중'],
                  ['g1', '1학년'],
                  ['g2', '2학년'],
                  ['g3', '3학년'],
                ] as ['all' | 'equipped' | 'g1' | 'g2' | 'g3', string][]
              ).map(([fk, flabel]) => (
                <button
                  key={fk}
                  type="button"
                  className={`btn-secondary ${gearFilter === fk ? 'active' : ''}`}
                  style={{ padding: '4px 9px', fontSize: 11 }}
                  onClick={() => setGearFilter(fk)}
                >
                  {flabel}
                </button>
              ))}
            </div>

            <div className="item-list">
              {GEAR_ITEMS.filter((item) => {
                if (gearFilter === 'equipped') return save.equippedGear[item.slot] === item.id;
                if (gearFilter === 'g1') return (item.grade ?? 1) === 1;
                if (gearFilter === 'g2') return (item.grade ?? 1) === 2;
                if (gearFilter === 'g3') return (item.grade ?? 1) === 3;
                return true;
              }).map((item) => {
                const maxEnhLv = getMaxGearEnhanceLevel(save.grade);
                const owned = save.ownedGearIds.includes(item.id);
                const equipped = save.equippedGear[item.slot] === item.id;
                const enhLv = save.gearEnhancements[item.id] ?? 0;
                const enhMult = 1 + enhLv * 0.1;
                const nextEnhMult = 1 + (enhLv + 1) * 0.1;
                const enhCost =
                  owned && enhLv < maxEnhLv ? getGearEnhanceCost(item, enhLv) : null;
                const canEnhance =
                  Boolean(enhCost) &&
                  save.gold >= enhCost!.gold &&
                  (save.materials[enhCost!.materialId] ?? 0) >= enhCost!.materialQty;
                const matHave = item.costMaterialId
                  ? save.materials[item.costMaterialId] ?? 0
                  : 999;
                const gradeLocked = (item.grade ?? 1) > save.grade;
                const canAfford =
                  !gradeLocked &&
                  save.gold >= item.costGold &&
                  (!item.costMaterialQty || matHave >= item.costMaterialQty);

                const statParts = [
                  item.matk > 0 ? `마력+${Math.round(item.matk * enhMult)}` : null,
                  item.hp > 0 ? `HP+${Math.round(item.hp * enhMult)}` : null,
                  item.def > 0 ? `방어+${Math.round(item.def * enhMult)}` : null,
                  item.spd > 0 ? `속도+${Math.round(item.spd * enhMult)}` : null,
                  item.elementBonus && item.elementPct
                    ? `${ELEMENTS[item.elementBonus].emoji}${ELEMENTS[item.elementBonus].label}+${item.elementPct}%`
                    : null,
                ].filter(Boolean);

                const nextDeltaParts =
                  owned && enhLv < maxEnhLv
                    ? [
                        item.matk > 0
                          ? `마력+${Math.round(item.matk * nextEnhMult) - Math.round(item.matk * enhMult)}`
                          : null,
                        item.hp > 0
                          ? `HP+${Math.round(item.hp * nextEnhMult) - Math.round(item.hp * enhMult)}`
                          : null,
                        item.def > 0
                          ? `방어+${Math.round(item.def * nextEnhMult) - Math.round(item.def * enhMult)}`
                          : null,
                        item.spd > 0
                          ? `속도+${Math.round(item.spd * nextEnhMult) - Math.round(item.spd * enhMult)}`
                          : null,
                      ].filter(Boolean)
                    : [];

                return (
                  <div
                    key={item.id}
                    className={`item-row ${equipped ? 'equipped' : ''}`}
                    style={{ opacity: gradeLocked && !owned ? 0.52 : 1 }}
                  >
                    <img src={item.icon} alt={item.name} className="rpg-icon" />
                    <div className="item-info">
                      <div className="item-name-line">
                        <span>
                          {item.name}
                          {enhLv > 0 && (
                            <span
                              style={{
                                color: enhLv > 5 ? '#7b3fb3' : '#b46218',
                                marginLeft: 3,
                              }}
                            >
                              +{enhLv}
                            </span>
                          )}
                        </span>
                        <span className="section-sub">
                          {item.grade === 3 ? '🌟3학년 · ' : item.grade === 2 ? '2학년 · ' : ''}
                          {GEAR_SLOT_LABEL[item.slot]}
                        </span>
                      </div>
                      <div className="item-stats">{statParts.join(' · ')}</div>
                      {nextDeltaParts.length > 0 && (
                        <div style={{ fontSize: 10, color: '#6b4785', fontWeight: 600 }}>
                          다음 {enhLv >= 5 ? '신화 세공' : '세공'}(+{enhLv + 1}):{' '}
                          {nextDeltaParts.join(' · ')}
                        </div>
                      )}
                      <div className="item-desc">{item.description}</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <button
                        type="button"
                        className={
                          equipped
                            ? 'btn-secondary active'
                            : owned
                              ? 'btn-secondary'
                              : 'btn-primary'
                        }
                        style={{ fontSize: 11, padding: '5px 8px', whiteSpace: 'nowrap' }}
                        disabled={!owned && !canAfford}
                        onClick={() => onBuyOrEquipGear(item.id)}
                      >
                        {equipped ? (
                          '착용중'
                        ) : owned ? (
                          '착용하기'
                        ) : gradeLocked ? (
                          `🔒 ${item.grade ?? 2}학년`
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

                      {owned && enhLv < maxEnhLv && enhCost && (
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ fontSize: 10, padding: '4px 6px', whiteSpace: 'nowrap' }}
                          disabled={!canEnhance}
                          title={`세공 비용: ${enhCost.gold}G + ${MATERIALS[enhCost.materialId]?.name ?? ''} ×${enhCost.materialQty}`}
                          onClick={() => onEnhanceGear(item.id)}
                        >
                          {enhLv >= 5 ? `✦ 신화 +${enhLv + 1}` : `🔨 세공 +${enhLv + 1}`}
                          <div style={{ fontSize: 9, color: 'var(--ink-muted)' }}>
                            {enhCost.gold.toLocaleString()}G·
                            {MATERIALS[enhCost.materialId]?.name.split(' ')[0]}
                            {enhCost.materialQty}
                          </div>
                        </button>
                      )}
                      {owned && enhLv >= maxEnhLv && (
                        <span className="grade-pill" style={{ textAlign: 'center' }}>
                          {maxEnhLv >= 10 ? '✦ 신화 MAX' : '세공 MAX'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </>
    );
  }
);

DeckAndGearTab.displayName = 'DeckAndGearTab';

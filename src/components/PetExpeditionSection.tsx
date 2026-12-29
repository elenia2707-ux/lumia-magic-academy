import React, { useMemo, useState } from 'react';
import { ELEMENTS } from '../data/elements';
import {
  buildAutoExpeditionPlan,
  canDispatchExpedition,
  computeExpeditionPreview,
  EXPEDITION_ROUTE_MAP,
  EXPEDITION_ROUTES,
  getIdleExpeditionPets,
  isExpeditionComplete,
  MAX_EXPEDITION_SLOTS,
  normalizePetExpeditions,
} from '../data/expeditions';
import { MATERIALS } from '../data/monsters';
import { PET_MAP } from '../data/pets';
import type { PlayerSaveState } from '../types/game';

interface PetExpeditionSectionProps {
  save: PlayerSaveState;
  nowMs: number;
  onDispatchExpedition: (slotIndex: 0 | 1 | 2, routeId: string, petIds: string[]) => void;
  onAutoDispatchAll: () => void;
  onClaimCompletedExpeditions: (slotIndex?: 0 | 1 | 2) => void;
}

const SLOT_INDICES: readonly (0 | 1 | 2)[] = [0, 1, 2];

function formatCountdown(remainingMs: number): string {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

function formatDurationLabel(durationSec: number): string {
  const mins = Math.round(durationSec / 60);
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}시간 ${m}분` : `${h}시간`;
  }
  return `${mins}분`;
}

function getDefaultRouteId(grade: number, slotIndex: 0 | 1 | 2, occupiedRoutes: Set<string>): string {
  const unlocked = EXPEDITION_ROUTES.filter((r) => r.minGrade <= grade).sort((a, b) => {
    if (a.minGrade !== b.minGrade) return b.minGrade - a.minGrade;
    return b.durationSec - a.durationSec;
  });
  if (unlocked.length === 0) return EXPEDITION_ROUTES[0].id;
  const unused = unlocked.filter((r) => !occupiedRoutes.has(r.id));
  if (unused.length > 0) {
    return unused[slotIndex % unused.length].id;
  }
  return unlocked[slotIndex % unlocked.length].id;
}

export const PetExpeditionSection: React.FC<PetExpeditionSectionProps> = React.memo(
  ({
    save,
    nowMs,
    onDispatchExpedition,
    onAutoDispatchAll,
    onClaimCompletedExpeditions,
  }) => {
    const [draftRoutes, setDraftRoutes] = useState<Partial<Record<0 | 1 | 2, string>>>({});
    const [draftPets, setDraftPets] = useState<Record<0 | 1 | 2, string[]>>({
      0: [],
      1: [],
      2: [],
    });
    const [expandedPickerSlot, setExpandedPickerSlot] = useState<0 | 1 | 2>(0);
    const [showAllIdlePets, setShowAllIdlePets] = useState(false);

    const slots = useMemo(() => normalizePetExpeditions(save.petExpeditions), [save.petExpeditions]);
    const idlePets = useMemo(
      () =>
        getIdleExpeditionPets({
          ownedPets: save.ownedPets,
          activePetId: save.activePetId,
          activePetIds: save.activePetIds,
          petExpeditions: save.petExpeditions,
        }),
      [save.ownedPets, save.activePetId, save.activePetIds, save.petExpeditions]
    );
    const idlePetSet = useMemo(() => new Set(idlePets), [idlePets]);
    const autoPlan = useMemo(
      () =>
        buildAutoExpeditionPlan({
          grade: save.grade,
          ownedPets: save.ownedPets,
          petAffinity: save.petAffinity,
          activePetId: save.activePetId,
          activePetIds: save.activePetIds,
          petExpeditions: save.petExpeditions,
        }),
      [
        save.grade,
        save.ownedPets,
        save.petAffinity,
        save.activePetId,
        save.activePetIds,
        save.petExpeditions,
      ]
    );
    const activeSlotPreviews = useMemo(() => {
      const out: Partial<Record<0 | 1 | 2, ReturnType<typeof computeExpeditionPreview>>> = {};
      const previewSlice = { ownedPets: save.ownedPets, petAffinity: save.petAffinity };
      for (const idx of SLOT_INDICES) {
        const slot = slots[idx];
        if (slot) {
          out[idx] = computeExpeditionPreview(previewSlice, slot.routeId, slot.petIds);
        }
      }
      return out;
    }, [slots, save.ownedPets, save.petAffinity]);

    const occupiedRoutes = useMemo(() => {
      const set = new Set<string>();
      for (const slot of slots) {
        if (slot) set.add(slot.routeId);
      }
      return set;
    }, [slots]);

    const runningCount = useMemo(() => slots.filter(Boolean).length, [slots]);
    const completedCount = useMemo(
      () => slots.filter((slot) => isExpeditionComplete(slot, nowMs)).length,
      [slots, nowMs]
    );

    const sanitizedDraftPets = useMemo<Record<0 | 1 | 2, string[]>>(() => {
      const claimed = new Set<string>();
      const out: Record<0 | 1 | 2, string[]> = { 0: [], 1: [], 2: [] };
      for (const idx of SLOT_INDICES) {
        if (slots[idx] !== null) continue;
        const valid: string[] = [];
        for (const pid of draftPets[idx]) {
          if (valid.length >= 2) break;
          if (idlePetSet.has(pid) && !claimed.has(pid)) {
            claimed.add(pid);
            valid.push(pid);
          }
        }
        out[idx] = valid;
      }
      return out;
    }, [draftPets, idlePetSet, slots]);

    const selectedByOtherSlot = useMemo(() => {
      const map = new Map<string, 0 | 1 | 2>();
      for (const idx of SLOT_INDICES) {
        for (const pid of sanitizedDraftPets[idx]) {
          map.set(pid, idx);
        }
      }
      return map;
    }, [sanitizedDraftPets]);

    const toggleDraftPet = (slotIndex: 0 | 1 | 2, petId: string) => {
      setDraftPets((prev) => {
        const current = sanitizedDraftPets[slotIndex];
        if (current.includes(petId)) {
          return { ...prev, [slotIndex]: current.filter((id) => id !== petId) };
        }
        if (current.length >= 2) return prev;
        const owner = selectedByOtherSlot.get(petId);
        if (owner !== undefined && owner !== slotIndex) return prev;
        return { ...prev, [slotIndex]: [...current, petId] };
      });
    };

    const handleDispatch = (slotIndex: 0 | 1 | 2, routeId: string, petIds: string[]) => {
      const check = canDispatchExpedition(save, slotIndex, routeId, petIds);
      if (!check.ok) return;
      onDispatchExpedition(slotIndex, routeId, petIds);
      setDraftPets((prev) => ({ ...prev, [slotIndex]: [] }));
    };

    return (
      <section
        className="section-card expedition-section"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          marginTop: 12,
        }}
      >
        <div
          className="section-heading expedition-header"
          style={{
            marginBottom: 0,
            flexWrap: 'wrap',
            gap: 6,
            alignItems: 'flex-start',
          }}
        >
          <div>
            <h3 className="section-title expedition-title">🧭 환수 원정대</h3>
            <div className="section-sub expedition-subtitle">
              진행 {runningCount}/{MAX_EXPEDITION_SLOTS} · 완료 {completedCount} · 대기 환수{' '}
              {idlePets.length}마리 (전투 동행 제외)
            </div>
          </div>

          <div
            className="expedition-actions"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 6,
              width: '100%',
            }}
          >
            <button
              type="button"
              className="btn-primary expedition-action-btn"
              disabled={autoPlan.length === 0}
              onClick={onAutoDispatchAll}
              style={{
                flex: '1 1 160px',
                fontSize: 11.5,
                padding: '7px 10px',
                whiteSpace: 'nowrap',
              }}
            >
              ✨ 최적 환수 자동 편성 & 파견
            </button>
            <button
              type="button"
              className={`${completedCount > 0 ? 'btn-primary' : 'btn-secondary'} expedition-action-btn`}
              disabled={completedCount === 0}
              onClick={() => onClaimCompletedExpeditions()}
              style={{
                flex: '1 1 140px',
                fontSize: 11.5,
                padding: '7px 10px',
                whiteSpace: 'nowrap',
                ...(completedCount > 0
                  ? {
                      background: 'linear-gradient(180deg, #5c984c 0%, #3d6e32 100%)',
                      borderColor: '#2f5826',
                    }
                  : {}),
              }}
            >
              🎁 완료 원정 일괄 수령{completedCount > 0 ? ` (${completedCount})` : ''}
            </button>
          </div>
        </div>

        <div
          className="expedition-slots"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 9,
          }}
        >
          {SLOT_INDICES.map((slotIndex) => {
            const slot = slots[slotIndex];

            if (slot) {
              const route = EXPEDITION_ROUTE_MAP[slot.routeId] ?? EXPEDITION_ROUTES[0];
              const elemMeta = ELEMENTS[route.recommendedElement];
              const preview =
                activeSlotPreviews[slotIndex] ??
                computeExpeditionPreview(
                  { ownedPets: save.ownedPets, petAffinity: save.petAffinity },
                  slot.routeId,
                  slot.petIds
                );
              const elapsedMs = Math.max(0, nowMs - slot.startedAt);
              const remainingMs = Math.max(0, slot.startedAt + slot.durationMs - nowMs);
              const progressPct = Math.max(0, Math.min(100, (elapsedMs / slot.durationMs) * 100));
              const isComplete = isExpeditionComplete(slot, nowMs);

              return (
                <article
                  key={slotIndex}
                  className={`expedition-slot-card ${
                    isComplete ? 'expedition-slot-complete' : 'expedition-slot-running'
                  }`}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 7,
                    padding: '10px 10px',
                    borderRadius: 11,
                    border: isComplete ? '1.5px solid #4e8c41' : '1px solid #c9a155',
                    background: isComplete
                      ? 'linear-gradient(180deg, #f3fbf0 0%, #e4f3de 100%)'
                      : 'linear-gradient(180deg, #fffdf7 0%, #f5ebd4 100%)',
                  }}
                >
                  <div
                    className="expedition-slot-header"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 6,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div
                      className="expedition-slot-title"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 5,
                        fontWeight: 700,
                        fontSize: 12.5,
                        color: 'var(--ink-primary)',
                        minWidth: 0,
                      }}
                    >
                      <span className="grade-pill">원정 {slotIndex + 1}</span>
                      <span>
                        {route.icon} {route.name}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                      <span
                        className="elem-pill"
                        style={{
                          background: elemMeta.softBg,
                          color: elemMeta.color,
                          borderColor: elemMeta.borderColor,
                          fontSize: 10,
                          padding: '1px 6px',
                        }}
                      >
                        추천 {elemMeta.emoji} {elemMeta.label}
                      </span>
                      <span
                        className="expedition-chance-pill"
                        style={{
                          fontSize: 10.5,
                          fontWeight: 800,
                          padding: '2px 7px',
                          borderRadius: 999,
                          background: '#fdf0c7',
                          border: '1px solid #cfa13a',
                          color: '#6b470c',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        🌟 대성공 확률 {preview.greatSuccessPct}%
                      </span>
                    </div>
                  </div>

                  <div
                    className="expedition-party-row"
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 6,
                    }}
                  >
                    {slot.petIds.map((petId) => {
                      const pet = PET_MAP[petId];
                      if (!pet) return null;
                      const petElem = ELEMENTS[pet.element];
                      const petLv = save.ownedPets?.[petId]?.level ?? 1;
                      const isMatch = pet.element === route.recommendedElement;
                      return (
                        <div
                          key={petId}
                          className={`expedition-pet-chip ${
                            isMatch ? 'expedition-pet-chip-match' : ''
                          }`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            padding: '3px 7px',
                            borderRadius: 999,
                            background: isMatch ? '#fff7dc' : 'var(--parchment-card)',
                            border: isMatch ? '1px solid #c9963b' : '1px solid var(--parchment-border)',
                            fontSize: 11,
                            color: 'var(--ink-primary)',
                          }}
                        >
                          <img
                            src={pet.sprite}
                            alt={pet.name}
                            loading="lazy"
                            decoding="async"
                            style={{ width: 22, height: 22, objectFit: 'contain' }}
                          />
                          <span style={{ fontWeight: 700 }}>{pet.name}</span>
                          <span style={{ fontSize: 10, color: petElem.color }}>
                            {petElem.emoji} Lv.{petLv}
                          </span>
                          {isMatch && (
                            <span style={{ fontSize: 9.5, fontWeight: 800, color: '#946210' }}>
                              상성+
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      <span style={{ color: isComplete ? '#2f6a25' : 'var(--ink-secondary)' }}>
                        {isComplete ? '✅ 원정 완료! 보상을 수령하세요' : '탐사 진행 중'}
                      </span>
                      <span
                        className="expedition-countdown"
                        style={{
                          fontVariantNumeric: 'tabular-nums',
                          color: isComplete ? '#2f6a25' : '#7b4f18',
                        }}
                      >
                        {isComplete ? '00:00' : formatCountdown(remainingMs)}
                      </span>
                    </div>
                    <div
                      className="expedition-progress-track"
                      style={{
                        width: '100%',
                        height: 8,
                        borderRadius: 999,
                        background: 'rgba(60, 42, 24, 0.14)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        className="expedition-progress-fill"
                        style={{
                          width: `${progressPct}%`,
                          height: '100%',
                          borderRadius: 999,
                          background: isComplete
                            ? 'linear-gradient(90deg, #5da44b 0%, #86ca6d 100%)'
                            : 'linear-gradient(90deg, #c99235 0%, #ecc56c 100%)',
                          transition: 'width 0.35s ease',
                        }}
                      />
                    </div>
                  </div>

                  <div
                    className="expedition-reward-row"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 6,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, fontSize: 10.5 }}>
                      <span
                        className="expedition-reward-chip"
                        style={{
                          padding: '2px 6px',
                          borderRadius: 6,
                          background: 'rgba(255,255,255,0.75)',
                          border: '1px solid var(--parchment-border)',
                          color: '#6b4714',
                          fontWeight: 700,
                        }}
                      >
                        💰 {preview.expectedGold.toLocaleString()}G
                      </span>
                      {Object.entries(preview.expectedMaterials).map(([matId, qty]) => {
                        const mat = MATERIALS[matId];
                        return (
                          <span
                            key={matId}
                            className="expedition-reward-chip"
                            style={{
                              padding: '2px 6px',
                              borderRadius: 6,
                              background: 'rgba(255,255,255,0.75)',
                              border: '1px solid var(--parchment-border)',
                              color: 'var(--ink-secondary)',
                              fontWeight: 600,
                            }}
                          >
                            {mat?.name ?? matId} ×{qty}
                          </span>
                        );
                      })}
                      <span
                        className="expedition-reward-chip"
                        style={{
                          padding: '2px 6px',
                          borderRadius: 6,
                          background: 'rgba(255,255,255,0.75)',
                          border: '1px solid var(--parchment-border)',
                          color: '#4c327a',
                          fontWeight: 700,
                        }}
                      >
                        🃏 카드 {preview.cardDropRange[0]}~{preview.cardDropRange[1]}장
                      </span>
                    </div>

                    {isComplete && (
                      <button
                        type="button"
                        className="btn-primary expedition-claim-btn"
                        onClick={() => onClaimCompletedExpeditions(slotIndex)}
                        style={{
                          fontSize: 11.5,
                          padding: '6px 12px',
                          whiteSpace: 'nowrap',
                          background: 'linear-gradient(180deg, #5c984c 0%, #3d6e32 100%)',
                          borderColor: '#2f5826',
                        }}
                      >
                        🎁 보상 수령
                      </button>
                    )}
                  </div>
                </article>
              );
            }

            // Empty slot draft state
            const candidateRouteId =
              draftRoutes[slotIndex] ?? getDefaultRouteId(save.grade, slotIndex, occupiedRoutes);
            const selectedRoute =
              EXPEDITION_ROUTE_MAP[candidateRouteId] ?? EXPEDITION_ROUTES[0];
            const elemMeta = ELEMENTS[selectedRoute.recommendedElement];
            const selectedPetIds = sanitizedDraftPets[slotIndex];
            const preview = computeExpeditionPreview(save, selectedRoute.id, selectedPetIds);
            const dispatchCheck = canDispatchExpedition(
              save,
              slotIndex,
              selectedRoute.id,
              selectedPetIds
            );

            if (slotIndex > 0 && expandedPickerSlot !== slotIndex && selectedPetIds.length === 0) {
              return (
                <article
                  key={slotIndex}
                  className="expedition-slot-card expedition-slot-empty"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    padding: '8px 10px',
                    borderRadius: 11,
                    border: '1px dashed var(--parchment-border)',
                    background: 'var(--parchment-card)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 11.5,
                      fontWeight: 700,
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    <span className="grade-pill">원정 {slotIndex + 1}</span>
                    <span>
                      {selectedRoute.icon} {selectedRoute.name} ({elemMeta.emoji}
                      {elemMeta.label})
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ fontSize: 10.5, padding: '4px 8px', whiteSpace: 'nowrap' }}
                    onClick={() => setExpandedPickerSlot(slotIndex)}
                  >
                    수동 편성 ▾
                  </button>
                </article>
              );
            }

            return (
              <article
                key={slotIndex}
                className="expedition-slot-card expedition-slot-empty"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 7,
                  padding: '10px 10px',
                  borderRadius: 11,
                  border: '1px dashed var(--parchment-border)',
                  background: 'var(--parchment-card)',
                }}
              >
                <div
                  className="expedition-slot-header"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 6,
                    flexWrap: 'wrap',
                  }}
                >
                  <div
                    className="expedition-slot-title"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      fontWeight: 700,
                      fontSize: 12,
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    <span className="grade-pill">원정 {slotIndex + 1}</span>
                    <span>빈 슬롯 · 루트 선택</span>
                  </div>

                  <span
                    className="expedition-chance-pill"
                    style={{
                      fontSize: 10.5,
                      fontWeight: 800,
                      padding: '2px 7px',
                      borderRadius: 999,
                      background: '#fdf0c7',
                      border: '1px solid #cfa13a',
                      color: '#6b470c',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    🌟 대성공 확률 {preview.greatSuccessPct}%
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <select
                    aria-label={`원정 ${slotIndex + 1} 루트 선택`}
                    className="expedition-route-select"
                    value={selectedRoute.id}
                    onChange={(e) =>
                      setDraftRoutes((prev) => ({
                        ...prev,
                        [slotIndex]: e.target.value,
                      }))
                    }
                    style={{
                      width: '100%',
                      padding: '6px 8px',
                      borderRadius: 8,
                      border: '1px solid var(--parchment-border)',
                      background: '#fffaf0',
                      color: 'var(--ink-primary)',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {EXPEDITION_ROUTES.map((route) => {
                      const locked = route.minGrade > save.grade;
                      const rElem = ELEMENTS[route.recommendedElement];
                      const gradeLabel = route.minGrade >= 4 ? '졸업' : `${route.minGrade}학년`;
                      return (
                        <option key={route.id} value={route.id} disabled={locked}>
                          {locked ? '🔒 ' : ''}
                          {route.icon} {route.name} ({gradeLabel} ·{' '}
                          {formatDurationLabel(route.durationSec)} · 추천 {rElem.emoji}
                          {rElem.label})
                        </option>
                      );
                    })}
                  </select>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 6,
                      flexWrap: 'wrap',
                      fontSize: 10.5,
                      color: 'var(--ink-muted)',
                    }}
                  >
                    <span>
                      {elemMeta.emoji} 추천 {elemMeta.label} · 소요{' '}
                      {formatDurationLabel(selectedRoute.durationSec)}
                    </span>
                    <span>
                      보상: {preview.expectedGold.toLocaleString()}G ·{' '}
                      {MATERIALS[selectedRoute.primaryMaterialId]?.name ??
                        selectedRoute.primaryMaterialId}{' '}
                      ×{preview.expectedMaterials[selectedRoute.primaryMaterialId] ?? 0} · 카드{' '}
                      {preview.cardDropRange[0]}~{preview.cardDropRange[1]}장
                    </span>
                  </div>
                </div>

                {idlePets.length === 0 ? (
                  <div
                    className="expedition-empty-pets"
                    style={{
                      padding: '8px 10px',
                      borderRadius: 8,
                      background: 'var(--parchment-deep)',
                      fontSize: 11,
                      color: 'var(--ink-muted)',
                      textAlign: 'center',
                    }}
                  >
                    파견 가능한 대기 환수가 없습니다. (전투 동행 중인 환수는 제외됩니다)
                  </div>
                ) : expandedPickerSlot !== slotIndex && selectedPetIds.length === 0 ? (
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ width: '100%', fontSize: 11, padding: '6px 10px' }}
                    onClick={() => setExpandedPickerSlot(slotIndex)}
                  >
                    🐾 수동 환수 편성 열기 (대기 {idlePets.length}마리)
                  </button>
                ) : (() => {
                  const sortedIdlePets = [...idlePets].sort((a, b) => {
                    const aSel = selectedPetIds.includes(a) ? 1 : 0;
                    const bSel = selectedPetIds.includes(b) ? 1 : 0;
                    if (aSel !== bSel) return bSel - aSel;
                    const aMatch = PET_MAP[a]?.element === selectedRoute.recommendedElement ? 1 : 0;
                    const bMatch = PET_MAP[b]?.element === selectedRoute.recommendedElement ? 1 : 0;
                    if (aMatch !== bMatch) return bMatch - aMatch;
                    return (save.ownedPets?.[b]?.level ?? 1) - (save.ownedPets?.[a]?.level ?? 1);
                  });
                  const visibleIdlePets = showAllIdlePets
                    ? sortedIdlePets
                    : sortedIdlePets.slice(0, 8);
                  return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div
                      style={{
                        fontSize: 10.5,
                        color: 'var(--ink-secondary)',
                        fontWeight: 700,
                      }}
                    >
                      대기 환수 편성 ({selectedPetIds.length}/2)
                    </div>
                    <div
                      className="expedition-party-row"
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 5,
                      }}
                    >
                      {visibleIdlePets.map((petId) => {
                        const pet = PET_MAP[petId];
                        if (!pet) return null;
                        const petElem = ELEMENTS[pet.element];
                        const petLv = save.ownedPets?.[petId]?.level ?? 1;
                        const isSelected = selectedPetIds.includes(petId);
                        const otherOwner = selectedByOtherSlot.get(petId);
                        const takenByOther = otherOwner !== undefined && otherOwner !== slotIndex;
                        const disabled = takenByOther || (!isSelected && selectedPetIds.length >= 2);
                        const isMatch = pet.element === selectedRoute.recommendedElement;

                        return (
                          <button
                            key={petId}
                            type="button"
                            disabled={disabled}
                            onClick={() => toggleDraftPet(slotIndex, petId)}
                            className={`expedition-pet-chip ${
                              isSelected ? 'expedition-pet-chip-active' : ''
                            } ${isMatch ? 'expedition-pet-chip-match' : ''}`}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              padding: '4px 7px',
                              borderRadius: 999,
                              border: isSelected
                                ? '1.5px solid #b58634'
                                : isMatch
                                  ? '1px solid #d4a63a'
                                  : '1px solid var(--parchment-border)',
                              background: isSelected
                                ? 'linear-gradient(180deg, #fff3cc 0%, #f1daa0 100%)'
                                : isMatch
                                  ? '#fffaf0'
                                  : 'var(--parchment-deep)',
                              color: 'var(--ink-primary)',
                              fontSize: 10.5,
                              fontWeight: isSelected ? 800 : 600,
                              cursor: disabled ? 'not-allowed' : 'pointer',
                              opacity: takenByOther ? 0.45 : disabled ? 0.6 : 1,
                            }}
                          >
                            <img
                              src={pet.sprite}
                              alt={pet.name}
                              loading="lazy"
                              decoding="async"
                              style={{ width: 18, height: 18, objectFit: 'contain' }}
                            />
                            <span>{pet.name}</span>
                            <span style={{ color: petElem.color, fontSize: 10 }}>
                              {petElem.emoji}Lv.{petLv}
                            </span>
                            {isMatch && (
                              <span style={{ fontSize: 9.5, fontWeight: 800, color: '#946210' }}>
                                ★
                              </span>
                            )}
                            {takenByOther && (
                              <span style={{ fontSize: 9.5, color: 'var(--ink-muted)' }}>
                                (슬롯{otherOwner + 1})
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {sortedIdlePets.length > 8 && (
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ alignSelf: 'flex-start', fontSize: 10, padding: '3px 8px' }}
                        onClick={() => setShowAllIdlePets((prev) => !prev)}
                      >
                        {showAllIdlePets ? '접기' : `+${sortedIdlePets.length - 8}마리 더 보기`}
                      </button>
                    )}
                  </div>
                  );
                })()}

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <span
                    className="expedition-note"
                    style={{
                      fontSize: 10.5,
                      color: 'var(--ink-muted)',
                    }}
                  >
                    {dispatchCheck.ok
                      ? `대성공 시 보상 1.6배 & 마물 카드 +1장 추가`
                      : dispatchCheck.reason}
                  </span>
                  <button
                    type="button"
                    className="btn-primary expedition-dispatch-btn"
                    disabled={!dispatchCheck.ok}
                    onClick={() => handleDispatch(slotIndex, selectedRoute.id, selectedPetIds)}
                    style={{
                      fontSize: 11.5,
                      padding: '6px 12px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    🚩 원정 파견
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    );
  }
);

PetExpeditionSection.displayName = 'PetExpeditionSection';

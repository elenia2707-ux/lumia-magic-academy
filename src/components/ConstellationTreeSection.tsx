import React, { useMemo, useState } from 'react';
import {
  canUnlockConstellationNode,
  computeConstellationBonuses,
  computeSchoolBulkConstellationUnlock,
  CONSTELLATION_NODE_MAP,
  CONSTELLATION_NODES,
  CONSTELLATION_SCHOOL_META,
  normalizeConstellationNodes,
} from '../data/constellationTree';
import { ELEMENT_ORDER, ELEMENTS } from '../data/elements';
import type { ElementType, PlayerSaveState } from '../types/game';

interface ConstellationTreeSectionProps {
  save: PlayerSaveState;
  onUnlockNode: (nodeId: string) => void;
  onBulkUnlockSchool: (element?: ElementType) => void;
}

const CHART_CENTER = 180;
const ORBIT_RADII = [
  { ring: 1 as const, r: 56, label: '1학년' },
  { ring: 2 as const, r: 100, label: '2학년' },
  { ring: 3 as const, r: 144, label: '3~졸업' },
];

const QUADRANT_LABELS: Array<{ school: ElementType; x: number; y: number; anchor: 'start' | 'end' }> = [
  { school: 'fire', x: 344, y: 24, anchor: 'end' },
  { school: 'ice', x: 344, y: 346, anchor: 'end' },
  { school: 'earth', x: 16, y: 346, anchor: 'start' },
  { school: 'lightning', x: 16, y: 24, anchor: 'start' },
];

function polarToCartesian(angleDeg: number, radius: number): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: Number((CHART_CENTER + radius * Math.cos(rad)).toFixed(2)),
    y: Number((CHART_CENTER + radius * Math.sin(rad)).toFixed(2)),
  };
}

function buildStarPath(cx: number, cy: number, outerR: number, innerR: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 8; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const rad = ((i * 45 - 90) * Math.PI) / 180;
    pts.push(`${(cx + r * Math.cos(rad)).toFixed(2)},${(cy + r * Math.sin(rad)).toFixed(2)}`);
  }
  return `M${pts.join(' L')}Z`;
}

function formatGradeReq(minGrade: 1 | 2 | 3 | 4): string {
  return minGrade >= 4 ? '졸업생' : `${minGrade}학년`;
}

// Golden-angle deterministic starfield so renders are pure and flicker-free.
const SKY_STARS = Array.from({ length: 38 }, (_, i) => {
  const angle = (i * 137.508) % 360;
  const dist = 26 + ((i * 41) % 146);
  const pos = polarToCartesian(angle, dist);
  return {
    id: i,
    x: pos.x,
    y: pos.y,
    r: i % 5 === 0 ? 1.4 : i % 3 === 0 ? 1.0 : 0.7,
    opacity: i % 4 === 0 ? 0.62 : 0.32,
  };
});

const SKY_STARS_PATH = SKY_STARS.map(
  (s) =>
    `M${(s.x - s.r).toFixed(1)},${s.y.toFixed(1)}a${s.r},${s.r} 0 1,0 ${(s.r * 2).toFixed(1)},0a${s.r},${s.r} 0 1,0 -${(s.r * 2).toFixed(1)},0`
).join('');

const NODE_COORDS: Record<string, { x: number; y: number }> = Object.fromEntries(
  CONSTELLATION_NODES.map((node) => [node.id, polarToCartesian(node.angleDeg, node.radius)])
);

const KEYSTONE_STAR_PATHS: Record<string, string> = Object.fromEntries(
  CONSTELLATION_NODES.filter((node) => node.isKeystone).map((node) => {
    const pos = NODE_COORDS[node.id];
    return [node.id, buildStarPath(pos.x, pos.y, 11.2, 4.4)];
  })
);

let constellationStylesInjected = false;
function ensureConstellationStylesInjected(): void {
  if (constellationStylesInjected || typeof document === 'undefined') return;
  constellationStylesInjected = true;
  if (document.getElementById('lumia-constellation-styles')) return;
  const styleEl = document.createElement('style');
  styleEl.id = 'lumia-constellation-styles';
  styleEl.textContent = CONSTELLATION_STYLES;
  document.head.appendChild(styleEl);
}

const CONSTELLATION_STYLES = `
.constellation-root {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 7px;
  padding: 9px 10px;
  width: 100%;
  min-width: 0;
  overflow: visible;
}
.constellation-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  flex-wrap: nowrap;
  min-width: 0;
}
.constellation-wallet {
  display: flex;
  align-items: center;
  gap: 3px;
  flex-wrap: nowrap;
  flex-shrink: 0;
  font-size: 9.5px;
  font-weight: 700;
  color: var(--ink-secondary);
}
.constellation-quick-bar {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 4px;
  padding: 4px 7px;
  min-height: 32px;
  border-radius: 8px;
  background: linear-gradient(180deg, #fffdf7 0%, #f3e9d3 100%);
  border: 1px solid #cdb37c;
}
.constellation-quick-name {
  font-size: 11px;
  font-weight: 800;
  color: var(--ink-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
.constellation-quick-btn {
  padding: 4px 7px;
  font-size: 10px;
  border-radius: 6px;
  white-space: nowrap;
  line-height: 1.1;
}
.constellation-wallet-pill {
  padding: 2px 6px;
  border-radius: 999px;
  background: var(--parchment-deep);
  border: 1px solid var(--parchment-border);
  white-space: nowrap;
}
.constellation-astrolabe-btn {
  padding: 2px 7px;
  border-radius: 999px;
  border: 1px solid #b58d3e;
  background: linear-gradient(180deg, #fff8e6 0%, #edd9ac 100%);
  color: #4f3510;
  font-size: 10px;
  font-weight: 800;
  cursor: pointer;
  white-space: nowrap;
}
.constellation-astrolabe-btn.active {
  background: linear-gradient(180deg, #3b3056 0%, #241f3a 100%);
  border-color: #d6b15c;
  color: #fff3cf;
}
.constellation-filters {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 4px;
  width: 100%;
}
.constellation-filter-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  padding: 4px 2px;
  border-radius: 8px;
  border: 1px solid var(--parchment-border);
  background: var(--parchment-deep);
  color: var(--ink-secondary);
  font-size: 10px;
  font-weight: 700;
  cursor: pointer;
  min-width: 0;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}
.constellation-filter-btn.active {
  background: linear-gradient(180deg, #3b3056 0%, #241f3a 100%);
  border-color: #d6b15c;
  color: #fff3cf;
  box-shadow: 0 2px 6px rgba(34, 24, 58, 0.25);
}
.constellation-filter-count {
  font-size: 9px;
  opacity: 0.85;
  white-space: nowrap;
}
.constellation-chart-wrap {
  position: relative;
  width: 100%;
  max-width: 340px;
  margin: 0 auto;
  border-radius: 14px;
  padding: 6px;
  background:
    radial-gradient(circle at 50% 45%, #232a4b 0%, #161a31 58%, #0e1020 100%);
  border: 2px solid #9d7a3c;
  box-shadow:
    inset 0 0 0 1px rgba(240, 210, 140, 0.32),
    inset 0 0 26px rgba(8, 10, 24, 0.8),
    0 4px 12px rgba(28, 22, 16, 0.28);
}
.constellation-svg {
  display: block;
  width: 100%;
  height: auto;
  touch-action: pan-y;
  user-select: none;
}
.constellation-svg * {
  pointer-events: none;
}
.constellation-svg .constellation-node-group,
.constellation-svg .constellation-hit-circle {
  pointer-events: all;
}
.constellation-node-group {
  cursor: pointer;
  outline: none;
  transition: opacity 0.2s ease;
}
.constellation-node-group.dimmed {
  opacity: 0.22;
}
.constellation-node-group:focus-visible .constellation-focus-ring {
  opacity: 1;
}
.constellation-edge {
  transition: stroke 0.2s ease, stroke-opacity 0.2s ease, opacity 0.2s ease;
}
.constellation-edge.dimmed {
  opacity: 0.16;
}
@keyframes constellationKeystonePulse {
  0%, 100% {
    transform: scale(1);
    opacity: 0.42;
  }
  50% {
    transform: scale(1.26);
    opacity: 0.88;
  }
}
.constellation-keystone-pulse {
  transform-box: fill-box;
  transform-origin: center;
  animation: constellationKeystonePulse 2.4s ease-in-out infinite;
}
@keyframes constellationAvailablePulse {
  0%, 100% {
    opacity: 0.45;
  }
  50% {
    opacity: 0.95;
  }
}
.constellation-available-ring {
  animation: constellationAvailablePulse 1.8s ease-in-out infinite;
}
.constellation-legend {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 10px;
  color: var(--ink-muted);
  margin-top: -2px;
}
.constellation-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}
.constellation-legend-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.constellation-bonus-strip {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 6px 8px;
  border-radius: 10px;
  background: linear-gradient(180deg, #f9f3e5 0%, #ede1c7 100%);
  border: 1px solid var(--parchment-border);
}
.constellation-bonus-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 10.5px;
  font-weight: 700;
  color: var(--ink-primary);
  flex-wrap: wrap;
}
.constellation-bonus-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.constellation-bonus-chip {
  font-size: 10px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 999px;
  background: rgba(255, 250, 240, 0.92);
  border: 1px solid #cbb484;
  color: #4f3a27;
  white-space: nowrap;
}
.constellation-bonus-chip.keystone {
  background: linear-gradient(180deg, #fff3c7 0%, #f1d381 100%);
  border-color: #c28e2c;
  color: #5c3a06;
}
.constellation-inspector {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 7px 9px;
  border-radius: 10px;
  background: linear-gradient(180deg, #fffdf7 0%, #f3e9d3 100%);
  border: 1.5px solid #c29e56;
  box-shadow: 0 2px 6px rgba(42, 31, 24, 0.08);
}
.constellation-inspector.keystone {
  background: linear-gradient(180deg, #fffaf0 0%, #f4e2b8 100%);
  border-color: #c98f29;
  box-shadow: 0 2px 8px rgba(186, 128, 30, 0.16);
}
.constellation-inspector-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  flex-wrap: wrap;
}
.constellation-inspector-title {
  display: flex;
  align-items: center;
  gap: 4px;
  font-family: var(--font-serif);
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-primary);
  min-width: 0;
}
.constellation-badges {
  display: flex;
  align-items: center;
  gap: 3px;
  flex-wrap: wrap;
}
.constellation-badge {
  font-size: 9px;
  font-weight: 700;
  padding: 1px 5px;
  border-radius: 999px;
  background: #e9dec7;
  color: #5a4635;
  white-space: nowrap;
}
.constellation-badge.keystone {
  background: #f5d277;
  color: #5c3a04;
}
.constellation-badge.unlocked {
  background: #d7ebd5;
  color: #24572c;
}
.constellation-inspector-summary {
  font-size: 11px;
  font-weight: 700;
  color: #3d2d20;
  line-height: 1.3;
}
.constellation-cost-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  flex-wrap: wrap;
  font-size: 10px;
  font-weight: 700;
}
.constellation-cost-pill {
  padding: 1px 6px;
  border-radius: 6px;
  background: #efe4cb;
  color: #4b3827;
  white-space: nowrap;
}
.constellation-cost-pill.short {
  background: #f8dfd8;
  color: #962f1d;
}
.constellation-action-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 5px;
}
.constellation-unlock-btn {
  width: 100%;
  padding: 6px 8px;
  font-size: 11.5px;
  border-radius: 8px;
  white-space: nowrap;
}
.constellation-bulk-btn {
  width: 100%;
  padding: 6px 6px;
  font-size: 10.5px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.constellation-reason {
  font-size: 10px;
  color: #8f3522;
  text-align: center;
  font-weight: 600;
}
.constellation-node-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  width: 100%;
}
.constellation-node-card {
  min-height: 48px;
  padding: 6px 8px;
  border-radius: 10px;
  border: 1.5px solid var(--parchment-border);
  background: var(--parchment-card);
  color: var(--ink-primary);
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  text-align: left;
  cursor: pointer;
  min-width: 0;
}
.constellation-node-card.keystone {
  border-color: #c89432;
  background: linear-gradient(180deg, #fffdf4 0%, #f5e7c2 100%);
}
.constellation-node-card.available {
  border-color: #c99635;
  background: linear-gradient(180deg, #fffdf7 0%, #f6ebcd 100%);
}
.constellation-node-card.unlocked {
  border-color: #6b9d6e;
  background: linear-gradient(180deg, #f3faf2 0%, #e1f0de 100%);
}
.constellation-node-card.selected {
  border-color: #3b3056;
  box-shadow: 0 0 0 1.5px #d6b15c;
}
.constellation-node-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  min-width: 0;
}
.constellation-node-card-name {
  font-size: 11px;
  font-weight: 800;
  color: var(--ink-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
.constellation-node-card-state {
  font-size: 9px;
  font-weight: 800;
  padding: 1px 4px;
  border-radius: 999px;
  flex-shrink: 0;
  white-space: nowrap;
  background: #e6dcc6;
  color: #5a4635;
}
.constellation-node-card-state.unlocked {
  background: #cfe8cb;
  color: #205228;
}
.constellation-node-card-state.available {
  background: #f8de9a;
  color: #5c3a04;
}
.constellation-node-card-sub {
  font-size: 9.5px;
  color: var(--ink-secondary);
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
`;

export const ConstellationTreeSection: React.FC<ConstellationTreeSectionProps> = React.memo(
  ({ save, onUnlockNode, onBulkUnlockSchool }) => {
    const [schoolFilter, setSchoolFilter] = useState<'all' | ElementType>('all');
    const [selectedNodeId, setSelectedNodeId] = useState<string>('fire_01');
    const [showAstrolabe, setShowAstrolabe] = useState(false);

    const visibleNodes = useMemo(
      () =>
        schoolFilter === 'all'
          ? CONSTELLATION_NODES
          : CONSTELLATION_NODES.filter((node) => node.school === schoolFilter),
      [schoolFilter]
    );

    const constelSlice = useMemo(
      () =>
        ({
          grade: save.grade,
          credits: save.credits,
          gold: save.gold,
          unlockedConstellationNodes: save.unlockedConstellationNodes,
        }) as PlayerSaveState,
      [save.grade, save.credits, save.gold, save.unlockedConstellationNodes]
    );

    const unlockedList = useMemo(
      () => normalizeConstellationNodes(save.unlockedConstellationNodes),
      [save.unlockedConstellationNodes]
    );
    const unlockedSet = useMemo(() => new Set(unlockedList), [unlockedList]);

    const bonuses = useMemo(() => computeConstellationBonuses(unlockedList), [unlockedList]);

    const schoolCounts = useMemo(() => {
      const counts: Record<ElementType, number> = { fire: 0, ice: 0, earth: 0, lightning: 0 };
      for (const id of unlockedList) {
        const node = CONSTELLATION_NODE_MAP[id];
        if (node) counts[node.school] += 1;
      }
      return counts;
    }, [unlockedList]);

    const nodeCheckMap = useMemo(() => {
      const map: Record<string, { ok: boolean; reason?: string }> = {};
      for (const node of CONSTELLATION_NODES) {
        map[node.id] = canUnlockConstellationNode(constelSlice, node.id);
      }
      return map;
    }, [constelSlice]);

    const bulkPlan = useMemo(
      () =>
        computeSchoolBulkConstellationUnlock(
          constelSlice,
          schoolFilter === 'all' ? undefined : schoolFilter
        ),
      [constelSlice, schoolFilter]
    );

    const selectedNode = useMemo(() => {
      const candidate = CONSTELLATION_NODE_MAP[selectedNodeId];
      if (candidate && (schoolFilter === 'all' || candidate.school === schoolFilter)) {
        return candidate;
      }
      const pool =
        schoolFilter === 'all'
          ? CONSTELLATION_NODES
          : CONSTELLATION_NODES.filter((node) => node.school === schoolFilter);
      return (
        pool.find((node) => nodeCheckMap[node.id]?.ok) ??
        pool.find((node) => !unlockedSet.has(node.id)) ??
        pool[0]
      );
    }, [nodeCheckMap, schoolFilter, selectedNodeId, unlockedSet]);

    const selectedCheck = useMemo(
      () => nodeCheckMap[selectedNode.id] ?? canUnlockConstellationNode(constelSlice, selectedNode.id),
      [nodeCheckMap, constelSlice, selectedNode.id]
    );

    const bonusChips = useMemo(() => {
      const chips: Array<{ text: string; isKeystone?: boolean }> = [];
      if (bonuses.matkFlat > 0) chips.push({ text: `마력 +${bonuses.matkFlat}` });
      if (bonuses.matkPct > 0) chips.push({ text: `마력 +${bonuses.matkPct}%` });
      if (bonuses.hpFlat > 0) chips.push({ text: `HP +${bonuses.hpFlat}` });
      if (bonuses.hpPct > 0) chips.push({ text: `HP +${bonuses.hpPct}%` });
      if (bonuses.defFlat > 0) chips.push({ text: `방어 +${bonuses.defFlat}` });
      if (bonuses.spdFlat > 0) chips.push({ text: `속도 +${bonuses.spdFlat}` });
      if (bonuses.mpFlat > 0) chips.push({ text: `MP +${bonuses.mpFlat}` });
      for (const el of ELEMENT_ORDER) {
        if (bonuses.elemPct[el] > 0) {
          chips.push({ text: `${ELEMENTS[el].emoji} ${ELEMENTS[el].label} +${bonuses.elemPct[el]}%` });
        }
      }
      if (bonuses.critRatePct > 0) chips.push({ text: `치명타율 +${bonuses.critRatePct}%` });
      if (bonuses.critDmgPct > 0) chips.push({ text: `치명타 피해 +${bonuses.critDmgPct}%` });
      if (bonuses.bossDmgPct > 0) chips.push({ text: `보스 피해 +${bonuses.bossDmgPct}%` });
      if (bonuses.reactionPct > 0) chips.push({ text: `원소 반응 +${bonuses.reactionPct}%` });
      if (bonuses.originDmgPct > 0) chips.push({ text: `오리진 피해 +${bonuses.originDmgPct}%` });
      if (bonuses.originChargePct > 0) chips.push({ text: `오리진 충전 +${bonuses.originChargePct}%` });
      for (const el of ELEMENT_ORDER) {
        if (bonuses.bonusProjectiles[el] > 0) {
          chips.push({
            text: `${ELEMENTS[el].emoji} 투사체 +${bonuses.bonusProjectiles[el]}`,
            isKeystone: true,
          });
        }
      }
      if (bonuses.hasAstralMeteorKeystone) {
        chips.push({ text: '☄️ 태양풍 성좌 유성', isKeystone: true });
      }
      if (bonuses.chilledTargetDmgPct > 0) {
        chips.push({ text: `빙결/둔화 피해 +${bonuses.chilledTargetDmgPct}%`, isKeystone: true });
      }
      if (bonuses.battleStartShieldPct > 0) {
        chips.push({ text: `시작 보호막 +${bonuses.battleStartShieldPct}%`, isKeystone: true });
      }
      if (bonuses.healAndLifestealPct > 0) {
        chips.push({ text: `치유/흡혈 +${bonuses.healAndLifestealPct}%`, isKeystone: true });
      }
      if (bonuses.damageReductionPct > 0) {
        chips.push({ text: `피해 감소 -${bonuses.damageReductionPct}%`, isKeystone: true });
      }
      if (bonuses.defToMatkRatio > 0) {
        chips.push({
          text: `방어→마력 ${Math.round(bonuses.defToMatkRatio * 100)}%`,
          isKeystone: true,
        });
      }
      if (bonuses.initialAtbBonus > 0) {
        chips.push({ text: `시작 ATB +${bonuses.initialAtbBonus}`, isKeystone: true });
      }
      return chips;
    }, [bonuses]);

    const handleSelectFilter = (next: 'all' | ElementType) => {
      setSchoolFilter(next);
      if (next !== 'all') {
        const current = CONSTELLATION_NODE_MAP[selectedNodeId];
        if (!current || current.school !== next) {
          const schoolNodes = CONSTELLATION_NODES.filter((node) => node.school === next);
          const pick =
            schoolNodes.find((node) => nodeCheckMap[node.id]?.ok) ??
            schoolNodes.find((node) => !unlockedSet.has(node.id)) ??
            schoolNodes[0];
          if (pick) {
            setSelectedNodeId(pick.id);
          }
        }
      }
    };

    const selectedSchoolMeta = CONSTELLATION_SCHOOL_META[selectedNode.school];
    const selectedIsUnlocked = unlockedSet.has(selectedNode.id);
    const prereqNode = selectedNode.prereqNodeId
      ? CONSTELLATION_NODE_MAP[selectedNode.prereqNodeId]
      : null;
    const prereqOk = !prereqNode || unlockedSet.has(prereqNode.id);
    const gradeOk = save.grade >= selectedNode.minGrade;
    const creditsShort = save.credits < selectedNode.costCredits;
    const goldShort = save.gold < selectedNode.costGold;

    const bulkLabel =
      schoolFilter === 'all'
        ? '전체 일괄 각성'
        : `${CONSTELLATION_SCHOOL_META[schoolFilter].shortLabel} 일괄 각성`;

    ensureConstellationStylesInjected();

    return (
      <section className="section-card constellation-root">
        <div className="constellation-header-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0, overflow: 'hidden' }}>
            <h3 className="section-title" style={{ margin: 0, fontSize: 13, whiteSpace: 'nowrap' }}>
              🌌 성좌 {bonuses.unlockedCount}/{CONSTELLATION_NODES.length}
            </h3>
            <span className="section-sub" style={{ fontSize: 9.5, whiteSpace: 'nowrap' }}>
              핵심 {bonuses.keystoneCount}/8
            </span>
          </div>
          <div className="constellation-wallet">
            <span className="constellation-wallet-pill">🎓{save.credits.toLocaleString()}</span>
            <span className="constellation-wallet-pill">
              🪙{save.gold >= 1_000_000 ? `${(save.gold / 1_000_000).toFixed(1)}M` : save.gold >= 10_000 ? `${Math.floor(save.gold / 1000)}k` : save.gold.toLocaleString()}G
            </span>
            <button
              type="button"
              className={`constellation-astrolabe-btn${showAstrolabe ? ' active' : ''}`}
              aria-pressed={showAstrolabe}
              onClick={() => setShowAstrolabe((prev) => !prev)}
            >
              {showAstrolabe ? '닫기' : '🔭천구도'}
            </button>
          </div>
        </div>

        {/* School Filter Pills */}
        <div className="constellation-filters" role="tablist" aria-label="성좌 학파 필터">
          <button
            type="button"
            role="tab"
            aria-selected={schoolFilter === 'all'}
            className={`constellation-filter-btn${schoolFilter === 'all' ? ' active' : ''}`}
            onClick={() => handleSelectFilter('all')}
          >
            <span>전체</span>
            <span className="constellation-filter-count">
              {bonuses.unlockedCount}/{CONSTELLATION_NODES.length}
            </span>
          </button>
          {ELEMENT_ORDER.map((el) => {
            const meta = CONSTELLATION_SCHOOL_META[el];
            const active = schoolFilter === el;
            return (
              <button
                key={el}
                type="button"
                role="tab"
                aria-selected={active}
                className={`constellation-filter-btn${active ? ' active' : ''}`}
                onClick={() => handleSelectFilter(el)}
              >
                <span>{meta.emoji}</span>
                <span className="constellation-filter-count">{schoolCounts[el]}/12</span>
              </button>
            );
          })}
        </div>

        {/* Compact 1-line Quick Action Strip (keeps first 2 node rows well above bottom-nav on 375px!) */}
        <div className="constellation-quick-bar">
          <span className="constellation-quick-name">
            {selectedSchoolMeta.emoji} {selectedNode.name}
          </span>
          <button
            type="button"
            className="btn-primary constellation-quick-btn"
            disabled={!selectedCheck.ok}
            onClick={() => onUnlockNode(selectedNode.id)}
          >
            {selectedIsUnlocked ? '✅완료' : '🌟각성'}
          </button>
          <button
            type="button"
            className="btn-secondary constellation-quick-btn"
            disabled={bulkPlan.nodeIds.length === 0}
            onClick={() => onBulkUnlockSchool(schoolFilter === 'all' ? undefined : schoolFilter)}
          >
            ✨일괄({bulkPlan.nodeIds.length})
          </button>
        </div>

        {/* Optional Interactive Celestial Chart SVG Wheel */}
        {showAstrolabe && (
          <>
            <div className="constellation-chart-wrap">
              <svg
                className="constellation-svg"
                viewBox="0 0 360 360"
                role="img"
                aria-label="루미아 마법학원 4대 학파 성좌 도약판"
              >
                <defs>
                  <radialGradient id="constellationSkyCore" cx="50%" cy="50%" r="54%">
                    <stop offset="0%" stopColor="#353f72" stopOpacity="0.65" />
                    <stop offset="55%" stopColor="#1b2040" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#0e1123" stopOpacity="0" />
                  </radialGradient>
                </defs>

                <circle cx={CHART_CENTER} cy={CHART_CENTER} r={168} fill="url(#constellationSkyCore)" />
                <path d={SKY_STARS_PATH} fill="#f8eed4" opacity={0.42} />

                <line x1={CHART_CENTER} y1={14} x2={CHART_CENTER} y2={346} stroke="#8f784a" strokeWidth={0.7} strokeOpacity={0.28} strokeDasharray="3 5" />
                <line x1={14} y1={CHART_CENTER} x2={346} y2={CHART_CENTER} stroke="#8f784a" strokeWidth={0.7} strokeOpacity={0.28} strokeDasharray="3 5" />

                {ORBIT_RADII.map(({ ring, r, label }) => (
                  <g key={ring}>
                    <circle
                      cx={CHART_CENTER}
                      cy={CHART_CENTER}
                      r={r}
                      fill="none"
                      stroke="#c8a966"
                      strokeWidth={ring === 3 ? 1.15 : 0.85}
                      strokeOpacity={ring === 3 ? 0.42 : 0.3}
                      strokeDasharray={ring === 2 ? '4 4' : undefined}
                    />
                    <text
                      x={CHART_CENTER}
                      y={CHART_CENTER - r + 10}
                      textAnchor="middle"
                      fontSize="7.5"
                      fontWeight="700"
                      fill="#d8c08a"
                      opacity={0.78}
                    >
                      {label}
                    </text>
                  </g>
                ))}

                {QUADRANT_LABELS.map(({ school, x, y, anchor }) => {
                  const meta = CONSTELLATION_SCHOOL_META[school];
                  const dimmed = schoolFilter !== 'all' && schoolFilter !== school;
                  return (
                    <text
                      key={school}
                      x={x}
                      y={y}
                      textAnchor={anchor}
                      fontSize="9.5"
                      fontWeight="700"
                      fill={meta.glowColor}
                      opacity={dimmed ? 0.22 : 0.92}
                    >
                      {meta.emoji} {meta.name}
                    </text>
                  );
                })}

                {CONSTELLATION_NODES.map((node) => {
                  if (!node.prereqNodeId) return null;
                  const from = NODE_COORDS[node.prereqNodeId];
                  const to = NODE_COORDS[node.id];
                  if (!from || !to) return null;

                  const bothUnlocked = unlockedSet.has(node.prereqNodeId) && unlockedSet.has(node.id);
                  const parentUnlocked = unlockedSet.has(node.prereqNodeId);
                  const isSelectedEdge =
                    node.id === selectedNode.id || node.prereqNodeId === selectedNode.id;
                  const dimmed = schoolFilter !== 'all' && schoolFilter !== node.school;

                  const stroke = bothUnlocked
                    ? '#f4cd6b'
                    : parentUnlocked
                      ? '#b8a274'
                      : '#4d5b76';
                  const strokeWidth = bothUnlocked ? 2.4 : isSelectedEdge ? 1.9 : 1.3;
                  const strokeOpacity = bothUnlocked ? 0.95 : parentUnlocked ? 0.72 : 0.55;

                  return (
                    <line
                      key={`edge_${node.id}`}
                      className={`constellation-edge${dimmed ? ' dimmed' : ''}`}
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={stroke}
                      strokeWidth={strokeWidth}
                      strokeOpacity={strokeOpacity}
                      strokeDasharray={!bothUnlocked && parentUnlocked ? '4 3' : undefined}
                      strokeLinecap="round"
                    />
                  );
                })}

                <g>
                  <circle
                    cx={CHART_CENTER}
                    cy={CHART_CENTER}
                    r={24}
                    fill="#1d223f"
                    stroke="#d6b15c"
                    strokeWidth={1.6}
                  />
                  <circle
                    cx={CHART_CENTER}
                    cy={CHART_CENTER}
                    r={19}
                    fill="none"
                    stroke="#e8cf90"
                    strokeWidth={0.7}
                    strokeOpacity={0.55}
                  />
                  <text
                    x={CHART_CENTER}
                    y={CHART_CENTER - 2}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#f8dc8c"
                    fontWeight="700"
                  >
                    ✦
                  </text>
                  <text
                    x={CHART_CENTER}
                    y={CHART_CENTER + 10}
                    textAnchor="middle"
                    fontSize="8.5"
                    fill="#f5e6bd"
                    fontWeight="700"
                  >
                    {bonuses.unlockedCount}/{CONSTELLATION_NODES.length}
                  </text>
                </g>

                {CONSTELLATION_NODES.map((node) => {
                  const pos = NODE_COORDS[node.id];
                  const meta = CONSTELLATION_SCHOOL_META[node.school];
                  const isUnlocked = unlockedSet.has(node.id);
                  const isSelected = selectedNode.id === node.id;
                  const dimmed = schoolFilter !== 'all' && schoolFilter !== node.school;
                  const check = nodeCheckMap[node.id];
                  const prereqReady = !node.prereqNodeId || unlockedSet.has(node.prereqNodeId);
                  const gradeReady = save.grade >= node.minGrade;

                  const nodeFill = isUnlocked
                    ? meta.color
                    : check.ok
                      ? '#fff0be'
                      : prereqReady && gradeReady
                        ? '#4c5775'
                        : '#252d44';
                  const nodeStroke = isUnlocked
                    ? '#ffe494'
                    : check.ok
                      ? '#f5cb5c'
                      : prereqReady && gradeReady
                        ? meta.dimColor
                        : '#515e78';

                  const outerStarR = node.isKeystone ? 11.2 : 7;
                  const innerStarR = node.isKeystone ? 4.4 : 2.8;

                  return (
                    <g
                      key={node.id}
                      className={`constellation-node-group${dimmed ? ' dimmed' : ''}`}
                      role="button"
                      tabIndex={dimmed ? -1 : 0}
                      aria-label={`${meta.name} ${node.name}${node.isKeystone ? ' 핵심 성좌' : ''}${isUnlocked ? ' 각성됨' : check.ok ? ' 각성 가능' : ' 잠김'}`}
                      onClick={() => setSelectedNodeId(node.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedNodeId(node.id);
                        }
                      }}
                    >
                      <circle className="constellation-hit-circle" cx={pos.x} cy={pos.y} r={16} fill="transparent" />
                      {node.isKeystone && (
                        <circle
                          className="constellation-keystone-pulse"
                          cx={pos.x}
                          cy={pos.y}
                          r={isUnlocked ? 13 : 11.5}
                          fill="none"
                          stroke={isUnlocked ? '#ffd978' : check.ok ? '#f6d274' : meta.color}
                          strokeWidth={isUnlocked ? 1.8 : 1.2}
                        />
                      )}
                      {!isUnlocked && check.ok && (
                        <circle
                          className="constellation-available-ring"
                          cx={pos.x}
                          cy={pos.y}
                          r={node.isKeystone ? 14.5 : 10.2}
                          fill="none"
                          stroke="#ffe694"
                          strokeWidth={1.25}
                          strokeDasharray="2.5 2.5"
                        />
                      )}
                      {isSelected && (
                        <circle
                          className="constellation-focus-ring"
                          cx={pos.x}
                          cy={pos.y}
                          r={node.isKeystone ? 15.5 : 11.5}
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth={1.7}
                          opacity={0.95}
                        />
                      )}
                      {isUnlocked && (
                        <circle
                          cx={pos.x}
                          cy={pos.y}
                          r={outerStarR + 3}
                          fill={meta.glowColor}
                          opacity={0.22}
                        />
                      )}
                      {node.isKeystone ? (
                        <path
                          d={KEYSTONE_STAR_PATHS[node.id] ?? buildStarPath(pos.x, pos.y, outerStarR, innerStarR)}
                          fill={nodeFill}
                          stroke={nodeStroke}
                          strokeWidth={1.5}
                        />
                      ) : (
                        <circle
                          cx={pos.x}
                          cy={pos.y}
                          r={outerStarR}
                          fill={nodeFill}
                          stroke={nodeStroke}
                          strokeWidth={isUnlocked ? 1.8 : 1.2}
                        />
                      )}
                      {isUnlocked && (
                        <circle
                          cx={pos.x}
                          cy={pos.y}
                          r={node.isKeystone ? 2.4 : 1.8}
                          fill="#fffaf0"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="constellation-legend" aria-hidden="true">
              <span className="constellation-legend-item">
                <span className="constellation-legend-dot" style={{ background: '#f4cd6b', border: '1px solid #fff' }} />
                각성 완료
              </span>
              <span className="constellation-legend-item">
                <span className="constellation-legend-dot" style={{ background: '#fff0be', border: '1px dashed #d69e2e' }} />
                각성 가능
              </span>
              <span className="constellation-legend-item">
                <span className="constellation-legend-dot" style={{ background: '#252d44', border: '1px solid #515e78' }} />
                잠김
              </span>
              <span className="constellation-legend-item">✦ 핵심 성좌</span>
            </div>

            <div className="constellation-bonus-strip">
              <div className="constellation-bonus-head">
                <span>✨ 활성 성좌 효과</span>
                <span style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
                  {bonusChips.length > 0 ? `${bonusChips.length}개 항목 적용 중` : '미각성'}
                </span>
              </div>
              {bonusChips.length > 0 ? (
                <div className="constellation-bonus-chips">
                  {bonusChips.map((chip) => (
                    <span
                      key={chip.text}
                      className={`constellation-bonus-chip${chip.isKeystone ? ' keystone' : ''}`}
                    >
                      {chip.text}
                    </span>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                  첫 번째 별을 각성해 학파 성좌 보너스를 개방해 보세요.
                </div>
              )}
            </div>
          </>
        )}

        {/* All 48 (or 12 filtered) Interactive Constellation Node Cards */}
        <div className="constellation-node-grid" role="list" aria-label="성좌 노드 목록">
          {visibleNodes.map((node) => {
            const meta = CONSTELLATION_SCHOOL_META[node.school];
            const isUnlocked = unlockedSet.has(node.id);
            const isSelected = selectedNode.id === node.id;
            const check = nodeCheckMap[node.id];
            const stateLabel = isUnlocked ? '완료' : check.ok ? '가능' : '잠김';
            const cardCls = [
              'constellation-node-card',
              node.isKeystone ? 'keystone' : '',
              isUnlocked ? 'unlocked' : check.ok ? 'available' : '',
              isSelected ? 'selected' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <button
                key={node.id}
                type="button"
                data-constellation-node={node.id}
                aria-pressed={isSelected}
                className={cardCls}
                onClick={() => setSelectedNodeId(node.id)}
              >
                <div className="constellation-node-card-top">
                  <span className="constellation-node-card-name">
                    {meta.emoji} {node.isKeystone ? '✦ ' : ''}
                    {node.name}
                  </span>
                  <span
                    className={`constellation-node-card-state${isUnlocked ? ' unlocked' : check.ok ? ' available' : ''}`}
                  >
                    {stateLabel}
                  </span>
                </div>
                <div className="constellation-node-card-sub">
                  {node.ringIndex}환 · {node.summary}
                </div>
              </button>
            );
          })}
        </div>

        {/* Compact Selected Node Inspector Card (always visible above the fold) */}
        <div className={`constellation-inspector${selectedNode.isKeystone ? ' keystone' : ''}`}>
          <div className="constellation-inspector-top">
            <div className="constellation-inspector-title">
              <span>{selectedSchoolMeta.emoji}</span>
              <span>{selectedNode.name}</span>
            </div>
            <div className="constellation-badges">
              <span className="constellation-badge">
                {selectedSchoolMeta.shortLabel}#{selectedNode.index} · {selectedNode.ringIndex}환
              </span>
              <span className={`constellation-badge ${gradeOk ? 'unlocked' : ''}`}>
                {formatGradeReq(selectedNode.minGrade)}
              </span>
              {selectedNode.isKeystone && (
                <span className="constellation-badge keystone">✦핵심</span>
              )}
              {selectedIsUnlocked && (
                <span className="constellation-badge unlocked">완료</span>
              )}
            </div>
          </div>

          <div className="constellation-inspector-summary">{selectedNode.summary}</div>

          <div className="constellation-cost-row">
            <span style={{ color: prereqOk ? '#2c5b32' : '#8f3522' }}>
              선행: {prereqNode ? `${prereqNode.name}(${prereqOk ? 'OK' : '필요'})` : '기점'}
            </span>
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              <span className={`constellation-cost-pill${!selectedIsUnlocked && creditsShort ? ' short' : ''}`}>
                🎓{selectedNode.costCredits.toLocaleString()}
              </span>
              <span className={`constellation-cost-pill${!selectedIsUnlocked && goldShort ? ' short' : ''}`}>
                🪙{selectedNode.costGold.toLocaleString()}G
              </span>
            </div>
          </div>

          <div className="constellation-action-row">
            <button
              type="button"
              className="btn-primary constellation-unlock-btn"
              disabled={!selectedCheck.ok}
              onClick={() => onUnlockNode(selectedNode.id)}
            >
              {selectedIsUnlocked ? '✅ 각성 완료' : '🌟 성좌 각성'}
            </button>

            <button
              type="button"
              className="btn-secondary constellation-bulk-btn"
              disabled={bulkPlan.nodeIds.length === 0}
              onClick={() => onBulkUnlockSchool(schoolFilter === 'all' ? undefined : schoolFilter)}
            >
              <span>✨ {bulkLabel}</span>
              <span>({bulkPlan.nodeIds.length})</span>
            </button>
          </div>

          {!selectedIsUnlocked && !selectedCheck.ok && selectedCheck.reason && (
            <div className="constellation-reason">{selectedCheck.reason}</div>
          )}
        </div>

      </section>
    );
  }
);

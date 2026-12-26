import { ELEMENT_ORDER } from './elements';
import type { ConstellationNodeId, ElementType, PlayerSaveState } from '../types/game';

export interface ConstellationSchoolMeta {
  id: ElementType;
  name: string;
  shortLabel: string;
  emoji: string;
  color: string;
  glowColor: string;
  dimColor: string;
  baseAngleDeg: number;
  centerAngleDeg: number;
}

export const CONSTELLATION_SCHOOL_META: Record<ElementType, ConstellationSchoolMeta> = {
  fire: {
    id: 'fire',
    name: '홍련 백양궁',
    shortLabel: '홍련',
    emoji: '🔥',
    color: '#f07b4a',
    glowColor: '#ffbe8a',
    dimColor: '#6f4a3c',
    baseAngleDeg: 15,
    centerAngleDeg: 45,
  },
  ice: {
    id: 'ice',
    name: '빙하 백조궁',
    shortLabel: '빙하',
    emoji: '❄️',
    color: '#6ec4f2',
    glowColor: '#bceaff',
    dimColor: '#3f5b70',
    baseAngleDeg: 105,
    centerAngleDeg: 135,
  },
  earth: {
    id: 'earth',
    name: '세계수 처녀궁',
    shortLabel: '세계수',
    emoji: '🌿',
    color: '#7cd082',
    glowColor: '#c0f5c4',
    dimColor: '#406046',
    baseAngleDeg: 195,
    centerAngleDeg: 225,
  },
  lightning: {
    id: 'lightning',
    name: '천뢰 천칭궁',
    shortLabel: '천뢰',
    emoji: '⚡',
    color: '#f2cf5e',
    glowColor: '#fff0b3',
    dimColor: '#6a5e39',
    baseAngleDeg: 285,
    centerAngleDeg: 315,
  },
};

export interface ConstellationNodeEffects {
  matkFlat?: number;
  hpFlat?: number;
  defFlat?: number;
  spdFlat?: number;
  mpFlat?: number;
  matkPct?: number;
  hpPct?: number;
  elemPct?: Partial<Record<ElementType, number>>;
  critRatePct?: number;
  critDmgPct?: number;
  bossDmgPct?: number;
  reactionPct?: number;
  originDmgPct?: number;
  originChargePct?: number;
  bonusProjectiles?: Partial<Record<ElementType, number>>;
  hasAstralMeteorKeystone?: boolean;
  chilledTargetDmgPct?: number;
  battleStartShieldPct?: number;
  healAndLifestealPct?: number;
  damageReductionPct?: number;
  defToMatkRatio?: number;
  initialAtbBonus?: number;
}

export interface ConstellationNodeData {
  id: ConstellationNodeId;
  school: ElementType;
  index: number; // 1..12
  name: string;
  ringIndex: 1 | 2 | 3;
  angleDeg: number;
  radius: number;
  minGrade: 1 | 2 | 3 | 4;
  prereqNodeId: ConstellationNodeId | null;
  isKeystone: boolean;
  costCredits: number;
  costGold: number;
  summary: string;
  effects: ConstellationNodeEffects;
}

export interface ConstellationBonusSummary {
  unlockedCount: number;
  keystoneCount: number;
  matkFlat: number;
  hpFlat: number;
  defFlat: number;
  spdFlat: number;
  mpFlat: number;
  matkPct: number;
  hpPct: number;
  elemPct: Record<ElementType, number>;
  critRatePct: number;
  critDmgPct: number;
  bossDmgPct: number;
  reactionPct: number;
  originDmgPct: number;
  originChargePct: number;
  bonusProjectiles: Record<ElementType, number>;
  hasAstralMeteorKeystone: boolean;
  chilledTargetDmgPct: number;
  battleStartShieldPct: number;
  healAndLifestealPct: number;
  damageReductionPct: number;
  defToMatkRatio: number;
  initialAtbBonus: number;
}

interface NodeSlotSpec {
  index: number;
  ringIndex: 1 | 2 | 3;
  minGrade: 1 | 2 | 3 | 4;
  prereqIndex: number | null;
  isKeystone: boolean;
  costCredits: number;
  costGold: number;
  angleOffsetDeg: number;
  radius: number;
}

interface NodeContentSpec {
  name: string;
  summary: string;
  effects: ConstellationNodeEffects;
}

// Connected, crossing-free two-branch constellation DAG per school (all reachable from Star 1).
const NODE_SLOTS: readonly NodeSlotSpec[] = [
  // Ring 1 (Grade 1)
  { index: 1, ringIndex: 1, minGrade: 1, prereqIndex: null, isKeystone: false, costCredits: 45, costGold: 500, angleOffsetDeg: 30, radius: 46 },
  { index: 2, ringIndex: 1, minGrade: 1, prereqIndex: 1, isKeystone: false, costCredits: 70, costGold: 900, angleOffsetDeg: 6, radius: 62 },
  { index: 3, ringIndex: 1, minGrade: 1, prereqIndex: 1, isKeystone: false, costCredits: 95, costGold: 1500, angleOffsetDeg: 54, radius: 62 },
  // Ring 2 (Grade 2) — Star 6 is Keystone 1
  { index: 4, ringIndex: 2, minGrade: 2, prereqIndex: 2, isKeystone: false, costCredits: 130, costGold: 3000, angleOffsetDeg: 2, radius: 92 },
  { index: 5, ringIndex: 2, minGrade: 2, prereqIndex: 3, isKeystone: false, costCredits: 170, costGold: 4800, angleOffsetDeg: 58, radius: 92 },
  { index: 6, ringIndex: 2, minGrade: 2, prereqIndex: 4, isKeystone: true, costCredits: 220, costGold: 7000, angleOffsetDeg: 20, radius: 104 },
  { index: 7, ringIndex: 2, minGrade: 2, prereqIndex: 5, isKeystone: false, costCredits: 260, costGold: 9000, angleOffsetDeg: 40, radius: 104 },
  // Ring 3 (Grade 3)
  { index: 8, ringIndex: 3, minGrade: 3, prereqIndex: 6, isKeystone: false, costCredits: 320, costGold: 12000, angleOffsetDeg: 4, radius: 130 },
  { index: 9, ringIndex: 3, minGrade: 3, prereqIndex: 7, isKeystone: false, costCredits: 390, costGold: 16000, angleOffsetDeg: 56, radius: 130 },
  { index: 10, ringIndex: 3, minGrade: 3, prereqIndex: 8, isKeystone: false, costCredits: 460, costGold: 20000, angleOffsetDeg: 14, radius: 148 },
  // Ring 3 (Grade 4 Graduate) — Star 12 is Keystone 2
  { index: 11, ringIndex: 3, minGrade: 4, prereqIndex: 9, isKeystone: false, costCredits: 540, costGold: 26000, angleOffsetDeg: 46, radius: 148 },
  { index: 12, ringIndex: 3, minGrade: 4, prereqIndex: 10, isKeystone: true, costCredits: 650, costGold: 32000, angleOffsetDeg: 30, radius: 154 },
];

const SCHOOL_CONTENT: Record<ElementType, readonly NodeContentSpec[]> = {
  fire: [
    { name: '불꽃의 점화', summary: '마력 +12 · 불꽃 피해 +3%', effects: { matkFlat: 12, elemPct: { fire: 3 } } },
    { name: '홍련의 불티', summary: '마력 +16 · 치명타율 +1%', effects: { matkFlat: 16, critRatePct: 1 } },
    { name: '타오르는 심장', summary: '최대 HP +85 · 최대 MP +15', effects: { hpFlat: 85, mpFlat: 15 } },
    { name: '화염 가속진', summary: '마력 +28 · 치명타 피해 +6%', effects: { matkFlat: 28, critDmgPct: 6 } },
    { name: '붉은 성채의 숨결', summary: '최대 HP +3% · 방어력 +12', effects: { hpPct: 3, defFlat: 12 } },
    {
      name: '성염 이중 영창',
      summary: '불꽃 추가 투사체 +1 · 불꽃 피해 +14%',
      effects: { bonusProjectiles: { fire: 1 }, elemPct: { fire: 14 } },
    },
    { name: '용광로의 맥동', summary: '마력 +3% · 보스 피해 +4%', effects: { matkPct: 3, bossDmgPct: 4 } },
    { name: '항성 핵융합', summary: '마력 +4% · 불꽃 피해 +6%', effects: { matkPct: 4, elemPct: { fire: 6 } } },
    { name: '태양광 갑주', summary: '최대 HP +320 · 보스 피해 +5%', effects: { hpFlat: 320, bossDmgPct: 5 } },
    { name: '흑점의 각인', summary: '치명타 피해 +10% · 오리진 피해 +8%', effects: { critDmgPct: 10, originDmgPct: 8 } },
    { name: '백양궁의 왕관', summary: '마력 +5% · 오리진 피해 +12%', effects: { matkPct: 5, originDmgPct: 12 } },
    {
      name: '태양풍 성좌 유성',
      summary: '성좌 유성 추격 개방 · 치명타 피해 +18%',
      effects: { hasAstralMeteorKeystone: true, critDmgPct: 18 },
    },
  ],
  ice: [
    { name: '서리의 기원', summary: '방어력 +6 · 얼음 피해 +3%', effects: { defFlat: 6, elemPct: { ice: 3 } } },
    { name: '만년설의 가호', summary: '최대 HP +95 · 최대 MP +20', effects: { hpFlat: 95, mpFlat: 20 } },
    { name: '차가운 지성', summary: '마력 +14 · 행동속도 +2', effects: { matkFlat: 14, spdFlat: 2 } },
    { name: '빙하의 거울', summary: '방어력 +14 · 최대 HP +3%', effects: { defFlat: 14, hpPct: 3 } },
    { name: '청색 성운의 맥', summary: '최대 MP +35 · 오리진 충전 +3%', effects: { mpFlat: 35, originChargePct: 3 } },
    {
      name: '빙정 프리즘 분광',
      summary: '얼음 추가 투사체 +1 · 빙결/둔화 대상 피해 +16%',
      effects: { bonusProjectiles: { ice: 1 }, chilledTargetDmgPct: 16 },
    },
    { name: '결정화된 마력', summary: '마력 +26 · 치명타율 +2%', effects: { matkFlat: 26, critRatePct: 2 } },
    { name: '은하 빙벽', summary: '방어력 +22 · 얼음 피해 +6%', effects: { defFlat: 22, elemPct: { ice: 6 } } },
    { name: '혜성의 궤적', summary: '행동속도 +5 · 오리진 충전 +4%', effects: { spdFlat: 5, originChargePct: 4 } },
    { name: '극점의 통찰', summary: '치명타율 +2% · 보스 피해 +6%', effects: { critRatePct: 2, bossDmgPct: 6 } },
    { name: '백조궁의 천의', summary: '최대 HP +5% · 방어력 +32 · 오리진 피해 +10%', effects: { hpPct: 5, defFlat: 32, originDmgPct: 10 } },
    {
      name: '절대영도 성막',
      summary: '전투 시작 시 최대 HP 15% 성좌 보호막 전개',
      effects: { battleStartShieldPct: 15 },
    },
  ],
  earth: [
    { name: '새싹의 공명', summary: '최대 HP +110 · 대지 피해 +3%', effects: { hpFlat: 110, elemPct: { earth: 3 } } },
    { name: '고목의 껍질', summary: '방어력 +8 · 최대 HP +90', effects: { defFlat: 8, hpFlat: 90 } },
    { name: '풍요의 뿌리', summary: '마력 +12 · 최대 MP +18', effects: { matkFlat: 12, mpFlat: 18 } },
    { name: '숲의 영맥', summary: '최대 HP +220 · 방어력 +12', effects: { hpFlat: 220, defFlat: 12 } },
    { name: '바위의 결속', summary: '최대 HP +4% · 마력 +22', effects: { hpPct: 4, matkFlat: 22 } },
    {
      name: '세계수 생명 순환',
      summary: '대지 추가 투사체 +1 · 치유/흡혈 효율 +20%',
      effects: { bonusProjectiles: { earth: 1 }, healAndLifestealPct: 20 },
    },
    { name: '대자연의 숨', summary: '최대 MP +30 · 원소 반응 +6%', effects: { mpFlat: 30, reactionPct: 6 } },
    { name: '세계수의 수관', summary: '최대 HP +5% · 대지 피해 +6%', effects: { hpPct: 5, elemPct: { earth: 6 } } },
    { name: '대륙의 핵', summary: '방어력 +24 · 마력 +3%', effects: { defFlat: 24, matkPct: 3 } },
    { name: '성목의 축복', summary: '최대 HP +360 · 오리진 피해 +8%', effects: { hpFlat: 360, originDmgPct: 8 } },
    { name: '처녀궁의 성배', summary: '최대 HP +6% · 마력 +4% · 보스 피해 +6%', effects: { hpPct: 6, matkPct: 4, bossDmgPct: 6 } },
    {
      name: '대지의 성좌 공명',
      summary: '받는 피해 -10% · 방어력의 18%를 마력으로 전환',
      effects: { damageReductionPct: 10, defToMatkRatio: 0.18 },
    },
  ],
  lightning: [
    { name: '정전기의 불꽃', summary: '행동속도 +3 · 번개 피해 +3%', effects: { spdFlat: 3, elemPct: { lightning: 3 } } },
    { name: '벼락의 직감', summary: '치명타율 +1% · 행동속도 +2', effects: { critRatePct: 1, spdFlat: 2 } },
    { name: '전도된 마력', summary: '마력 +15 · 원소 반응 +4%', effects: { matkFlat: 15, reactionPct: 4 } },
    { name: '번개맥 증폭', summary: '행동속도 +4 · 치명타 피해 +6%', effects: { spdFlat: 4, critDmgPct: 6 } },
    { name: '자장 회로', summary: '마력 +26 · 오리진 충전 +3%', effects: { matkFlat: 26, originChargePct: 3 } },
    {
      name: '천뢰 과속 영창',
      summary: '번개 추가 투사체 +1 · 전투 시작 ATB +12',
      effects: { bonusProjectiles: { lightning: 1 }, initialAtbBonus: 12 },
    },
    { name: '연쇄 전류', summary: '원소 반응 +6% · 치명타율 +2%', effects: { reactionPct: 6, critRatePct: 2 } },
    { name: '천공 펄서', summary: '행동속도 +6 · 번개 피해 +6%', effects: { spdFlat: 6, elemPct: { lightning: 6 } } },
    { name: '이온 폭풍', summary: '원소 반응 +8% · 보스 피해 +5%', effects: { reactionPct: 8, bossDmgPct: 5 } },
    { name: '광속 전하', summary: '치명타 피해 +10% · 오리진 충전 +4%', effects: { critDmgPct: 10, originChargePct: 4 } },
    { name: '천칭궁의 저울', summary: '치명타율 +3% · 보스 피해 +8% · 오리진 피해 +10%', effects: { critRatePct: 3, bossDmgPct: 8, originDmgPct: 10 } },
    {
      name: '초신성 연쇄 반응',
      summary: '원소 반응 +22% · 오리진 충전 +12%',
      effects: { reactionPct: 22, originChargePct: 12 },
    },
  ],
};

function makeNodeId(school: ElementType, index: number): ConstellationNodeId {
  return `${school}_${String(index).padStart(2, '0')}`;
}

export const CONSTELLATION_NODES: ConstellationNodeData[] = ELEMENT_ORDER.flatMap((school) => {
  const schoolMeta = CONSTELLATION_SCHOOL_META[school];
  const contents = SCHOOL_CONTENT[school];

  return NODE_SLOTS.map((slot, idx) => {
    const content = contents[idx];
    return {
      id: makeNodeId(school, slot.index),
      school,
      index: slot.index,
      name: content.name,
      ringIndex: slot.ringIndex,
      angleDeg: schoolMeta.baseAngleDeg + slot.angleOffsetDeg,
      radius: slot.radius,
      minGrade: slot.minGrade,
      prereqNodeId: slot.prereqIndex === null ? null : makeNodeId(school, slot.prereqIndex),
      isKeystone: slot.isKeystone,
      costCredits: slot.costCredits,
      costGold: slot.costGold,
      summary: content.summary,
      effects: content.effects,
    };
  });
});

export const CONSTELLATION_NODE_MAP: Record<string, ConstellationNodeData> = Object.fromEntries(
  CONSTELLATION_NODES.map((node) => [node.id, node])
);

export function normalizeConstellationNodes(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const item of raw) {
    if (
      typeof item === 'string' &&
      Object.prototype.hasOwnProperty.call(CONSTELLATION_NODE_MAP, item) &&
      !seen.has(item)
    ) {
      seen.add(item);
      clean.push(item);
    }
  }
  return clean;
}

export function canUnlockConstellationNode(
  save: Pick<PlayerSaveState, 'grade' | 'credits' | 'gold' | 'unlockedConstellationNodes'>,
  nodeId: string
): { ok: boolean; reason?: string } {
  if (!Object.prototype.hasOwnProperty.call(CONSTELLATION_NODE_MAP, nodeId)) {
    return { ok: false, reason: '존재하지 않는 성좌입니다.' };
  }
  const node = CONSTELLATION_NODE_MAP[nodeId];
  const unlockedSet = new Set(normalizeConstellationNodes(save.unlockedConstellationNodes));

  if (unlockedSet.has(node.id)) {
    return { ok: false, reason: '이미 각성된 성좌입니다.' };
  }
  if (save.grade < node.minGrade) {
    return {
      ok: false,
      reason:
        node.minGrade >= 4
          ? '졸업생(4단계)부터 각성할 수 있습니다.'
          : `${node.minGrade}학년부터 각성할 수 있습니다.`,
    };
  }
  if (node.prereqNodeId && !unlockedSet.has(node.prereqNodeId)) {
    const prereq = CONSTELLATION_NODE_MAP[node.prereqNodeId];
    return {
      ok: false,
      reason: `선행 성좌 [${prereq?.name ?? node.prereqNodeId}] 각성이 필요합니다.`,
    };
  }
  if (save.credits < node.costCredits) {
    return {
      ok: false,
      reason: `학점이 부족합니다. (필요 ${node.costCredits.toLocaleString()})`,
    };
  }
  if (save.gold < node.costGold) {
    return {
      ok: false,
      reason: `골드가 부족합니다. (필요 ${node.costGold.toLocaleString()}G)`,
    };
  }
  return { ok: true };
}

export function computeSchoolBulkConstellationUnlock(
  save: Pick<PlayerSaveState, 'grade' | 'credits' | 'gold' | 'unlockedConstellationNodes'>,
  element?: ElementType
): { nodeIds: string[]; totalCredits: number; totalGold: number } {
  const unlockedSet = new Set(normalizeConstellationNodes(save.unlockedConstellationNodes));
  const candidates = element
    ? CONSTELLATION_NODES.filter((node) => node.school === element)
    : CONSTELLATION_NODES;

  const schoolRank: Record<ElementType, number> = {
    fire: 0,
    ice: 1,
    earth: 2,
    lightning: 3,
  };

  let creditsLeft = save.credits;
  let goldLeft = save.gold;
  let totalCredits = 0;
  let totalGold = 0;
  const nodeIds: string[] = [];

  while (true) {
    const affordable = candidates
      .filter((node) => {
        if (unlockedSet.has(node.id)) return false;
        if (save.grade < node.minGrade) return false;
        if (node.prereqNodeId && !unlockedSet.has(node.prereqNodeId)) return false;
        return creditsLeft >= node.costCredits && goldLeft >= node.costGold;
      })
      .sort((a, b) => {
        if (a.minGrade !== b.minGrade) return a.minGrade - b.minGrade;
        if (a.ringIndex !== b.ringIndex) return a.ringIndex - b.ringIndex;
        if (a.costCredits !== b.costCredits) return a.costCredits - b.costCredits;
        if (schoolRank[a.school] !== schoolRank[b.school]) {
          return schoolRank[a.school] - schoolRank[b.school];
        }
        return a.index - b.index;
      });

    if (affordable.length === 0) break;

    const pick = affordable[0];
    unlockedSet.add(pick.id);
    nodeIds.push(pick.id);
    creditsLeft -= pick.costCredits;
    goldLeft -= pick.costGold;
    totalCredits += pick.costCredits;
    totalGold += pick.costGold;
  }

  return { nodeIds, totalCredits, totalGold };
}

export function computeConstellationBonuses(
  unlockedNodeIds?: string[]
): ConstellationBonusSummary {
  const summary: ConstellationBonusSummary = {
    unlockedCount: 0,
    keystoneCount: 0,
    matkFlat: 0,
    hpFlat: 0,
    defFlat: 0,
    spdFlat: 0,
    mpFlat: 0,
    matkPct: 0,
    hpPct: 0,
    elemPct: { fire: 0, ice: 0, earth: 0, lightning: 0 },
    critRatePct: 0,
    critDmgPct: 0,
    bossDmgPct: 0,
    reactionPct: 0,
    originDmgPct: 0,
    originChargePct: 0,
    bonusProjectiles: { fire: 0, ice: 0, earth: 0, lightning: 0 },
    hasAstralMeteorKeystone: false,
    chilledTargetDmgPct: 0,
    battleStartShieldPct: 0,
    healAndLifestealPct: 0,
    damageReductionPct: 0,
    defToMatkRatio: 0,
    initialAtbBonus: 0,
  };

  if (!unlockedNodeIds || unlockedNodeIds.length === 0) {
    return summary;
  }

  const validIds = normalizeConstellationNodes(unlockedNodeIds);
  for (const id of validIds) {
    const node = CONSTELLATION_NODE_MAP[id];
    const fx = node.effects;

    summary.unlockedCount += 1;
    if (node.isKeystone) {
      summary.keystoneCount += 1;
    }
    summary.matkFlat += fx.matkFlat ?? 0;
    summary.hpFlat += fx.hpFlat ?? 0;
    summary.defFlat += fx.defFlat ?? 0;
    summary.spdFlat += fx.spdFlat ?? 0;
    summary.mpFlat += fx.mpFlat ?? 0;
    summary.matkPct += fx.matkPct ?? 0;
    summary.hpPct += fx.hpPct ?? 0;
    summary.critRatePct += fx.critRatePct ?? 0;
    summary.critDmgPct += fx.critDmgPct ?? 0;
    summary.bossDmgPct += fx.bossDmgPct ?? 0;
    summary.reactionPct += fx.reactionPct ?? 0;
    summary.originDmgPct += fx.originDmgPct ?? 0;
    summary.originChargePct += fx.originChargePct ?? 0;
    if (fx.elemPct) {
      for (const el of ELEMENT_ORDER) {
        summary.elemPct[el] += fx.elemPct[el] ?? 0;
      }
    }
    if (fx.bonusProjectiles) {
      for (const el of ELEMENT_ORDER) {
        summary.bonusProjectiles[el] += fx.bonusProjectiles[el] ?? 0;
      }
    }
    if (fx.hasAstralMeteorKeystone) {
      summary.hasAstralMeteorKeystone = true;
    }
    summary.chilledTargetDmgPct += fx.chilledTargetDmgPct ?? 0;
    summary.battleStartShieldPct += fx.battleStartShieldPct ?? 0;
    summary.healAndLifestealPct += fx.healAndLifestealPct ?? 0;
    summary.damageReductionPct += fx.damageReductionPct ?? 0;
    summary.defToMatkRatio += fx.defToMatkRatio ?? 0;
    summary.initialAtbBonus += fx.initialAtbBonus ?? 0;
  }

  summary.defToMatkRatio = Number(summary.defToMatkRatio.toFixed(4));
  return summary;
}

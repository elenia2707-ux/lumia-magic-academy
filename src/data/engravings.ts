import type {
  GearEngravingLine,
  GearEngravingStat,
  GearEngravingTier,
  GearItemData,
  PlayerSaveState,
} from '../types/game';

export interface EngravingStatDefinition {
  stat: GearEngravingStat;
  label: string;
  shortLabel: string;
  unit: string;
  ranges: Record<GearEngravingTier, [number, number]>;
}

export const ENGRAVING_STAT_DEFS: EngravingStatDefinition[] = [
  {
    stat: 'matk_pct',
    label: '마력 증폭',
    shortLabel: '마력',
    unit: '%',
    ranges: { A: [4, 6], S: [7, 9], SS: [10, 14] },
  },
  {
    stat: 'hp_pct',
    label: '최대 HP 증폭',
    shortLabel: '최대 HP',
    unit: '%',
    ranges: { A: [5, 7], S: [8, 11], SS: [12, 16] },
  },
  {
    stat: 'all_elem_pct',
    label: '전 속성 피해',
    shortLabel: '전 속성 피해',
    unit: '%',
    ranges: { A: [4, 5], S: [6, 8], SS: [9, 12] },
  },
  {
    stat: 'boss_dmg_pct',
    label: '보스 피해',
    shortLabel: '보스 피해',
    unit: '%',
    ranges: { A: [5, 7], S: [8, 11], SS: [12, 16] },
  },
  {
    stat: 'origin_dmg_pct',
    label: 'Tier-5 오리진 피해',
    shortLabel: '오리진 피해',
    unit: '%',
    ranges: { A: [6, 8], S: [9, 13], SS: [14, 20] },
  },
  {
    stat: 'origin_charge_pct',
    label: '오리진 충전 가속',
    shortLabel: '오리진 충전',
    unit: '%',
    ranges: { A: [4, 5], S: [6, 8], SS: [9, 12] },
  },
  {
    stat: 'crit_rate_pct',
    label: '치명타 확률',
    shortLabel: '치명타 확률',
    unit: '%p',
    ranges: { A: [2, 3], S: [4, 5], SS: [6, 8] },
  },
  {
    stat: 'crit_dmg_pct',
    label: '치명타 피해',
    shortLabel: '치명타 피해',
    unit: '%',
    ranges: { A: [6, 9], S: [10, 14], SS: [15, 22] },
  },
  {
    stat: 'reaction_pct',
    label: '원소 연쇄 증폭',
    shortLabel: '원소 연쇄',
    unit: '%',
    ranges: { A: [6, 8], S: [9, 13], SS: [14, 18] },
  },
];

export const ENGRAVING_DEF_MAP: Record<GearEngravingStat, EngravingStatDefinition> =
  Object.fromEntries(ENGRAVING_STAT_DEFS.map((d) => [d.stat, d])) as Record<
    GearEngravingStat,
    EngravingStatDefinition
  >;

const VALID_STATS = new Set<GearEngravingStat>(ENGRAVING_STAT_DEFS.map((d) => d.stat));
const VALID_TIERS = new Set<GearEngravingTier>(['A', 'S', 'SS']);

export interface GearEngravingCost {
  gold: number;
  starCrystals: number;
  clockGears: number;
  scrolls: number;
}

export function isGearEngravable(
  save: Pick<PlayerSaveState, 'grade' | 'completedStories' | 'ownedGearIds'>,
  item: Pick<GearItemData, 'id' | 'grade'>
): boolean {
  const isGrad = save.grade >= 4 || save.completedStories.includes('ep_3_5');
  return isGrad && (item.grade ?? 1) >= 3 && save.ownedGearIds.includes(item.id);
}

export function getGearEngravingCost(gearGrade: number, lockedCount: number): GearEngravingCost {
  const locks = Math.max(0, Math.min(2, Math.floor(lockedCount)));
  const isMythic = gearGrade >= 4;
  if (locks === 0) {
    return {
      gold: isMythic ? 18000 : 9500,
      starCrystals: isMythic ? 2 : 1,
      clockGears: 1,
      scrolls: 0,
    };
  }
  if (locks === 1) {
    return {
      gold: isMythic ? 42000 : 22000,
      starCrystals: isMythic ? 4 : 3,
      clockGears: 2,
      scrolls: 1,
    };
  }
  return {
    gold: isMythic ? 95000 : 48000,
    starCrystals: isMythic ? 7 : 5,
    clockGears: 4,
    scrolls: 2,
  };
}

/**
 * Pure-Gold Starlight Engraving (0 materials / 0 scrolls — absorbs surplus endgame Gold directly!)
 */
export function getPureGoldEngravingCost(gearGrade: number, lockedCount: number): number {
  const locks = Math.max(0, Math.min(2, Math.floor(lockedCount)));
  const isMythic = gearGrade >= 4;
  if (locks === 0) return isMythic ? 85000 : 48000;
  if (locks === 1) return isMythic ? 210000 : 120000;
  return isMythic ? 480000 : 280000;
}

function rollSingleEngravingLine(
  gearGrade: number,
  rng: () => number = Math.random
): GearEngravingLine {
  const def =
    ENGRAVING_STAT_DEFS[
      Math.min(ENGRAVING_STAT_DEFS.length - 1, Math.floor(rng() * ENGRAVING_STAT_DEFS.length))
    ];
  const rTier = rng();
  const isMythic = gearGrade >= 4;
  const tier: GearEngravingTier = isMythic
    ? rTier < 0.22
      ? 'SS'
      : rTier < 0.64
        ? 'S'
        : 'A'
    : rTier < 0.14
      ? 'SS'
      : rTier < 0.5
        ? 'S'
        : 'A';

  const [minVal, rawMaxVal] = def.ranges[tier];
  const maxVal = tier === 'SS' && !isMythic ? Math.max(minVal, rawMaxVal - 1) : rawMaxVal;
  const span = Math.max(0, maxVal - minVal);
  const value = minVal + Math.min(span, Math.floor(rng() * (span + 1)));

  return {
    stat: def.stat,
    tier,
    value,
  };
}

export function rollGearEngravings(
  gearGrade: number,
  currentLines?: GearEngravingLine[],
  lockedIndices: number[] = [],
  rng: () => number = Math.random
): GearEngravingLine[] {
  const validLocks = new Set<number>(
    lockedIndices
      .filter((idx) => idx === 0 || idx === 1 || idx === 2)
      .slice(0, 2)
  );
  const out: GearEngravingLine[] = [];
  for (let i = 0; i < 3; i += 1) {
    const existing = currentLines?.[i];
    if (existing && validLocks.has(i)) {
      out.push({ ...existing });
    } else {
      out.push(rollSingleEngravingLine(gearGrade, rng));
    }
  }
  return out;
}

export function formatEngravingLine(line: GearEngravingLine): string {
  const def = ENGRAVING_DEF_MAP[line.stat];
  if (!def) return `${line.stat} +${line.value}%`;
  return `${def.shortLabel} +${line.value}${def.unit}`;
}

export function normalizeGearEngravingsMap(
  raw: unknown
): Record<string, GearEngravingLine[]> {
  const out: Record<string, GearEngravingLine[]> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [gearId, lines] of Object.entries(raw as Record<string, unknown>)) {
    if (!Array.isArray(lines) || lines.length === 0) continue;
    const cleaned: GearEngravingLine[] = [];
    for (const entry of lines.slice(0, 3)) {
      if (!entry || typeof entry !== 'object') continue;
      const cand = entry as Partial<GearEngravingLine>;
      if (
        typeof cand.stat === 'string' &&
        VALID_STATS.has(cand.stat as GearEngravingStat) &&
        typeof cand.tier === 'string' &&
        VALID_TIERS.has(cand.tier as GearEngravingTier) &&
        typeof cand.value === 'number' &&
        Number.isFinite(cand.value) &&
        cand.value > 0
      ) {
        cleaned.push({
          stat: cand.stat as GearEngravingStat,
          tier: cand.tier as GearEngravingTier,
          value: Math.max(1, Math.min(35, Math.round(cand.value))),
        });
      }
    }
    if (cleaned.length === 3) {
      out[gearId] = cleaned;
    }
  }
  return out;
}

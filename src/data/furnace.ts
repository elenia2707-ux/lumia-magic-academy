import type { GoldFurnaceTrackId, PlayerSaveState } from '../types/game';

export const MAX_GOLD_FURNACE_LEVEL = 100;

export const ALL_GOLD_FURNACE_IDS: GoldFurnaceTrackId[] = ['solar', 'aegis', 'chrono'];

export interface GoldFurnaceTrackDef {
  id: GoldFurnaceTrackId;
  icon: string;
  name: string;
  subtitle: string;
  perLvSummary: string;
  breakthroughSummary: string;
  accentColor: string;
}

export const GOLD_FURNACE_TRACKS: GoldFurnaceTrackDef[] = [
  {
    id: 'solar',
    icon: '🔥',
    name: '태양금 마력 증류로',
    subtitle: '학점·재료 소모 없이 순수 골드를 녹여 마력 밀도와 치명타 화력을 단련합니다.',
    perLvSummary: '레벨당 마력 +18 · 치명타 피해 +2%p',
    breakthroughSummary: '10단위 돌파마다 전 속성 피해 +3%',
    accentColor: '#b8531e',
  },
  {
    id: 'aegis',
    icon: '🛡️',
    name: '성광 금강 결계로',
    subtitle: '순수 골드로 예복과 성좌 방벽에 황금 룬을 새겨 생존력과 마력통을 강화합니다.',
    perLvSummary: '레벨당 최대 HP +140 · 방어력 +10',
    breakthroughSummary: '10단위 돌파마다 최대 MP +25 · 치명확률 +1%p',
    accentColor: '#2d6a78',
  },
  {
    id: 'chrono',
    icon: '⏳',
    name: '황금 시침 공명로',
    subtitle: '순수 골드로 시계탑 태엽과 오리진 코어를 윤활해 보스·결계 파쇄력을 높입니다.',
    perLvSummary: '레벨당 보스 피해 +1.5% · Tier-5 오리진 +2% · 속도 +2',
    breakthroughSummary: '10단위 돌파마다 오리진 충전 +2% · 결박 피해 +2%',
    accentColor: '#7a4b9e',
  },
];

export const GOLD_FURNACE_MAP: Record<GoldFurnaceTrackId, GoldFurnaceTrackDef> = {
  solar: GOLD_FURNACE_TRACKS[0],
  aegis: GOLD_FURNACE_TRACKS[1],
  chrono: GOLD_FURNACE_TRACKS[2],
};

export function normalizeGoldFurnaceLevels(
  raw: unknown
): Record<GoldFurnaceTrackId, number> {
  const clean: Record<GoldFurnaceTrackId, number> = {
    solar: 0,
    aegis: 0,
    chrono: 0,
  };
  if (!raw || typeof raw !== 'object') return clean;
  for (const id of ALL_GOLD_FURNACE_IDS) {
    const val = (raw as Record<string, unknown>)[id];
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
      clean[id] = Math.max(0, Math.min(MAX_GOLD_FURNACE_LEVEL, Math.floor(val)));
    }
  }
  return clean;
}

export function isGoldFurnaceUnlocked(
  save: Pick<PlayerSaveState, 'grade' | 'completedStories'>
): boolean {
  return save.grade >= 4 || save.completedStories.includes('ep_3_5');
}

export function getGoldFurnaceUpgradeCost(currentLv: number): number {
  const lv = Math.max(0, Math.min(MAX_GOLD_FURNACE_LEVEL, Math.floor(currentLv)));
  return Math.round((35000 + lv * 22000 + lv * lv * 6500) * Math.pow(1.08, lv));
}

export interface BulkGoldFurnacePlan {
  steps: number;
  nextLv: number;
  totalGold: number;
}

export function computeBulkGoldFurnaceUpgrade(
  save: Pick<PlayerSaveState, 'grade' | 'completedStories' | 'gold' | 'goldFurnaceLevels'>,
  trackId: GoldFurnaceTrackId,
  maxSteps = 5
): BulkGoldFurnacePlan {
  const curLv = Math.max(0, Math.min(MAX_GOLD_FURNACE_LEVEL, save.goldFurnaceLevels?.[trackId] ?? 0));
  if (!isGoldFurnaceUnlocked(save) || curLv >= MAX_GOLD_FURNACE_LEVEL || maxSteps <= 0) {
    return { steps: 0, nextLv: curLv, totalGold: 0 };
  }
  let lv = curLv;
  let goldLeft = save.gold;
  let totalGold = 0;
  let steps = 0;
  const capSteps = Math.max(1, Math.floor(maxSteps));

  while (steps < capSteps && lv < MAX_GOLD_FURNACE_LEVEL) {
    const cost = getGoldFurnaceUpgradeCost(lv);
    if (goldLeft < cost) break;
    goldLeft -= cost;
    totalGold += cost;
    lv += 1;
    steps += 1;
  }
  return { steps, nextLv: lv, totalGold };
}

export interface ComputedGoldFurnaceBonuses {
  totalLevels: number;
  matkFlat: number;
  hpFlat: number;
  defFlat: number;
  mpFlat: number;
  spdFlat: number;
  allElemPct: number;
  bossDmgPct: number;
  originDmgPct: number;
  originChargePct: number;
  astralBindPct: number;
  critRatePct: number;
  critDmgPct: number;
}

export function computeGoldFurnaceBonuses(
  levels?: Partial<Record<GoldFurnaceTrackId, number>>
): ComputedGoldFurnaceBonuses {
  const sLv = Math.max(0, Math.min(MAX_GOLD_FURNACE_LEVEL, Math.floor(levels?.solar ?? 0)));
  const aLv = Math.max(0, Math.min(MAX_GOLD_FURNACE_LEVEL, Math.floor(levels?.aegis ?? 0)));
  const cLv = Math.max(0, Math.min(MAX_GOLD_FURNACE_LEVEL, Math.floor(levels?.chrono ?? 0)));

  const sBreak = Math.floor(sLv / 10);
  const aBreak = Math.floor(aLv / 10);
  const cBreak = Math.floor(cLv / 10);

  return {
    totalLevels: sLv + aLv + cLv,
    matkFlat: sLv * 18,
    critDmgPct: sLv * 2,
    allElemPct: sBreak * 3,
    hpFlat: aLv * 140,
    defFlat: aLv * 10,
    mpFlat: aBreak * 25,
    critRatePct: aBreak * 1,
    bossDmgPct: Number((cLv * 1.5).toFixed(2)),
    originDmgPct: cLv * 2,
    spdFlat: cLv * 2,
    originChargePct: cBreak * 2,
    astralBindPct: cBreak * 2,
  };
}

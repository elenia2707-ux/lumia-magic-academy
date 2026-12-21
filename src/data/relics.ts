import type { ElementType, PlayerSaveState } from '../types/game';

export const MAX_FOUNDING_RELIC_LEVEL = 5;

export interface AlchemyRecipeIngredient {
  materialId: string;
  qty: number;
}

export interface AlchemyRecipeData {
  id: string;
  name: string;
  subtitle: string;
  minGrade: 1 | 2 | 3 | 4;
  goldCost: number;
  inputs: AlchemyRecipeIngredient[];
  outputMaterialId: string;
  outputQty: number;
}

export const ALCHEMY_RECIPES: AlchemyRecipeData[] = [
  {
    id: 'alc_herb_crystal_to_treat',
    name: '별빛 영양 비스킷 연성',
    subtitle: '남는 1학년 약초·수정을 고소한 환수 간식으로 정제',
    minGrade: 1,
    goldCost: 120,
    inputs: [
      { materialId: 'mat_herb', qty: 4 },
      { materialId: 'mat_crystal', qty: 3 },
    ],
    outputMaterialId: 'item_pet_treat',
    outputQty: 2,
  },
  {
    id: 'alc_g1_to_scroll',
    name: '초급 마력 양피지 응축',
    subtitle: '1학년 약초와 수정 가루를 압축해 고대 주문서 조각 복원',
    minGrade: 1,
    goldCost: 420,
    inputs: [
      { materialId: 'mat_herb', qty: 8 },
      { materialId: 'mat_crystal', qty: 8 },
    ],
    outputMaterialId: 'item_scroll',
    outputQty: 1,
  },
  {
    id: 'alc_g2_to_scroll',
    name: '룬·달빛 주문서 복원',
    subtitle: '2학년 룬 파편과 달빛 이슬로 고대 주문서 조각 추출',
    minGrade: 2,
    goldCost: 620,
    inputs: [
      { materialId: 'mat_rune_shard', qty: 5 },
      { materialId: 'mat_moon_dew', qty: 5 },
    ],
    outputMaterialId: 'item_scroll',
    outputQty: 1,
  },
  {
    id: 'alc_g2_to_star_crystal',
    name: '달빛 성광 결정 승화',
    subtitle: '룬 파편과 달빛 이슬을 고온 연성해 상급 별빛 결정 생성',
    minGrade: 2,
    goldCost: 880,
    inputs: [
      { materialId: 'mat_rune_shard', qty: 4 },
      { materialId: 'mat_moon_dew', qty: 6 },
    ],
    outputMaterialId: 'mat_star_crystal',
    outputQty: 1,
  },
  {
    id: 'alc_g2_to_clock_gear',
    name: '고대 룬 태엽 정밀 주조',
    subtitle: '룬 파편과 수정 결정을 녹여 정교한 시계탑 태엽 주조',
    minGrade: 2,
    goldCost: 880,
    inputs: [
      { materialId: 'mat_rune_shard', qty: 6 },
      { materialId: 'mat_crystal', qty: 5 },
    ],
    outputMaterialId: 'mat_clock_gear',
    outputQty: 1,
  },
  {
    id: 'alc_essences_to_relic_dust',
    name: '창립 성유물 정수 추출',
    subtitle: '1~2학년 4종 채집물을 배합해 황금빛 성유물 정수 가루 연성',
    minGrade: 2,
    goldCost: 1150,
    inputs: [
      { materialId: 'mat_herb', qty: 5 },
      { materialId: 'mat_crystal', qty: 5 },
      { materialId: 'mat_rune_shard', qty: 3 },
      { materialId: 'mat_moon_dew', qty: 3 },
    ],
    outputMaterialId: 'mat_relic_dust',
    outputQty: 2,
  },
  {
    id: 'alc_abyss_relic_distill',
    name: '심연 성광 고순도 증류',
    subtitle: '별빛 결정과 시계탑 태엽을 공명시켜 대량의 성유물 정수 추출',
    minGrade: 3,
    goldCost: 2200,
    inputs: [
      { materialId: 'mat_star_crystal', qty: 2 },
      { materialId: 'mat_clock_gear', qty: 2 },
    ],
    outputMaterialId: 'mat_relic_dust',
    outputQty: 3,
  },
];

export const ALCHEMY_RECIPE_MAP: Record<string, AlchemyRecipeData> = Object.fromEntries(
  ALCHEMY_RECIPES.map((r) => [r.id, r])
);

export interface FoundingRelicData {
  id: string;
  name: string;
  school: ElementType;
  icon: string;
  lore: string;
  bonusSummaryPerLv: string;
  catalystMaterialId: string;
  baseGoldCost: number;
  baseDustCost: number;
  baseCatalystCost: number;
  // Per-level flat & percentage bonuses (multiplied by relic level 1..5)
  matkPerLv?: number;
  hpPerLv?: number;
  defPerLv?: number;
  mpPerLv?: number;
  spdPerLv?: number;
  elemPctPerLv?: Partial<Record<ElementType, number>>;
  bossDmgPctPerLv?: number;
  originDmgPctPerLv?: number;
  originChargePctPerLv?: number;
  astralBindPctPerLv?: number;
  critRatePctPerLv?: number;
  critDmgPctPerLv?: number;
  reactionPctPerLv?: number;
}

export interface FoundingRelicSchoolMeta {
  school: ElementType;
  title: string;
  setBonusTitle: string;
  setBonusDesc: string;
}

export const FOUNDING_RELIC_SCHOOLS: FoundingRelicSchoolMeta[] = [
  {
    school: 'fire',
    title: '🔥 홍련 태양 학파 성유물',
    setBonusTitle: '홍련 태양의 맹약 (3종 복원)',
    setBonusDesc: '전 속성 피해 +6% · 치명타 확률 +4%p',
  },
  {
    school: 'ice',
    title: '❄️ 만년 빙하 학파 성유물',
    setBonusTitle: '만년 빙하의 정적 (3종 복원)',
    setBonusDesc: 'Tier-5 오리진 피해 +10% · 방어력 +35',
  },
  {
    school: 'earth',
    title: '🌿 세계수 대지 학파 성유물',
    setBonusTitle: '세계수 신록의 축복 (3종 복원)',
    setBonusDesc: '최대 HP +550 · 성좌 결박 피해 +8%',
  },
  {
    school: 'lightning',
    title: '⚡ 천공 시계탑 학파 성유물',
    setBonusTitle: '천공 태엽의 맥동 (3종 복원)',
    setBonusDesc: '오리진 충전 가속 +8% · 행동속도 +25',
  },
];

export const FOUNDING_RELICS: FoundingRelicData[] = [
  // 1. Fire School (3)
  {
    id: 'relic_fire_chalice',
    name: '초대 불꽃학파의 성염 성배',
    school: 'fire',
    icon: './assets/icons/items/relic_fire_chalice.webp',
    lore: '천 년 전 루미아 개교식에서 꺼지지 않는 첫 모닥불을 담았던 황금 봉황 성배.',
    bonusSummaryPerLv: '레벨당 마력 +24 · 🔥불꽃 피해 +3%',
    catalystMaterialId: 'mat_crystal',
    baseGoldCost: 1800,
    baseDustCost: 2,
    baseCatalystCost: 6,
    matkPerLv: 24,
    elemPctPerLv: { fire: 3 },
  },
  {
    id: 'relic_fire_compass',
    name: '태양로의 황동 성좌 나침반',
    school: 'fire',
    icon: './assets/icons/items/relic_fire_compass.webp',
    lore: '카일라 선생님의 선대 학파장이 화산 지맥과 별자리의 교차점을 찾던 루비 나침반.',
    bonusSummaryPerLv: '레벨당 치명타 피해 +5%p · 마력 +16',
    catalystMaterialId: 'mat_rune_shard',
    baseGoldCost: 2200,
    baseDustCost: 2,
    baseCatalystCost: 5,
    critDmgPctPerLv: 5,
    matkPerLv: 16,
  },
  {
    id: 'relic_fire_feather',
    name: '태초 홍련조의 불꽃 깃펜',
    school: 'fire',
    icon: './assets/icons/items/relic_fire_feather.webp',
    lore: '고대 홍련조가 남긴 깃털로 빚어 금서고의 상위 화염 주문을 기록한 마도 깃펜.',
    bonusSummaryPerLv: '레벨당 보스 피해 +3% · 🔥불꽃 피해 +2%',
    catalystMaterialId: 'mat_star_crystal',
    baseGoldCost: 3200,
    baseDustCost: 3,
    baseCatalystCost: 3,
    bossDmgPctPerLv: 3,
    elemPctPerLv: { fire: 2 },
  },

  // 2. Ice School (3)
  {
    id: 'relic_ice_hourglass',
    name: '정지된 설원의 은빛 모래시계',
    school: 'ice',
    icon: './assets/icons/items/relic_ice_hourglass.webp',
    lore: '만년설 싸락눈이 중력을 거슬러 반짝이는 은세공 모래시계. 오리진 영역의 공명을 깊게 한다.',
    bonusSummaryPerLv: '레벨당 Tier-5 오리진 피해 +4% · ❄️얼음 피해 +3%',
    catalystMaterialId: 'mat_moon_dew',
    baseGoldCost: 2400,
    baseDustCost: 2,
    baseCatalystCost: 5,
    originDmgPctPerLv: 4,
    elemPctPerLv: { ice: 3 },
  },
  {
    id: 'relic_ice_mirror',
    name: '달빛 호수의 천년 수경',
    school: 'ice',
    icon: './assets/icons/items/relic_ice_mirror.webp',
    lore: '얼어붙은 호수의 오로라를 그대로 머금은 초승달 은거울. 술자의 마력 그릇을 맑게 넓힌다.',
    bonusSummaryPerLv: '레벨당 최대 MP +18 · 방어력 +14 · ❄️얼음 피해 +2%',
    catalystMaterialId: 'mat_crystal',
    baseGoldCost: 1800,
    baseDustCost: 2,
    baseCatalystCost: 6,
    mpPerLv: 18,
    defPerLv: 14,
    elemPctPerLv: { ice: 2 },
  },
  {
    id: 'relic_ice_bell',
    name: '만년빙 서고의 수정 풍경',
    school: 'ice',
    icon: './assets/icons/items/relic_ice_bell.webp',
    lore: '맑은 종소리가 울릴 때마다 4원소 해골 연쇄의 파동을 증폭시키는 빙하 수정 종.',
    bonusSummaryPerLv: '레벨당 4원소 연쇄 피해 +4% · 마력 +18',
    catalystMaterialId: 'mat_moon_dew',
    baseGoldCost: 2800,
    baseDustCost: 3,
    baseCatalystCost: 5,
    reactionPctPerLv: 4,
    matkPerLv: 18,
  },

  // 3. Earth School (3)
  {
    id: 'relic_earth_seed',
    name: '아발론 세계수의 태초 씨앗',
    school: 'earth',
    icon: './assets/icons/items/relic_earth_seed.webp',
    lore: '황금 떡갈나무 잎에 감싸여 천 년째 따뜻한 생명력을 맥동하는 에메랄드 씨앗.',
    bonusSummaryPerLv: '레벨당 최대 HP +140 · 🌿대지 피해 +3%',
    catalystMaterialId: 'mat_herb',
    baseGoldCost: 1800,
    baseDustCost: 2,
    baseCatalystCost: 6,
    hpPerLv: 140,
    elemPctPerLv: { earth: 3 },
  },
  {
    id: 'relic_earth_scale',
    name: '창립 약초원의 황금 천칭',
    school: 'earth',
    icon: './assets/icons/items/relic_earth_scale.webp',
    lore: '약초 이슬과 별빛 결정의 무게를 한 치의 오차도 없이 달아내던 고대 연금 천칭.',
    bonusSummaryPerLv: '레벨당 방어력 +18 · 최대 HP +90 · 🌿대지 피해 +2%',
    catalystMaterialId: 'mat_herb',
    baseGoldCost: 2200,
    baseDustCost: 2,
    baseCatalystCost: 7,
    defPerLv: 18,
    hpPerLv: 90,
    elemPctPerLv: { earth: 2 },
  },
  {
    id: 'relic_earth_tablet',
    name: '비취 성좌의 고대 석판',
    school: 'earth',
    icon: './assets/icons/items/relic_earth_tablet.webp',
    lore: '황도 별자리가 금실로 상감된 비취 석판. 성좌 결박에 묶인 거수에 무거운 심판을 내린다.',
    bonusSummaryPerLv: '레벨당 성좌 결박 피해 +3% · 보스 피해 +2%',
    catalystMaterialId: 'mat_star_crystal',
    baseGoldCost: 3200,
    baseDustCost: 3,
    baseCatalystCost: 3,
    astralBindPctPerLv: 3,
    bossDmgPctPerLv: 2,
  },

  // 4. Lightning School (3)
  {
    id: 'relic_lightning_pocketwatch',
    name: '초대 교장의 태엽 회중시계',
    school: 'lightning',
    icon: './assets/icons/items/relic_lightning_pocketwatch.webp',
    lore: '초대 대마도사 루미아가 시계탑의 첫 시침과 동기화해 지니고 다니던 푸른 태엽 회중시계.',
    bonusSummaryPerLv: '레벨당 행동속도 +8 · ⚡번개 피해 +3%',
    catalystMaterialId: 'mat_clock_gear',
    baseGoldCost: 2800,
    baseDustCost: 2,
    baseCatalystCost: 3,
    spdPerLv: 8,
    elemPctPerLv: { lightning: 3 },
  },
  {
    id: 'relic_lightning_astrolabe',
    name: '별빛 첨탑의 미니 혼천의',
    school: 'lightning',
    icon: './assets/icons/items/relic_lightning_astrolabe.webp',
    lore: '천문대 첨탑의 거대 혼천의를 축소해 만든 황동 성좌의. 오리진 게이지 공명을 빠르게 끌어올린다.',
    bonusSummaryPerLv: '레벨당 오리진 충전 가속 +2% · 마력 +20',
    catalystMaterialId: 'mat_star_crystal',
    baseGoldCost: 3200,
    baseDustCost: 3,
    baseCatalystCost: 3,
    originChargePctPerLv: 2,
    matkPerLv: 20,
  },
  {
    id: 'relic_lightning_tuningfork',
    name: '천둥 성좌의 황금 소리굽쇠',
    school: 'lightning',
    icon: './assets/icons/items/relic_lightning_tuningfork.webp',
    lore: '가볍게 두드리면 푸른 뇌전 스파크와 함께 주문의 급소 적중률을 조율하는 마도 소리굽쇠.',
    bonusSummaryPerLv: '레벨당 치명타 확률 +1.2%p · ⚡번개 피해 +2%',
    catalystMaterialId: 'mat_clock_gear',
    baseGoldCost: 2600,
    baseDustCost: 2,
    baseCatalystCost: 3,
    critRatePctPerLv: 1.2,
    elemPctPerLv: { lightning: 2 },
  },
];

export const FOUNDING_RELIC_MAP: Record<string, FoundingRelicData> = Object.fromEntries(
  FOUNDING_RELICS.map((r) => [r.id, r])
);

export function normalizeFoundingRelicsMap(raw: unknown): Record<string, number> {
  const clean: Record<string, number> = {};
  if (!raw || typeof raw !== 'object') return clean;
  for (const relic of FOUNDING_RELICS) {
    const val = (raw as Record<string, unknown>)[relic.id];
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
      clean[relic.id] = Math.max(0, Math.min(MAX_FOUNDING_RELIC_LEVEL, Math.floor(val)));
    }
  }
  return clean;
}

export function computeAlchemyMaxBatches(
  save: Pick<PlayerSaveState, 'grade' | 'gold' | 'materials'>,
  recipeId: string
): number {
  const recipe = ALCHEMY_RECIPE_MAP[recipeId];
  if (!recipe || save.grade < recipe.minGrade) return 0;
  let maxBatches = recipe.goldCost > 0 ? Math.floor(save.gold / recipe.goldCost) : 9999;
  for (const inp of recipe.inputs) {
    const have = save.materials[inp.materialId] ?? 0;
    maxBatches = Math.min(maxBatches, Math.floor(have / Math.max(1, inp.qty)));
  }
  return Math.max(0, maxBatches);
}

export function canTransmuteAlchemy(
  save: Pick<PlayerSaveState, 'grade' | 'gold' | 'materials'>,
  recipeId: string,
  batches = 1
): { ok: boolean; reason?: string } {
  const recipe = ALCHEMY_RECIPE_MAP[recipeId];
  if (!recipe) return { ok: false, reason: '알 수 없는 연금 레시피입니다.' };
  if (save.grade < recipe.minGrade) {
    return { ok: false, reason: `${recipe.minGrade}학년 진급 후 해금됩니다.` };
  }
  const qty = Math.max(1, Math.floor(batches));
  if (save.gold < recipe.goldCost * qty) {
    return { ok: false, reason: `골드 ${(recipe.goldCost * qty).toLocaleString()}G 필요` };
  }
  for (const inp of recipe.inputs) {
    const have = save.materials[inp.materialId] ?? 0;
    if (have < inp.qty * qty) {
      return { ok: false, reason: '연성 재료가 부족합니다.' };
    }
  }
  return { ok: true };
}

export function getFoundingRelicUpgradeCost(
  relicId: string,
  currentLv: number
): { gold: number; dustQty: number; catalystId: string; catalystQty: number } {
  const relic = FOUNDING_RELIC_MAP[relicId];
  const lv = Math.max(0, Math.min(MAX_FOUNDING_RELIC_LEVEL, Math.floor(currentLv)));
  if (!relic) {
    return { gold: 99999, dustQty: 99, catalystId: 'mat_herb', catalystQty: 99 };
  }
  return {
    gold: lv === 0 ? relic.baseGoldCost * 2 : Math.round(relic.baseGoldCost * (2 + lv * 5 + lv * lv * 4.5)),
    dustQty: relic.baseDustCost + lv * 2,
    catalystId: relic.catalystMaterialId,
    catalystQty: relic.baseCatalystCost + lv * Math.max(2, Math.ceil(relic.baseCatalystCost * 0.5)),
  };
}

export function canUpgradeFoundingRelic(
  save: Pick<PlayerSaveState, 'gold' | 'materials' | 'foundingRelicLevels'>,
  relicId: string
): { ok: boolean; reason?: string } {
  const relic = FOUNDING_RELIC_MAP[relicId];
  if (!relic) return { ok: false, reason: '알 수 없는 성유물입니다.' };
  const curLv = Math.max(0, save.foundingRelicLevels?.[relicId] ?? 0);
  if (curLv >= MAX_FOUNDING_RELIC_LEVEL) {
    return { ok: false, reason: '최고 단계(Lv.5) 복원 완료' };
  }
  const cost = getFoundingRelicUpgradeCost(relicId, curLv);
  if (save.gold < cost.gold) {
    return { ok: false, reason: `골드 ${cost.gold.toLocaleString()}G 필요` };
  }
  if ((save.materials.mat_relic_dust ?? 0) < cost.dustQty) {
    return { ok: false, reason: `성유물 정수 가루 ×${cost.dustQty} 필요` };
  }
  if ((save.materials[cost.catalystId] ?? 0) < cost.catalystQty) {
    return { ok: false, reason: '촉매 재료가 부족합니다.' };
  }
  return { ok: true };
}

export interface ComputedFoundingRelicBonuses {
  restoredCount: number;
  totalLevels: number;
  completedSchools: ElementType[];
  all12Restored: boolean;
  matkFlat: number;
  hpFlat: number;
  defFlat: number;
  mpFlat: number;
  spdFlat: number;
  matkPct: number;
  elemPct: Record<ElementType, number>;
  bossDmgPct: number;
  originDmgPct: number;
  originChargePct: number;
  astralBindPct: number;
  critRatePct: number;
  critDmgPct: number;
  reactionPct: number;
}

export function computeFoundingRelicsBonuses(
  relicLevels?: Record<string, number>
): ComputedFoundingRelicBonuses {
  const elemPct: Record<ElementType, number> = {
    fire: 0,
    ice: 0,
    earth: 0,
    lightning: 0,
  };
  let restoredCount = 0;
  let totalLevels = 0;
  let matkFlat = 0;
  let hpFlat = 0;
  let defFlat = 0;
  let mpFlat = 0;
  let spdFlat = 0;
  let matkPct = 0;
  let bossDmgPct = 0;
  let originDmgPct = 0;
  let originChargePct = 0;
  let astralBindPct = 0;
  let critRatePct = 0;
  let critDmgPct = 0;
  let reactionPct = 0;

  const schoolCounts: Record<ElementType, number> = {
    fire: 0,
    ice: 0,
    earth: 0,
    lightning: 0,
  };

  for (const r of FOUNDING_RELICS) {
    const lv = Math.max(0, Math.min(MAX_FOUNDING_RELIC_LEVEL, Math.floor(relicLevels?.[r.id] ?? 0)));
    if (lv <= 0) continue;
    restoredCount += 1;
    totalLevels += lv;
    schoolCounts[r.school] += 1;

    if (r.matkPerLv) matkFlat += r.matkPerLv * lv;
    if (r.hpPerLv) hpFlat += r.hpPerLv * lv;
    if (r.defPerLv) defFlat += r.defPerLv * lv;
    if (r.mpPerLv) mpFlat += r.mpPerLv * lv;
    if (r.spdPerLv) spdFlat += r.spdPerLv * lv;
    if (r.elemPctPerLv) {
      for (const el of ['fire', 'ice', 'earth', 'lightning'] as ElementType[]) {
        if (r.elemPctPerLv[el]) elemPct[el] += (r.elemPctPerLv[el] ?? 0) * lv;
      }
    }
    if (r.bossDmgPctPerLv) bossDmgPct += r.bossDmgPctPerLv * lv;
    if (r.originDmgPctPerLv) originDmgPct += r.originDmgPctPerLv * lv;
    if (r.originChargePctPerLv) originChargePct += r.originChargePctPerLv * lv;
    if (r.astralBindPctPerLv) astralBindPct += r.astralBindPctPerLv * lv;
    if (r.critRatePctPerLv) critRatePct += r.critRatePctPerLv * lv;
    if (r.critDmgPctPerLv) critDmgPct += r.critDmgPctPerLv * lv;
    if (r.reactionPctPerLv) reactionPct += r.reactionPctPerLv * lv;
  }

  const completedSchools: ElementType[] = [];
  if (schoolCounts.fire >= 3) {
    completedSchools.push('fire');
    elemPct.fire += 6;
    elemPct.ice += 6;
    elemPct.earth += 6;
    elemPct.lightning += 6;
    critRatePct += 4;
  }
  if (schoolCounts.ice >= 3) {
    completedSchools.push('ice');
    originDmgPct += 10;
    defFlat += 35;
  }
  if (schoolCounts.earth >= 3) {
    completedSchools.push('earth');
    hpFlat += 550;
    astralBindPct += 8;
  }
  if (schoolCounts.lightning >= 3) {
    completedSchools.push('lightning');
    originChargePct += 8;
    spdFlat += 25;
  }

  const all12Restored = restoredCount >= FOUNDING_RELICS.length;
  if (all12Restored) {
    matkPct += 10;
    elemPct.fire += 8;
    elemPct.ice += 8;
    elemPct.earth += 8;
    elemPct.lightning += 8;
    bossDmgPct += 8;
    originDmgPct += 10;
  }

  return {
    restoredCount,
    totalLevels,
    completedSchools,
    all12Restored,
    matkFlat,
    hpFlat,
    defFlat,
    mpFlat,
    spdFlat,
    matkPct,
    elemPct,
    bossDmgPct,
    originDmgPct,
    originChargePct,
    astralBindPct,
    critRatePct,
    critDmgPct,
    reactionPct,
  };
}

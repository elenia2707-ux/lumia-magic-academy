import { MONSTER_CARD_MAP } from './monsterCards';
import { ZONE_MAP } from './monsters';
import { PET_MAP } from './pets';
import type { ElementType, PetExpeditionSlot, PlayerSaveState } from '../types/game';

export const MAX_EXPEDITION_SLOTS = 3;

export interface ExpeditionRouteData {
  id: string;
  name: string;
  icon: string;
  minGrade: 1 | 2 | 3 | 4;
  durationSec: number;
  recommendedElement: ElementType;
  zoneIds: string[];
  primaryMaterialId: string;
  basePrimaryMaterialQty: number;
  baseGold: number;
  baseScrolls: number;
  baseRelicDust: number;
  basePetTreats: number;
  cardDropRange: [number, number];
  description: string;
}

export interface ExpeditionPreview {
  routeId: string;
  durationSec: number;
  durationMs: number;
  partyCount: number;
  matchCount: number;
  greatSuccessChance: number; // clamped [0.15, 0.75]
  greatSuccessPct: number;
  expectedGold: number;
  expectedMaterials: Record<string, number>;
  cardDropRange: [number, number];
}

export interface ExpeditionRewardResult {
  isGreatSuccess: boolean;
  gold: number;
  materials: Record<string, number>;
  cardMonsterIds: string[];
}

export const EXPEDITION_ROUTES: ExpeditionRouteData[] = [
  // ===== 1학년 원정 루트 =====
  {
    id: 'exp_g1_fairy_pond',
    name: '요정 연못 약초 채집',
    icon: '🌿',
    minGrade: 1,
    durationSec: 900,
    recommendedElement: 'earth',
    zoneIds: ['fairy_herb_pond'],
    primaryMaterialId: 'mat_herb',
    basePrimaryMaterialQty: 4,
    baseGold: 420,
    baseScrolls: 1,
    baseRelicDust: 0,
    basePetTreats: 3,
    cardDropRange: [1, 1],
    description: '요정 연못 온실 주변에서 향긋한 마력 약초와 펫 간식을 채집합니다.',
  },
  {
    id: 'exp_g1_coral_cove',
    name: '산호초 해안 보물 탐사',
    icon: '🐚',
    minGrade: 1,
    durationSec: 1500,
    recommendedElement: 'ice',
    zoneIds: ['coral_beach_cove'],
    primaryMaterialId: 'mat_crystal',
    basePrimaryMaterialQty: 5,
    baseGold: 720,
    baseScrolls: 1,
    baseRelicDust: 1,
    basePetTreats: 4,
    cardDropRange: [1, 1],
    description: '에메랄드 해안 동굴 틈새의 분홍 수정 조각과 밀려온 마물 카드를 수색합니다.',
  },

  // ===== 2학년 원정 루트 =====
  {
    id: 'exp_g2_ancient_library',
    name: '고대 서고 주문서 수색',
    icon: '📜',
    minGrade: 2,
    durationSec: 2100,
    recommendedElement: 'lightning',
    zoneIds: ['library_depths'],
    primaryMaterialId: 'mat_rune_shard',
    basePrimaryMaterialQty: 6,
    baseGold: 1650,
    baseScrolls: 2,
    baseRelicDust: 2,
    basePetTreats: 6,
    cardDropRange: [1, 2],
    description: '고대 도서관 지하 서고에서 흩어진 룬 파편과 고대 주문서 조각을 회수합니다.',
  },
  {
    id: 'exp_g2_moonlight_attic',
    name: '달빛 다락방 연금 재료 공수',
    icon: '🌙',
    minGrade: 2,
    durationSec: 2700,
    recommendedElement: 'fire',
    zoneIds: ['moonlight_alchemy_attic'],
    primaryMaterialId: 'mat_moon_dew',
    basePrimaryMaterialQty: 6,
    baseGold: 2250,
    baseScrolls: 2,
    baseRelicDust: 3,
    basePetTreats: 7,
    cardDropRange: [1, 2],
    description: '구교사 연금 다락방에 응결된 달빛 이슬과 희귀 시약을 안전하게 공수합니다.',
  },

  // ===== 3학년 원정 루트 =====
  {
    id: 'exp_g3_clocktower_gear',
    name: '시계탑 황금 태엽 회수',
    icon: '⚙️',
    minGrade: 3,
    durationSec: 3600,
    recommendedElement: 'lightning',
    zoneIds: ['clocktower_interior'],
    primaryMaterialId: 'mat_clock_gear',
    basePrimaryMaterialQty: 6,
    baseGold: 4800,
    baseScrolls: 3,
    baseRelicDust: 5,
    basePetTreats: 10,
    cardDropRange: [1, 2],
    description: '시계탑 심장부의 멈춘 톱니 사이에서 황금 태엽과 성유물 정수를 회수합니다.',
  },
  {
    id: 'exp_g3_sky_garden',
    name: '구름 위 부유정원 성광 채집',
    icon: '☁️',
    minGrade: 3,
    durationSec: 4500,
    recommendedElement: 'earth',
    zoneIds: ['sky_floating_garden'],
    primaryMaterialId: 'mat_star_crystal',
    basePrimaryMaterialQty: 6,
    baseGold: 6400,
    baseScrolls: 4,
    baseRelicDust: 7,
    basePetTreats: 12,
    cardDropRange: [1, 2],
    description: '운해 위 창립 정원에 내려앉은 성광 별빛 결정을 모읍니다.',
  },

  // ===== 졸업생 원정 루트 =====
  {
    id: 'exp_g4_temporal_rift',
    name: '시간의 틈새 성유물 발굴',
    icon: '⏳',
    minGrade: 4,
    durationSec: 5400,
    recommendedElement: 'ice',
    zoneIds: ['temporal_rift_corridor'],
    primaryMaterialId: 'mat_clock_gear',
    basePrimaryMaterialQty: 9,
    baseGold: 11500,
    baseScrolls: 5,
    baseRelicDust: 12,
    basePetTreats: 16,
    cardDropRange: [1, 2],
    description: '멈춘 시침이 떠다니는 차원 회랑에서 고대 태엽과 성유물 정수를 발굴합니다.',
  },
  {
    id: 'exp_g4_demon_supply_raid',
    name: '마왕군 병참선 야간 기습',
    icon: '⚔️',
    minGrade: 4,
    durationSec: 7200,
    recommendedElement: 'fire',
    zoneIds: ['demon_obsidian_frontier', 'demon_eclipse_barracks'],
    primaryMaterialId: 'mat_star_crystal',
    basePrimaryMaterialQty: 11,
    baseGold: 16800,
    baseScrolls: 7,
    baseRelicDust: 18,
    basePetTreats: 22,
    cardDropRange: [2, 2],
    description: '흑요석 평원과 칠흑 성식 병영 사이 보급선을 기습해 대량의 전리품을 노립니다.',
  },
  {
    id: 'exp_g1_windmill_meadow',
    name: '바람개비 밀밭 목장 순찰',
    icon: '🌾',
    minGrade: 1,
    durationSec: 1800,
    recommendedElement: 'earth',
    zoneIds: ['windmill_clover_meadow'],
    primaryMaterialId: 'mat_herb',
    basePrimaryMaterialQty: 6,
    baseGold: 860,
    baseScrolls: 1,
    baseRelicDust: 1,
    basePetTreats: 5,
    cardDropRange: [1, 2],
    description: '바람개비 풍차가 도는 동쪽 밀밭 언덕을 순찰해 신선한 약초와 펫 간식을 모아옵니다.',
  },
  {
    id: 'exp_g2_crystal_aqueduct',
    name: '수정 지하수로 수문 탐사',
    icon: '💧',
    minGrade: 2,
    durationSec: 3000,
    recommendedElement: 'ice',
    zoneIds: ['underground_crystal_aqueduct'],
    primaryMaterialId: 'mat_moon_dew',
    basePrimaryMaterialQty: 7,
    baseGold: 2680,
    baseScrolls: 2,
    baseRelicDust: 4,
    basePetTreats: 8,
    cardDropRange: [1, 2],
    description: '푸른 수정 종유석이 반짝이는 지하 수로에서 달빛 이슬과 희귀 수로 카드를 회수합니다.',
  },
  {
    id: 'exp_g3_belltower_roof',
    name: '황혼 종탑 옥상 악보 회수',
    icon: '🔔',
    minGrade: 3,
    durationSec: 4800,
    recommendedElement: 'lightning',
    zoneIds: ['twilight_belltower_roof'],
    primaryMaterialId: 'mat_clock_gear',
    basePrimaryMaterialQty: 7,
    baseGold: 7200,
    baseScrolls: 4,
    baseRelicDust: 8,
    basePetTreats: 14,
    cardDropRange: [1, 2],
    description: '노을빛 별바람이 부는 종탑 옥상에서 고대 태엽과 흩어진 악보 파편을 수거합니다.',
  },
  {
    id: 'exp_g4_magitek_sanctum',
    name: '마왕성 내성·공중회랑 정밀 수색',
    icon: '🏰',
    minGrade: 4,
    durationSec: 7800,
    recommendedElement: 'fire',
    zoneIds: [
      'demon_crimson_briar_marsh',
      'demon_magitek_hangar',
      'demon_shattered_skybridge',
      'demon_inner_sanctum_hall',
    ],
    primaryMaterialId: 'mat_relic_dust',
    basePrimaryMaterialQty: 14,
    baseGold: 19600,
    baseScrolls: 8,
    baseRelicDust: 12,
    basePetTreats: 26,
    cardDropRange: [2, 3],
    description: '붉은 안개 늪지부터 마도병기 격납고, 천공 다리와 사천왕의 회랑까지 정밀 수색해 최고급 성유물 정수와 카드를 확보합니다.',
  },
  // ===== v11.0 신규 아카데미 비밀 정원 + Ch.7 천공 에테리아 원정 루트 4종 =====
  {
    id: 'exp_g2_rose_labyrinth',
    name: '장미 미궁·반딧불 개울 비밀 다과회',
    icon: '🌹',
    minGrade: 2,
    durationSec: 3300,
    recommendedElement: 'fire',
    zoneIds: ['sundial_rose_labyrinth', 'firefly_willow_creek'],
    primaryMaterialId: 'mat_moon_dew',
    basePrimaryMaterialQty: 8,
    baseGold: 3100,
    baseScrolls: 3,
    baseRelicDust: 4,
    basePetTreats: 10,
    cardDropRange: [1, 2],
    description: '해시계 장미 미궁 정원과 반딧불이 버드나무 개울을 돌아다니며 달빛 이슬과 희귀 정원 카드를 수집합니다.',
  },
  {
    id: 'exp_g4_aetheria_windfall',
    name: '에테리아 구름 부두·별물 폭포 항해',
    icon: '🌈',
    minGrade: 4,
    durationSec: 6000,
    recommendedElement: 'lightning',
    zoneIds: [
      'aetheria_rainbow_cloud_dock',
      'aetheria_windsong_plateau',
      'aetheria_inverted_starfall',
    ],
    primaryMaterialId: 'mat_clock_gear',
    basePrimaryMaterialQty: 14,
    baseGold: 22500,
    baseScrolls: 8,
    baseRelicDust: 16,
    basePetTreats: 24,
    cardDropRange: [2, 3],
    description: '무지개 구름 부두에서 바람노래 풍차 고원, 거꾸로 흐르는 별물 폭포까지 천공 항로를 탐사해 귀중한 태엽과 카드를 확보합니다.',
  },
  {
    id: 'exp_g4_aetheria_library_scale',
    name: '백옥 도서관·황금 천칭 신전 발굴',
    icon: '⚖️',
    minGrade: 4,
    durationSec: 6900,
    recommendedElement: 'earth',
    zoneIds: ['aetheria_jade_sky_library', 'aetheria_equinox_scale_temple'],
    primaryMaterialId: 'mat_relic_dust',
    basePrimaryMaterialQty: 18,
    baseGold: 26800,
    baseScrolls: 9,
    baseRelicDust: 18,
    basePetTreats: 28,
    cardDropRange: [2, 3],
    description: '고대 천인들의 백옥 도서관과 주야평분의 황금 천칭 신전을 탐색해 다량의 성유물 정수 가루와 고대 카드를 회수합니다.',
  },
  {
    id: 'exp_g4_aetheria_empyrean',
    name: '하늘고래 해역·천상 왕좌 성역 원정',
    icon: '🐋',
    minGrade: 4,
    durationSec: 8400,
    recommendedElement: 'ice',
    zoneIds: ['aetheria_skywhale_nebula_sea', 'aetheria_empyrean_crown_sanctum'],
    primaryMaterialId: 'mat_star_crystal',
    basePrimaryMaterialQty: 18,
    baseGold: 32500,
    baseScrolls: 11,
    baseRelicDust: 22,
    basePetTreats: 32,
    cardDropRange: [2, 3],
    description: '성운 산호 해역과 에테리아 천상 왕좌 최상층을 원정해 최상급 별빛 결정과 천상 신화 카드를 모아 옵니다.',
  },
  // ===== v13.0 신규 비밀 성역 4곳 + Ch.8 별바다 성좌 성역 원정 루트 4종 =====
  {
    id: 'exp_g4_secret_sanctums',
    name: '별사탕 다락·수련 호수·화석 제단 순회',
    icon: '🕯️',
    minGrade: 4,
    durationSec: 6300,
    recommendedElement: 'fire',
    zoneIds: [
      'starlight_candy_attic',
      'moonlit_waterlily_lake',
      'twilight_astrolabe_terrace',
      'abyss_dragonbone_altar',
    ],
    primaryMaterialId: 'mat_relic_dust',
    basePrimaryMaterialQty: 16,
    baseGold: 24500,
    baseScrolls: 9,
    baseRelicDust: 16,
    basePetTreats: 26,
    cardDropRange: [2, 3],
    description: '새로 발견된 별사탕 온실 다락, 거울 호숫가, 성좌 전망대, 마룡 화석 제단을 순회하며 성유물 정수와 희귀 카드를 회수합니다.',
  },
  {
    id: 'exp_g4_starsea_pier_atoll',
    name: '은하 등대 선착장·유성우 산호초 항해',
    icon: '🌌',
    minGrade: 4,
    durationSec: 7500,
    recommendedElement: 'ice',
    zoneIds: ['starsea_lighthouse_pier', 'starsea_meteor_atoll'],
    primaryMaterialId: 'mat_star_crystal',
    basePrimaryMaterialQty: 20,
    baseGold: 35800,
    baseScrolls: 11,
    baseRelicDust: 24,
    basePetTreats: 34,
    cardDropRange: [2, 3],
    description: '은하수 등대 선착장과 유성우 산호초 군도를 누비며 별바다 결정과 희귀 산호초 카드를 수집합니다.',
  },
  {
    id: 'exp_g4_starsea_ruins_mirror',
    name: '무중력 시계 유적·성운 거울 회랑 탐색',
    icon: '🪞',
    minGrade: 4,
    durationSec: 8700,
    recommendedElement: 'lightning',
    zoneIds: ['starsea_zero_gravity_ruins', 'starsea_nebula_mirror_hall'],
    primaryMaterialId: 'mat_clock_gear',
    basePrimaryMaterialQty: 22,
    baseGold: 41200,
    baseScrolls: 13,
    baseRelicDust: 28,
    basePetTreats: 38,
    cardDropRange: [2, 3],
    description: '시간이 뒤집힌 무중력 수정 시계 유적과 성운 거울의 회랑에서 고대 태엽과 성운 신화 카드를 발굴합니다.',
  },
  {
    id: 'exp_g4_starsea_dawn_throne',
    name: '태초 방주 갑판·영원한 새벽 왕좌 원정',
    icon: '🌅',
    minGrade: 4,
    durationSec: 9600,
    recommendedElement: 'earth',
    zoneIds: ['starsea_primordial_ark_deck', 'starsea_eternal_dawn_throne'],
    primaryMaterialId: 'mat_relic_dust',
    basePrimaryMaterialQty: 26,
    baseGold: 49500,
    baseScrolls: 15,
    baseRelicDust: 32,
    basePetTreats: 44,
    cardDropRange: [3, 3],
    description: '태초 성좌의 방주 갑판과 영원한 새벽의 창세 왕좌를 원정해 최고급 성유물 정수와 창세 신화 카드를 확보합니다.',
  },
  // ===== 🧚 v14.0 신규 사계절 비경 4곳 + Ch.9 요정계 티르 나 노그 원정 루트 4종 (20 -> 24) =====
  {
    id: 'exp_g4_seasonal_cathedral',
    name: '벚꽃 산책로·얼음폭포·황금밀밭·성배 대성당 순회',
    icon: '🌸',
    minGrade: 4,
    durationSec: 6600,
    recommendedElement: 'earth',
    zoneIds: [
      'cherry_clock_promenade',
      'iceflower_crystal_falls',
      'golden_wheat_ridge',
      'obsidian_chalice_cathedral',
    ],
    primaryMaterialId: 'mat_relic_dust',
    basePrimaryMaterialQty: 18,
    baseGold: 28500,
    baseScrolls: 10,
    baseRelicDust: 18,
    basePetTreats: 30,
    cardDropRange: [2, 3],
    description: '새로 열린 사계절 비경 네 곳과 칠흑 성배의 대성당을 순회하며 성유물 정수와 희귀 카드를 수집합니다.',
  },
  {
    id: 'exp_g4_tirnanog_ferry_wood',
    name: '은빛 나루터·거대 버섯 반딧불이 숲 탐사',
    icon: '🍄',
    minGrade: 4,
    durationSec: 8100,
    recommendedElement: 'ice',
    zoneIds: ['tirnanog_silver_ferry', 'tirnanog_giant_mushroom_wood'],
    primaryMaterialId: 'mat_star_crystal',
    basePrimaryMaterialQty: 24,
    baseGold: 42500,
    baseScrolls: 13,
    baseRelicDust: 28,
    basePetTreats: 38,
    cardDropRange: [2, 3],
    description: '안개 호수의 은빛 나루터를 건너 거대 버섯 반딧불이 숲의 영롱한 별빛 결정과 요정계 카드를 확보합니다.',
  },
  {
    id: 'exp_g4_tirnanog_tea_archive',
    name: '유리 다과회장·영원한 가을 단풍 서가 순례',
    icon: '🍁',
    minGrade: 4,
    durationSec: 9300,
    recommendedElement: 'fire',
    zoneIds: ['tirnanog_fairy_tea_pavilion', 'tirnanog_autumn_archive'],
    primaryMaterialId: 'mat_clock_gear',
    basePrimaryMaterialQty: 26,
    baseGold: 49800,
    baseScrolls: 15,
    baseRelicDust: 32,
    basePetTreats: 44,
    cardDropRange: [2, 3],
    description: '요정여왕의 유리 다과회장과 단풍잎이 지지 않는 가을 서가에서 고대 태엽과 희귀 서고 카드를 발굴합니다.',
  },
  {
    id: 'exp_g4_tirnanog_worldtree_throne',
    name: '천년 세계수 성소·사계절 화관 왕좌 원정',
    icon: '🧚',
    minGrade: 4,
    durationSec: 10200,
    recommendedElement: 'lightning',
    zoneIds: ['tirnanog_worldtree_root_shrine', 'tirnanog_four_seasons_throne'],
    primaryMaterialId: 'mat_relic_dust',
    basePrimaryMaterialQty: 30,
    baseGold: 58500,
    baseScrolls: 17,
    baseRelicDust: 38,
    basePetTreats: 50,
    cardDropRange: [3, 3],
    description: '천년 세계수 뿌리 성소와 태초 사계절의 화관 왕좌까지 원정해 최상급 성유물 정수와 사계절 신화 카드를 모아 옵니다.',
  },
];

export const EXPEDITION_ROUTE_MAP: Record<string, ExpeditionRouteData> = Object.fromEntries(
  EXPEDITION_ROUTES.map((route) => [route.id, route])
);

const MIN_GREAT_SUCCESS_CHANCE = 0.15;
const MAX_GREAT_SUCCESS_CHANCE = 0.75;

function hasOwn(obj: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function getActiveCombatPetSet(
  save: Pick<PlayerSaveState, 'activePetId' | 'activePetIds'>
): Set<string> {
  const active = new Set<string>();
  const mainId = save.activePetIds?.[0] ?? save.activePetId;
  const subId = save.activePetIds?.[1] ?? null;
  if (mainId) active.add(mainId);
  if (subId) active.add(subId);
  return active;
}

function clampChance(value: number): number {
  return Math.max(MIN_GREAT_SUCCESS_CHANCE, Math.min(MAX_GREAT_SUCCESS_CHANCE, value));
}

function safeUnitRandom(rng: () => number): number {
  const raw = rng();
  if (!Number.isFinite(raw)) return 0;
  return Math.max(0, Math.min(0.9999999, raw));
}

export function normalizePetExpeditions(raw: unknown): Array<PetExpeditionSlot | null> {
  const normalized: Array<PetExpeditionSlot | null> = [null, null, null];
  if (!Array.isArray(raw)) return normalized;

  const usedPetIds = new Set<string>();

  for (let i = 0; i < MAX_EXPEDITION_SLOTS; i += 1) {
    const candidate = raw[i];
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
      continue;
    }

    const rec = candidate as Record<string, unknown>;
    const routeId = rec.routeId;
    if (typeof routeId !== 'string' || !hasOwn(EXPEDITION_ROUTE_MAP, routeId)) {
      continue;
    }

    const rawPetIds = rec.petIds;
    if (!Array.isArray(rawPetIds) || rawPetIds.length < 1 || rawPetIds.length > 2) {
      continue;
    }

    const uniquePetIds: string[] = [];
    const seenInSlot = new Set<string>();
    let petsValid = true;
    for (const pid of rawPetIds) {
      if (
        typeof pid !== 'string' ||
        !hasOwn(PET_MAP, pid) ||
        seenInSlot.has(pid) ||
        usedPetIds.has(pid)
      ) {
        petsValid = false;
        break;
      }
      seenInSlot.add(pid);
      uniquePetIds.push(pid);
    }
    if (!petsValid || uniquePetIds.length < 1 || uniquePetIds.length > 2) {
      continue;
    }

    const startedAt = rec.startedAt;
    const durationMs = rec.durationMs;
    if (
      typeof startedAt !== 'number' ||
      !Number.isFinite(startedAt) ||
      startedAt <= 0 ||
      typeof durationMs !== 'number' ||
      !Number.isFinite(durationMs) ||
      durationMs <= 0
    ) {
      continue;
    }

    for (const pid of uniquePetIds) {
      usedPetIds.add(pid);
    }

    normalized[i] = {
      slotIndex: i as 0 | 1 | 2,
      routeId,
      petIds: uniquePetIds,
      startedAt,
      durationMs,
    };
  }

  return normalized;
}

export function getIdleExpeditionPets(
  save: Pick<PlayerSaveState, 'ownedPets' | 'activePetId' | 'activePetIds' | 'petExpeditions'>
): string[] {
  const activeCombat = getActiveCombatPetSet(save);
  const dispatched = new Set<string>();
  const slots = normalizePetExpeditions(save.petExpeditions);
  for (const slot of slots) {
    if (!slot) continue;
    for (const pid of slot.petIds) {
      dispatched.add(pid);
    }
  }

  const ownedPets = save.ownedPets ?? {};
  return Object.keys(ownedPets)
    .filter((petId) => hasOwn(PET_MAP, petId) && !activeCombat.has(petId) && !dispatched.has(petId))
    .sort((a, b) => {
      const petA = PET_MAP[a];
      const petB = PET_MAP[b];
      if (petA.grade !== petB.grade) return petB.grade - petA.grade;
      const lvA = ownedPets[a]?.level ?? 1;
      const lvB = ownedPets[b]?.level ?? 1;
      if (lvA !== lvB) return lvB - lvA;
      return a.localeCompare(b);
    });
}

export function canDispatchExpedition(
  save: Pick<
    PlayerSaveState,
    'grade' | 'ownedPets' | 'activePetId' | 'activePetIds' | 'petExpeditions'
  >,
  slotIndex: 0 | 1 | 2,
  routeId: string,
  petIds: string[]
): { ok: boolean; reason?: string } {
  if (slotIndex !== 0 && slotIndex !== 1 && slotIndex !== 2) {
    return { ok: false, reason: '올바르지 않은 원정 슬롯입니다.' };
  }

  const slots = normalizePetExpeditions(save.petExpeditions);
  if (slots[slotIndex] !== null) {
    return { ok: false, reason: '이미 원정이 진행 중인 슬롯입니다.' };
  }

  if (!hasOwn(EXPEDITION_ROUTE_MAP, routeId)) {
    return { ok: false, reason: '존재하지 않는 원정 루트입니다.' };
  }

  const route = EXPEDITION_ROUTE_MAP[routeId];
  if (route.minGrade > save.grade) {
    return { ok: false, reason: `${route.minGrade}학년 이상부터 해금되는 원정 루트입니다.` };
  }

  if (!Array.isArray(petIds) || petIds.length < 1 || petIds.length > 2) {
    return { ok: false, reason: '원정 환수는 1~2마리를 편성해야 합니다.' };
  }

  if (new Set(petIds).size !== petIds.length) {
    return { ok: false, reason: '중복된 환수는 함께 편성할 수 없습니다.' };
  }

  const ownedPets = save.ownedPets ?? {};
  const activeCombat = getActiveCombatPetSet(save);
  const dispatched = new Set<string>();
  for (const slot of slots) {
    if (!slot) continue;
    for (const pid of slot.petIds) {
      dispatched.add(pid);
    }
  }

  for (const pid of petIds) {
    if (!hasOwn(PET_MAP, pid) || !hasOwn(ownedPets, pid)) {
      return { ok: false, reason: '보유하지 않은 환수가 포함되어 있습니다.' };
    }
    if (activeCombat.has(pid)) {
      return { ok: false, reason: `${PET_MAP[pid].name}은(는) 전투 동행 중이라 파견할 수 없습니다.` };
    }
    if (dispatched.has(pid)) {
      return { ok: false, reason: `${PET_MAP[pid].name}은(는) 다른 원정에 파견 중입니다.` };
    }
  }

  return { ok: true };
}

export function computeExpeditionPreview(
  save: Pick<PlayerSaveState, 'ownedPets' | 'petAffinity'>,
  routeId: string,
  petIds: string[]
): ExpeditionPreview {
  const route =
    typeof routeId === 'string' && hasOwn(EXPEDITION_ROUTE_MAP, routeId)
      ? EXPEDITION_ROUTE_MAP[routeId]
      : EXPEDITION_ROUTES[0];
  const uniqueIds = Array.from(new Set(petIds)).filter((pid) => hasOwn(PET_MAP, pid)).slice(0, 2);

  let totalLevel = 0;
  let totalAffinity = 0;
  let matchCount = 0;

  for (const pid of uniqueIds) {
    const pet = PET_MAP[pid];
    totalLevel += Math.max(1, save.ownedPets?.[pid]?.level ?? 1);
    totalAffinity += Math.max(0, Math.min(100, save.petAffinity?.[pid] ?? 0));
    if (pet.element === route.recommendedElement) {
      matchCount += 1;
    }
  }

  const partyBonus = uniqueIds.length >= 2 ? 0.06 : 0;
  const levelBonus = Math.min(0.18, totalLevel * 0.0022);
  const affinityBonus = Math.min(0.16, totalAffinity * 0.0008);
  const elementBonus = matchCount * 0.12;

  const greatSuccessChance =
    uniqueIds.length === 0
      ? MIN_GREAT_SUCCESS_CHANCE
      : clampChance(MIN_GREAT_SUCCESS_CHANCE + partyBonus + levelBonus + affinityBonus + elementBonus);

  const rewardScale = uniqueIds.length >= 2 ? 1.25 : 1.0;
  const expectedGold = Math.round(route.baseGold * rewardScale);

  const expectedMaterials: Record<string, number> = {};
  const addMaterial = (id: string, baseQty: number) => {
    if (baseQty <= 0) return;
    const qty = Math.max(1, Math.round(baseQty * rewardScale));
    expectedMaterials[id] = (expectedMaterials[id] ?? 0) + qty;
  };

  addMaterial(route.primaryMaterialId, route.basePrimaryMaterialQty);
  addMaterial('item_scroll', route.baseScrolls);
  addMaterial('mat_relic_dust', route.baseRelicDust);
  addMaterial('item_pet_treat', route.basePetTreats);

  return {
    routeId: route.id,
    durationSec: route.durationSec,
    durationMs: route.durationSec * 1000,
    partyCount: uniqueIds.length,
    matchCount,
    greatSuccessChance,
    greatSuccessPct: Math.round(greatSuccessChance * 100),
    expectedGold,
    expectedMaterials,
    cardDropRange: [route.cardDropRange[0], route.cardDropRange[1]],
  };
}

export function isExpeditionComplete(
  slot: PetExpeditionSlot | null,
  nowMs: number = Date.now()
): boolean {
  if (!slot || !Number.isFinite(nowMs)) return false;
  if (
    !Number.isFinite(slot.startedAt) ||
    slot.startedAt <= 0 ||
    !Number.isFinite(slot.durationMs) ||
    slot.durationMs <= 0
  ) {
    return false;
  }
  return nowMs >= slot.startedAt + slot.durationMs;
}

export function resolveExpeditionReward(
  save: Pick<PlayerSaveState, 'ownedPets' | 'petAffinity'>,
  slot: PetExpeditionSlot,
  rng: () => number = Math.random
): ExpeditionRewardResult {
  const route =
    slot && typeof slot.routeId === 'string' && hasOwn(EXPEDITION_ROUTE_MAP, slot.routeId)
      ? EXPEDITION_ROUTE_MAP[slot.routeId]
      : EXPEDITION_ROUTES[0];
  const safePetIds = Array.isArray(slot?.petIds) ? slot.petIds : [];
  const preview = computeExpeditionPreview(save, route.id, safePetIds);

  const isGreatSuccess = safeUnitRandom(rng) < preview.greatSuccessChance;
  const mult = isGreatSuccess ? 1.6 : 1.0;

  const gold = Math.max(1, Math.round(preview.expectedGold * mult));
  const materials: Record<string, number> = {};
  for (const [matId, qty] of Object.entries(preview.expectedMaterials)) {
    if (qty <= 0) continue;
    materials[matId] = Math.max(1, Math.round(qty * mult));
  }

  const cardPoolSet = new Set<string>();
  for (const zoneId of route.zoneIds) {
    const zone = hasOwn(ZONE_MAP, zoneId) ? ZONE_MAP[zoneId] : undefined;
    if (!zone) continue;
    for (const monId of zone.monsterIds) {
      if (hasOwn(MONSTER_CARD_MAP, monId)) {
        cardPoolSet.add(monId);
      }
    }
  }
  const cardPool = Array.from(cardPoolSet);

  const minCards = Math.max(0, route.cardDropRange[0]);
  const maxCards = Math.max(minCards, route.cardDropRange[1]);
  const baseCount = minCards + Math.floor(safeUnitRandom(rng) * (maxCards - minCards + 1));
  const totalCardDrops = baseCount + (isGreatSuccess ? 1 : 0);

  const cardMonsterIds: string[] = [];
  if (cardPool.length > 0) {
    for (let i = 0; i < totalCardDrops; i += 1) {
      const idx = Math.floor(safeUnitRandom(rng) * cardPool.length);
      cardMonsterIds.push(cardPool[idx]);
    }
  }

  return {
    isGreatSuccess,
    gold,
    materials,
    cardMonsterIds,
  };
}

export function buildAutoExpeditionPlan(
  save: Pick<
    PlayerSaveState,
    'grade' | 'ownedPets' | 'petAffinity' | 'activePetId' | 'activePetIds' | 'petExpeditions'
  >
): Array<{ slotIndex: 0 | 1 | 2; routeId: string; petIds: string[] }> {
  const slots = normalizePetExpeditions(save.petExpeditions);
  const emptySlotIndices: Array<0 | 1 | 2> = [];
  const activeRouteIds = new Set<string>();

  for (let i = 0; i < MAX_EXPEDITION_SLOTS; i += 1) {
    const slot = slots[i];
    if (slot) {
      activeRouteIds.add(slot.routeId);
    } else {
      emptySlotIndices.push(i as 0 | 1 | 2);
    }
  }

  if (emptySlotIndices.length === 0) return [];

  const availableIdlePets = [...getIdleExpeditionPets(save)];
  if (availableIdlePets.length === 0) return [];

  const unlockedRoutes = EXPEDITION_ROUTES.filter((route) => route.minGrade <= save.grade).sort(
    (a, b) => {
      if (a.minGrade !== b.minGrade) return b.minGrade - a.minGrade;
      return b.durationSec - a.durationSec;
    }
  );
  if (unlockedRoutes.length === 0) return [];

  const unusedRoutes = unlockedRoutes.filter((r) => !activeRouteIds.has(r.id));
  const routeQueue = [...unusedRoutes, ...unlockedRoutes];
  const plannedRouteIds = new Set<string>(activeRouteIds);

  const plan: Array<{ slotIndex: 0 | 1 | 2; routeId: string; petIds: string[] }> = [];

  for (let idx = 0; idx < emptySlotIndices.length; idx += 1) {
    if (availableIdlePets.length === 0) break;

    const slotIndex = emptySlotIndices[idx];
    const remainingSlots = emptySlotIndices.length - idx;
    const partySize = Math.min(2, availableIdlePets.length > remainingSlots ? 2 : 1);

    const route =
      routeQueue.find((r) => !plannedRouteIds.has(r.id)) ?? unlockedRoutes[idx % unlockedRoutes.length];
    plannedRouteIds.add(route.id);

    const scoredPets = [...availableIdlePets].sort((a, b) => {
      const petA = PET_MAP[a];
      const petB = PET_MAP[b];
      const scoreA =
        (petA.element === route.recommendedElement ? 1000 : 0) +
        petA.grade * 50 +
        (save.ownedPets?.[a]?.level ?? 1) * 3 +
        (save.petAffinity?.[a] ?? 0) * 1.2;
      const scoreB =
        (petB.element === route.recommendedElement ? 1000 : 0) +
        petB.grade * 50 +
        (save.ownedPets?.[b]?.level ?? 1) * 3 +
        (save.petAffinity?.[b] ?? 0) * 1.2;
      if (scoreA !== scoreB) return scoreB - scoreA;
      return a.localeCompare(b);
    });

    const chosenPets = scoredPets.slice(0, partySize);
    for (const pid of chosenPets) {
      const rmIdx = availableIdlePets.indexOf(pid);
      if (rmIdx >= 0) {
        availableIdlePets.splice(rmIdx, 1);
      }
    }

    plan.push({
      slotIndex,
      routeId: route.id,
      petIds: chosenPets,
    });
  }

  return plan;
}

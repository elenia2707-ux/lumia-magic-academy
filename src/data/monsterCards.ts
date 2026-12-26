import { ELEMENTS } from './elements';
import { MONSTER_MAP, MONSTERS, ZONE_MAP } from './monsters';
import type {
  ElementType,
  MonsterCardData,
  MonsterCardSlot,
  MonsterCardStatType,
  MonsterData,
  PlayerSaveState,
} from '../types/game';

export const CARD_STAR_THRESHOLDS = [1, 5, 15] as const;

const CARD_SLOTS: readonly MonsterCardSlot[] = ['weapon', 'armor', 'accessory'];

interface BossCardOverride {
  slot: MonsterCardSlot;
  statType: MonsterCardStatType;
  tierValues: [number, number, number];
}

// Balanced thematic overrides for all 30 boss cards (10 weapon / 10 armor / 10 accessory)
const BOSS_CARD_OVERRIDES: Record<string, BossCardOverride> = {
  // Weapon bosses (10)
  boss_scarecrow_golem: { slot: 'weapon', statType: 'elem_pct', tierValues: [3, 6, 9] },
  boss_scarecrow_overcharged: { slot: 'weapon', statType: 'elem_pct', tierValues: [3, 6, 9] },
  boss_grimoire_archon: { slot: 'weapon', statType: 'matk_pct', tierValues: [3, 5, 8] },
  boss_masked_raven: { slot: 'weapon', statType: 'crit_dmg_pct', tierValues: [5, 10, 15] },
  boss_mirror_archmage: { slot: 'weapon', statType: 'elem_pct', tierValues: [4, 7, 11] },
  boss_comet_drake_elder: { slot: 'weapon', statType: 'elem_pct', tierValues: [5, 9, 14] },
  boss_solar_chimera_sage: { slot: 'weapon', statType: 'matk_pct', tierValues: [4, 7, 11] },
  boss_astra_dragon: { slot: 'weapon', statType: 'matk_pct', tierValues: [5, 9, 14] },
  boss_demon_archduke_balor: { slot: 'weapon', statType: 'crit_dmg_pct', tierValues: [6, 12, 18] },
  boss_demon_king_malleus: { slot: 'weapon', statType: 'matk_pct', tierValues: [6, 11, 18] },

  // Armor bosses (10)
  boss_crystal_slime_king: { slot: 'armor', statType: 'hp_pct', tierValues: [3, 6, 9] },
  boss_coral_archturtle: { slot: 'armor', statType: 'def_pct', tierValues: [3, 6, 9] },
  boss_owl_guardian: { slot: 'armor', statType: 'hp_pct', tierValues: [3, 6, 9] },
  boss_vellum_gargoyle: { slot: 'armor', statType: 'def_pct', tierValues: [3, 6, 9] },
  boss_frost_colossus: { slot: 'armor', statType: 'def_pct', tierValues: [4, 8, 12] },
  boss_mandragora_queen: { slot: 'armor', statType: 'hp_pct', tierValues: [4, 8, 12] },
  boss_clockwork_warden: { slot: 'armor', statType: 'def_pct', tierValues: [5, 10, 15] },
  boss_abyss_vanguard_knight: { slot: 'armor', statType: 'hp_pct', tierValues: [5, 9, 14] },
  boss_abyssal_glacier_wyrm: { slot: 'armor', statType: 'hp_pct', tierValues: [5, 10, 15] },
  boss_void_eclipse_leviathan: { slot: 'armor', statType: 'hp_pct', tierValues: [6, 11, 18] },

  // Accessory bosses (10)
  boss_cult_veronica: { slot: 'accessory', statType: 'reaction_pct', tierValues: [3, 6, 9] },
  boss_cult_lucian: { slot: 'accessory', statType: 'crit_rate_pct', tierValues: [2, 4, 6] },
  boss_shadow_inquisitor: { slot: 'accessory', statType: 'spd_flat', tierValues: [3, 6, 10] },
  boss_marionette_queen: { slot: 'accessory', statType: 'reaction_pct', tierValues: [4, 8, 12] },
  boss_chrono_hound_alpha: { slot: 'accessory', statType: 'spd_flat', tierValues: [4, 8, 12] },
  boss_cult_gideon: { slot: 'accessory', statType: 'boss_dmg_pct', tierValues: [4, 8, 12] },
  boss_night_crow: { slot: 'accessory', statType: 'crit_rate_pct', tierValues: [3, 6, 9] },
  boss_archbishop_malakai: { slot: 'accessory', statType: 'boss_dmg_pct', tierValues: [5, 10, 15] },
  boss_chronos_archivist: { slot: 'accessory', statType: 'origin_charge_pct', tierValues: [4, 8, 12] },
  boss_lumia_founder_echo: { slot: 'accessory', statType: 'origin_charge_pct', tierValues: [5, 10, 15] },
};

function getRegularTierValues(
  statType: MonsterCardStatType,
  grade: number
): [number, number, number] {
  const g = Math.max(1, Math.min(4, grade));
  switch (statType) {
    case 'crit_dmg_pct':
      if (g === 1) return [2, 4, 6];
      if (g === 2) return [3, 6, 9];
      if (g === 3) return [4, 7, 11];
      return [5, 9, 14];
    case 'crit_rate_pct':
      if (g === 1) return [1, 2, 3];
      if (g === 2) return [1, 3, 4];
      if (g === 3) return [2, 4, 6];
      return [2, 5, 7];
    case 'spd_flat':
      if (g === 1) return [1, 2, 3];
      if (g === 2) return [2, 4, 6];
      if (g === 3) return [3, 6, 9];
      return [4, 7, 11];
    case 'origin_charge_pct':
      if (g === 1) return [1, 2, 3];
      if (g === 2) return [2, 4, 6];
      if (g === 3) return [2, 4, 6];
      return [3, 6, 9];
    default:
      if (g === 1) return [1, 2, 3];
      if (g === 2) return [2, 4, 6];
      if (g === 3) return [3, 5, 8];
      return [3, 6, 9];
  }
}

const ACCESSORY_MATK_CYCLE: readonly MonsterCardStatType[] = [
  'reaction_pct',
  'boss_dmg_pct',
  'crit_rate_pct',
  'origin_charge_pct',
];

const ACCESSORY_SPD_CYCLE: readonly MonsterCardStatType[] = [
  'spd_flat',
  'crit_rate_pct',
  'origin_charge_pct',
  'reaction_pct',
];

const WEAPON_MATK_CYCLE: readonly MonsterCardStatType[] = [
  'matk_pct',
  'elem_pct',
  'crit_dmg_pct',
];

function buildMonsterCards(monsters: MonsterData[]): MonsterCardData[] {
  const typeCounters: Record<MonsterData['codexBonusType'], number> = {
    matk: 0,
    hp: 0,
    def: 0,
    spd: 0,
  };

  return monsters.map((mon) => {
    const zoneGrade = ZONE_MAP[mon.zoneId]?.grade ?? 1;
    const rarity: MonsterCardData['rarity'] = mon.isBoss
      ? 'boss'
      : zoneGrade >= 3
        ? 'elite'
        : 'normal';

    const override = BOSS_CARD_OVERRIDES[mon.id];
    if (override) {
      return {
        monsterId: mon.id,
        slot: override.slot,
        rarity,
        statType: override.statType,
        ...(override.statType === 'elem_pct' ? { element: mon.element } : {}),
        tierValues: [...override.tierValues] as [number, number, number],
        title: `${mon.name} 카드`,
      };
    }

    const idx = typeCounters[mon.codexBonusType]++;
    let slot: MonsterCardSlot;
    let statType: MonsterCardStatType;

    if (mon.codexBonusType === 'matk') {
      if (idx % 5 === 4) {
        slot = 'accessory';
        statType = ACCESSORY_MATK_CYCLE[Math.floor(idx / 5) % ACCESSORY_MATK_CYCLE.length];
      } else {
        slot = 'weapon';
        statType = WEAPON_MATK_CYCLE[idx % WEAPON_MATK_CYCLE.length];
      }
    } else if (mon.codexBonusType === 'hp') {
      if (idx % 5 === 4) {
        slot = 'weapon';
        statType = 'elem_pct';
      } else {
        slot = 'armor';
        statType = 'hp_pct';
      }
    } else if (mon.codexBonusType === 'def') {
      if (idx % 4 === 3) {
        slot = 'accessory';
        statType = idx % 8 === 3 ? 'boss_dmg_pct' : 'reaction_pct';
      } else {
        slot = 'armor';
        statType = 'def_pct';
      }
    } else {
      if (idx % 6 === 5) {
        slot = 'weapon';
        statType = 'crit_dmg_pct';
      } else {
        slot = 'accessory';
        statType = ACCESSORY_SPD_CYCLE[idx % ACCESSORY_SPD_CYCLE.length];
      }
    }

    const tierValues = mon.isBoss
      ? ([
          Math.max(2, zoneGrade + 2),
          Math.max(5, zoneGrade * 2 + 4),
          Math.max(8, zoneGrade * 3 + 6),
        ] as [number, number, number])
      : getRegularTierValues(statType, zoneGrade);

    return {
      monsterId: mon.id,
      slot,
      rarity,
      statType,
      ...(statType === 'elem_pct' ? { element: mon.element } : {}),
      tierValues,
      title: `${mon.name} 카드`,
    };
  });
}

export const MONSTER_CARDS: MonsterCardData[] = buildMonsterCards(MONSTERS);

export const MONSTER_CARD_MAP: Record<string, MonsterCardData> = Object.fromEntries(
  MONSTER_CARDS.map((card) => [card.monsterId, card])
);

export function normalizeOwnedMonsterCards(raw: unknown): Record<string, number> {
  const clean: Record<string, number> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;
  const record = raw as Record<string, unknown>;
  for (const card of MONSTER_CARDS) {
    const val = record[card.monsterId];
    if (typeof val === 'number' && Number.isFinite(val) && val >= 1) {
      const count = Math.floor(val);
      if (count > 0) {
        clean[card.monsterId] = count;
      }
    }
  }
  return clean;
}

export function normalizeEquippedMonsterCards(
  raw: unknown
): Record<MonsterCardSlot, string | null> {
  const clean: Record<MonsterCardSlot, string | null> = {
    weapon: null,
    armor: null,
    accessory: null,
  };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;
  const record = raw as Record<string, unknown>;
  for (const slot of CARD_SLOTS) {
    const candidate = record[slot];
    if (typeof candidate === 'string' && Object.prototype.hasOwnProperty.call(MONSTER_CARD_MAP, candidate)) {
      const card = MONSTER_CARD_MAP[candidate];
      if (card.slot === slot) {
        clean[slot] = candidate;
      }
    }
  }
  return clean;
}

export function getMonsterCardStarTier(
  save: Pick<PlayerSaveState, 'ownedMonsterCards' | 'monsterKills'>,
  monsterId: string
): 0 | 1 | 2 | 3 {
  const copies = save.ownedMonsterCards?.[monsterId] ?? 0;
  if (copies >= CARD_STAR_THRESHOLDS[2]) return 3;
  if (copies >= CARD_STAR_THRESHOLDS[1]) return 2;
  if (copies >= CARD_STAR_THRESHOLDS[0]) return 1;

  // Codex Tier 2 pity guarantee: regular 50 kills / boss 3 kills unlocks 1-star card
  const mon = MONSTER_MAP[monsterId];
  if (mon && (save.monsterKills?.[monsterId] ?? 0) >= (mon.isBoss ? 3 : 50)) {
    return 1;
  }
  return 0;
}

export interface MonsterCardBonusSummary {
  equippedCount: number;
  matkPct: number;
  hpPct: number;
  defPct: number;
  spdFlat: number;
  elemPct: Record<ElementType, number>;
  reactionPct: number;
  bossDmgPct: number;
  critRatePct: number;
  critDmgPct: number;
  originChargePct: number;
}

export function computeMonsterCardBonuses(
  save: Pick<PlayerSaveState, 'ownedMonsterCards' | 'equippedMonsterCards' | 'monsterKills'>
): MonsterCardBonusSummary {
  const summary: MonsterCardBonusSummary = {
    equippedCount: 0,
    matkPct: 0,
    hpPct: 0,
    defPct: 0,
    spdFlat: 0,
    elemPct: { fire: 0, ice: 0, earth: 0, lightning: 0 },
    reactionPct: 0,
    bossDmgPct: 0,
    critRatePct: 0,
    critDmgPct: 0,
    originChargePct: 0,
  };

  const equipped = save.equippedMonsterCards;
  if (!equipped) return summary;

  for (const slot of CARD_SLOTS) {
    const monsterId = equipped[slot];
    if (!monsterId || !Object.prototype.hasOwnProperty.call(MONSTER_CARD_MAP, monsterId)) {
      continue;
    }
    const card = MONSTER_CARD_MAP[monsterId];
    if (card.slot !== slot) continue;

    const starTier = getMonsterCardStarTier(save, monsterId);
    if (starTier === 0) continue;

    const val = card.tierValues[starTier - 1];
    summary.equippedCount += 1;

    switch (card.statType) {
      case 'matk_pct':
        summary.matkPct += val;
        break;
      case 'hp_pct':
        summary.hpPct += val;
        break;
      case 'def_pct':
        summary.defPct += val;
        break;
      case 'spd_flat':
        summary.spdFlat += val;
        break;
      case 'elem_pct':
        if (card.element) {
          summary.elemPct[card.element] += val;
        }
        break;
      case 'reaction_pct':
        summary.reactionPct += val;
        break;
      case 'boss_dmg_pct':
        summary.bossDmgPct += val;
        break;
      case 'crit_rate_pct':
        summary.critRatePct += val;
        break;
      case 'crit_dmg_pct':
        summary.critDmgPct += val;
        break;
      case 'origin_charge_pct':
        summary.originChargePct += val;
        break;
    }
  }

  return summary;
}

export function formatMonsterCardStat(
  card: MonsterCardData,
  starTier: 1 | 2 | 3 = 1
): string {
  const safeIdx = Math.max(0, Math.min(2, starTier - 1));
  const val = card.tierValues[safeIdx];

  switch (card.statType) {
    case 'matk_pct':
      return `마력 +${val}%`;
    case 'hp_pct':
      return `최대 HP +${val}%`;
    case 'def_pct':
      return `방어력 +${val}%`;
    case 'spd_flat':
      return `행동속도 +${val}`;
    case 'elem_pct': {
      const elemMeta = ELEMENTS[card.element ?? 'fire'];
      return `${elemMeta.emoji} ${elemMeta.label} 피해 +${val}%`;
    }
    case 'reaction_pct':
      return `원소 반응 +${val}%`;
    case 'boss_dmg_pct':
      return `보스 피해 +${val}%`;
    case 'crit_rate_pct':
      return `치명타율 +${val}%`;
    case 'crit_dmg_pct':
      return `치명타 피해 +${val}%`;
    case 'origin_charge_pct':
      return `오리진 충전 +${val}%`;
  }
}

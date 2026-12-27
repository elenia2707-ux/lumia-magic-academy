import { MONSTER_MAP } from './monsters';
import type { BossPatternId, ElementType, PlayerSaveState } from '../types/game';

export const BOSS_RUSH_MAX_WAVE = 62;
export const BOSS_RUSH_MILESTONES = [5, 10, 15, 20, 25, 30, 36, 42, 50, 56, 62] as const;

export interface BossRushMilestoneBonus {
  gold: number;
  credits: number;
  scrolls: number;
  relicDust: number;
  starCrystals: number;
  guaranteedBossCardId: string;
}

export interface BossRushWaveConfig {
  wave: number;
  monsterId: string;
  zoneId: string;
  name: string;
  element: ElementType;
  sprite: string;
  artbook?: string;
  bossTitle?: string;
  bossPattern?: BossPatternId;
  hp: number;
  atk: number;
  def: number;
  spd: number;
  rewardGold: number;
  rewardCredits: number;
  rewardExp: number;
  rewardRelicDust: number;
  cardDropChance: number;
  milestoneBonus?: BossRushMilestoneBonus;
}

const BOSS_RUSH_ORDER: readonly string[] = [
  // Grade 1 & Early Academy (Waves 1..11)
  'boss_scarecrow_golem',              // Wave 1
  'boss_crystal_slime_king',           // Wave 2
  'boss_scarecrow_overcharged',        // Wave 3
  'boss_coral_archturtle',             // Wave 4
  'boss_vellum_gargoyle',              // Wave 5 (Milestone)
  'boss_windmill_scarecrow_baron',     // Wave 6 (v10.0)
  'boss_orchard_golden_treant',        // Wave 7 (v12.0)
  'boss_cult_veronica',                // Wave 8
  'boss_owl_guardian',                 // Wave 9
  'boss_grimoire_archon',              // Wave 10 (Milestone)
  'boss_frost_colossus',               // Wave 11
  // Grade 2 Finale & Mid-Academy (Waves 12..22)
  'boss_masked_raven',                 // Wave 12
  'boss_mandragora_queen',             // Wave 13
  'boss_rose_labyrinth_queen_alice',   // Wave 14 (v11.0)
  'boss_stained_glass_seraph_statue',  // Wave 15 (v12.0, Milestone)
  'boss_cult_lucian',                  // Wave 16
  'boss_aqueduct_hydradrake',          // Wave 17 (v10.0)
  'boss_shadow_inquisitor',            // Wave 18
  'boss_comet_drake_elder',            // Wave 19
  'boss_cult_gideon',                  // Wave 20 (Milestone)
  'boss_solar_chimera_sage',           // Wave 21
  'boss_chrono_hound_alpha',           // Wave 22
  // Grade 3 Finale & Pre-EX (Waves 23..26)
  'boss_archbishop_malakai',           // Wave 23
  'boss_clockwork_warden',             // Wave 24
  'boss_orrery_grand_mechanist',       // Wave 25 (v12.0, Milestone)
  'boss_astra_dragon',                 // Wave 26
  // EX Trials & Post-Grad Abyss (Waves 27..35)
  'boss_night_crow',                   // Wave 27
  'boss_abyss_vanguard_knight',        // Wave 28
  'boss_mirror_archmage',              // Wave 29
  'boss_marionette_queen',             // Wave 30 (Milestone)
  'boss_marsh_plague_alchemist',       // Wave 31 (v10.0)
  'boss_chronos_archivist',            // Wave 32
  'boss_dungeon_warden_cerberus',      // Wave 33 (v10.0)
  'boss_lumia_founder_echo',           // Wave 34
  'boss_void_eclipse_leviathan',       // Wave 35
  // Demon Citadel Inner Sanctum & Finale (Waves 36..41)
  'boss_hangar_magitek_colossus',      // Wave 36 (v10.0, Milestone)
  'boss_abyssal_glacier_wyrm',         // Wave 37
  'boss_sanctum_eclipse_twin_knights', // Wave 38 (v10.0)
  'boss_demon_archduke_balor',         // Wave 39
  'boss_demon_king_malleus',           // Wave 40
  'boss_treasury_avarice_archdemon',   // Wave 41 (v12.0)
  // Ch.7 Sky-Continent Aetheria & Star Sea Finale (Waves 42..50)
  'boss_aetheria_wind_harbor_archon',  // Wave 42 (v11.0, Milestone)
  'boss_aetheria_starfall_leviathan',  // Wave 43 (v11.0)
  'boss_aetheria_equinox_arbiter',     // Wave 44 (v11.0)
  'boss_aetheria_skywhale_monarch',    // Wave 45 (v11.0)
  'boss_aetheria_seraph_prime_luminas',// Wave 46 (v11.0)
  'boss_aurora_crystal_empress',       // Wave 47 (v12.0)
  'boss_starship_admiral_chrononaut',  // Wave 48 (v12.0)
  'boss_astral_forge_master_vulcan',   // Wave 49 (v12.0)
  'boss_genesis_eternity_ouroboros',   // Wave 50 (v12.0, Milestone)
  // Ch.8 Star-Sea Sanctum & Eternal Dawn Finale (Waves 51..56)
  'boss_starsea_beacon_keeper_pharos', // Wave 51 (v13.0)
  'boss_starsea_coral_siren_lorelei',  // Wave 52 (v13.0)
  'boss_starsea_chrono_sphinx_aion',   // Wave 53 (v13.0)
  'boss_starsea_nebula_twins_castor',  // Wave 54 (v13.0)
  'boss_starsea_ark_leviathan_tiamat', // Wave 55 (v13.0)
  'boss_starsea_dawn_creator_lumiere', // Wave 56 (v13.0, Milestone)
  // Ch.9 Fairy Realm Tir Na Nog Finale (Waves 57..62)
  'boss_tirnanog_ferryman_manannan',      // Wave 57 (v14.0)
  'boss_tirnanog_mushroom_king_oberon',        // Wave 58 (v14.0)
  'boss_tirnanog_teaparty_duchess_mab',     // Wave 59 (v14.0)
  'boss_tirnanog_autumn_chronicler_ogma',        // Wave 60 (v14.0)
  'boss_tirnanog_root_guardian_cernunnos',      // Wave 61 (v14.0)
  'boss_tirnanog_seasons_queen_titania', // Wave 62 (v14.0, Milestone)
];

const MILESTONE_BONUSES: Partial<Record<number, BossRushMilestoneBonus>> = {
  5: {
    gold: 5000,
    credits: 30,
    scrolls: 2,
    relicDust: 3,
    starCrystals: 1,
    guaranteedBossCardId: 'boss_vellum_gargoyle',
  },
  10: {
    gold: 18000,
    credits: 60,
    scrolls: 4,
    relicDust: 6,
    starCrystals: 3,
    guaranteedBossCardId: 'boss_frost_colossus',
  },
  15: {
    gold: 45000,
    credits: 100,
    scrolls: 6,
    relicDust: 10,
    starCrystals: 6,
    guaranteedBossCardId: 'boss_shadow_inquisitor',
  },
  20: {
    gold: 110000,
    credits: 150,
    scrolls: 10,
    relicDust: 18,
    starCrystals: 12,
    guaranteedBossCardId: 'boss_archbishop_malakai',
  },
  25: {
    gold: 240000,
    credits: 220,
    scrolls: 15,
    relicDust: 30,
    starCrystals: 20,
    guaranteedBossCardId: 'boss_mirror_archmage',
  },
  30: {
    gold: 380000,
    credits: 280,
    scrolls: 20,
    relicDust: 40,
    starCrystals: 28,
    guaranteedBossCardId: 'boss_lumia_founder_echo',
  },
  36: {
    gold: 600000,
    credits: 400,
    scrolls: 30,
    relicDust: 60,
    starCrystals: 42,
    guaranteedBossCardId: 'boss_demon_king_malleus',
  },
  42: {
    gold: 950000,
    credits: 600,
    scrolls: 40,
    relicDust: 90,
    starCrystals: 60,
    guaranteedBossCardId: 'boss_aetheria_seraph_prime_luminas',
  },
  50: {
    gold: 1450000,
    credits: 900,
    scrolls: 60,
    relicDust: 135,
    starCrystals: 90,
    guaranteedBossCardId: 'boss_genesis_eternity_ouroboros',
  },
  56: {
    gold: 2200000,
    credits: 1250,
    scrolls: 80,
    relicDust: 185,
    starCrystals: 125,
    guaranteedBossCardId: 'boss_starsea_dawn_creator_lumiere',
  },
  62: {
    gold: 3200000,
    credits: 1650,
    scrolls: 110,
    relicDust: 250,
    starCrystals: 170,
    guaranteedBossCardId: 'boss_tirnanog_seasons_queen_titania',
  },
};

function buildBossRushWaves(): BossRushWaveConfig[] {
  const waves: BossRushWaveConfig[] = [];
  let prevHp = 0;
  let prevAtk = 0;
  let prevDef = 0;
  let prevSpd = 0;
  let prevGold = 0;
  let prevExp = 0;

  for (let i = 0; i < BOSS_RUSH_ORDER.length; i += 1) {
    const wave = i + 1;
    const monsterId = BOSS_RUSH_ORDER[i];
    const monster = MONSTER_MAP[monsterId];
    if (!monster) {
      throw new Error(`Missing boss monster data for Boss Rush wave ${wave}: ${monsterId}`);
    }

    // Gentle wave polish (~1.00x at Wave 1 to ~1.058x at Wave 30) with monotonic step floors
    // so milestone placements remain faithful while difficulty progresses smoothly.
    const polish = 1 + (wave - 1) * 0.002;
    const hp =
      wave === 1
        ? Math.round(monster.baseHp)
        : Math.max(Math.round(monster.baseHp * polish), Math.round(prevHp * 1.05));
    const atk =
      wave === 1
        ? Math.round(monster.baseAtk)
        : Math.max(
            Math.round(monster.baseAtk * polish),
            prevAtk + Math.max(4, Math.round(prevAtk * 0.02))
          );
    const def =
      wave === 1
        ? Math.round(monster.baseDef)
        : Math.max(
            Math.round(monster.baseDef * polish),
            prevDef + Math.max(2, Math.round(prevDef * 0.015))
          );
    const spd = wave === 1 ? Math.round(monster.baseSpd) : Math.max(Math.round(monster.baseSpd), prevSpd);

    const rewardGold =
      wave === 1
        ? Math.round(monster.goldReward)
        : Math.max(Math.round(monster.goldReward * (1 + (wave - 1) * 0.006)), prevGold + 120);
    const rewardExp =
      wave === 1
        ? Math.round(monster.expReward)
        : Math.max(Math.round(monster.expReward * (1 + (wave - 1) * 0.006)), prevExp + 100);
    const rewardCredits = 10 + wave * 4;
    const rewardRelicDust = wave >= 20 ? Math.floor((wave - 16) / 2) + 2 : wave >= 10 ? 2 : 1;
    const cardDropChance = Number((0.18 + ((wave - 1) / (BOSS_RUSH_MAX_WAVE - 1)) * 0.37).toFixed(2));

    prevHp = hp;
    prevAtk = atk;
    prevDef = def;
    prevSpd = spd;
    prevGold = rewardGold;
    prevExp = rewardExp;

    waves.push({
      wave,
      monsterId: monster.id,
      zoneId: monster.zoneId,
      name: monster.name,
      element: monster.element,
      sprite: monster.sprite,
      artbook: monster.artbook,
      bossTitle: monster.bossTitle,
      bossPattern: monster.bossPattern,
      hp,
      atk,
      def,
      spd,
      rewardGold,
      rewardCredits,
      rewardExp,
      rewardRelicDust,
      cardDropChance,
      milestoneBonus: MILESTONE_BONUSES[wave],
    });
  }

  return waves;
}

export const BOSS_RUSH_WAVES: BossRushWaveConfig[] = buildBossRushWaves();

export function getBossRushWaveConfig(wave: number): BossRushWaveConfig {
  const safeWave = Number.isFinite(wave) ? Math.floor(wave) : 1;
  const clamped = Math.max(1, Math.min(BOSS_RUSH_MAX_WAVE, safeWave));
  return BOSS_RUSH_WAVES[clamped - 1];
}

export function isBossRushUnlocked(
  save: Pick<PlayerSaveState, 'grade' | 'completedStories'>
): boolean {
  return save.grade >= 2 || save.completedStories.includes('ep_1_5');
}

export function getBossRushCheckpoints(bestWave: number): number[] {
  const cleanBest = Math.max(0, Math.min(BOSS_RUSH_MAX_WAVE, Math.floor(bestWave)));
  const set = new Set<number>([1]);
  for (let w = 6; w <= BOSS_RUSH_MAX_WAVE; w += 5) {
    if (cleanBest >= w - 1) set.add(w);
  }
  set.add(Math.min(BOSS_RUSH_MAX_WAVE, cleanBest + 1));
  return Array.from(set).sort((a, b) => a - b);
}

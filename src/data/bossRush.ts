import { MONSTER_MAP } from './monsters';
import type { BossPatternId, ElementType, PlayerSaveState } from '../types/game';

export const BOSS_RUSH_MAX_WAVE = 42;
export const BOSS_RUSH_MILESTONES = [5, 10, 15, 20, 25, 30, 36, 42] as const;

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
  // Grade 1 & Early Academy (Waves 1..10)
  'boss_scarecrow_golem',              // Wave 1
  'boss_crystal_slime_king',           // Wave 2
  'boss_scarecrow_overcharged',        // Wave 3
  'boss_coral_archturtle',             // Wave 4
  'boss_vellum_gargoyle',              // Wave 5 (Milestone)
  'boss_windmill_scarecrow_baron',     // Wave 6 (v10.0)
  'boss_cult_veronica',                // Wave 7
  'boss_owl_guardian',                 // Wave 8
  'boss_grimoire_archon',              // Wave 9
  'boss_frost_colossus',               // Wave 10 (Milestone)
  // Grade 2 Finale & Mid-Academy (Waves 11..20)
  'boss_masked_raven',                 // Wave 11
  'boss_mandragora_queen',             // Wave 12
  'boss_rose_labyrinth_queen_alice',   // Wave 13 (v11.0)
  'boss_cult_lucian',                  // Wave 14
  'boss_aqueduct_hydradrake',          // Wave 15 (v10.0, Milestone)
  'boss_shadow_inquisitor',            // Wave 16
  'boss_comet_drake_elder',            // Wave 17
  'boss_cult_gideon',                  // Wave 18
  'boss_solar_chimera_sage',           // Wave 19
  'boss_chrono_hound_alpha',           // Wave 20 (Milestone)
  // Grade 3 Finale & Pre-EX (Waves 21..23)
  'boss_archbishop_malakai',           // Wave 21
  'boss_clockwork_warden',             // Wave 22
  'boss_astra_dragon',                 // Wave 23
  // EX Trials & Post-Grad Abyss (Waves 24..32)
  'boss_night_crow',                   // Wave 24
  'boss_abyss_vanguard_knight',        // Wave 25 (Milestone)
  'boss_mirror_archmage',              // Wave 26
  'boss_marionette_queen',             // Wave 27
  'boss_marsh_plague_alchemist',       // Wave 28 (v10.0)
  'boss_chronos_archivist',            // Wave 29
  'boss_dungeon_warden_cerberus',      // Wave 30 (v10.0, Milestone)
  'boss_lumia_founder_echo',           // Wave 31
  'boss_void_eclipse_leviathan',       // Wave 32
  // Demon Citadel Inner Sanctum & Finale (Waves 33..37)
  'boss_hangar_magitek_colossus',      // Wave 33 (v10.0)
  'boss_abyssal_glacier_wyrm',         // Wave 34
  'boss_sanctum_eclipse_twin_knights', // Wave 35 (v10.0)
  'boss_demon_archduke_balor',         // Wave 36 (Milestone)
  'boss_demon_king_malleus',           // Wave 37
  // Ch.7 Sky-Continent Aetheria (Waves 38..42)
  'boss_aetheria_wind_harbor_archon',  // Wave 38 (v11.0)
  'boss_aetheria_starfall_leviathan',  // Wave 39 (v11.0)
  'boss_aetheria_equinox_arbiter',     // Wave 40 (v11.0)
  'boss_aetheria_skywhale_monarch',    // Wave 41 (v11.0)
  'boss_aetheria_seraph_prime_luminas',// Wave 42 (v11.0, Milestone)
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

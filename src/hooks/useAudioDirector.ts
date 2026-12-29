import { useEffect, useState } from 'react';
import { ZONE_MAP } from '../data/monsters';
import { soundEngine, type BgmTheme, type SoundPrefs } from '../engine/sound';
import type { BattleState } from '../types/game';

export type AudioThemeBattleInput = Pick<
  BattleState,
  'mode' | 'zoneId' | 'towerFloor' | 'bossRushWave'
> & {
  towerTrial?: Pick<NonNullable<BattleState['towerTrial']>, 'id'>;
  enemy: Pick<BattleState['enemy'], 'bossPattern'>;
};

const CH5_ASTRAL_BOSSES = new Set([
  'chronos_archivist',
  'eclipse_leviathan',
  'founder_echo',
  'glacier_wyrm',
]);

const DEMON_REALM_ZONES = new Set([
  'demon_obsidian_frontier',
  'demon_lava_forge',
  'demon_eclipse_barracks',
  'demon_crimson_briar_marsh',
  'demon_beast_dungeon',
  'demon_magitek_hangar',
  'demon_shattered_skybridge',
  'demon_ashen_catacombs',
]);

const FAIRY_GARDEN_ZONES = new Set([
  'coral_beach_cove',
  'fairy_herb_pond',
  'windmill_clover_meadow',
  'clover_honey_orchard',
  'sky_floating_garden',
]);

const ABYSS_ZONES = new Set([
  'astral_abyss_archive',
  'temporal_rift_corridor',
]);

const AETHERIA_SKY_ZONES = new Set([
  'aetheria_rainbow_cloud_dock',
  'aetheria_windsong_plateau',
  'aetheria_inverted_starfall',
  'aetheria_jade_sky_library',
  'aetheria_equinox_scale_temple',
  'aetheria_skywhale_nebula_sea',
  'aetheria_prism_aurora_ridge',
  'aetheria_sunken_starship_ruins',
  'aetheria_chronos_garden',
]);

const AETHERIA_EMPYREAN_ZONES = new Set([
  'aetheria_empyrean_crown_sanctum',
  'aetheria_astral_forge_sanctum',
  'aetheria_genesis_star_sea',
]);

const AETHERIA_EMPYREAN_BOSSES = new Set([
  'seraph_luminas',
  'equinox_astraea',
  'skywhale_okeanos',
  'forge_vulcan',
  'eternity_ouroboros',
]);

const STARSEA_VOYAGE_ZONES = new Set([
  'starsea_lighthouse_pier',
  'starsea_meteor_atoll',
  'starsea_zero_gravity_ruins',
  'starsea_nebula_mirror_hall',
]);

const ETERNAL_DAWN_ZONES = new Set([
  'starsea_primordial_ark_deck',
  'starsea_eternal_dawn_throne',
]);

const STARSEA_VOYAGE_BOSSES = new Set([
  'pharos_keeper',
  'siren_lorelei',
  'sphinx_aion',
]);

const ETERNAL_DAWN_BOSSES = new Set([
  'nebula_castor',
  'ark_tiamat',
  'dawn_lumiere',
]);

const TIRNANOG_FAE_ZONES = new Set([
  'tirnanog_silver_ferry',
  'tirnanog_giant_mushroom_wood',
  'tirnanog_fairy_tea_pavilion',
  'tirnanog_autumn_archive',
  'tirnanog_worldtree_root_shrine',
]);

const TIRNANOG_FAE_BOSSES = new Set([
  'manannan_ferry',
  'oberon_spore',
  'duchess_mab',
  'ogma_chronicler',
  'cernunnos_root',
]);

export function resolveAutoBgmTheme(battle: AudioThemeBattleInput): BgmTheme {
  const bossPattern = battle.enemy.bossPattern;
  const isCh5AstralBoss = Boolean(bossPattern && CH5_ASTRAL_BOSSES.has(bossPattern));
  const isEmpyreanBoss = Boolean(bossPattern && AETHERIA_EMPYREAN_BOSSES.has(bossPattern));
  const isStarseaVoyageBoss = Boolean(bossPattern && STARSEA_VOYAGE_BOSSES.has(bossPattern));
  const isEternalDawnBoss = Boolean(bossPattern && ETERNAL_DAWN_BOSSES.has(bossPattern));
  const isTirnanogFaeBoss = Boolean(bossPattern && TIRNANOG_FAE_BOSSES.has(bossPattern));

  if (
    battle.zoneId === 'tirnanog_four_seasons_throne' ||
    bossPattern === 'queen_titania' ||
    (battle.mode === 'boss_rush' && (battle.bossRushWave ?? 0) >= 62)
  ) {
    return 'four_seasons_crown';
  }

  if (
    TIRNANOG_FAE_ZONES.has(battle.zoneId) ||
    isTirnanogFaeBoss ||
    (battle.mode === 'boss_rush' && (battle.bossRushWave ?? 0) >= 57 && (battle.bossRushWave ?? 0) <= 61)
  ) {
    return 'tirnanog_fae_waltz';
  }

  if (
    ETERNAL_DAWN_ZONES.has(battle.zoneId) ||
    isEternalDawnBoss ||
    (battle.mode === 'boss_rush' && (battle.bossRushWave ?? 0) >= 54)
  ) {
    return 'eternal_dawn_finale';
  }

  if (
    isStarseaVoyageBoss ||
    (battle.mode === 'boss_rush' && (battle.bossRushWave ?? 0) >= 51 && (battle.bossRushWave ?? 0) <= 53)
  ) {
    return 'starsea_voyage';
  }

  if (
    AETHERIA_EMPYREAN_ZONES.has(battle.zoneId) ||
    isEmpyreanBoss ||
    (battle.mode === 'boss_rush' && (battle.bossRushWave ?? 0) >= 45)
  ) {
    return 'empyrean_seraph';
  }

  if (
    bossPattern === 'zephyros_archon' ||
    bossPattern === 'starfall_celestia' ||
    bossPattern === 'aurora_borealis' ||
    bossPattern === 'admiral_nautilus' ||
    (battle.mode === 'boss_rush' && (battle.bossRushWave ?? 0) >= 42)
  ) {
    return 'aetheria_sky';
  }

  if (
    battle.zoneId === 'demon_king_citadel' ||
    battle.zoneId === 'demon_inner_sanctum_hall' ||
    battle.zoneId === 'demon_eclipse_treasury' ||
    bossPattern === 'demon_king_malleus' ||
    bossPattern === 'archduke_balor' ||
    bossPattern === 'eclipse_twins' ||
    bossPattern === 'treasury_mammon' ||
    ((battle.mode === 'exam' || battle.mode === 'mock') &&
      bossPattern === 'archbishop_malakai' &&
      battle.zoneId === 'demon_king_citadel') ||
    (battle.mode === 'boss_rush' && (battle.bossRushWave ?? 0) >= 38)
  ) {
    return 'malleus_finale';
  }

  if (battle.mode === 'tower') {
    const floor = battle.towerFloor ?? 1;
    const isGrandAltarBoss =
      battle.towerTrial?.id === 'trial_astral_sanctuary' ||
      isCh5AstralBoss ||
      (floor >= 65 && floor % 5 === 0);
    return isGrandAltarBoss ? 'genesis' : 'tower_trial';
  }

  if (battle.mode === 'exam' || battle.mode === 'mock' || battle.mode === 'boss_rush') {
    if (isCh5AstralBoss) return 'genesis';
    if (bossPattern === 'astra_dragon') return 'astra';
    return 'boss';
  }

  if (battle.zoneId === 'genesis_constellation_altar' || isCh5AstralBoss) {
    return 'genesis';
  }

  if (STARSEA_VOYAGE_ZONES.has(battle.zoneId)) {
    return 'starsea_voyage';
  }

  if (AETHERIA_SKY_ZONES.has(battle.zoneId)) {
    return 'aetheria_sky';
  }

  if (DEMON_REALM_ZONES.has(battle.zoneId)) {
    return 'demon_realm';
  }

  if (battle.mode === 'farm' && FAIRY_GARDEN_ZONES.has(battle.zoneId)) {
    return 'fairy_garden';
  }

  if (ABYSS_ZONES.has(battle.zoneId)) {
    return 'abyss';
  }

  const zoneGrade = ZONE_MAP[battle.zoneId]?.grade ?? 1;
  if (zoneGrade >= 3) return 'astra';
  if (zoneGrade >= 2) return 'dungeon';
  return 'campus';
}

export function useAudioDirector(battle: BattleState): SoundPrefs {
  const [soundPrefs, setSoundPrefs] = useState<SoundPrefs>(() => soundEngine.getPrefs());

  // Keep persistent gesture & foreground-return listeners so booting muted never hijacks external audio,
  // and unmuting later or returning from an iOS interruption resumes cleanly.
  useEffect(() => {
    const unsub = soundEngine.subscribe(setSoundPrefs);
    const handleGestureUnlock = () => {
      if (soundEngine.isEffectivelyMuted()) return;
      soundEngine.unlock();
    };
    const handleForegroundResume = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (soundEngine.isEffectivelyMuted()) return;
      soundEngine.resumeIfActive();
    };
    window.addEventListener('pointerdown', handleGestureUnlock, { passive: true });
    window.addEventListener('touchstart', handleGestureUnlock, { passive: true });
    window.addEventListener('keydown', handleGestureUnlock, { passive: true });
    window.addEventListener('focus', handleForegroundResume);
    window.addEventListener('pageshow', handleForegroundResume);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleForegroundResume);
    }
    return () => {
      unsub();
      window.removeEventListener('pointerdown', handleGestureUnlock);
      window.removeEventListener('touchstart', handleGestureUnlock);
      window.removeEventListener('keydown', handleGestureUnlock);
      window.removeEventListener('focus', handleForegroundResume);
      window.removeEventListener('pageshow', handleForegroundResume);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleForegroundResume);
      }
    };
  }, []);

  const bossPattern = battle.enemy.bossPattern;
  const trialId = battle.towerTrial?.id;

  // Dynamic 14-track BGM theme switching
  useEffect(() => {
    soundEngine.setTheme(
      resolveAutoBgmTheme({
        mode: battle.mode,
        zoneId: battle.zoneId,
        towerFloor: battle.towerFloor,
        towerTrial: trialId ? { id: trialId } : undefined,
        bossRushWave: battle.bossRushWave,
        enemy: { bossPattern },
      })
    );
  }, [
    battle.mode,
    battle.zoneId,
    battle.towerFloor,
    battle.bossRushWave,
    trialId,
    bossPattern,
  ]);

  return soundPrefs;
}

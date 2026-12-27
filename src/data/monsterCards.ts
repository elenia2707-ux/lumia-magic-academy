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

// Explicit v10.0 overrides for all 34 new monsters & bosses (+12 weapon / +10 armor / +12 accessory)
// -> Final MONSTER_CARDS.length === 150 with exact { weapon: 52, armor: 50, accessory: 48 }
const NEW_V10_CARD_OVERRIDES: Record<string, BossCardOverride> = {
  // Weapon (+12: 10 regular + 2 bosses)
  mon_butter_wool_lamb: { slot: 'weapon', statType: 'elem_pct', tierValues: [1, 2, 3] },
  mon_aqueduct_salamander: { slot: 'weapon', statType: 'elem_pct', tierValues: [2, 4, 6] },
  mon_sheet_music_phantom: { slot: 'weapon', statType: 'matk_pct', tierValues: [3, 5, 8] },
  mon_weathervane_griffin: { slot: 'weapon', statType: 'crit_dmg_pct', tierValues: [4, 7, 11] },
  mon_marsh_lantern_imp: { slot: 'weapon', statType: 'elem_pct', tierValues: [3, 6, 9] },
  mon_shadow_warg_rider: { slot: 'weapon', statType: 'crit_dmg_pct', tierValues: [5, 9, 14] },
  mon_clockwork_bomb_automaton: { slot: 'weapon', statType: 'elem_pct', tierValues: [3, 6, 9] },
  mon_dark_wyvern_knight: { slot: 'weapon', statType: 'matk_pct', tierValues: [3, 6, 9] },
  mon_crimson_guard_battlemage: { slot: 'weapon', statType: 'matk_pct', tierValues: [3, 6, 9] },
  mon_black_lightning_dragoon: { slot: 'weapon', statType: 'crit_dmg_pct', tierValues: [5, 9, 14] },
  boss_hangar_magitek_colossus: { slot: 'weapon', statType: 'crit_dmg_pct', tierValues: [6, 11, 17] },
  boss_sanctum_eclipse_twin_knights: { slot: 'weapon', statType: 'matk_pct', tierValues: [6, 11, 17] },

  // Armor (+10: 8 regular + 2 bosses)
  mon_milk_bottle_pixie: { slot: 'armor', statType: 'hp_pct', tierValues: [1, 2, 3] },
  mon_carrot_mole: { slot: 'armor', statType: 'def_pct', tierValues: [1, 2, 3] },
  mon_moss_key_turtle: { slot: 'armor', statType: 'def_pct', tierValues: [2, 4, 6] },
  mon_bronze_valve_golem: { slot: 'armor', statType: 'hp_pct', tierValues: [2, 4, 6] },
  mon_belltower_chime_gargoyle: { slot: 'armor', statType: 'def_pct', tierValues: [3, 5, 8] },
  mon_thorn_helm_shroom: { slot: 'armor', statType: 'hp_pct', tierValues: [3, 6, 9] },
  mon_chained_cyclops_grunt: { slot: 'armor', statType: 'hp_pct', tierValues: [3, 6, 9] },
  mon_magitek_siege_golem: { slot: 'armor', statType: 'def_pct', tierValues: [3, 6, 9] },
  boss_windmill_scarecrow_baron: { slot: 'armor', statType: 'def_pct', tierValues: [3, 6, 10] },
  boss_aqueduct_hydradrake: { slot: 'armor', statType: 'hp_pct', tierValues: [4, 8, 12] },

  // Accessory (+12: 10 regular + 2 bosses)
  mon_wheat_sparrow: { slot: 'accessory', statType: 'spd_flat', tierValues: [1, 2, 3] },
  mon_waterdrop_harp_wisp: { slot: 'accessory', statType: 'origin_charge_pct', tierValues: [2, 4, 6] },
  mon_starwind_ferret: { slot: 'accessory', statType: 'spd_flat', tierValues: [3, 6, 9] },
  mon_demon_blowgun_frog: { slot: 'accessory', statType: 'reaction_pct', tierValues: [3, 6, 9] },
  mon_jailer_key_goblin: { slot: 'accessory', statType: 'crit_rate_pct', tierValues: [2, 5, 7] },
  mon_obsidian_crossbow_skeleton: { slot: 'accessory', statType: 'spd_flat', tierValues: [4, 7, 11] },
  mon_eclipse_harpy_lancer: { slot: 'accessory', statType: 'spd_flat', tierValues: [4, 7, 11] },
  mon_void_prism_watcher: { slot: 'accessory', statType: 'origin_charge_pct', tierValues: [3, 6, 9] },
  mon_gale_phantom_halberdier: { slot: 'accessory', statType: 'boss_dmg_pct', tierValues: [3, 6, 9] },
  mon_frost_executioner_armor: { slot: 'accessory', statType: 'boss_dmg_pct', tierValues: [3, 6, 9] },
  boss_marsh_plague_alchemist: { slot: 'accessory', statType: 'reaction_pct', tierValues: [5, 9, 14] },
  boss_dungeon_warden_cerberus: { slot: 'accessory', statType: 'crit_rate_pct', tierValues: [3, 6, 10] },
};

// Explicit v11.0 overrides for all 36 new monsters & bosses (+12 weapon / +12 armor / +12 accessory)
// -> Final MONSTER_CARDS.length === 186 with exact { weapon: 64, armor: 62, accessory: 60 }
const NEW_V11_CARD_OVERRIDES: Record<string, BossCardOverride> = {
  // Weapon (+12: 10 regular + 2 bosses)
  mon_willow_firefly_fox: { slot: 'weapon', statType: 'elem_pct', tierValues: [1, 2, 3] },
  mon_rose_teapot_hedgehog: { slot: 'weapon', statType: 'elem_pct', tierValues: [2, 4, 6] },
  mon_nebula_morpho_pixie: { slot: 'weapon', statType: 'crit_dmg_pct', tierValues: [4, 7, 11] },
  mon_cloud_skiff_sailor: { slot: 'weapon', statType: 'elem_pct', tierValues: [4, 7, 11] },
  mon_sunflower_harp_dryad: { slot: 'weapon', statType: 'matk_pct', tierValues: [4, 7, 11] },
  mon_astral_koi_spirit: { slot: 'weapon', statType: 'elem_pct', tierValues: [4, 7, 11] },
  mon_celestial_quill_cherub: { slot: 'weapon', statType: 'matk_pct', tierValues: [4, 7, 11] },
  mon_sunwheel_valkyrie_spear: { slot: 'weapon', statType: 'crit_dmg_pct', tierValues: [6, 10, 16] },
  mon_empyrean_lyre_seraph: { slot: 'weapon', statType: 'matk_pct', tierValues: [4, 8, 12] },
  mon_zodiac_diamond_archon: { slot: 'weapon', statType: 'elem_pct', tierValues: [4, 8, 12] },
  boss_aetheria_wind_harbor_archon: { slot: 'weapon', statType: 'crit_dmg_pct', tierValues: [7, 13, 20] },
  boss_aetheria_seraph_prime_luminas: { slot: 'weapon', statType: 'matk_pct', tierValues: [7, 13, 21] },

  // Armor (+12: 10 regular + 2 bosses)
  mon_acorn_boat_sprite: { slot: 'armor', statType: 'def_pct', tierValues: [1, 2, 3] },
  mon_topiary_moss_cub: { slot: 'armor', statType: 'hp_pct', tierValues: [2, 4, 6] },
  mon_starlight_glass_fawn: { slot: 'armor', statType: 'def_pct', tierValues: [3, 6, 9] },
  mon_sky_anchor_automaton: { slot: 'armor', statType: 'def_pct', tierValues: [4, 7, 11] },
  mon_zephyr_stone_ram: { slot: 'armor', statType: 'hp_pct', tierValues: [4, 7, 11] },
  mon_cascade_mirror_crab: { slot: 'armor', statType: 'def_pct', tierValues: [4, 7, 11] },
  mon_alabaster_codex_sentinel: { slot: 'armor', statType: 'def_pct', tierValues: [4, 7, 11] },
  mon_moonmirror_aegis_knight: { slot: 'armor', statType: 'hp_pct', tierValues: [4, 7, 11] },
  mon_golden_scale_sphinx: { slot: 'armor', statType: 'def_pct', tierValues: [4, 8, 12] },
  mon_aurora_shell_titan: { slot: 'armor', statType: 'hp_pct', tierValues: [4, 8, 12] },
  boss_aetheria_equinox_arbiter: { slot: 'armor', statType: 'def_pct', tierValues: [6, 12, 19] },
  boss_aetheria_skywhale_monarch: { slot: 'armor', statType: 'hp_pct', tierValues: [7, 13, 20] },

  // Accessory (+12: 10 regular + 2 bosses)
  mon_lotus_frog_bard: { slot: 'accessory', statType: 'spd_flat', tierValues: [1, 2, 3] },
  mon_trump_card_rabbit: { slot: 'accessory', statType: 'spd_flat', tierValues: [2, 4, 6] },
  mon_moon_crystal_swan: { slot: 'accessory', statType: 'origin_charge_pct', tierValues: [2, 4, 6] },
  mon_rainbow_prism_jelly: { slot: 'accessory', statType: 'reaction_pct', tierValues: [4, 7, 11] },
  mon_windfeather_pegasus: { slot: 'accessory', statType: 'spd_flat', tierValues: [5, 8, 12] },
  mon_starfall_undine: { slot: 'accessory', statType: 'origin_charge_pct', tierValues: [4, 7, 11] },
  mon_jade_scroll_owl: { slot: 'accessory', statType: 'boss_dmg_pct', tierValues: [4, 7, 11] },
  mon_nebula_manta_rider: { slot: 'accessory', statType: 'spd_flat', tierValues: [5, 9, 13] },
  mon_starcoral_seahorse: { slot: 'accessory', statType: 'crit_rate_pct', tierValues: [3, 6, 8] },
  mon_chrono_halo_paladin: { slot: 'accessory', statType: 'origin_charge_pct', tierValues: [4, 8, 12] },
  boss_rose_labyrinth_queen_alice: { slot: 'accessory', statType: 'reaction_pct', tierValues: [4, 8, 12] },
  boss_aetheria_starfall_leviathan: { slot: 'accessory', statType: 'origin_charge_pct', tierValues: [6, 11, 17] },
};

// Explicit v12.0 overrides for all 38 new monsters & bosses (+13 weapon / +13 armor / +12 accessory)
// -> Final MONSTER_CARDS.length === 224 with exact { weapon: 77, armor: 75, accessory: 72 }
const NEW_V12_CARD_OVERRIDES: Record<string, BossCardOverride> = {
  // Weapon (+13: 10 regular + 3 bosses)
  mon_orchard_pie_squirrel: { slot: 'weapon', statType: 'elem_pct', tierValues: [1, 2, 3] },
  mon_stained_glass_butterfly: { slot: 'weapon', statType: 'crit_dmg_pct', tierValues: [3, 6, 9] },
  mon_orrery_planet_wisp: { slot: 'weapon', statType: 'matk_pct', tierValues: [3, 5, 8] },
  mon_cursed_urn_wraith: { slot: 'weapon', statType: 'elem_pct', tierValues: [3, 6, 9] },
  mon_crimson_crown_mimic: { slot: 'weapon', statType: 'crit_dmg_pct', tierValues: [5, 9, 14] },
  mon_polar_star_lynx: { slot: 'weapon', statType: 'crit_dmg_pct', tierValues: [6, 11, 17] },
  mon_aether_sail_phantom: { slot: 'weapon', statType: 'elem_pct', tierValues: [4, 8, 12] },
  mon_four_season_fox: { slot: 'weapon', statType: 'matk_pct', tierValues: [4, 8, 12] },
  mon_starfire_bellows_salamander: { slot: 'weapon', statType: 'elem_pct', tierValues: [5, 9, 13] },
  mon_constellation_swan_knight: { slot: 'weapon', statType: 'matk_pct', tierValues: [5, 9, 14] },
  boss_treasury_avarice_archdemon: { slot: 'weapon', statType: 'crit_dmg_pct', tierValues: [7, 13, 20] },
  boss_astral_forge_master_vulcan: { slot: 'weapon', statType: 'elem_pct', tierValues: [8, 14, 21] },
  boss_genesis_eternity_ouroboros: { slot: 'weapon', statType: 'matk_pct', tierValues: [8, 15, 24] },

  // Armor (+13: 10 regular + 3 bosses)
  mon_apple_basket_hedgehog: { slot: 'armor', statType: 'def_pct', tierValues: [1, 2, 3] },
  mon_velvet_cushion_mimic: { slot: 'armor', statType: 'hp_pct', tierValues: [2, 4, 6] },
  mon_meteorite_rune_turtle: { slot: 'armor', statType: 'def_pct', tierValues: [3, 5, 8] },
  mon_bone_shield_legionnaire: { slot: 'armor', statType: 'def_pct', tierValues: [3, 6, 9] },
  mon_gold_coin_golem: { slot: 'armor', statType: 'hp_pct', tierValues: [3, 6, 9] },
  mon_aurora_antler_stag: { slot: 'armor', statType: 'def_pct', tierValues: [4, 8, 12] },
  mon_glacier_bell_penguin: { slot: 'armor', statType: 'hp_pct', tierValues: [4, 8, 12] },
  mon_cloud_barnacle_golem: { slot: 'armor', statType: 'def_pct', tierValues: [4, 8, 12] },
  mon_hourglass_snail_knight: { slot: 'armor', statType: 'hp_pct', tierValues: [5, 9, 13] },
  mon_genesis_monolith_titan: { slot: 'armor', statType: 'def_pct', tierValues: [5, 9, 14] },
  boss_orchard_golden_treant: { slot: 'armor', statType: 'hp_pct', tierValues: [3, 6, 10] },
  boss_orrery_grand_mechanist: { slot: 'armor', statType: 'def_pct', tierValues: [5, 10, 16] },
  boss_aurora_crystal_empress: { slot: 'armor', statType: 'hp_pct', tierValues: [7, 13, 21] },

  // Accessory (+12: 10 regular + 2 bosses)
  mon_cider_bubble_slime: { slot: 'accessory', statType: 'spd_flat', tierValues: [1, 2, 3] },
  mon_choir_bell_cherub: { slot: 'accessory', statType: 'origin_charge_pct', tierValues: [2, 4, 6] },
  mon_brass_telescope_owl: { slot: 'accessory', statType: 'crit_rate_pct', tierValues: [2, 4, 6] },
  mon_catacomb_lantern_ghoul: { slot: 'accessory', statType: 'reaction_pct', tierValues: [3, 6, 9] },
  mon_cursed_halberd_phantom: { slot: 'accessory', statType: 'boss_dmg_pct', tierValues: [3, 6, 9] },
  mon_starship_compass_automaton: { slot: 'accessory', statType: 'spd_flat', tierValues: [5, 9, 13] },
  mon_clockflower_fairy: { slot: 'accessory', statType: 'origin_charge_pct', tierValues: [4, 8, 12] },
  mon_mythril_hammer_cherub: { slot: 'accessory', statType: 'crit_rate_pct', tierValues: [3, 6, 9] },
  mon_solar_ingot_sentinel: { slot: 'accessory', statType: 'boss_dmg_pct', tierValues: [4, 8, 12] },
  mon_starsea_jelly_seraph: { slot: 'accessory', statType: 'origin_charge_pct', tierValues: [5, 9, 14] },
  boss_stained_glass_seraph_statue: { slot: 'accessory', statType: 'reaction_pct', tierValues: [4, 8, 13] },
  boss_starship_admiral_chrononaut: { slot: 'accessory', statType: 'origin_charge_pct', tierValues: [6, 12, 18] },
};

// Explicit v14.0 overrides for all 28 new monsters & bosses (+9 weapon / +9 armor / +10 accessory)
// -> Final MONSTER_CARDS.length === 278 with exact { weapon: 95, armor: 92, accessory: 91 }
const NEW_V14_CARD_OVERRIDES: Record<string, BossCardOverride> = {
  // Weapon (+9: 7 regular + 2 bosses)
  mon_cherry_petal_bunny: { slot: 'weapon', statType: 'elem_pct', tierValues: [1, 2, 3] },
  mon_iceflower_otter_mage: { slot: 'weapon', statType: 'elem_pct', tierValues: [2, 4, 6] },
  mon_windmill_breeze_sylph: { slot: 'weapon', statType: 'crit_dmg_pct', tierValues: [4, 7, 11] },
  mon_chalice_crimson_templar: { slot: 'weapon', statType: 'matk_pct', tierValues: [3, 6, 9] },
  mon_reed_harp_pixie: { slot: 'weapon', statType: 'crit_dmg_pct', tierValues: [6, 10, 16] },
  mon_teacup_sugar_fairy: { slot: 'weapon', statType: 'elem_pct', tierValues: [5, 9, 13] },
  mon_four_season_archpixie: { slot: 'weapon', statType: 'matk_pct', tierValues: [5, 9, 14] },
  boss_tirnanog_teaparty_duchess_mab: { slot: 'weapon', statType: 'crit_dmg_pct', tierValues: [9, 16, 25] },
  boss_tirnanog_seasons_queen_titania: { slot: 'weapon', statType: 'matk_pct', tierValues: [10, 18, 28] },

  // Armor (+9: 7 regular + 2 bosses)
  mon_frost_waterfall_nixie: { slot: 'armor', statType: 'def_pct', tierValues: [2, 4, 6] },
  mon_wheat_harvest_mouse: { slot: 'armor', statType: 'hp_pct', tierValues: [3, 5, 8] },
  mon_silver_ferry_kelpie: { slot: 'armor', statType: 'def_pct', tierValues: [5, 9, 14] },
  mon_truffle_boar_knight: { slot: 'armor', statType: 'hp_pct', tierValues: [5, 9, 14] },
  mon_macaron_mirror_mimic: { slot: 'armor', statType: 'def_pct', tierValues: [5, 9, 14] },
  mon_root_emerald_stag: { slot: 'armor', statType: 'hp_pct', tierValues: [6, 10, 15] },
  mon_worldtree_sap_treant: { slot: 'armor', statType: 'def_pct', tierValues: [6, 10, 15] },
  boss_tirnanog_mushroom_king_oberon: { slot: 'armor', statType: 'hp_pct', tierValues: [8, 15, 23] },
  boss_tirnanog_root_guardian_cernunnos: { slot: 'armor', statType: 'def_pct', tierValues: [9, 16, 25] },

  // Accessory (+10: 8 regular + 2 bosses)
  mon_spring_bell_sparrow: { slot: 'accessory', statType: 'spd_flat', tierValues: [1, 2, 3] },
  mon_obsidian_organ_phantom: { slot: 'accessory', statType: 'origin_charge_pct', tierValues: [3, 6, 9] },
  mon_mist_lantern_swan: { slot: 'accessory', statType: 'origin_charge_pct', tierValues: [5, 9, 14] },
  mon_glowcap_spore_druid: { slot: 'accessory', statType: 'reaction_pct', tierValues: [5, 9, 14] },
  mon_maple_quill_owl: { slot: 'accessory', statType: 'spd_flat', tierValues: [6, 10, 15] },
  mon_amber_bookmark_fox: { slot: 'accessory', statType: 'crit_rate_pct', tierValues: [4, 7, 11] },
  mon_primordial_garland_valkyrie: { slot: 'accessory', statType: 'boss_dmg_pct', tierValues: [5, 9, 14] },
  mon_fae_crown_pegasus: { slot: 'accessory', statType: 'origin_charge_pct', tierValues: [6, 11, 16] },
  boss_tirnanog_ferryman_manannan: { slot: 'accessory', statType: 'reaction_pct', tierValues: [7, 13, 20] },
  boss_tirnanog_autumn_chronicler_ogma: { slot: 'accessory', statType: 'origin_charge_pct', tierValues: [8, 14, 22] },
};

const ALL_CARD_OVERRIDES: Record<string, BossCardOverride> = {
  ...BOSS_CARD_OVERRIDES,
  ...NEW_V10_CARD_OVERRIDES,
  ...NEW_V11_CARD_OVERRIDES,
  ...NEW_V12_CARD_OVERRIDES,
  ...NEW_V14_CARD_OVERRIDES,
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

    const override = Object.prototype.hasOwnProperty.call(ALL_CARD_OVERRIDES, mon.id)
      ? ALL_CARD_OVERRIDES[mon.id]
      : undefined;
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

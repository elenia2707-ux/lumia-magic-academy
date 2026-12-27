import type {
  BattleVfx,
  BossPatternId,
  BossProjectileSpriteId,
  BossSignatureVisualSpec,
  BossSkillRank,
  ElementType,
  EnemyChargingVisualState,
} from '../types/game';

export interface BossOverlayEffect {
  kind:
    | 'eclipse_sun'
    | 'scythe_arc'
    | 'prism_web'
    | 'dragon_breath'
    | 'clock_sword_gears'
    | 'seal_chains_x'
    | 'puppet_threads'
    | 'hourglass_shock'
    | 'black_hole_corona'
    | 'cross_spear_drop'
    | 'zodiac_judgment'
    | 'meteor_slash'
    | 'feather_flurry'
    | 'tidal_vortex'
    | 'thorn_mist'
    | 'solar_halo'
    | 'cog_bite'
    | 'spear_pierce'
    | 'mirror_refract'
    | 'rose_score_storm'
    | 'glacier_breath'
    | 'halberd_cleave'
    | 'malleus_cataclysm'
    | 'windmill_blades'
    | 'twin_hydra_breath'
    | 'plague_flask_barrage'
    | 'cerberus_fang_rush'
    | 'magitek_orbital_cannon'
    | 'eclipse_twin_cross'
    | 'rose_clock_cards'
    | 'zephyr_storm_compass'
    | 'starfall_cascade'
    | 'equinox_golden_scales'
    | 'skywhale_nebula_song'
    | 'seraph_empyrean_wings'
    | 'orchard_apple_blossom'
    | 'stained_prism_wings'
    | 'orrery_planetary_rings'
    | 'treasury_gold_torrent'
    | 'aurora_curtain_prism'
    | 'starship_chrono_anchor'
    | 'forge_starfire_anvil'
    | 'ouroboros_eternity_ring'
    | 'pharos_beacon_sweep'
    | 'siren_coral_aria'
    | 'sphinx_zero_g_dial'
    | 'nebula_twins_orbit'
    | 'ark_leviathan_surge'
    | 'dawn_genesis_corona'
    | 'fairy_ferry_mist'
    | 'mushroom_spore_crown'
    | 'rose_teaparty_parasol'
    | 'autumn_rune_tablets'
    | 'worldtree_root_antlers'
    | 'four_seasons_crown_aura';
  x: number;
  y: number;
  tx: number;
  ty: number;
  color: string;
  coreColor: string;
  accentColor?: string;
  scale: number;
  life: number;
  delay: number;
  maxLife: number;
  seed: number;
}

export interface BossVfxSpawnContext {
  w: number;
  h: number;
  enemyX: number;
  enemyY: number;
  enemyFootY: number;
  heroCenterX: number;
  heroCenterY: number;
  heroFootY: number;
  spdScale: number;
  spawnOrb: (opts: {
    sx: number;
    sy: number;
    tx: number;
    ty: number;
    arcHeight: number;
    delay: number;
    duration: number;
    color: string;
    coreColor: string;
    element: ElementType;
    radius: number;
    style: 'orb' | 'lance' | 'wing' | 'boulder' | 'wisp';
    burstCount: number;
    projectileSprite?: BossProjectileSpriteId;
    spinSpeed?: number;
    shieldBlocked?: boolean;
  }) => void;
  spawnRing: (
    cx: number,
    cy: number,
    maxR: number,
    maxLife: number,
    lineWidth: number,
    color?: string,
    delay?: number,
    squashY?: number
  ) => void;
  spawnSigil: (
    cx: number,
    cy: number,
    radius: number,
    squashY: number,
    sigilTier: number,
    maxLife: number,
    color?: string,
    coreColor?: string
  ) => void;
  spawnBolt: (opts: {
    sx: number;
    sy: number;
    mx?: number;
    my?: number;
    tx: number;
    ty: number;
    color: string;
    coreColor: string;
    width: number;
    branches: number;
    delay: number;
    maxLife: number;
  }) => void;
  spawnBeam: (opts: {
    element: ElementType;
    sx: number;
    sy: number;
    tx: number;
    ty: number;
    width: number;
    delay: number;
    maxLife: number;
    isFinisher: boolean;
    kind: 'pillar' | 'meteor' | 'vortex' | 'supernova';
  }) => void;
  spawnSpire: (opts: {
    x: number;
    y: number;
    width: number;
    height: number;
    tilt: number;
    kind: 'ice' | 'monolith' | 'thorn' | 'worldtree';
    color: string;
    coreColor: string;
    delay: number;
    maxLife: number;
  }) => void;
  spawnStar: (
    cx: number,
    cy: number,
    radius: number,
    points: 4 | 8,
    color: string,
    secondaryColor: string,
    delay?: number,
    maxLife?: number
  ) => void;
  spawnBurst: (
    cx: number,
    cy: number,
    count: number,
    speed: number,
    shape?: 'dot' | 'shard' | 'leaf' | 'prism'
  ) => void;
  pushOverlay: (effect: BossOverlayEffect) => void;
}

interface RankVisualRow {
  title: string;
  beamCount: number;
  projectileCount: number;
  spireCount: number;
  ringCount: number;
  hasEclipseCorona?: boolean;
}

interface BossSpecTableEntry {
  normal: RankVisualRow;
  signature: RankVisualRow;
  ultimate: RankVisualRow;
}

interface Palette3 {
  main: string;
  core: string;
  accent: string;
}

const MAX_BOSS_OVERLAY_EFFECTS = 24;

const ELEMENT_PALETTES: Record<ElementType, Palette3> = {
  fire: { main: '#ff6e30', core: '#fff5c8', accent: '#c92a2a' },
  ice: { main: '#66c8ff', core: '#f2fcff', accent: '#1d4ed8' },
  earth: { main: '#72cb50', core: '#f4ffd8', accent: '#b48a2c' },
  lightning: { main: '#ffd54f', core: '#ffffff', accent: '#8b5cf6' },
};

const PATTERN_TO_DEFAULT_BOSS_ID: Record<BossPatternId, string> = {
  scarecrow: 'boss_scarecrow_golem',
  owl: 'boss_owl_guardian',
  frost_colossus: 'boss_frost_colossus',
  masked_raven: 'boss_masked_raven',
  clockwork_warden: 'boss_clockwork_warden',
  astra_dragon: 'boss_astra_dragon',
  night_crow: 'boss_night_crow',
  crystal_king: 'boss_crystal_slime_king',
  comet_drake: 'boss_comet_drake_elder',
  chrono_hound: 'boss_chrono_hound_alpha',
  coral_turtle: 'boss_coral_archturtle',
  grimoire_archon: 'boss_grimoire_archon',
  mandragora_queen: 'boss_mandragora_queen',
  solar_lion: 'boss_solar_chimera_sage',
  chronos_archivist: 'boss_chronos_archivist',
  eclipse_leviathan: 'boss_void_eclipse_leviathan',
  founder_echo: 'boss_lumia_founder_echo',
  mirror_archmage: 'boss_mirror_archmage',
  marionette_queen: 'boss_marionette_queen',
  glacier_wyrm: 'boss_abyssal_glacier_wyrm',
  vellum_gargoyle: 'boss_vellum_gargoyle',
  shadow_inquisitor: 'boss_shadow_inquisitor',
  abyss_vanguard: 'boss_abyss_vanguard_knight',
  archduke_balor: 'boss_demon_archduke_balor',
  demon_king_malleus: 'boss_demon_king_malleus',
  cult_veronica: 'boss_cult_veronica',
  cult_lucian: 'boss_cult_lucian',
  cult_gideon: 'boss_cult_gideon',
  archbishop_malakai: 'boss_archbishop_malakai',
  windmill_baron: 'boss_windmill_scarecrow_baron',
  aqueduct_hydradrake: 'boss_aqueduct_hydradrake',
  marsh_alchemist: 'boss_marsh_plague_alchemist',
  warden_cerberus: 'boss_dungeon_warden_cerberus',
  magitek_colossus: 'boss_hangar_magitek_colossus',
  eclipse_twins: 'boss_sanctum_eclipse_twin_knights',
  rose_queen_alice: 'boss_rose_labyrinth_queen_alice',
  zephyros_archon: 'boss_aetheria_wind_harbor_archon',
  starfall_celestia: 'boss_aetheria_starfall_leviathan',
  equinox_astraea: 'boss_aetheria_equinox_arbiter',
  skywhale_okeanos: 'boss_aetheria_skywhale_monarch',
  seraph_luminas: 'boss_aetheria_seraph_prime_luminas',
  orchard_pomona: 'boss_orchard_golden_treant',
  stained_vitrius: 'boss_stained_glass_seraph_statue',
  orrery_archimedes: 'boss_orrery_grand_mechanist',
  treasury_mammon: 'boss_treasury_avarice_archdemon',
  aurora_borealis: 'boss_aurora_crystal_empress',
  admiral_nautilus: 'boss_starship_admiral_chrononaut',
  forge_vulcan: 'boss_astral_forge_master_vulcan',
  eternity_ouroboros: 'boss_genesis_eternity_ouroboros',
  pharos_keeper: 'boss_starsea_beacon_keeper_pharos',
  siren_lorelei: 'boss_starsea_coral_siren_lorelei',
  sphinx_aion: 'boss_starsea_chrono_sphinx_aion',
  nebula_castor: 'boss_starsea_nebula_twins_castor',
  ark_tiamat: 'boss_starsea_ark_leviathan_tiamat',
  dawn_lumiere: 'boss_starsea_dawn_creator_lumiere',
  manannan_ferry: 'boss_tirnanog_ferryman_manannan',
  oberon_spore: 'boss_tirnanog_mushroom_king_oberon',
  duchess_mab: 'boss_tirnanog_teaparty_duchess_mab',
  ogma_chronicler: 'boss_tirnanog_autumn_chronicler_ogma',
  cernunnos_root: 'boss_tirnanog_root_guardian_cernunnos',
  queen_titania: 'boss_tirnanog_seasons_queen_titania',
};

const BOSS_SPECS: Record<string, BossSpecTableEntry> = {
  // --- Academy Exam & Guardian Bosses (15) ---
  boss_scarecrow_golem: {
    normal: { title: '짚단 불씨 타격', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '짚단 회오리 불꽃', beamCount: 1, projectileCount: 4, spireCount: 0, ringCount: 2 },
    ultimate: { title: '추수 화염 태풍진', beamCount: 2, projectileCount: 6, spireCount: 1, ringCount: 3 },
  },
  boss_scarecrow_overcharged: {
    normal: { title: '제논 방전 스파크', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '제논 코어 스파크 방전', beamCount: 2, projectileCount: 4, spireCount: 0, ringCount: 2 },
    ultimate: { title: '과부하 뇌전 대폭주', beamCount: 3, projectileCount: 6, spireCount: 1, ringCount: 3 },
  },
  boss_crystal_slime_king: {
    normal: { title: '수정 젤리 탄환', beamCount: 0, projectileCount: 2, spireCount: 1, ringCount: 1 },
    signature: { title: '수정 광선 방벽', beamCount: 1, projectileCount: 4, spireCount: 3, ringCount: 2 },
    ultimate: { title: '왕관 수정 프리즘 산란', beamCount: 2, projectileCount: 6, spireCount: 4, ringCount: 3 },
  },
  boss_coral_archturtle: {
    normal: { title: '물보라 산호탄', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '산호 해류 방벽', beamCount: 1, projectileCount: 4, spireCount: 2, ringCount: 2 },
    ultimate: { title: '심해 산호 대소용돌이', beamCount: 2, projectileCount: 6, spireCount: 3, ringCount: 4 },
  },
  boss_vellum_gargoyle: {
    normal: { title: '고문서 석상 강타', beamCount: 0, projectileCount: 1, spireCount: 1, ringCount: 1 },
    signature: { title: '금서 봉인 사슬진', beamCount: 1, projectileCount: 3, spireCount: 3, ringCount: 2 },
    ultimate: { title: '천년 양피지 교차 봉인', beamCount: 2, projectileCount: 5, spireCount: 4, ringCount: 3 },
  },
  boss_owl_guardian: {
    normal: { title: '청동 깃털 뇌탄', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '별빛 심판의 뇌성 날개', beamCount: 2, projectileCount: 4, spireCount: 0, ringCount: 2 },
    ultimate: { title: '성좌 올빼미 뇌광 강림', beamCount: 3, projectileCount: 7, spireCount: 1, ringCount: 3 },
  },
  boss_grimoire_archon: {
    normal: { title: '고문서 룬 마탄', beamCount: 0, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '금서 룬 폭뢰', beamCount: 2, projectileCount: 5, spireCount: 0, ringCount: 2 },
    ultimate: { title: '대도서관 금서 폭주진', beamCount: 3, projectileCount: 7, spireCount: 2, ringCount: 3 },
  },
  boss_frost_colossus: {
    normal: { title: '만년설 얼음 파편', beamCount: 0, projectileCount: 2, spireCount: 1, ringCount: 1 },
    signature: { title: '서리 결계파', beamCount: 1, projectileCount: 3, spireCount: 4, ringCount: 2 },
    ultimate: { title: '빙결 거수 절대 동결', beamCount: 2, projectileCount: 6, spireCount: 6, ringCount: 3 },
  },
  boss_mandragora_queen: {
    normal: { title: '황혼 덩굴 가시탄', beamCount: 0, projectileCount: 2, spireCount: 1, ringCount: 1 },
    signature: { title: '달빛 가시 포자진', beamCount: 1, projectileCount: 4, spireCount: 3, ringCount: 2 },
    ultimate: { title: '만드라고라 장미 독무', beamCount: 2, projectileCount: 6, spireCount: 5, ringCount: 3 },
  },
  boss_comet_drake_elder: {
    normal: { title: '유성 꼬리 불꽃', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '성좌 혜성 브레스', beamCount: 2, projectileCount: 4, spireCount: 0, ringCount: 2 },
    ultimate: { title: '은하수 혜성 유성우', beamCount: 4, projectileCount: 6, spireCount: 0, ringCount: 3 },
  },
  boss_solar_chimera_sage: {
    normal: { title: '태양로 불꽃 발톱', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '백양의 성염 포효', beamCount: 2, projectileCount: 4, spireCount: 0, ringCount: 3 },
    ultimate: { title: '혼천의 천양 대폭염', beamCount: 3, projectileCount: 6, spireCount: 1, ringCount: 4 },
  },
  boss_chrono_hound_alpha: {
    normal: { title: '황동 이빨 뇌격', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '시침 가속 돌진', beamCount: 1, projectileCount: 4, spireCount: 0, ringCount: 2 },
    ultimate: { title: '시계탑 시간 추적 연격', beamCount: 3, projectileCount: 6, spireCount: 1, ringCount: 3 },
  },
  boss_clockwork_warden: {
    normal: { title: '태엽 철퇴 강타', beamCount: 0, projectileCount: 1, spireCount: 1, ringCount: 1 },
    signature: { title: '시침 결계 충격', beamCount: 1, projectileCount: 3, spireCount: 2, ringCount: 3 },
    ultimate: { title: '대시계톱 황금 심판검', beamCount: 2, projectileCount: 5, spireCount: 3, ringCount: 4 },
  },
  boss_masked_raven: {
    normal: { title: '고압 번개 연타', beamCount: 1, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '암흑 과부하 방출', beamCount: 3, projectileCount: 4, spireCount: 0, ringCount: 2 },
    ultimate: { title: '칠흑 전류 대폭주', beamCount: 4, projectileCount: 6, spireCount: 1, ringCount: 4 },
  },
  boss_astra_dragon: {
    normal: { title: '성좌 마력파', beamCount: 1, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '사원소 성좌 브레스', beamCount: 2, projectileCount: 5, spireCount: 1, ringCount: 3 },
    ultimate: { title: '아스트라 창공 대성좌포', beamCount: 4, projectileCount: 8, spireCount: 2, ringCount: 4 },
  },

  // --- Eclipse Order & Demon Vanguard Bosses (6) ---
  boss_cult_veronica: {
    normal: { title: '흑마술 바늘 마탄', beamCount: 0, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '칠흑 저주인형 가시실', beamCount: 1, projectileCount: 5, spireCount: 2, ringCount: 2 },
    ultimate: { title: '일식 제3석 저주 인형극', beamCount: 2, projectileCount: 7, spireCount: 4, ringCount: 3 },
  },
  boss_cult_lucian: {
    normal: { title: '빙영 흑마탄', beamCount: 0, projectileCount: 3, spireCount: 1, ringCount: 1 },
    signature: { title: '거짓 서고의 칠흑 환영진', beamCount: 1, projectileCount: 5, spireCount: 2, ringCount: 2 },
    ultimate: {
      title: '금서 환영 개기일식',
      beamCount: 3,
      projectileCount: 7,
      spireCount: 4,
      ringCount: 4,
      hasEclipseCorona: true,
    },
  },
  boss_shadow_inquisitor: {
    normal: { title: '서리 그림자 세검', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '성식 그림자 등불', beamCount: 1, projectileCount: 5, spireCount: 1, ringCount: 2 },
    ultimate: { title: '칠흑 성식 단검 난무', beamCount: 3, projectileCount: 8, spireCount: 2, ringCount: 3 },
  },
  boss_cult_gideon: {
    normal: { title: '흑염 심판장', beamCount: 1, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '성식 감찰 봉인령', beamCount: 2, projectileCount: 3, spireCount: 2, ringCount: 2 },
    ultimate: { title: '이단 심판의 흑염창', beamCount: 3, projectileCount: 5, spireCount: 3, ringCount: 4 },
  },
  boss_abyss_vanguard_knight: {
    normal: { title: '영혼불 마창 베기', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '칠흑 마창 돌격', beamCount: 2, projectileCount: 4, spireCount: 1, ringCount: 2 },
    ultimate: { title: '성식 마장 파성격', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 4 },
  },
  boss_archbishop_malakai: {
    normal: { title: '성식 흑광 마탄', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '일식회 대주교의 흑뢰 심판', beamCount: 2, projectileCount: 5, spireCount: 2, ringCount: 3 },
    ultimate: {
      title: '마왕혈 개기일식 대붕괴',
      beamCount: 4,
      projectileCount: 8,
      spireCount: 3,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },

  // --- Hidden EX & Ch.5 Abyss Constellation Raid Bosses (7) ---
  boss_night_crow: {
    normal: { title: '칠흑 깃털 뇌격', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '사신의 낫 베기', beamCount: 2, projectileCount: 5, spireCount: 0, ringCount: 2 },
    ultimate: { title: '밤의 사신 월식 참격', beamCount: 3, projectileCount: 8, spireCount: 1, ringCount: 4 },
  },
  boss_mirror_archmage: {
    normal: { title: '수경 프리즘 마탄', beamCount: 0, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '환영 수경 반전', beamCount: 2, projectileCount: 5, spireCount: 2, ringCount: 2 },
    ultimate: { title: '수경 프리즘 대폭발', beamCount: 4, projectileCount: 7, spireCount: 3, ringCount: 4 },
  },
  boss_marionette_queen: {
    normal: { title: '장미 태엽 론도', beamCount: 0, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '황금 태엽실 구속 왈츠', beamCount: 1, projectileCount: 5, spireCount: 2, ringCount: 2 },
    ultimate: { title: '종막의 그랑 피날레', beamCount: 3, projectileCount: 8, spireCount: 3, ringCount: 4 },
  },
  boss_abyssal_glacier_wyrm: {
    normal: { title: '만년빙하 성광 숨결', beamCount: 1, projectileCount: 2, spireCount: 1, ringCount: 1 },
    signature: { title: '영구동토의 성좌 빙람', beamCount: 2, projectileCount: 4, spireCount: 4, ringCount: 3 },
    ultimate: {
      title: '만년빙하 절대영도 대폭발',
      beamCount: 4,
      projectileCount: 7,
      spireCount: 6,
      ringCount: 4,
      hasEclipseCorona: true,
    },
  },
  boss_chronos_archivist: {
    normal: { title: '금서 빙결 룬탄', beamCount: 0, projectileCount: 3, spireCount: 1, ringCount: 1 },
    signature: { title: '역행의 모래시계', beamCount: 2, projectileCount: 5, spireCount: 2, ringCount: 3 },
    ultimate: {
      title: '영원 서고 시공간 붕괴',
      beamCount: 4,
      projectileCount: 8,
      spireCount: 3,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },
  boss_void_eclipse_leviathan: {
    normal: { title: '성좌 흑염 발톱', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '개기일식 코로나 숨결', beamCount: 3, projectileCount: 5, spireCount: 1, ringCount: 3 },
    ultimate: {
      title: '개기일식 초신성 브레스',
      beamCount: 5,
      projectileCount: 8,
      spireCount: 2,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },
  boss_lumia_founder_echo: {
    normal: { title: '은하 혼천의 마탄', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '창세 성좌의 심판광', beamCount: 3, projectileCount: 5, spireCount: 2, ringCount: 3 },
    ultimate: {
      title: '창세 12궁 성좌 대폭발',
      beamCount: 5,
      projectileCount: 8,
      spireCount: 4,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },

  // --- Ch.6 Demon Citadel Finale Bosses (2) ---
  boss_demon_archduke_balor: {
    normal: { title: '용린 화염 참격', beamCount: 1, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '홍련 지옥화 미늘창', beamCount: 2, projectileCount: 5, spireCount: 2, ringCount: 3 },
    ultimate: {
      title: '지옥염 마갑 초신성 참격',
      beamCount: 4,
      projectileCount: 8,
      spireCount: 3,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },
  boss_demon_king_malleus: {
    normal: { title: '성식 흑광참', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '칠흑 성식 왕권 검기', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 3 },
    ultimate: {
      title: '천년 칠흑 성식 종언의 심판검',
      beamCount: 6,
      projectileCount: 9,
      spireCount: 4,
      ringCount: 6,
      hasEclipseCorona: true,
    },
  },

  // --- v10.0 New Expedition & Demon Inner Sanctum Bosses (6) ---
  boss_windmill_scarecrow_baron: {
    normal: { title: '호박 등불 덩굴 탄환', beamCount: 0, projectileCount: 2, spireCount: 1, ringCount: 1 },
    signature: { title: '풍차 날개 가을 회오리', beamCount: 1, projectileCount: 4, spireCount: 2, ringCount: 2 },
    ultimate: { title: '호박남작 대풍차 화염진', beamCount: 2, projectileCount: 6, spireCount: 4, ringCount: 3 },
  },
  boss_aqueduct_hydradrake: {
    normal: { title: '쌍두 수압 얼음 송곳', beamCount: 0, projectileCount: 3, spireCount: 1, ringCount: 1 },
    signature: { title: '지하수로 교차 수룡포', beamCount: 2, projectileCount: 5, spireCount: 3, ringCount: 2 },
    ultimate: { title: '아쿠아리스 쌍성 빙하 급류', beamCount: 3, projectileCount: 7, spireCount: 5, ringCount: 4 },
  },
  boss_marsh_plague_alchemist: {
    normal: { title: '독무 시약 플라스크', beamCount: 0, projectileCount: 3, spireCount: 1, ringCount: 1 },
    signature: { title: '붉은 늪지 맹독 증발진', beamCount: 2, projectileCount: 6, spireCount: 3, ringCount: 3 },
    ultimate: { title: '벨제라 연금 역병 대폭발', beamCount: 3, projectileCount: 8, spireCount: 5, ringCount: 4 },
  },
  boss_dungeon_warden_cerberus: {
    normal: { title: '간수장 화염 사슬격', beamCount: 0, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '삼두 지옥견 송곳니 돌진', beamCount: 2, projectileCount: 5, spireCount: 2, ringCount: 3 },
    ultimate: { title: '펜리르 옥문 업화 쇄도', beamCount: 4, projectileCount: 8, spireCount: 3, ringCount: 4 },
  },
  boss_hangar_magitek_colossus: {
    normal: { title: '공성 거신 황동 뇌탄', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '마도 격납고 궤도 뇌광포', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 3 },
    ultimate: {
      title: '타이탄 천공 과부하 대포격',
      beamCount: 5,
      projectileCount: 8,
      spireCount: 4,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },
  boss_sanctum_eclipse_twin_knights: {
    normal: { title: '일월 쌍성 교차참', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '월식 빙검·일식 뇌창 연무', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 3 },
    ultimate: {
      title: '쌍성 수호장 천지양단 일월식',
      beamCount: 5,
      projectileCount: 9,
      spireCount: 4,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },

  // --- v11.0 Rose Labyrinth Queen & Ch.7 Sky-Continent Aetheria Bosses (6) ---
  boss_rose_labyrinth_queen_alice: {
    normal: { title: '트럼프 장미 탄환', beamCount: 0, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '시계여왕의 홍차 폭풍진', beamCount: 1, projectileCount: 5, spireCount: 2, ringCount: 2 },
    ultimate: { title: '장미 티타임 폭주', beamCount: 3, projectileCount: 7, spireCount: 3, ringCount: 4 },
  },
  boss_aetheria_wind_harbor_archon: {
    normal: { title: '풍압 나침반 뇌탄', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '구름 부두 순풍 뇌격', beamCount: 3, projectileCount: 6, spireCount: 1, ringCount: 3 },
    ultimate: { title: '천공 폭풍 뇌전포', beamCount: 5, projectileCount: 8, spireCount: 2, ringCount: 5 },
  },
  boss_aetheria_starfall_leviathan: {
    normal: { title: '별물 파동탄', beamCount: 1, projectileCount: 3, spireCount: 1, ringCount: 1 },
    signature: { title: '은하 역류 물기둥', beamCount: 3, projectileCount: 6, spireCount: 3, ringCount: 3 },
    ultimate: { title: '은하 역류 해일', beamCount: 4, projectileCount: 8, spireCount: 5, ringCount: 5 },
  },
  boss_aetheria_equinox_arbiter: {
    normal: { title: '천칭 금빛 판정탄', beamCount: 1, projectileCount: 3, spireCount: 1, ringCount: 1 },
    signature: { title: '주야평분의 황금 천칭', beamCount: 3, projectileCount: 6, spireCount: 3, ringCount: 3 },
    ultimate: {
      title: '천지 균형 성좌 심판',
      beamCount: 5,
      projectileCount: 9,
      spireCount: 4,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },
  boss_aetheria_skywhale_monarch: {
    normal: { title: '성운 산호 울림파', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 2 },
    signature: { title: '오로라 구름 바다의 자장가', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 4 },
    ultimate: {
      title: '성운 대성가 초월 파동',
      beamCount: 5,
      projectileCount: 9,
      spireCount: 4,
      ringCount: 6,
      hasEclipseCorona: true,
    },
  },
  boss_aetheria_seraph_prime_luminas: {
    normal: { title: '천상 서광 성창', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '육익 세라프 성좌 찬가', beamCount: 4, projectileCount: 7, spireCount: 2, ringCount: 4 },
    ultimate: {
      title: '창세 천상 에테리아 심판광',
      beamCount: 6,
      projectileCount: 10,
      spireCount: 5,
      ringCount: 6,
      hasEclipseCorona: true,
    },
  },

  // --- v12.0 New Academy, Treasury & Star Sea Finale Bosses (8) ---
  boss_orchard_golden_treant: {
    normal: { title: '꿀사과 가지 타격', beamCount: 0, projectileCount: 2, spireCount: 1, ringCount: 1 },
    signature: { title: '황금 꿀사과 방벽', beamCount: 1, projectileCount: 4, spireCount: 2, ringCount: 2 },
    ultimate: { title: '풍년 과수원 사과꽃 태풍', beamCount: 2, projectileCount: 6, spireCount: 3, ringCount: 3 },
  },
  boss_stained_glass_seraph_statue: {
    normal: { title: '오색 유리 깃털탄', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '성가대 프리즘 뇌명', beamCount: 2, projectileCount: 5, spireCount: 2, ringCount: 2 },
    ultimate: { title: '색유리 프리즘 성광포', beamCount: 4, projectileCount: 7, spireCount: 3, ringCount: 4 },
  },
  boss_orrery_grand_mechanist: {
    normal: { title: '황동 위성 궤도탄', beamCount: 0, projectileCount: 3, spireCount: 1, ringCount: 1 },
    signature: { title: '태엽 천구 공전 방벽', beamCount: 2, projectileCount: 6, spireCount: 3, ringCount: 3 },
    ultimate: { title: '대천구 행성 직렬 포격', beamCount: 4, projectileCount: 8, spireCount: 4, ringCount: 4 },
  },
  boss_treasury_avarice_archdemon: {
    normal: { title: '홍련 금화 탄환', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '황금 보물고 화염 폭우', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 3 },
    ultimate: {
      title: '황금 탐욕 초월 대붕괴',
      beamCount: 5,
      projectileCount: 9,
      spireCount: 4,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },
  boss_aurora_crystal_empress: {
    normal: { title: '극광 수정 파편', beamCount: 1, projectileCount: 3, spireCount: 1, ringCount: 2 },
    signature: { title: '북극성 오로라 장막', beamCount: 3, projectileCount: 6, spireCount: 3, ringCount: 3 },
    ultimate: { title: '극광 프리즘 영원설', beamCount: 5, projectileCount: 8, spireCount: 5, ringCount: 5 },
  },
  boss_starship_admiral_chrononaut: {
    normal: { title: '시공 나침반 뇌탄', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '침몰 성좌선 닻 뇌격', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 3 },
    ultimate: { title: '시공 성좌선 주포 일제사격', beamCount: 5, projectileCount: 9, spireCount: 3, ringCount: 5 },
  },
  boss_astral_forge_master_vulcan: {
    normal: { title: '별불꽃 모루 불티', beamCount: 1, projectileCount: 3, spireCount: 1, ringCount: 1 },
    signature: { title: '미스릴 단조 화염 파동', beamCount: 3, projectileCount: 6, spireCount: 3, ringCount: 3 },
    ultimate: {
      title: '별불꽃 신단조 대성염',
      beamCount: 5,
      projectileCount: 9,
      spireCount: 4,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },
  boss_genesis_eternity_ouroboros: {
    normal: { title: '영원 성좌 환탄', beamCount: 1, projectileCount: 4, spireCount: 1, ringCount: 2 },
    signature: { title: '창세 수평선 성좌 공명', beamCount: 4, projectileCount: 8, spireCount: 3, ringCount: 4 },
    ultimate: {
      title: '영원 환상 우로보로스 종언파',
      beamCount: 6,
      projectileCount: 10,
      spireCount: 5,
      ringCount: 6,
      hasEclipseCorona: true,
    },
  },

  // --- v13.0 Ch.8 Astral Star-Sea Finale Bosses (6) ---
  boss_starsea_beacon_keeper_pharos: {
    normal: { title: '등대 성광 섬광탄', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '은하 등대 회전 광휘', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 3 },
    ultimate: { title: '천랑성 대등대 뇌광폭주', beamCount: 5, projectileCount: 9, spireCount: 3, ringCount: 5 },
  },
  boss_starsea_coral_siren_lorelei: {
    normal: { title: '산호 파동 진주탄', beamCount: 0, projectileCount: 3, spireCount: 1, ringCount: 2 },
    signature: { title: '별바다 세이렌 선율 결계', beamCount: 2, projectileCount: 6, spireCount: 3, ringCount: 3 },
    ultimate: { title: '영원 산호궁 빙하 아리아', beamCount: 4, projectileCount: 9, spireCount: 5, ringCount: 5 },
  },
  boss_starsea_chrono_sphinx_aion: {
    normal: { title: '무중력 석판 각인탄', beamCount: 0, projectileCount: 3, spireCount: 2, ringCount: 1 },
    signature: { title: '시공 스핑크스 황금 수수께끼', beamCount: 2, projectileCount: 6, spireCount: 4, ringCount: 3 },
    ultimate: { title: '영겁 무중력 시계탑 붕괴', beamCount: 4, projectileCount: 9, spireCount: 5, ringCount: 5 },
  },
  boss_starsea_nebula_twins_castor: {
    normal: { title: '쌍성 성운 화염탄', beamCount: 1, projectileCount: 4, spireCount: 0, ringCount: 2 },
    signature: { title: '카스토르 쌍둥이 성염 교차', beamCount: 3, projectileCount: 7, spireCount: 2, ringCount: 4 },
    ultimate: {
      title: '쌍성 성운 일식 초신성',
      beamCount: 5,
      projectileCount: 10,
      spireCount: 4,
      ringCount: 6,
      hasEclipseCorona: true,
    },
  },
  boss_starsea_ark_leviathan_tiamat: {
    normal: { title: '방주 태초 냉기파', beamCount: 1, projectileCount: 4, spireCount: 1, ringCount: 2 },
    signature: { title: '티아마트 성좌 방주 해일', beamCount: 4, projectileCount: 7, spireCount: 4, ringCount: 4 },
    ultimate: {
      title: '태초룡 성좌 대홍수 종언',
      beamCount: 6,
      projectileCount: 10,
      spireCount: 5,
      ringCount: 6,
      hasEclipseCorona: true,
    },
  },
  boss_starsea_dawn_creator_lumiere: {
    normal: { title: '여명 창세 광휘탄', beamCount: 1, projectileCount: 4, spireCount: 1, ringCount: 2 },
    signature: { title: '루미에르 사원소 새벽 심판', beamCount: 4, projectileCount: 8, spireCount: 3, ringCount: 5 },
    ultimate: {
      title: '영원한 새벽 창세신 천지개벽',
      beamCount: 7,
      projectileCount: 12,
      spireCount: 5,
      ringCount: 7,
      hasEclipseCorona: true,
    },
  },

  // --- v14.0 Ch.9 Tir Na Nog Fairy Sovereign Finale Bosses (6) ---
  boss_tirnanog_ferryman_manannan: {
    normal: { title: '은빛 안개 노 젓기', beamCount: 0, projectileCount: 3, spireCount: 1, ringCount: 2 },
    signature: { title: '마난난 요정나루 빙무 해류', beamCount: 2, projectileCount: 6, spireCount: 3, ringCount: 3 },
    ultimate: { title: '영원항로 망각의 빙하 물안개', beamCount: 4, projectileCount: 9, spireCount: 5, ringCount: 5 },
  },
  boss_tirnanog_mushroom_king_oberon: {
    normal: { title: '발광 버섯 포자탄', beamCount: 0, projectileCount: 3, spireCount: 1, ringCount: 2 },
    signature: { title: '오베론 환각 포자 왕관진', beamCount: 2, projectileCount: 6, spireCount: 3, ringCount: 3 },
    ultimate: { title: '신비숲 황금버섯 대포자 폭발', beamCount: 4, projectileCount: 9, spireCount: 5, ringCount: 5 },
  },
  boss_tirnanog_teaparty_duchess_mab: {
    normal: { title: '홍차 장미 찻잔탄', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 2 },
    signature: { title: '매브 공작부인의 장미 양산 불꽃', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 4 },
    ultimate: { title: '영원 다과회 홍련 장미 화염무', beamCount: 5, projectileCount: 9, spireCount: 4, ringCount: 5 },
  },
  boss_tirnanog_autumn_chronicler_ogma: {
    normal: { title: '가을 룬 목판 뇌탄', beamCount: 1, projectileCount: 4, spireCount: 1, ringCount: 2 },
    signature: { title: '오그마 단풍 룬문자 뇌격진', beamCount: 3, projectileCount: 7, spireCount: 3, ringCount: 4 },
    ultimate: {
      title: '황혼 연대기 천고 룬 뇌광폭',
      beamCount: 5,
      projectileCount: 10,
      spireCount: 4,
      ringCount: 6,
      hasEclipseCorona: true,
    },
  },
  boss_tirnanog_root_guardian_cernunnos: {
    normal: { title: '고대 뿌리 가시뿔격', beamCount: 1, projectileCount: 4, spireCount: 2, ringCount: 2 },
    signature: { title: '케르눈노스 사슴뿔 세계수 뿌리진', beamCount: 3, projectileCount: 7, spireCount: 4, ringCount: 4 },
    ultimate: {
      title: '세계수 심장부 대자연 뿔 심판',
      beamCount: 5,
      projectileCount: 10,
      spireCount: 6,
      ringCount: 6,
      hasEclipseCorona: true,
    },
  },
  boss_tirnanog_seasons_queen_titania: {
    normal: { title: '사계절 꽃잎 성광탄', beamCount: 1, projectileCount: 4, spireCount: 1, ringCount: 2 },
    signature: { title: '티타니아 춘하추동 요정왕관 심판', beamCount: 4, projectileCount: 8, spireCount: 4, ringCount: 5 },
    ultimate: {
      title: '티르나노그 영원 사계절 대관식',
      beamCount: 7,
      projectileCount: 12,
      spireCount: 6,
      ringCount: 7,
      hasEclipseCorona: true,
    },
  },
};

const FALLBACK_SPEC: BossSpecTableEntry = {
  normal: { title: '고대 보스 마력탄', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
  signature: { title: '심연 수호자 비기', beamCount: 1, projectileCount: 4, spireCount: 1, ringCount: 2 },
  ultimate: { title: '종언의 성좌 대방출', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 4 },
};

export function getBossSignatureVisualSpec(
  bossMonsterId: string,
  rank: BossSkillRank
): BossSignatureVisualSpec {
  const entry = Object.prototype.hasOwnProperty.call(BOSS_SPECS, bossMonsterId)
    ? BOSS_SPECS[bossMonsterId]
    : FALLBACK_SPEC;
  const row = entry[rank];
  return {
    bossMonsterId,
    rank,
    title: row.title,
    beamCount: row.beamCount,
    projectileCount: row.projectileCount,
    spireCount: row.spireCount,
    ringCount: row.ringCount,
    hasEclipseCorona: Boolean(row.hasEclipseCorona),
  };
}

function clamp(v: number, lo: number, hi: number): number {
  if (v < lo) return lo;
  if (v > hi) return hi;
  return v;
}

function hash01(seed: number): number {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rOuter: number,
  rInner: number,
  rot = 0
): void {
  const ro = Math.max(0.5, rOuter);
  const ri = Math.max(0.25, rInner);
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = rot + (i * Math.PI) / 4;
    const r = i % 2 === 0 ? ro : ri;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawGearPolygon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  teeth: number,
  rot: number
): void {
  const outer = Math.max(2, r);
  const inner = outer * 0.78;
  const steps = teeth * 4;
  ctx.beginPath();
  for (let i = 0; i < steps; i += 1) {
    const a = rot + (i / steps) * Math.PI * 2;
    const isTooth = i % 4 === 1 || i % 4 === 2;
    const rad = isTooth ? outer : inner;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawSnowflakeGlyph(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number
): void {
  const s = Math.max(1.5, size);
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = rot + (i * Math.PI) / 3;
    const ex = x + Math.cos(a) * s;
    const ey = y + Math.sin(a) * s;
    ctx.moveTo(x, y);
    ctx.lineTo(ex, ey);
    const bx = x + Math.cos(a) * s * 0.62;
    const by = y + Math.sin(a) * s * 0.62;
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(a + 0.65) * s * 0.34, by + Math.sin(a + 0.65) * s * 0.34);
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(a - 0.65) * s * 0.34, by + Math.sin(a - 0.65) * s * 0.34);
  }
  ctx.stroke();
}

export function drawBossChargingVortex(
  ctx: CanvasRenderingContext2D,
  charging: EnemyChargingVisualState,
  timeSec: number,
  coords: { enemyX: number; enemyY: number; enemyFootY: number; w: number; h: number }
): void {
  if (!charging.active) return;
  const { w, h } = coords;
  if (w <= 0 || h <= 0) return;

  const cx = clamp(coords.enemyX, 12, w - 12);
  const cy = clamp(coords.enemyY, 12, h - 12);
  const footY = clamp(coords.enemyFootY, cy + 8, h - 6);
  const t = Number.isFinite(timeSec) ? timeSec : 0;
  const pal = ELEMENT_PALETTES[charging.element] ?? ELEMENT_PALETTES.lightning;
  const baseR = clamp(Math.min(w, h) * 0.19, 38, 108);
  const pulse = 0.92 + 0.08 * Math.sin(t * (charging.isAstral ? 5.2 : 6.4));

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();

  if (charging.isAstral) {
    // Obsidian-gold Total Solar Eclipse corona + counter-rotating 12-zodiac seal
    const halo = ctx.createRadialGradient(cx, cy, baseR * 0.25, cx, cy, baseR * 1.45 * pulse);
    halo.addColorStop(0, 'rgba(10, 6, 20, 0.58)');
    halo.addColorStop(0.45, 'rgba(20, 12, 34, 0.44)');
    halo.addColorStop(0.7, 'rgba(255, 202, 88, 0.42)');
    halo.addColorStop(0.86, 'rgba(168, 118, 255, 0.26)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, baseR * 1.45 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Foot eclipse projection sigil
    ctx.save();
    ctx.translate(cx, footY);
    ctx.scale(1, 0.34);
    ctx.strokeStyle = 'rgba(255, 214, 102, 0.72)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 1.08, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(16, 10, 28, 0.8)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 0.92, t * 1.4, t * 1.4 + Math.PI * 1.45);
    ctx.stroke();
    ctx.restore();

    // Obsidian inner ring + golden corona rim
    ctx.strokeStyle = 'rgba(18, 10, 32, 0.86)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(cx, cy, baseR * 0.84 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(cx, cy, baseR * 0.86 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    // Corona flare spikes
    ctx.strokeStyle = 'rgba(255, 238, 175, 0.78)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 16; i += 1) {
      const a = t * 0.7 + (i * Math.PI) / 8;
      const len = baseR * (0.94 + (i % 2 === 0 ? 0.32 : 0.16) * (0.75 + 0.25 * Math.sin(t * 7 + i)));
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * baseR * 0.85, cy + Math.sin(a) * baseR * 0.85);
      ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
      ctx.stroke();
    }

    // Counter-rotating 12-zodiac seal
    const outerRot = t * 0.55;
    const innerRot = -t * 0.82;
    const zodiacR = baseR * 1.12;

    ctx.strokeStyle = 'rgba(255, 214, 102, 0.76)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy, zodiacR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    for (let i = 0; i < 12; i += 1) {
      const a = outerRot + (i * Math.PI) / 6;
      const px = cx + Math.cos(a) * zodiacR;
      const py = cy + Math.sin(a) * zodiacR;
      ctx.moveTo(cx + Math.cos(a) * (zodiacR - 9), cy + Math.sin(a) * (zodiacR - 9));
      ctx.lineTo(px, py);
    }
    ctx.stroke();

    // 12 zodiac star nodes
    for (let i = 0; i < 12; i += 1) {
      const a = outerRot + (i * Math.PI) / 6;
      const sx = cx + Math.cos(a) * zodiacR;
      const sy = cy + Math.sin(a) * zodiacR;
      drawFourPointStar(ctx, sx, sy, i % 3 === 0 ? 7 : 4.5, i % 3 === 0 ? 2.4 : 1.6, a);
      ctx.fillStyle = i % 3 === 0 ? '#fff5c8' : '#ffd54f';
      ctx.fill();
    }

    // Inner counter-rotating hexagram indicating Origin shatter seal
    ctx.strokeStyle = 'rgba(255, 224, 130, 0.65)';
    ctx.lineWidth = 1.6;
    for (let tri = 0; tri < 2; tri += 1) {
      ctx.beginPath();
      for (let v = 0; v < 3; v += 1) {
        const a = innerRot + tri * (Math.PI / 3) + (v * Math.PI * 2) / 3;
        const px = cx + Math.cos(a) * baseR * 0.72;
        const py = cy + Math.sin(a) * baseR * 0.72;
        if (v === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }

    // Reverse-inward spiraling obsidian-gold mana motes
    for (let i = 0; i < 18; i += 1) {
      const prog = (t * 0.92 + i / 18) % 1;
      const dist = baseR * 1.48 * (1 - prog * 0.86);
      const angle = i * 2.094 + prog * 3.8 + t * 0.9 * (i % 2 === 0 ? 1 : -1);
      const mx = cx + Math.cos(angle) * dist;
      const my = cy + Math.sin(angle) * dist;
      const alpha = Math.sin(prog * Math.PI);
      ctx.globalAlpha = clamp(alpha * 0.92, 0, 1);
      if (i % 3 === 0) {
        ctx.fillStyle = '#190f28';
        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(mx, my, 4.2 * (1 - prog * 0.35), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = i % 2 === 0 ? '#fff5c8' : '#ffd54f';
        ctx.beginPath();
        ctx.arc(mx, my, 3.1 * (1 - prog * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  } else {
    // Normal frost-cancellable charge: cyan-white + element dual clockwise rune rings & ice cancel hint sparks
    const glow = ctx.createRadialGradient(cx, cy, baseR * 0.14, cx, cy, baseR * 1.32 * pulse);
    glow.addColorStop(0, 'rgba(220, 248, 255, 0.38)');
    glow.addColorStop(0.5, `${pal.main}44`);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, baseR * 1.32 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Ground threat sigil
    ctx.save();
    ctx.translate(cx, footY);
    ctx.scale(1, 0.32);
    ctx.strokeStyle = 'rgba(130, 224, 255, 0.72)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 0.96, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Dual clockwise rune rings (outer element, inner cyan-white)
    const rOuter = baseR * 0.98 * pulse;
    const rInner = baseR * 0.74 * pulse;
    const rotOuter = t * 1.35;
    const rotInner = t * 2.1;

    ctx.strokeStyle = pal.main;
    ctx.lineWidth = 2.6;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter, rotOuter, rotOuter + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = 'rgba(218, 248, 255, 0.9)';
    ctx.lineWidth = 2.1;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.arc(cx, cy, rInner, rotInner, rotInner + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Clockwise rune ticks on outer ring
    ctx.strokeStyle = pal.core;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 8; i += 1) {
      const a = rotOuter + (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (rOuter - 6), cy + Math.sin(a) * (rOuter - 6));
      ctx.lineTo(cx + Math.cos(a) * (rOuter + 5), cy + Math.sin(a) * (rOuter + 5));
      ctx.stroke();
    }

    // Subtle ice-crystal cancel hint sparks orbiting around charge ring
    ctx.strokeStyle = 'rgba(190, 244, 255, 0.88)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 4; i += 1) {
      const a = rotOuter * 0.75 + (i * Math.PI) / 2;
      const sx = cx + Math.cos(a) * (rOuter + 10);
      const sy = cy + Math.sin(a) * (rOuter + 10);
      ctx.globalAlpha = 0.55 + 0.4 * Math.sin(t * 6 + i * 1.7);
      drawSnowflakeGlyph(ctx, sx, sy, 6.5, t * 1.4 + i);
    }

    // Reverse-inward spiraling cyan-white + element mana motes
    for (let i = 0; i < 14; i += 1) {
      const prog = (t * 1.05 + i / 14) % 1;
      const dist = baseR * 1.38 * (1 - prog * 0.88);
      const angle = i * 2.399 + prog * 3.1 + t * 1.1;
      const mx = cx + Math.cos(angle) * dist;
      const my = cy + Math.sin(angle) * dist;
      ctx.globalAlpha = clamp(Math.sin(prog * Math.PI) * 0.9, 0, 1);
      ctx.fillStyle = i % 2 === 0 ? '#d8f6ff' : pal.main;
      ctx.beginPath();
      ctx.arc(mx, my, 2.8 * (1 - prog * 0.35), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

function resolveBossMonsterId(vfx: BattleVfx): string {
  if (vfx.bossMonsterId && Object.prototype.hasOwnProperty.call(BOSS_SPECS, vfx.bossMonsterId)) {
    return vfx.bossMonsterId;
  }
  if (vfx.bossPattern && Object.prototype.hasOwnProperty.call(PATTERN_TO_DEFAULT_BOSS_ID, vfx.bossPattern)) {
    return PATTERN_TO_DEFAULT_BOSS_ID[vfx.bossPattern];
  }
  return vfx.bossMonsterId ?? 'unknown_boss';
}

function resolveBossRank(vfx: BattleVfx): BossSkillRank {
  if (vfx.bossSkillRank) return vfx.bossSkillRank;
  if (vfx.isAstralBarrierUnleash) return 'ultimate';
  if ((vfx.spellTier ?? 1) >= 3) return 'signature';
  return 'normal';
}

function rankFactor(rank: BossSkillRank): number {
  return rank === 'ultimate' ? 1.4 : rank === 'signature' ? 1.1 : 0.82;
}

function pickBossProjectileSprite(
  bossId: string,
  element: ElementType
): BossProjectileSpriteId {
  switch (bossId) {
    // 1) crimson_claw — fierce beasts, demons, fire drakes, scarecrows, warlords
    case 'boss_scarecrow_golem':
    case 'boss_comet_drake_elder':
    case 'boss_solar_chimera_sage':
    case 'boss_dungeon_warden_cerberus':
    case 'boss_demon_archduke_balor':
    case 'boss_astral_forge_master_vulcan':
    case 'boss_starsea_nebula_twins_castor':
      return 'crimson_claw';

    // 2) frost_lance — glacial wyrms, sea titans, aurora, sirens, ark leviathan
    case 'boss_frost_colossus':
    case 'boss_coral_archturtle':
    case 'boss_aqueduct_hydradrake':
    case 'boss_abyssal_glacier_wyrm':
    case 'boss_aurora_crystal_empress':
    case 'boss_aetheria_starfall_leviathan':
    case 'boss_starsea_coral_siren_lorelei':
    case 'boss_starsea_ark_leviathan_tiamat':
      return 'frost_lance';

    // 3) thorn_scythe — reapers, cursed dolls, flora/plague, shadow inquisitors, sphinx
    case 'boss_mandragora_queen':
    case 'boss_vellum_gargoyle':
    case 'boss_cult_veronica':
    case 'boss_shadow_inquisitor':
    case 'boss_night_crow':
    case 'boss_windmill_scarecrow_baron':
    case 'boss_marsh_plague_alchemist':
    case 'boss_orchard_golden_treant':
    case 'boss_starsea_chrono_sphinx_aion':
      return 'thorn_scythe';

    // 4) thunder_spear — storm guardians, knights, juggernauts, lighthouse keeper
    case 'boss_scarecrow_overcharged':
    case 'boss_owl_guardian':
    case 'boss_masked_raven':
    case 'boss_cult_gideon':
    case 'boss_abyss_vanguard_knight':
    case 'boss_hangar_magitek_colossus':
    case 'boss_aetheria_wind_harbor_archon':
    case 'boss_starship_admiral_chrononaut':
    case 'boss_starsea_beacon_keeper_pharos':
      return 'thunder_spear';

    // 5) mirror_prism — crystal, mirror, stained-glass, radiant seraph/celestial
    case 'boss_crystal_slime_king':
    case 'boss_grimoire_archon':
    case 'boss_cult_lucian':
    case 'boss_mirror_archmage':
    case 'boss_stained_glass_seraph_statue':
    case 'boss_aetheria_equinox_arbiter':
    case 'boss_aetheria_skywhale_monarch':
    case 'boss_aetheria_seraph_prime_luminas':
      return 'mirror_prism';

    // 6) clockwork_rose — clockwork constructs, marionettes, rose queen, orrery, treasury
    case 'boss_chrono_hound_alpha':
    case 'boss_clockwork_warden':
    case 'boss_marionette_queen':
    case 'boss_chronos_archivist':
    case 'boss_rose_labyrinth_queen_alice':
    case 'boss_orrery_grand_mechanist':
    case 'boss_treasury_avarice_archdemon':
      return 'clockwork_rose';

    // 7) abyss_eclipse — eclipse sovereigns, founder echo, void/genesis titans
    case 'boss_archbishop_malakai':
    case 'boss_void_eclipse_leviathan':
    case 'boss_lumia_founder_echo':
    case 'boss_demon_king_malleus':
    case 'boss_sanctum_eclipse_twin_knights':
    case 'boss_genesis_eternity_ouroboros':
      return 'abyss_eclipse';

    // Element-shifting / omni-element finale dragons & gods
    case 'boss_astra_dragon':
    case 'boss_starsea_dawn_creator_lumiere':
      if (element === 'fire') return 'crimson_claw';
      if (element === 'ice') return 'frost_lance';
      if (element === 'earth') return 'thorn_scythe';
      return bossId === 'boss_starsea_dawn_creator_lumiere'
        ? 'abyss_eclipse'
        : 'thunder_spear';

    // Ch.9 Tir Na Nog Fairy Sovereign Finale Bosses (6)
    case 'boss_tirnanog_ferryman_manannan':
      return 'frost_lance';
    case 'boss_tirnanog_mushroom_king_oberon':
    case 'boss_tirnanog_root_guardian_cernunnos':
      return 'thorn_scythe';
    case 'boss_tirnanog_teaparty_duchess_mab':
      return 'clockwork_rose';
    case 'boss_tirnanog_autumn_chronicler_ogma':
      if (element === 'fire') return 'crimson_claw';
      if (element === 'ice') return 'frost_lance';
      if (element === 'earth') return 'thorn_scythe';
      return 'thunder_spear';
    case 'boss_tirnanog_seasons_queen_titania':
      if (element === 'fire') return 'clockwork_rose';
      if (element === 'ice') return 'frost_lance';
      if (element === 'lightning') return 'mirror_prism';
      return 'abyss_eclipse';

    default:
      if (element === 'fire') return 'crimson_claw';
      if (element === 'ice') return 'frost_lance';
      if (element === 'earth') return 'thorn_scythe';
      return 'thunder_spear';
  }
}

function getBossProjectileSpinSpeed(sprite: BossProjectileSpriteId): number {
  if (sprite === 'clockwork_rose') return 7.5;
  if (sprite === 'abyss_eclipse') return 5.2;
  if (sprite === 'mirror_prism') return 3.8;
  return 0;
}

export function spawnBossAttackChoreography(
  vfx: BattleVfx,
  ctxApi: BossVfxSpawnContext
): void {
  const {
    w,
    h,
    enemyX,
    enemyY,
    enemyFootY,
    heroCenterX,
    heroCenterY,
    heroFootY,
    spdScale,
    spawnOrb: rawSpawnOrb,
    spawnRing,
    spawnSigil,
    spawnBolt,
    spawnBeam,
    spawnSpire,
    spawnStar,
    spawnBurst,
    pushOverlay,
  } = ctxApi;

  const bossId = resolveBossMonsterId(vfx);
  const rank = resolveBossRank(vfx);
  const spec = getBossSignatureVisualSpec(bossId, rank);
  const livePal = ELEMENT_PALETTES[vfx.element] ?? ELEMENT_PALETTES.lightning;
  const rf = rankFactor(rank);
  const seedBase = (vfx.id || 1) * 1.37;
  const scaleD = (d: number) => Math.max(0, d / Math.max(0.5, spdScale));
  const dur = (d: number) => Math.max(0.18, d / Math.max(0.5, spdScale));
  const midX = (enemyX + heroCenterX) * 0.5;
  const midY = (enemyY + heroCenterY) * 0.5;
  const isSig = rank === 'signature' || rank === 'ultimate';
  const isUlt = rank === 'ultimate';
  const bossProjSprite = vfx.bossProjectileSprite ?? pickBossProjectileSprite(bossId, vfx.element);
  let spawnedBossOrbs = 0;

  const spawnOrb: BossVfxSpawnContext['spawnOrb'] = (opts) => {
    spawnedBossOrbs += 1;
    const isFromBoss = Math.abs(opts.sx - enemyX) < 64 && Math.abs(opts.sy - enemyY) < 96;
    const isToHero = opts.tx < midX;
    const chosenSprite = opts.projectileSprite ?? bossProjSprite;
    rawSpawnOrb({
      ...opts,
      sx: isFromBoss ? enemyX - 24 + (opts.sx - enemyX) * 0.35 : opts.sx,
      sy: opts.sy,
      tx: isToHero ? heroCenterX + 14 + (opts.tx - heroCenterX) * 0.45 : opts.tx,
      duration: Math.max(0.28, opts.duration),
      projectileSprite: chosenSprite,
      spinSpeed: opts.spinSpeed ?? getBossProjectileSpinSpeed(chosenSprite),
      shieldBlocked: opts.shieldBlocked ?? vfx.shieldBlocked,
    });
  };

  const makeOverlay = (
    kind: BossOverlayEffect['kind'],
    opts: {
      x?: number;
      y?: number;
      tx?: number;
      ty?: number;
      color: string;
      coreColor: string;
      accentColor?: string;
      scale?: number;
      delay?: number;
      maxLife?: number;
      seed?: number;
    }
  ): void => {
    pushOverlay({
      kind,
      x: opts.x ?? enemyX,
      y: opts.y ?? enemyY,
      tx: opts.tx ?? heroCenterX,
      ty: opts.ty ?? heroCenterY,
      color: opts.color,
      coreColor: opts.coreColor,
      accentColor: opts.accentColor,
      scale: opts.scale ?? rf,
      life: 0,
      delay: scaleD(opts.delay ?? 0),
      maxLife: dur(opts.maxLife ?? (isUlt ? 1.15 : isSig ? 0.85 : 0.62)),
      seed: opts.seed ?? seedBase,
    });
  };

  // Cast origin sigil & shock rings (scaled monotonically from spec.ringCount)
  spawnSigil(
    enemyX,
    enemyFootY,
    (isUlt ? 86 : isSig ? 68 : 48),
    0.34,
    isUlt ? 4 : isSig ? 3 : 2,
    dur(isUlt ? 0.95 : 0.68),
    livePal.main,
    livePal.core
  );
  for (let i = 0; i < Math.min(spec.ringCount, 4); i += 1) {
    spawnRing(
      heroCenterX,
      heroCenterY,
      (isUlt ? 95 : 68) + i * 24,
      dur(0.42 + i * 0.08),
      isUlt ? 3.5 : 2.5,
      i === 0 ? livePal.core : livePal.main,
      scaleD(0.18 + i * 0.07),
      i % 2 === 1 ? 0.45 : undefined
    );
  }

  // Eclipse corona prelude on designated Astral/Eclipse ultimate bosses
  if (spec.hasEclipseCorona && isUlt && bossId !== 'boss_demon_king_malleus') {
    makeOverlay('eclipse_sun', {
      x: clamp(enemyX, 24, Math.max(24, w - 24)),
      y: Math.max(h * 0.24, enemyY - 46),
      tx: heroCenterX,
      ty: heroCenterY,
      color:
        bossId === 'boss_cult_lucian'
          ? '#5ec2ff'
          : bossId === 'boss_demon_archduke_balor'
            ? '#ff5722'
            : bossId === 'boss_hangar_magitek_colossus'
              ? '#ffca28'
              : bossId === 'boss_starsea_nebula_twins_castor'
                ? '#ff7a45'
                : bossId === 'boss_starsea_ark_leviathan_tiamat'
                  ? '#67e8f9'
                  : bossId === 'boss_starsea_dawn_creator_lumiere' ||
                      bossId === 'boss_tirnanog_autumn_chronicler_ogma' ||
                      bossId === 'boss_tirnanog_seasons_queen_titania'
                    ? livePal.main
                    : bossId === 'boss_tirnanog_root_guardian_cernunnos'
                      ? '#4ade80'
                      : bossId === 'boss_sanctum_eclipse_twin_knights'
                        ? livePal.main
                        : '#ffd54f',
      coreColor: '#140b24',
      accentColor:
        bossId === 'boss_abyssal_glacier_wyrm' || bossId === 'boss_starsea_ark_leviathan_tiamat'
          ? '#b3e5fc'
          : bossId === 'boss_tirnanog_seasons_queen_titania'
            ? '#f9a8d4'
            : bossId === 'boss_tirnanog_root_guardian_cernunnos'
              ? '#fde047'
              : bossId === 'boss_tirnanog_autumn_chronicler_ogma'
                ? '#fb923c'
                : bossId === 'boss_sanctum_eclipse_twin_knights'
                  ? vfx.element === 'ice'
                    ? '#e0f7fa'
                    : '#ffd54f'
                  : '#ffcf5c',
      scale: 1.25,
      delay: 0,
      maxLife: 1.35,
    });
  }

  // Right-to-left bespoke choreography for ALL 62 exact boss IDs
  switch (bossId) {
    case 'boss_scarecrow_golem': {
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 12 + (i % 3) * 10,
          tx: heroCenterX + ((i % 2) - 0.5) * 18,
          ty: heroCenterY + ((i % 3) - 1) * 10,
          arcHeight: 24 + (i % 3) * 18,
          delay: scaleD(i * 0.06),
          duration: dur(0.32),
          color: '#ff702e',
          coreColor: '#fff2b2',
          element: 'fire',
          radius: isUlt ? 11 : 8,
          style: 'orb',
          burstCount: isUlt ? 14 : 9,
        });
      }
      if (isSig) {
        spawnBeam({
          element: 'fire',
          sx: heroCenterX,
          sy: heroFootY - 120,
          tx: heroCenterX,
          ty: heroFootY,
          width: isUlt ? 40 : 28,
          delay: scaleD(0.16),
          maxLife: dur(0.68),
          isFinisher: isUlt,
          kind: 'vortex',
        });
        makeOverlay('meteor_slash', {
          color: '#ff6d24',
          coreColor: '#fff3c4',
          accentColor: '#c92a2a',
          delay: 0.14,
          maxLife: isUlt ? 0.85 : 0.65,
        });
      }
      if (isUlt) {
        spawnSpire({
          x: heroCenterX,
          y: heroFootY,
          width: 26,
          height: 92,
          tilt: -0.1,
          kind: 'thorn',
          color: '#ff702e',
          coreColor: '#ffe082',
          delay: scaleD(0.24),
          maxLife: dur(0.62),
        });
      }
      break;
    }

    case 'boss_scarecrow_overcharged': {
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY + ((i % 2) - 0.5) * 28,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: 10,
          delay: scaleD(i * 0.05),
          duration: dur(0.26),
          color: '#ffd54f',
          coreColor: '#ffffff',
          element: 'lightning',
          radius: 7,
          style: 'wisp',
          burstCount: 8,
        });
      }
      for (let b = 0; b < Math.max(1, spec.beamCount); b += 1) {
        spawnBolt({
          sx: enemyX - b * 12,
          sy: enemyY - 20 + b * 18,
          mx: midX,
          my: midY + (b % 2 === 0 ? -36 : 36),
          tx: heroCenterX + (b - 1) * 10,
          ty: heroCenterY,
          color: b % 2 === 0 ? '#ffd54f' : '#80d8ff',
          coreColor: '#ffffff',
          width: isUlt ? 6.5 : 4.5,
          branches: isUlt ? 4 : 2,
          delay: scaleD(0.08 + b * 0.09),
          maxLife: dur(0.38),
        });
      }
      if (isSig) {
        makeOverlay('cog_bite', {
          x: heroCenterX,
          y: heroCenterY,
          color: '#ffd54f',
          coreColor: '#e0f7fa',
          accentColor: '#7c4dff',
          scale: isUlt ? 1.25 : 0.95,
          delay: 0.12,
          maxLife: 0.72,
        });
      }
      break;
    }

    case 'boss_crystal_slime_king': {
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 8 + (i % 3) * 10,
          tx: heroCenterX + ((i % 3) - 1) * 14,
          ty: heroCenterY,
          arcHeight: 16 + i * 6,
          delay: scaleD(i * 0.06),
          duration: dur(0.3),
          color: i % 2 === 0 ? '#7ad7ff' : '#e0aaff',
          coreColor: '#ffffff',
          element: 'ice',
          radius: 8,
          style: 'lance',
          burstCount: 10,
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        const spread = (s - (spec.spireCount - 1) / 2) * 26;
        spawnSpire({
          x: heroCenterX + spread,
          y: heroFootY,
          width: 18,
          height: isUlt ? 112 : 82,
          tilt: spread * 0.005,
          kind: 'ice',
          color: s % 2 === 0 ? '#80deea' : '#ce93d8',
          coreColor: '#ffffff',
          delay: scaleD(0.1 + s * 0.05),
          maxLife: dur(0.65),
        });
      }
      if (isSig) {
        makeOverlay('prism_web', {
          color: '#80e5ff',
          coreColor: '#ffffff',
          accentColor: '#e0aaff',
          scale: isUlt ? 1.3 : 1.0,
          delay: 0.05,
          maxLife: isUlt ? 0.96 : 0.72,
        });
      }
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 24 : 12, 160, 'prism');
      break;
    }

    case 'boss_coral_archturtle': {
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY,
          tx: heroCenterX + ((i % 2) - 0.5) * 22,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: 30,
          delay: scaleD(i * 0.06),
          duration: dur(0.36),
          color: i % 2 === 0 ? '#4dd0e1' : '#ffab91',
          coreColor: '#e0ffff',
          element: 'ice',
          radius: 9,
          style: 'orb',
          burstCount: 10,
        });
      }
      makeOverlay('tidal_vortex', {
        x: heroCenterX,
        y: heroCenterY + 6,
        color: '#26c6da',
        coreColor: '#e0f7fa',
        accentColor: '#ff8a80',
        scale: isUlt ? 1.35 : isSig ? 1.05 : 0.72,
        delay: 0.08,
        maxLife: isUlt ? 1.05 : 0.78,
      });
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - 1) * 28,
          y: heroFootY,
          width: 18,
          height: 76 + s * 10,
          tilt: (s - 1) * 0.14,
          kind: 'ice',
          color: '#4dd0e1',
          coreColor: '#f0ffff',
          delay: scaleD(0.18 + s * 0.06),
          maxLife: dur(0.58),
        });
      }
      break;
    }

    case 'boss_vellum_gargoyle': {
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 10,
          tx: heroCenterX,
          ty: heroCenterY,
          arcHeight: 34 + i * 10,
          delay: scaleD(i * 0.08),
          duration: dur(0.36),
          color: '#d4a35a',
          coreColor: '#fff8e1',
          element: 'earth',
          radius: 11,
          style: 'boulder',
          burstCount: 10,
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 30,
          y: heroFootY,
          width: 22,
          height: isUlt ? 110 : 86,
          tilt: (s % 2 === 0 ? 1 : -1) * 0.08,
          kind: 'monolith',
          color: '#9c7c48',
          coreColor: '#ffecb3',
          delay: scaleD(0.14 + s * 0.06),
          maxLife: dur(0.72),
        });
      }
      if (isSig) {
        makeOverlay('seal_chains_x', {
          x: heroCenterX,
          y: heroCenterY,
          color: '#d4af37',
          coreColor: '#fff5d6',
          accentColor: '#5c4033',
          scale: isUlt ? 1.32 : 1.0,
          delay: 0.06,
          maxLife: isUlt ? 1.0 : 0.78,
        });
      }
      break;
    }

    case 'boss_owl_guardian': {
      makeOverlay('feather_flurry', {
        color: '#ffe082',
        coreColor: '#ffffff',
        accentColor: '#7c4dff',
        scale: rf,
        delay: 0,
        maxLife: isUlt ? 1.0 : 0.72,
      });
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 26 + (i % 4) * 12,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: -16 + (i % 3) * 20,
          delay: scaleD(i * 0.05),
          duration: dur(0.28),
          color: '#ffd54f',
          coreColor: '#fffde7',
          element: 'lightning',
          radius: 7,
          style: 'wing',
          burstCount: 8,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBolt({
          sx: heroCenterX + (b - 1) * 32,
          sy: 12,
          tx: heroCenterX + (b - 1) * 10,
          ty: heroCenterY,
          color: '#ffe082',
          coreColor: '#ffffff',
          width: isUlt ? 6.5 : 5,
          branches: 3,
          delay: scaleD(0.16 + b * 0.08),
          maxLife: dur(0.42),
        });
      }
      break;
    }

    case 'boss_grimoire_archon': {
      makeOverlay('feather_flurry', {
        color: '#c084fc',
        coreColor: '#fef9c3',
        accentColor: '#ffd54f',
        scale: rf * 1.05,
        delay: 0,
        maxLife: isUlt ? 1.05 : 0.78,
      });
      if (isSig) {
        makeOverlay('prism_web', {
          color: '#d8b4fe',
          coreColor: '#ffffff',
          accentColor: '#ffd54f',
          scale: isUlt ? 1.2 : 0.92,
          delay: 0.1,
          maxLife: 0.85,
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 22 + (i % 3) * 16,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: 18,
          delay: scaleD(i * 0.05),
          duration: dur(0.3),
          color: i % 2 === 0 ? '#ffd54f' : '#a855f7',
          coreColor: '#ffffff',
          element: 'lightning',
          radius: 7,
          style: 'wisp',
          burstCount: 8,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBolt({
          sx: enemyX - 18,
          sy: enemyY - 28 + b * 24,
          tx: heroCenterX,
          ty: heroCenterY,
          color: '#c084fc',
          coreColor: '#ffffff',
          width: 5.5,
          branches: 3,
          delay: scaleD(0.14 + b * 0.08),
          maxLife: dur(0.42),
        });
      }
      break;
    }

    case 'boss_frost_colossus': {
      if (isSig) {
        makeOverlay('glacier_breath', {
          x: enemyX - 16,
          y: enemyY - 6,
          tx: heroCenterX,
          ty: heroCenterY,
          color: '#66c8ff',
          coreColor: '#f2fcff',
          accentColor: '#1e88e5',
          scale: isUlt ? 1.32 : 1.0,
          delay: 0.06,
          maxLife: isUlt ? 0.98 : 0.72,
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 12,
          arcHeight: 12,
          delay: scaleD(i * 0.05),
          duration: dur(0.28),
          color: '#81d4fa',
          coreColor: '#ffffff',
          element: 'ice',
          radius: 9,
          style: 'lance',
          burstCount: 10,
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        const px = heroCenterX + (s - (spec.spireCount - 1) / 2) * 26;
        spawnSpire({
          x: px,
          y: heroFootY,
          width: 24,
          height: isUlt ? 128 : 96,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.08,
          kind: 'ice',
          color: '#66c8ff',
          coreColor: '#f5fcff',
          delay: scaleD(0.1 + s * 0.05),
          maxLife: dur(0.76),
        });
      }
      break;
    }

    case 'boss_mandragora_queen': {
      makeOverlay('thorn_mist', {
        x: heroCenterX,
        y: heroCenterY + 12,
        color: '#8e44ad',
        coreColor: '#d9f99d',
        accentColor: '#4caf50',
        scale: rf * 1.1,
        delay: 0.06,
        maxLife: isUlt ? 1.1 : 0.82,
      });
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 6,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: 28,
          delay: scaleD(i * 0.06),
          duration: dur(0.34),
          color: i % 2 === 0 ? '#72cb50' : '#c084fc',
          coreColor: '#f4ffd8',
          element: 'earth',
          radius: 8,
          style: 'orb',
          burstCount: 9,
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 24,
          y: heroFootY,
          width: 18,
          height: isUlt ? 108 : 82,
          tilt: (s % 2 === 0 ? 1 : -1) * 0.14,
          kind: 'thorn',
          color: '#6ab04c',
          coreColor: '#e9d5ff',
          delay: scaleD(0.14 + s * 0.05),
          maxLife: dur(0.72),
        });
      }
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 24 : 12, 130, 'leaf');
      break;
    }

    case 'boss_comet_drake_elder': {
      makeOverlay('dragon_breath', {
        x: enemyX - 24,
        y: enemyY - 12,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#ff7043',
        coreColor: '#fff5c8',
        accentColor: '#7c4dff',
        scale: isUlt ? 1.32 : isSig ? 1.05 : 0.72,
        delay: 0.04,
        maxLife: isUlt ? 1.0 : 0.75,
      });
      if (isSig) {
        makeOverlay('meteor_slash', {
          color: '#ff8a50',
          coreColor: '#ffffff',
          accentColor: '#ffd54f',
          scale: isUlt ? 1.25 : 0.95,
          delay: 0.12,
          maxLife: 0.78,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'fire',
          sx: enemyX + 40 - b * 18,
          sy: 16,
          tx: heroCenterX + (b - 1.5) * 20,
          ty: heroFootY - 6,
          width: isUlt ? 32 : 24,
          delay: scaleD(0.08 + b * 0.07),
          maxLife: dur(0.54),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: 'meteor',
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 16,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 12,
          arcHeight: 16,
          delay: scaleD(i * 0.05),
          duration: dur(0.3),
          color: '#ff7043',
          coreColor: '#fff9c4',
          element: 'fire',
          radius: 9,
          style: 'wing',
          burstCount: 10,
        });
      }
      break;
    }

    case 'boss_solar_chimera_sage': {
      makeOverlay('solar_halo', {
        x: enemyX,
        y: enemyY - 18,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#ffb300',
        coreColor: '#fffde7',
        accentColor: '#e65100',
        scale: isUlt ? 1.38 : isSig ? 1.08 : 0.76,
        delay: 0,
        maxLife: isUlt ? 1.1 : 0.8,
      });
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 10,
          tx: heroCenterX,
          ty: heroCenterY,
          arcHeight: 22 + (i % 2) * 16,
          delay: scaleD(i * 0.05),
          duration: dur(0.3),
          color: '#ff9800',
          coreColor: '#fff8e1',
          element: 'fire',
          radius: 9,
          style: 'orb',
          burstCount: 11,
        });
      }
      if (isSig) {
        spawnBeam({
          element: 'fire',
          sx: enemyX,
          sy: enemyY,
          tx: heroCenterX,
          ty: heroCenterY,
          width: isUlt ? 92 : 68,
          delay: scaleD(0.16),
          maxLife: dur(0.62),
          isFinisher: isUlt,
          kind: 'supernova',
        });
      }
      break;
    }

    case 'boss_chrono_hound_alpha': {
      makeOverlay('cog_bite', {
        x: heroCenterX,
        y: heroCenterY,
        color: '#f5b041',
        coreColor: '#fff9c4',
        accentColor: '#9b6bff',
        scale: isUlt ? 1.28 : isSig ? 1.0 : 0.76,
        delay: 0.08,
        maxLife: isUlt ? 0.88 : 0.64,
      });
      if (isSig) {
        makeOverlay('clock_sword_gears', {
          x: enemyX - 24,
          y: enemyY,
          tx: heroCenterX,
          ty: heroCenterY,
          color: '#ffd54f',
          coreColor: '#ffffff',
          accentColor: '#b48a2c',
          scale: isUlt ? 1.15 : 0.88,
          delay: 0.04,
          maxLife: 0.85,
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 2) - 0.5) * 18,
          arcHeight: 8,
          delay: scaleD(i * 0.04),
          duration: dur(0.24),
          color: '#ffd54f',
          coreColor: '#ffffff',
          element: 'lightning',
          radius: 7,
          style: 'lance',
          burstCount: 8,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBolt({
          sx: enemyX,
          sy: enemyY,
          mx: midX,
          my: midY + (b - 1) * 26,
          tx: heroCenterX,
          ty: heroCenterY,
          color: '#ffd54f',
          coreColor: '#ffffff',
          width: 5.5,
          branches: 3,
          delay: scaleD(0.08 + b * 0.07),
          maxLife: dur(0.36),
        });
      }
      break;
    }

    case 'boss_clockwork_warden': {
      makeOverlay('clock_sword_gears', {
        x: enemyX,
        y: enemyY - 10,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#f4c542',
        coreColor: '#fffde7',
        accentColor: '#7b5e2e',
        scale: isUlt ? 1.38 : isSig ? 1.08 : 0.8,
        delay: 0,
        maxLife: isUlt ? 1.12 : 0.84,
      });
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 32,
          y: heroFootY,
          width: 24,
          height: isUlt ? 116 : 86,
          tilt: 0,
          kind: 'monolith',
          color: '#d4a33b',
          coreColor: '#fff8d1',
          delay: scaleD(0.16 + s * 0.06),
          maxLife: dur(0.68),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 12,
          tx: heroCenterX,
          ty: heroCenterY,
          arcHeight: 30,
          delay: scaleD(i * 0.07),
          duration: dur(0.34),
          color: '#e6b84d',
          coreColor: '#fff8d6',
          element: 'earth',
          radius: 10,
          style: 'boulder',
          burstCount: 10,
        });
      }
      break;
    }

    case 'boss_masked_raven': {
      makeOverlay('feather_flurry', {
        color: '#9b6bff',
        coreColor: '#ffd54f',
        accentColor: '#1a1030',
        scale: rf * 1.1,
        delay: 0,
        maxLife: isUlt ? 0.98 : 0.72,
      });
      if (isSig) {
        makeOverlay('meteor_slash', {
          color: '#a855f7',
          coreColor: '#fff59d',
          accentColor: '#1f1137',
          scale: isUlt ? 1.32 : 1.0,
          delay: 0.1,
          maxLife: 0.8,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBolt({
          sx: enemyX,
          sy: enemyY - 26 + b * 14,
          mx: midX,
          my: midY + (b % 2 === 0 ? -42 : 42),
          tx: heroCenterX,
          ty: heroCenterY,
          color: b % 2 === 0 ? '#a855f7' : '#ffd54f',
          coreColor: '#ffffff',
          width: isUlt ? 7 : 5.2,
          branches: isUlt ? 4 : 3,
          delay: scaleD(0.06 + b * 0.06),
          maxLife: dur(0.4),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 12,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: -10 + (i % 3) * 18,
          delay: scaleD(i * 0.05),
          duration: dur(0.26),
          color: '#8b5cf6',
          coreColor: '#fff59d',
          element: 'lightning',
          radius: 7,
          style: 'wing',
          burstCount: 8,
        });
      }
      break;
    }

    case 'boss_astra_dragon': {
      // Live vfx.element adaptation across all 4 guardian phases!
      makeOverlay('dragon_breath', {
        x: enemyX - 24,
        y: enemyY - 16,
        tx: heroCenterX,
        ty: heroCenterY,
        color: livePal.main,
        coreColor: livePal.core,
        accentColor: '#ffd54f',
        scale: isUlt ? 1.45 : isSig ? 1.15 : 0.8,
        delay: 0.02,
        maxLife: isUlt ? 1.12 : 0.82,
      });
      if (isSig) {
        makeOverlay('zodiac_judgment', {
          x: heroCenterX,
          y: heroCenterY,
          color: '#ffd54f',
          coreColor: livePal.core,
          accentColor: livePal.main,
          scale: isUlt ? 1.3 : 0.96,
          delay: 0.14,
          maxLife: isUlt ? 1.15 : 0.88,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: vfx.element,
          sx: enemyX,
          sy: enemyY - 18 + b * 12,
          tx: heroCenterX,
          ty: heroCenterY + (b - 1.5) * 14,
          width: isUlt ? 38 : 26,
          delay: scaleD(0.08 + b * 0.07),
          maxLife: dur(0.58),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b === 0 ? 'supernova' : 'pillar',
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 18,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: 14 + (i % 3) * 14,
          delay: scaleD(i * 0.045),
          duration: dur(0.28),
          color: livePal.main,
          coreColor: livePal.core,
          element: vfx.element,
          radius: 9,
          style: 'wisp',
          burstCount: 10,
        });
      }
      break;
    }

    // --- Eclipse Order & Demon Vanguard Bosses (6) ---
    case 'boss_cult_veronica': {
      makeOverlay('puppet_threads', {
        x: enemyX,
        y: enemyY - 40,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#9c27b0',
        coreColor: '#f3e8ff',
        accentColor: '#6ab04c',
        scale: rf,
        delay: 0.02,
        maxLife: isUlt ? 1.08 : 0.82,
      });
      if (isSig) {
        makeOverlay('thorn_mist', {
          x: heroCenterX,
          y: heroCenterY + 12,
          color: '#6b21a8',
          coreColor: '#d9f99d',
          accentColor: '#2e7d32',
          scale: isUlt ? 1.25 : 0.96,
          delay: 0.14,
          maxLife: 0.92,
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 8 + (i % 3) * 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 12,
          arcHeight: 18,
          delay: scaleD(i * 0.045),
          duration: dur(0.28),
          color: i % 2 === 0 ? '#a855f7' : '#72cb50',
          coreColor: '#f5f3ff',
          element: 'earth',
          radius: 6.5,
          style: 'lance',
          burstCount: 8,
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 24,
          y: heroFootY,
          width: 16,
          height: 88,
          tilt: (s % 2 === 0 ? 1 : -1) * 0.16,
          kind: 'thorn',
          color: '#5b21b6',
          coreColor: '#bbf7d0',
          delay: scaleD(0.16 + s * 0.05),
          maxLife: dur(0.68),
        });
      }
      break;
    }

    case 'boss_cult_lucian': {
      makeOverlay('mirror_refract', {
        x: enemyX - 18,
        y: enemyY,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#66c8ff',
        coreColor: '#e0f2fe',
        accentColor: '#312e81',
        scale: isUlt ? 1.32 : isSig ? 1.02 : 0.78,
        delay: 0.02,
        maxLife: isUlt ? 1.05 : 0.78,
      });
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 12,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: 16,
          delay: scaleD(i * 0.045),
          duration: dur(0.28),
          color: i % 2 === 0 ? '#60a5fa' : '#818cf8',
          coreColor: '#ffffff',
          element: 'ice',
          radius: 7.5,
          style: 'wisp',
          burstCount: 9,
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 24,
          y: heroFootY,
          width: 18,
          height: isUlt ? 114 : 84,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.1,
          kind: 'ice',
          color: '#3b82f6',
          coreColor: '#e0f2fe',
          delay: scaleD(0.14 + s * 0.05),
          maxLife: dur(0.72),
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'ice',
          sx: heroCenterX + (b - 1) * 32,
          sy: 14,
          tx: heroCenterX + (b - 1) * 12,
          ty: heroFootY,
          width: isUlt ? 30 : 22,
          delay: scaleD(0.18 + b * 0.08),
          maxLife: dur(0.54),
          isFinisher: isUlt && b === 0,
          kind: 'pillar',
        });
      }
      break;
    }

    case 'boss_shadow_inquisitor': {
      makeOverlay('scythe_arc', {
        x: heroCenterX + 18,
        y: heroCenterY - 8,
        tx: heroCenterX - 36,
        ty: heroCenterY + 12,
        color: '#66c8ff',
        coreColor: '#f8fafc',
        accentColor: '#1e1b4b',
        scale: rf * 1.02,
        delay: 0.06,
        maxLife: isUlt ? 0.88 : 0.64,
      });
      if (isSig) {
        makeOverlay('spear_pierce', {
          x: enemyX,
          y: enemyY,
          tx: heroCenterX,
          ty: heroCenterY,
          color: '#93c5fd',
          coreColor: '#ffffff',
          accentColor: '#0f172a',
          scale: isUlt ? 1.28 : 0.96,
          delay: 0.14,
          maxLife: 0.72,
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 14 + (i % 4) * 9,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: -8 + (i % 3) * 10,
          delay: scaleD(i * 0.04),
          duration: dur(0.24),
          color: i % 2 === 0 ? '#7dd3fc' : '#64748b',
          coreColor: '#f8fafc',
          element: 'ice',
          radius: 7,
          style: 'lance',
          burstCount: 8,
        });
      }
      break;
    }

    case 'boss_cult_gideon': {
      makeOverlay('cross_spear_drop', {
        x: heroCenterX,
        y: 22,
        tx: heroCenterX,
        ty: heroFootY - 12,
        color: '#ff5722',
        coreColor: '#fff3e0',
        accentColor: '#1f0c14',
        scale: isUlt ? 1.38 : isSig ? 1.08 : 0.76,
        delay: 0.06,
        maxLife: isUlt ? 1.02 : 0.76,
      });
      if (isSig) {
        makeOverlay('seal_chains_x', {
          x: heroCenterX,
          y: heroCenterY,
          color: '#ff7043',
          coreColor: '#ffd54f',
          accentColor: '#1a0a10',
          scale: isUlt ? 1.25 : 0.95,
          delay: 0.12,
          maxLife: 0.85,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'fire',
          sx: heroCenterX + (b - 1) * 28,
          sy: 10,
          tx: heroCenterX + (b - 1) * 10,
          ty: heroFootY,
          width: isUlt ? 34 : 24,
          delay: scaleD(0.14 + b * 0.08),
          maxLife: dur(0.56),
          isFinisher: isUlt && b === 0,
          kind: 'pillar',
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 12,
          tx: heroCenterX,
          ty: heroCenterY,
          arcHeight: 16,
          delay: scaleD(i * 0.06),
          duration: dur(0.28),
          color: '#ff5722',
          coreColor: '#ffe082',
          element: 'fire',
          radius: 8,
          style: 'lance',
          burstCount: 10,
        });
      }
      break;
    }

    case 'boss_abyss_vanguard_knight': {
      makeOverlay('spear_pierce', {
        x: enemyX,
        y: enemyY,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#a855f7',
        coreColor: '#fff59d',
        accentColor: '#111827',
        scale: isUlt ? 1.38 : isSig ? 1.08 : 0.8,
        delay: 0.04,
        maxLife: isUlt ? 0.92 : 0.68,
      });
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBolt({
          sx: enemyX,
          sy: enemyY - 12 + b * 14,
          tx: heroCenterX,
          ty: heroCenterY,
          color: b % 2 === 0 ? '#ffd54f' : '#9333ea',
          coreColor: '#ffffff',
          width: isUlt ? 7 : 5.2,
          branches: 3,
          delay: scaleD(0.1 + b * 0.07),
          maxLife: dur(0.38),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: 6,
          delay: scaleD(i * 0.045),
          duration: dur(0.24),
          color: '#c084fc',
          coreColor: '#fffde7',
          element: 'lightning',
          radius: 8.5,
          style: 'lance',
          burstCount: 10,
        });
      }
      break;
    }

    case 'boss_archbishop_malakai': {
      // Live vfx.element adaptation (School showdown & Ch.6 Awakened Malakai)
      makeOverlay('cross_spear_drop', {
        x: heroCenterX,
        y: 18,
        tx: heroCenterX,
        ty: heroFootY - 8,
        color: livePal.main,
        coreColor: livePal.core,
        accentColor: '#160b24',
        scale: isUlt ? 1.4 : isSig ? 1.08 : 0.78,
        delay: 0.05,
        maxLife: isUlt ? 1.1 : 0.82,
      });
      if (isSig) {
        makeOverlay('seal_chains_x', {
          x: heroCenterX,
          y: heroCenterY,
          color: '#ffd54f',
          coreColor: livePal.core,
          accentColor: '#190c29',
          scale: isUlt ? 1.32 : 1.0,
          delay: 0.14,
          maxLife: 0.94,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: vfx.element,
          sx: heroCenterX + (b - 1.5) * 28,
          sy: 12,
          tx: heroCenterX + (b - 1.5) * 10,
          ty: heroFootY,
          width: isUlt ? 38 : 26,
          delay: scaleD(0.14 + b * 0.07),
          maxLife: dur(0.58),
          isFinisher: isUlt && b === 0,
          kind: isUlt && b === 0 ? 'supernova' : 'pillar',
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 12,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: 16,
          delay: scaleD(i * 0.045),
          duration: dur(0.28),
          color: livePal.main,
          coreColor: livePal.core,
          element: vfx.element,
          radius: 8.5,
          style: 'wisp',
          burstCount: 10,
        });
      }
      break;
    }

    // --- Hidden EX & Ch.5 Abyss Constellation Raid Bosses (7) ---
    case 'boss_night_crow': {
      makeOverlay('scythe_arc', {
        x: heroCenterX + 36,
        y: heroCenterY - 24,
        tx: heroCenterX - 38,
        ty: heroCenterY + 26,
        color: '#a855f7',
        coreColor: '#fff59d',
        accentColor: '#0f0a1c',
        scale: isUlt ? 1.45 : isSig ? 1.15 : 0.82,
        delay: 0.04,
        maxLife: isUlt ? 0.96 : 0.72,
      });
      makeOverlay('feather_flurry', {
        color: '#7c3aed',
        coreColor: '#fde047',
        accentColor: '#0f0a1c',
        scale: rf,
        delay: 0,
        maxLife: 0.86,
      });
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBolt({
          sx: enemyX,
          sy: enemyY - 20 + b * 14,
          tx: heroCenterX,
          ty: heroCenterY,
          color: b % 2 === 0 ? '#ffd54f' : '#9333ea',
          coreColor: '#ffffff',
          width: isUlt ? 7 : 5.2,
          branches: 3,
          delay: scaleD(0.12 + b * 0.07),
          maxLife: dur(0.42),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: -14 + (i % 3) * 16,
          delay: scaleD(i * 0.04),
          duration: dur(0.25),
          color: '#7e22ce',
          coreColor: '#fff59d',
          element: 'lightning',
          radius: 7.5,
          style: 'wing',
          burstCount: 8,
        });
      }
      break;
    }

    case 'boss_mirror_archmage': {
      // Live vfx.element adaptation (ice <-> lightning inversion)
      makeOverlay('mirror_refract', {
        x: enemyX - 20,
        y: enemyY,
        tx: heroCenterX,
        ty: heroCenterY,
        color: livePal.main,
        coreColor: '#ffffff',
        accentColor: vfx.element === 'ice' ? '#c084fc' : '#66c8ff',
        scale: isUlt ? 1.38 : isSig ? 1.1 : 0.8,
        delay: 0.02,
        maxLife: isUlt ? 1.05 : 0.78,
      });
      if (isSig) {
        makeOverlay('prism_web', {
          color: livePal.main,
          coreColor: '#ffffff',
          accentColor: '#e0aaff',
          scale: isUlt ? 1.32 : 1.0,
          delay: 0.1,
          maxLife: 0.92,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: vfx.element,
          sx: midX + (b % 2 === 0 ? -40 : 40),
          sy: midY - 60 + b * 24,
          tx: heroCenterX,
          ty: heroCenterY,
          width: isUlt ? 26 : 18,
          delay: scaleD(0.14 + b * 0.06),
          maxLife: dur(0.5),
          isFinisher: isUlt && b === 0,
          kind: isUlt && b === 0 ? 'supernova' : 'pillar',
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 12,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: 10 + (i % 2) * 16,
          delay: scaleD(i * 0.045),
          duration: dur(0.28),
          color: livePal.main,
          coreColor: '#ffffff',
          element: vfx.element,
          radius: 7.5,
          style: 'lance',
          burstCount: 10,
        });
      }
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 26 : 12, 170, 'prism');
      break;
    }

    case 'boss_marionette_queen': {
      makeOverlay('puppet_threads', {
        x: enemyX,
        y: enemyY - 52,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#f4c542',
        coreColor: '#fff5e6',
        accentColor: '#ec4899',
        scale: isUlt ? 1.35 : rf,
        delay: 0,
        maxLife: isUlt ? 1.15 : 0.85,
      });
      makeOverlay('rose_score_storm', {
        x: midX,
        y: midY - 18,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#fb7185',
        coreColor: '#fff8e1',
        accentColor: '#f59e0b',
        scale: isUlt ? 1.38 : isSig ? 1.05 : 0.78,
        delay: 0.08,
        maxLife: isUlt ? 1.18 : 0.88,
      });
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 18 + (i % 4) * 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: 28,
          delay: scaleD(i * 0.045),
          duration: dur(0.32),
          color: i % 2 === 0 ? '#f43f5e' : '#f59e0b',
          coreColor: '#fff1f2',
          element: 'earth',
          radius: 7.5,
          style: 'wisp',
          burstCount: 9,
        });
      }
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 24 : 12, 140, 'leaf');
      break;
    }

    case 'boss_abyssal_glacier_wyrm': {
      makeOverlay('glacier_breath', {
        x: enemyX - 24,
        y: enemyY - 12,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#7dd3fc',
        coreColor: '#ffffff',
        accentColor: '#1e3a8a',
        scale: isUlt ? 1.46 : isSig ? 1.16 : 0.84,
        delay: 0.03,
        maxLife: isUlt ? 1.16 : 0.86,
      });
      if (isSig) {
        makeOverlay('dragon_breath', {
          x: enemyX - 18,
          y: enemyY - 16,
          tx: heroCenterX,
          ty: heroCenterY,
          color: '#38bdf8',
          coreColor: '#f0f9ff',
          accentColor: '#c084fc',
          scale: isUlt ? 1.32 : 1.0,
          delay: 0.14,
          maxLife: 0.94,
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 24,
          y: heroFootY,
          width: 22,
          height: isUlt ? 136 : 98,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.1,
          kind: 'ice',
          color: '#7dd3fc',
          coreColor: '#ffffff',
          delay: scaleD(0.12 + s * 0.045),
          maxLife: dur(0.82),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 16,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: 10,
          delay: scaleD(i * 0.045),
          duration: dur(0.28),
          color: '#38bdf8',
          coreColor: '#ffffff',
          element: 'ice',
          radius: 9,
          style: 'lance',
          burstCount: 11,
        });
      }
      break;
    }

    case 'boss_chronos_archivist': {
      makeOverlay('hourglass_shock', {
        x: heroCenterX,
        y: heroCenterY - 14,
        color: '#ffd54f',
        coreColor: '#e0f7fa',
        accentColor: '#3b82f6',
        scale: isUlt ? 1.42 : isSig ? 1.12 : 0.82,
        delay: 0.02,
        maxLife: isUlt ? 1.18 : 0.86,
      });
      if (isSig) {
        makeOverlay('clock_sword_gears', {
          x: enemyX - 18,
          y: enemyY,
          tx: heroCenterX,
          ty: heroCenterY,
          color: '#93c5fd',
          coreColor: '#fff5c8',
          accentColor: '#b48a2c',
          scale: isUlt ? 1.28 : 0.96,
          delay: 0.12,
          maxLife: 0.94,
        });
      }
      if (isUlt) {
        makeOverlay('black_hole_corona', {
          x: heroCenterX,
          y: heroCenterY,
          color: '#60a5fa',
          coreColor: '#0c081a',
          accentColor: '#ffd54f',
          scale: 1.26,
          delay: 0.18,
          maxLife: 1.18,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'ice',
          sx: heroCenterX + (b - 1.5) * 32,
          sy: 12,
          tx: heroCenterX + (b - 1.5) * 12,
          ty: heroFootY,
          width: isUlt ? 34 : 24,
          delay: scaleD(0.16 + b * 0.07),
          maxLife: dur(0.56),
          isFinisher: isUlt && b === 0,
          kind: 'pillar',
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 12,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: 16,
          delay: scaleD(i * 0.045),
          duration: dur(0.29),
          color: i % 2 === 0 ? '#7dd3fc' : '#ffd54f',
          coreColor: '#ffffff',
          element: 'ice',
          radius: 8,
          style: 'wisp',
          burstCount: 10,
        });
      }
      break;
    }

    case 'boss_void_eclipse_leviathan': {
      makeOverlay('black_hole_corona', {
        x: enemyX - 18,
        y: enemyY - 8,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#ff6e30',
        coreColor: '#0b0614',
        accentColor: '#ffd54f',
        scale: isUlt ? 1.44 : isSig ? 1.14 : 0.84,
        delay: 0,
        maxLife: isUlt ? 1.2 : 0.86,
      });
      if (isSig) {
        makeOverlay('dragon_breath', {
          x: enemyX - 24,
          y: enemyY - 12,
          tx: heroCenterX,
          ty: heroCenterY,
          color: '#ff5722',
          coreColor: '#ffe082',
          accentColor: '#4c1d95',
          scale: isUlt ? 1.38 : 1.05,
          delay: 0.14,
          maxLife: 0.96,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'fire',
          sx: enemyX,
          sy: enemyY - 18 + b * 10,
          tx: heroCenterX,
          ty: heroCenterY + (b - 2) * 12,
          width: isUlt ? 42 : 28,
          delay: scaleD(0.12 + b * 0.06),
          maxLife: dur(0.58),
          isFinisher: isUlt && b === 0,
          kind: b === 0 && isUlt ? 'supernova' : 'meteor',
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 16,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: 16,
          delay: scaleD(i * 0.04),
          duration: dur(0.28),
          color: i % 2 === 0 ? '#ff6e30' : '#ffd54f',
          coreColor: '#fff5c8',
          element: 'fire',
          radius: 9,
          style: 'orb',
          burstCount: 11,
        });
      }
      break;
    }

    case 'boss_lumia_founder_echo': {
      makeOverlay('zodiac_judgment', {
        x: heroCenterX,
        y: heroCenterY - 8,
        color: '#ffd54f',
        coreColor: '#fffde7',
        accentColor: '#a855f7',
        scale: isUlt ? 1.48 : isSig ? 1.15 : 0.82,
        delay: 0.02,
        maxLife: isUlt ? 1.25 : 0.9,
      });
      if (isSig) {
        makeOverlay('solar_halo', {
          x: enemyX,
          y: enemyY - 22,
          color: '#ffe082',
          coreColor: '#ffffff',
          accentColor: '#c084fc',
          scale: isUlt ? 1.32 : 1.0,
          delay: 0.08,
          maxLife: 1.0,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'lightning',
          sx: heroCenterX + (b - 2) * 28,
          sy: 8,
          tx: heroCenterX + (b - 2) * 10,
          ty: heroFootY,
          width: isUlt ? 38 : 26,
          delay: scaleD(0.14 + b * 0.06),
          maxLife: dur(0.6),
          isFinisher: isUlt && b === 0,
          kind: b === 0 && isUlt ? 'supernova' : 'pillar',
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 20,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: 20,
          delay: scaleD(i * 0.04),
          duration: dur(0.28),
          color: i % 2 === 0 ? '#ffd54f' : '#c084fc',
          coreColor: '#ffffff',
          element: 'lightning',
          radius: 8.5,
          style: 'wisp',
          burstCount: 11,
        });
      }
      spawnStar(heroCenterX, heroCenterY - 12, isUlt ? 64 : 42, 8, '#ffd54f', '#ffffff', scaleD(0.2), dur(0.55));
      break;
    }

    // --- Ch.6 Demon Citadel Finale Bosses (2) ---
    case 'boss_demon_archduke_balor': {
      makeOverlay('halberd_cleave', {
        x: enemyX - 24,
        y: enemyY - 16,
        tx: heroCenterX - 18,
        ty: heroCenterY + 12,
        color: '#ff3d00',
        coreColor: '#ffe082',
        accentColor: '#1f0707',
        scale: isUlt ? 1.46 : isSig ? 1.16 : 0.84,
        delay: 0.04,
        maxLife: isUlt ? 1.05 : 0.78,
      });
      if (isSig) {
        makeOverlay('meteor_slash', {
          color: '#ff5722',
          coreColor: '#fff5c8',
          accentColor: '#b71c1c',
          scale: isUlt ? 1.32 : 1.0,
          delay: 0.14,
          maxLife: 0.86,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'fire',
          sx: heroCenterX + (b - 1.5) * 30,
          sy: 10,
          tx: heroCenterX + (b - 1.5) * 12,
          ty: heroFootY,
          width: isUlt ? 42 : 28,
          delay: scaleD(0.14 + b * 0.07),
          maxLife: dur(0.6),
          isFinisher: isUlt && b === 0,
          kind: isUlt && b === 0 ? 'supernova' : 'pillar',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 28,
          y: heroFootY,
          width: 24,
          height: isUlt ? 124 : 92,
          tilt: (s % 2 === 0 ? 1 : -1) * 0.12,
          kind: 'monolith',
          color: '#d84315',
          coreColor: '#ffe082',
          delay: scaleD(0.16 + s * 0.05),
          maxLife: dur(0.76),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 12,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: 16,
          delay: scaleD(i * 0.04),
          duration: dur(0.28),
          color: '#ff5722',
          coreColor: '#fff59d',
          element: 'fire',
          radius: 9.5,
          style: 'orb',
          burstCount: 12,
        });
      }
      break;
    }

    case 'boss_demon_king_malleus': {
      // Live vfx.element adaptation across Malleus crown shifts!
      if (isUlt) {
        // Total Solar Eclipse black-gold sun + live element-tinted triple cataclysm rays + black-gold prism shockwave
        makeOverlay('eclipse_sun', {
          x: midX,
          y: Math.max(h * 0.2, h * 0.26),
          tx: heroCenterX,
          ty: heroCenterY,
          color: '#ffd54f',
          coreColor: '#0c0714',
          accentColor: livePal.main,
          scale: 1.5,
          delay: 0,
          maxLife: 1.48,
        });
        makeOverlay('malleus_cataclysm', {
          x: enemyX - 18,
          y: enemyY - 14,
          tx: heroCenterX,
          ty: heroCenterY,
          color: livePal.main,
          coreColor: livePal.core,
          accentColor: '#ffd54f',
          scale: 1.48,
          delay: 0.08,
          maxLife: 1.42,
        });
        makeOverlay('zodiac_judgment', {
          x: heroCenterX,
          y: heroCenterY,
          color: '#ffd54f',
          coreColor: livePal.core,
          accentColor: '#120a21',
          scale: 1.38,
          delay: 0.22,
          maxLife: 1.25,
        });
        spawnBurst(heroCenterX, heroCenterY, 34, 210, 'prism');
        spawnStar(heroCenterX, heroCenterY, 76, 8, '#ffd54f', livePal.core, scaleD(0.24), dur(0.68));
      } else {
        makeOverlay('meteor_slash', {
          color: livePal.main,
          coreColor: livePal.core,
          accentColor: '#160a26',
          scale: isSig ? 1.22 : 0.85,
          delay: 0.04,
          maxLife: isSig ? 0.88 : 0.62,
        });
        if (isSig) {
          makeOverlay('seal_chains_x', {
            x: heroCenterX,
            y: heroCenterY,
            color: '#ffd54f',
            coreColor: livePal.core,
            accentColor: '#160a26',
            scale: 1.15,
            delay: 0.1,
            maxLife: 0.9,
          });
          makeOverlay('cross_spear_drop', {
            x: heroCenterX,
            y: 16,
            tx: heroCenterX,
            ty: heroFootY - 8,
            color: livePal.main,
            coreColor: '#ffd54f',
            accentColor: '#12071c',
            scale: 1.15,
            delay: 0.18,
            maxLife: 0.95,
          });
        }
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: vfx.element,
          sx: enemyX,
          sy: enemyY - 22 + b * 8,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 14,
          ty: heroCenterY,
          width: isUlt ? 44 : 28,
          delay: scaleD(0.1 + b * 0.055),
          maxLife: dur(0.62),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b === 0 ? 'supernova' : b % 2 === 0 ? 'pillar' : 'meteor',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 28,
          y: heroFootY,
          width: 24,
          height: isUlt ? 132 : 94,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.1,
          kind: 'monolith',
          color: '#1f1230',
          coreColor: '#ffd54f',
          delay: scaleD(0.18 + s * 0.05),
          maxLife: dur(0.84),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 14,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 16,
          arcHeight: 14 + (i % 3) * 12,
          delay: scaleD(i * 0.038),
          duration: dur(0.28),
          color: i % 2 === 0 ? livePal.main : '#ffd54f',
          coreColor: livePal.core,
          element: vfx.element,
          radius: isUlt ? 10 : 8,
          style: i % 2 === 0 ? 'lance' : 'wisp',
          burstCount: 12,
        });
      }
      break;
    }

    // --- v10.0 New Expedition & Demon Inner Sanctum Bosses (6) ---
    case 'boss_windmill_scarecrow_baron': {
      // Spinning autumn windmill blades + pumpkin ember & vine spiral
      makeOverlay('windmill_blades', {
        x: enemyX,
        y: enemyY - 10,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#f59e0b',
        coreColor: '#fff3c4',
        accentColor: '#4d7c0f',
        scale: isUlt ? 1.38 : isSig ? 1.12 : 0.85,
        delay: 0.02,
        maxLife: isUlt ? 1.05 : 0.78,
      });
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 10 + ((i % 3) - 1) * 14,
          tx: heroCenterX + ((i % 2) - 0.5) * 20,
          ty: heroCenterY + ((i % 3) - 1) * 12,
          arcHeight: 28 + (i % 3) * 14,
          delay: scaleD(i * 0.055),
          duration: dur(0.32),
          color: i % 2 === 0 ? '#f97316' : '#84cc16',
          coreColor: '#fff7d6',
          element: i % 2 === 0 ? 'fire' : 'earth',
          radius: isUlt ? 10.5 : 8,
          style: i % 2 === 0 ? 'orb' : 'boulder',
          burstCount: isUlt ? 13 : 9,
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 24,
          y: heroFootY,
          width: 22,
          height: isUlt ? 108 : 80,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.14,
          kind: 'thorn',
          color: '#65a30d',
          coreColor: '#fde68a',
          delay: scaleD(0.16 + s * 0.05),
          maxLife: dur(0.68),
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: b % 2 === 0 ? 'earth' : 'fire',
          sx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 26,
          sy: heroFootY - 135,
          tx: heroCenterX,
          ty: heroFootY,
          width: isUlt ? 38 : 26,
          delay: scaleD(0.18 + b * 0.08),
          maxLife: dur(0.64),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: 'vortex',
        });
      }
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 24 : 12, 165, 'leaf');
      break;
    }

    case 'boss_aqueduct_hydradrake': {
      // Twin intersecting aqua-frost dragon breath arcs & crystalline pillars
      makeOverlay('twin_hydra_breath', {
        x: enemyX - 10,
        y: enemyY - 18,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#38bdf8',
        coreColor: '#f0f9ff',
        accentColor: '#1d4ed8',
        scale: isUlt ? 1.42 : isSig ? 1.14 : 0.88,
        delay: 0.03,
        maxLife: isUlt ? 1.12 : 0.84,
      });
      if (isSig) {
        makeOverlay('tidal_vortex', {
          x: heroCenterX,
          y: heroFootY - 12,
          color: '#22d3ee',
          coreColor: '#e0f2fe',
          accentColor: '#0284c7',
          scale: isUlt ? 1.3 : 1.0,
          delay: 0.14,
          maxLife: 0.86,
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        const upperHead = i % 2 === 0;
        spawnOrb({
          sx: enemyX - (upperHead ? 16 : 4),
          sy: enemyY + (upperHead ? -26 : 12),
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: upperHead ? -20 : 26,
          delay: scaleD(i * 0.045),
          duration: dur(0.3),
          color: upperHead ? '#38bdf8' : '#60a5fa',
          coreColor: '#f0f9ff',
          element: 'ice',
          radius: isUlt ? 10 : 8,
          style: upperHead ? 'lance' : 'orb',
          burstCount: isUlt ? 12 : 9,
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 22,
          y: heroFootY,
          width: 21,
          height: isUlt ? 122 : 90,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.11,
          kind: 'ice',
          color: '#38bdf8',
          coreColor: '#e0f2fe',
          delay: scaleD(0.14 + s * 0.045),
          maxLife: dur(0.76),
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'ice',
          sx: enemyX,
          sy: enemyY - 22 + b * 20,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 16,
          ty: heroCenterY,
          width: isUlt ? 36 : 26,
          delay: scaleD(0.1 + b * 0.065),
          maxLife: dur(0.58),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: b === 0 ? 'vortex' : 'pillar',
        });
      }
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 26 : 14, 175, 'shard');
      break;
    }

    case 'boss_marsh_plague_alchemist': {
      // Bubbling toxic emerald mist & shattering flask barrage
      makeOverlay('plague_flask_barrage', {
        x: enemyX,
        y: enemyY - 12,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#22c55e',
        coreColor: '#ecfccb',
        accentColor: '#991b1b',
        scale: isUlt ? 1.44 : isSig ? 1.15 : 0.88,
        delay: 0.02,
        maxLife: isUlt ? 1.18 : 0.86,
      });
      if (isSig) {
        makeOverlay('thorn_mist', {
          x: heroCenterX,
          y: heroCenterY + 6,
          color: '#4ade80',
          coreColor: '#d9f99d',
          accentColor: '#6b21a8',
          scale: isUlt ? 1.38 : 1.05,
          delay: 0.16,
          maxLife: 0.96,
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX - 6,
          sy: enemyY - 14 + (i % 3) * 10,
          tx: heroCenterX + ((i % 3) - 1) * 18,
          ty: heroCenterY + ((i % 2) - 0.5) * 16,
          arcHeight: 34 + (i % 4) * 12,
          delay: scaleD(i * 0.042),
          duration: dur(0.32),
          color: i % 3 === 0 ? '#a3e635' : i % 3 === 1 ? '#22c55e' : '#a855f7',
          coreColor: '#f7fee7',
          element: 'earth',
          radius: isUlt ? 10 : 8,
          style: i % 2 === 0 ? 'orb' : 'wisp',
          burstCount: isUlt ? 14 : 10,
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 24,
          y: heroFootY,
          width: 22,
          height: isUlt ? 124 : 92,
          tilt: (s % 2 === 0 ? 1 : -1) * 0.13,
          kind: 'thorn',
          color: s % 2 === 0 ? '#16a34a' : '#7e22ce',
          coreColor: '#d9f99d',
          delay: scaleD(0.16 + s * 0.045),
          maxLife: dur(0.78),
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'earth',
          sx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 28,
          sy: 14,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 10,
          ty: heroFootY,
          width: isUlt ? 38 : 26,
          delay: scaleD(0.16 + b * 0.07),
          maxLife: dur(0.6),
          isFinisher: isUlt && b === 0,
          kind: isUlt && b === 0 ? 'vortex' : 'pillar',
        });
      }
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 28 : 14, 185, 'leaf');
      break;
    }

    case 'boss_dungeon_warden_cerberus': {
      // Triple-headed ember fang rush & iron warden chains
      makeOverlay('cerberus_fang_rush', {
        x: enemyX - 14,
        y: enemyY,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#f97316',
        coreColor: '#fef08a',
        accentColor: '#7f1d1d',
        scale: isUlt ? 1.44 : isSig ? 1.15 : 0.88,
        delay: 0.03,
        maxLife: isUlt ? 1.1 : 0.82,
      });
      if (isSig) {
        makeOverlay('seal_chains_x', {
          x: heroCenterX,
          y: heroCenterY,
          color: '#fb923c',
          coreColor: '#fef3c7',
          accentColor: '#374151',
          scale: isUlt ? 1.32 : 1.02,
          delay: 0.14,
          maxLife: 0.9,
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        const headIdx = i % 3;
        spawnOrb({
          sx: enemyX - headIdx * 10,
          sy: enemyY + (headIdx - 1) * 18,
          tx: heroCenterX,
          ty: heroCenterY + (headIdx - 1) * 14,
          arcHeight: 12 + headIdx * 8,
          delay: scaleD(i * 0.04),
          duration: dur(0.27),
          color: headIdx === 1 ? '#ef4444' : '#f97316',
          coreColor: '#fef9c3',
          element: 'fire',
          radius: isUlt ? 10.5 : 8.5,
          style: i % 2 === 0 ? 'lance' : 'orb',
          burstCount: isUlt ? 13 : 9,
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 28,
          y: heroFootY,
          width: 24,
          height: isUlt ? 124 : 92,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.12,
          kind: 'monolith',
          color: '#b91c1c',
          coreColor: '#fde047',
          delay: scaleD(0.18 + s * 0.05),
          maxLife: dur(0.76),
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'fire',
          sx: enemyX,
          sy: enemyY - 26 + b * 14,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 14,
          ty: heroCenterY,
          width: isUlt ? 40 : 28,
          delay: scaleD(0.12 + b * 0.06),
          maxLife: dur(0.6),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b === 0 ? 'supernova' : 'meteor',
        });
      }
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 28 : 14, 195, 'shard');
      break;
    }

    case 'boss_hangar_magitek_colossus': {
      // Clockwork orbital cannon beams & golden thunder shockwaves (hasEclipseCorona on ultimate)
      makeOverlay('magitek_orbital_cannon', {
        x: heroCenterX,
        y: heroCenterY,
        tx: heroCenterX,
        ty: heroFootY,
        color: '#facc15',
        coreColor: '#ffffff',
        accentColor: '#4338ca',
        scale: isUlt ? 1.48 : isSig ? 1.18 : 0.9,
        delay: 0.03,
        maxLife: isUlt ? 1.24 : 0.9,
      });
      if (isSig) {
        makeOverlay('clock_sword_gears', {
          x: enemyX,
          y: enemyY - 12,
          tx: heroCenterX,
          ty: heroCenterY,
          color: '#fbbf24',
          coreColor: '#fef9c3',
          accentColor: '#312e81',
          scale: isUlt ? 1.32 : 1.04,
          delay: 0.14,
          maxLife: 0.88,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'lightning',
          sx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 26,
          sy: 8,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 8,
          ty: heroFootY,
          width: isUlt ? 44 : 30,
          delay: scaleD(0.1 + b * 0.06),
          maxLife: dur(0.66),
          isFinisher: isUlt && b === Math.floor(spec.beamCount / 2),
          kind: isUlt && b === 0 ? 'supernova' : 'pillar',
        });
      }
      for (let b = 0; b < (isUlt ? 4 : isSig ? 2 : 1); b += 1) {
        spawnBolt({
          sx: enemyX,
          sy: enemyY - 22 + b * 10,
          mx: midX,
          my: midY + (b % 2 === 0 ? -38 : 38),
          tx: heroCenterX,
          ty: heroCenterY + (b - 1.5) * 10,
          color: b % 2 === 0 ? '#facc15' : '#818cf8',
          coreColor: '#ffffff',
          width: isUlt ? 7 : 4.8,
          branches: isUlt ? 4 : 2,
          delay: scaleD(0.08 + b * 0.065),
          maxLife: dur(0.42),
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 26,
          y: heroFootY,
          width: 24,
          height: isUlt ? 130 : 96,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.09,
          kind: 'monolith',
          color: '#1e1b4b',
          coreColor: '#facc15',
          delay: scaleD(0.18 + s * 0.045),
          maxLife: dur(0.82),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 12,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 16,
          arcHeight: 10 + (i % 3) * 8,
          delay: scaleD(i * 0.04),
          duration: dur(0.26),
          color: i % 2 === 0 ? '#facc15' : '#6366f1',
          coreColor: '#ffffff',
          element: 'lightning',
          radius: isUlt ? 10 : 8,
          style: 'lance',
          burstCount: 12,
        });
      }
      if (isUlt) {
        spawnStar(heroCenterX, heroCenterY, 72, 8, '#facc15', '#ffffff', scaleD(0.22), dur(0.62));
      }
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 32 : 16, 205, 'prism');
      break;
    }

    case 'boss_sanctum_eclipse_twin_knights': {
      // Live vfx.element adaptation: switches between silver-ice crescent greatsword slashes & solar-lightning halberd strikes!
      const isIcePhase = vfx.element === 'ice';
      const primaryColor = isIcePhase ? '#bae6fd' : '#ffd54f';
      const secondaryColor = isIcePhase ? '#ffd54f' : '#7dd3fc';
      const accentColor = isIcePhase ? '#1e3a8a' : '#4c1d95';
      const activeElem: ElementType = vfx.element;
      const counterElem: ElementType = isIcePhase ? 'lightning' : 'ice';

      makeOverlay('eclipse_twin_cross', {
        x: enemyX - 18,
        y: enemyY - 14,
        tx: heroCenterX,
        ty: heroCenterY,
        color: primaryColor,
        coreColor: '#ffffff',
        accentColor,
        scale: isUlt ? 1.5 : isSig ? 1.2 : 0.9,
        delay: 0.03,
        maxLife: isUlt ? 1.3 : 0.92,
      });
      if (isSig) {
        makeOverlay(isIcePhase ? 'halberd_cleave' : 'meteor_slash', {
          x: enemyX - 10,
          y: enemyY - 12,
          tx: heroCenterX,
          ty: heroCenterY,
          color: secondaryColor,
          coreColor: '#ffffff',
          accentColor: '#160a26',
          scale: isUlt ? 1.34 : 1.05,
          delay: 0.14,
          maxLife: 0.94,
        });
      }
      if (isUlt) {
        makeOverlay('zodiac_judgment', {
          x: heroCenterX,
          y: heroCenterY,
          color: primaryColor,
          coreColor: '#ffffff',
          accentColor: secondaryColor,
          scale: 1.36,
          delay: 0.22,
          maxLife: 1.22,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        const usePrimary = b % 2 === 0;
        spawnBeam({
          element: usePrimary ? activeElem : counterElem,
          sx: enemyX - (usePrimary ? 16 : -10),
          sy: enemyY - 24 + b * 8,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 14,
          ty: heroCenterY,
          width: isUlt ? 44 : 28,
          delay: scaleD(0.08 + b * 0.055),
          maxLife: dur(0.64),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b === 0 ? 'supernova' : usePrimary ? 'pillar' : 'meteor',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 26,
          y: heroFootY,
          width: 22,
          height: isUlt ? 132 : 96,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.11,
          kind: isIcePhase ? 'ice' : 'monolith',
          color: s % 2 === 0 ? primaryColor : accentColor,
          coreColor: '#ffffff',
          delay: scaleD(0.16 + s * 0.045),
          maxLife: dur(0.84),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        const usePrimary = i % 2 === 0;
        spawnOrb({
          sx: enemyX,
          sy: enemyY + (usePrimary ? -20 : 12),
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 15,
          arcHeight: usePrimary ? -16 : 22,
          delay: scaleD(i * 0.036),
          duration: dur(0.27),
          color: usePrimary ? primaryColor : secondaryColor,
          coreColor: '#ffffff',
          element: usePrimary ? activeElem : counterElem,
          radius: isUlt ? 10.5 : 8.5,
          style: usePrimary ? 'lance' : 'wing',
          burstCount: 13,
        });
      }
      spawnStar(
        heroCenterX,
        heroCenterY,
        isUlt ? 76 : 48,
        8,
        primaryColor,
        secondaryColor,
        scaleD(0.22),
        dur(0.66)
      );
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 34 : 18, 212, 'prism');
      break;
    }

    case 'boss_rose_labyrinth_queen_alice': {
      makeOverlay('rose_clock_cards', {
        x: enemyX - 10,
        y: enemyY - 12,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#f43f5e',
        coreColor: '#fde68a',
        accentColor: '#881337',
        scale: isUlt ? 1.44 : isSig ? 1.15 : 0.88,
        delay: 0.03,
        maxLife: isUlt ? 1.24 : 0.88,
      });
      if (isUlt) {
        makeOverlay('clock_sword_gears', {
          x: heroCenterX,
          y: heroCenterY,
          color: '#fbbf24',
          coreColor: '#fff1f2',
          accentColor: '#be123c',
          scale: 1.26,
          delay: 0.16,
          maxLife: 1.04,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: b % 2 === 0 ? 'fire' : 'earth',
          sx: enemyX,
          sy: enemyY - 16 + b * 10,
          tx: heroCenterX,
          ty: heroCenterY,
          width: isUlt ? 34 : 22,
          delay: scaleD(0.08 + b * 0.06),
          maxLife: dur(0.54),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt ? 'pillar' : 'supernova',
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 12 + (i % 3) * 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: i % 2 === 0 ? 22 : -14,
          delay: scaleD(i * 0.045),
          duration: dur(0.28),
          color: i % 2 === 0 ? '#fb7185' : '#fbbf24',
          coreColor: '#fff1f2',
          element: 'fire',
          radius: isUlt ? 9.5 : 7.5,
          style: i % 2 === 0 ? 'wisp' : 'lance',
          burstCount: 10,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 64 : 42, 8, '#f43f5e', '#fde68a', scaleD(0.2), dur(0.58));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 26 : 14, 185, 'leaf');
      break;
    }

    case 'boss_aetheria_wind_harbor_archon': {
      makeOverlay('zephyr_storm_compass', {
        x: enemyX - 16,
        y: enemyY - 10,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#38bdf8',
        coreColor: '#fef08a',
        accentColor: '#0284c7',
        scale: isUlt ? 1.48 : isSig ? 1.18 : 0.9,
        delay: 0.02,
        maxLife: isUlt ? 1.26 : 0.9,
      });
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'lightning',
          sx: enemyX - 14,
          sy: enemyY - 26 + b * 12,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 12,
          ty: heroCenterY,
          width: isUlt ? 38 : 24,
          delay: scaleD(0.06 + b * 0.055),
          maxLife: dur(0.56),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b === 0 ? 'pillar' : 'vortex',
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 18 + (i % 4) * 8,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 16,
          arcHeight: i % 2 === 0 ? -18 : 24,
          delay: scaleD(i * 0.036),
          duration: dur(0.24),
          color: i % 2 === 0 ? '#7dd3fc' : '#facc15',
          coreColor: '#ffffff',
          element: 'lightning',
          radius: isUlt ? 9.5 : 7.5,
          style: 'wing',
          burstCount: 11,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 68 : 44, 8, '#38bdf8', '#fef08a', scaleD(0.18), dur(0.58));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 28 : 15, 200, 'dot');
      break;
    }

    case 'boss_aetheria_starfall_leviathan': {
      makeOverlay('starfall_cascade', {
        x: enemyX - 12,
        y: enemyY - 24,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#67e8f9',
        coreColor: '#e0f2fe',
        accentColor: '#1d4ed8',
        scale: isUlt ? 1.5 : isSig ? 1.2 : 0.92,
        delay: 0.02,
        maxLife: isUlt ? 1.32 : 0.94,
      });
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 24,
          y: heroFootY,
          width: 22,
          height: isUlt ? 128 : 94,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.09,
          kind: 'ice',
          color: s % 2 === 0 ? '#22d3ee' : '#3b82f6',
          coreColor: '#f0f9ff',
          delay: scaleD(0.14 + s * 0.045),
          maxLife: dur(0.84),
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'ice',
          sx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 20,
          sy: heroFootY + 12,
          tx: heroCenterX,
          ty: heroCenterY - 96,
          width: isUlt ? 40 : 26,
          delay: scaleD(0.08 + b * 0.055),
          maxLife: dur(0.62),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: 'pillar',
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY + 12 - (i % 3) * 14,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: -24,
          delay: scaleD(i * 0.038),
          duration: dur(0.28),
          color: i % 2 === 0 ? '#67e8f9' : '#c084fc',
          coreColor: '#ffffff',
          element: 'ice',
          radius: isUlt ? 10 : 8,
          style: 'lance',
          burstCount: 12,
        });
      }
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 30 : 16, 195, 'prism');
      break;
    }

    case 'boss_aetheria_equinox_arbiter': {
      makeOverlay('equinox_golden_scales', {
        x: heroCenterX,
        y: heroCenterY - 22,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#fbbf24',
        coreColor: '#fef9c3',
        accentColor: '#6366f1',
        scale: isUlt ? 1.54 : isSig ? 1.24 : 0.94,
        delay: 0.02,
        maxLife: isUlt ? 1.38 : 0.98,
      });
      if (isUlt) {
        makeOverlay('zodiac_judgment', {
          x: heroCenterX,
          y: heroCenterY,
          color: '#fbbf24',
          coreColor: '#ffffff',
          accentColor: '#818cf8',
          scale: 1.38,
          delay: 0.18,
          maxLife: 1.24,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: b % 2 === 0 ? 'earth' : 'fire',
          sx: heroCenterX + (b % 2 === 0 ? -42 : 42),
          sy: 24,
          tx: heroCenterX,
          ty: heroFootY,
          width: isUlt ? 44 : 28,
          delay: scaleD(0.08 + b * 0.06),
          maxLife: dur(0.66),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b === 0 ? 'supernova' : 'pillar',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 28,
          y: heroFootY,
          width: 24,
          height: isUlt ? 136 : 98,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.07,
          kind: 'monolith',
          color: s % 2 === 0 ? '#d97706' : '#4f46e5',
          coreColor: '#fef08a',
          delay: scaleD(0.16 + s * 0.045),
          maxLife: dur(0.86),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 12,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 15,
          arcHeight: i % 2 === 0 ? 18 : -16,
          delay: scaleD(i * 0.036),
          duration: dur(0.27),
          color: i % 2 === 0 ? '#fbbf24' : '#a5b4fc',
          coreColor: '#ffffff',
          element: 'earth',
          radius: isUlt ? 10.5 : 8.5,
          style: 'lance',
          burstCount: 13,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 74 : 46, 8, '#fbbf24', '#818cf8', scaleD(0.2), dur(0.64));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 32 : 18, 210, 'prism');
      break;
    }

    case 'boss_aetheria_skywhale_monarch': {
      makeOverlay('skywhale_nebula_song', {
        x: enemyX - 18,
        y: enemyY - 14,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#38bdf8',
        coreColor: '#f5d0fe',
        accentColor: '#312e81',
        scale: isUlt ? 1.56 : isSig ? 1.24 : 0.94,
        delay: 0.02,
        maxLife: isUlt ? 1.4 : 1.0,
      });
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: b % 2 === 0 ? 'ice' : 'lightning',
          sx: enemyX - 18,
          sy: enemyY - 22 + b * 10,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 16,
          ty: heroCenterY,
          width: isUlt ? 46 : 30,
          delay: scaleD(0.08 + b * 0.055),
          maxLife: dur(0.68),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b === 0 ? 'supernova' : 'pillar',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 26,
          y: heroFootY,
          width: 24,
          height: isUlt ? 138 : 100,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.1,
          kind: 'ice',
          color: s % 2 === 0 ? '#38bdf8' : '#a855f7',
          coreColor: '#e0f2fe',
          delay: scaleD(0.16 + s * 0.045),
          maxLife: dur(0.86),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 16,
          arcHeight: i % 2 === 0 ? 28 : -20,
          delay: scaleD(i * 0.036),
          duration: dur(0.28),
          color: i % 2 === 0 ? '#7dd3fc' : '#e879f9',
          coreColor: '#ffffff',
          element: 'ice',
          radius: isUlt ? 11 : 8.5,
          style: 'orb',
          burstCount: 14,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 76 : 48, 8, '#38bdf8', '#e879f9', scaleD(0.22), dur(0.66));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 34 : 18, 215, 'prism');
      break;
    }

    case 'boss_aetheria_seraph_prime_luminas': {
      // Live 4-element adaptation matching Luminas's phase element cycle (fire -> ice -> earth -> lightning)!
      const activeElem: ElementType = vfx.element;
      const primaryColor = livePal.main;
      const coreColor = livePal.core;
      const accentColor =
        activeElem === 'fire'
          ? '#b45309'
          : activeElem === 'ice'
            ? '#0369a1'
            : activeElem === 'earth'
              ? '#15803d'
              : '#6d28d9';

      makeOverlay('seraph_empyrean_wings', {
        x: enemyX - 12,
        y: enemyY - 20,
        tx: heroCenterX,
        ty: heroCenterY,
        color: primaryColor,
        coreColor: '#ffffff',
        accentColor,
        scale: isUlt ? 1.62 : isSig ? 1.28 : 0.96,
        delay: 0.02,
        maxLife: isUlt ? 1.48 : 1.04,
      });
      if (isUlt) {
        makeOverlay('zodiac_judgment', {
          x: heroCenterX,
          y: heroCenterY,
          color: '#fde047',
          coreColor: '#ffffff',
          accentColor: primaryColor,
          scale: 1.48,
          delay: 0.16,
          maxLife: 1.32,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: activeElem,
          sx: enemyX - 16 + b * 8,
          sy: 20,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 16,
          ty: heroFootY,
          width: isUlt ? 52 : 32,
          delay: scaleD(0.06 + b * 0.05),
          maxLife: dur(0.72),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b === 0 ? 'supernova' : 'pillar',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 28,
          y: heroFootY,
          width: 26,
          height: isUlt ? 148 : 106,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.08,
          kind: activeElem === 'ice' ? 'ice' : 'monolith',
          color: s % 2 === 0 ? '#fde047' : primaryColor,
          coreColor: '#ffffff',
          delay: scaleD(0.15 + s * 0.04),
          maxLife: dur(0.9),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 22 + (i % 4) * 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 16,
          arcHeight: i % 2 === 0 ? -24 : 26,
          delay: scaleD(i * 0.032),
          duration: dur(0.26),
          color: i % 2 === 0 ? primaryColor : '#fef08a',
          coreColor,
          element: activeElem,
          radius: isUlt ? 11.5 : 9,
          style: i % 2 === 0 ? 'wing' : 'lance',
          burstCount: 15,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 86 : 54, 8, '#fde047', primaryColor, scaleD(0.18), dur(0.7));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 40 : 22, 224, 'prism');
      break;
    }

    case 'boss_orchard_golden_treant': {
      makeOverlay('orchard_apple_blossom', {
        x: enemyX,
        y: enemyY,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#84cc16',
        coreColor: '#fef08a',
        accentColor: '#f97316',
        scale: isUlt ? 1.38 : isSig ? 1.12 : 0.86,
        delay: 0.04,
        maxLife: isUlt ? 1.18 : 0.86,
      });
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 26,
          y: heroFootY,
          width: 24,
          height: isUlt ? 116 : 86,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.08,
          kind: s % 2 === 0 ? 'worldtree' : 'thorn',
          color: '#65a30d',
          coreColor: '#fef9c3',
          delay: scaleD(0.08 + s * 0.05),
          maxLife: dur(0.78),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 12 + (i % 3) * 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: i % 2 === 0 ? -34 : -18,
          delay: scaleD(i * 0.045),
          duration: dur(0.32),
          color: i % 2 === 0 ? '#f59e0b' : '#84cc16',
          coreColor: '#fefce8',
          element: 'earth',
          radius: isUlt ? 10 : 8,
          style: i % 2 === 0 ? 'boulder' : 'orb',
          burstCount: 10,
        });
      }
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 24 : 14, 170, 'leaf');
      break;
    }

    case 'boss_stained_glass_seraph_statue': {
      makeOverlay('stained_prism_wings', {
        x: enemyX,
        y: enemyY - 10,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#facc15',
        coreColor: '#ffffff',
        accentColor: '#a855f7',
        scale: isUlt ? 1.48 : isSig ? 1.18 : 0.9,
        delay: 0.03,
        maxLife: isUlt ? 1.28 : 0.92,
      });
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'lightning',
          sx: enemyX - 10 + b * 8,
          sy: 24,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 18,
          ty: heroFootY,
          width: isUlt ? 38 : 24,
          delay: scaleD(0.06 + b * 0.05),
          maxLife: dur(0.62),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: 'pillar',
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 16 + (i % 4) * 9,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: i % 2 === 0 ? -24 : 20,
          delay: scaleD(i * 0.038),
          duration: dur(0.28),
          color: i % 3 === 0 ? '#38bdf8' : i % 3 === 1 ? '#f472b6' : '#fde047',
          coreColor: '#ffffff',
          element: 'lightning',
          radius: isUlt ? 10 : 8,
          style: i % 2 === 0 ? 'wing' : 'lance',
          burstCount: 12,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 64 : 42, 8, '#fde047', '#c084fc', scaleD(0.18), dur(0.58));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 28 : 16, 195, 'prism');
      break;
    }

    case 'boss_orrery_grand_mechanist': {
      makeOverlay('orrery_planetary_rings', {
        x: enemyX,
        y: enemyY,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#d97706',
        coreColor: '#fef08a',
        accentColor: '#65a30d',
        scale: isUlt ? 1.52 : isSig ? 1.2 : 0.92,
        delay: 0.02,
        maxLife: isUlt ? 1.32 : 0.96,
      });
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'earth',
          sx: enemyX + (b - 1) * 14,
          sy: 20,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 20,
          ty: heroFootY,
          width: isUlt ? 42 : 26,
          delay: scaleD(0.08 + b * 0.05),
          maxLife: dur(0.66),
          isFinisher: isUlt && b === 0,
          kind: isUlt && b === 0 ? 'meteor' : 'pillar',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 28,
          y: heroFootY,
          width: 26,
          height: isUlt ? 132 : 96,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.06,
          kind: 'monolith',
          color: '#b45309',
          coreColor: '#fef3c7',
          delay: scaleD(0.12 + s * 0.045),
          maxLife: dur(0.84),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 14 + (i % 4) * 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 16,
          arcHeight: i % 2 === 0 ? -36 : 22,
          delay: scaleD(i * 0.036),
          duration: dur(0.3),
          color: i % 2 === 0 ? '#f59e0b' : '#84cc16',
          coreColor: '#fef9c3',
          element: 'earth',
          radius: isUlt ? 11 : 8.5,
          style: i % 2 === 0 ? 'boulder' : 'orb',
          burstCount: 12,
        });
      }
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 30 : 18, 200, 'shard');
      break;
    }

    case 'boss_treasury_avarice_archdemon': {
      makeOverlay('treasury_gold_torrent', {
        x: enemyX,
        y: enemyY - 14,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#f59e0b',
        coreColor: '#fff7ed',
        accentColor: '#b91c1c',
        scale: isUlt ? 1.56 : isSig ? 1.24 : 0.94,
        delay: 0.02,
        maxLife: isUlt ? 1.4 : 0.98,
      });
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'fire',
          sx: enemyX - 16 + b * 8,
          sy: 20,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 18,
          ty: heroFootY,
          width: isUlt ? 48 : 30,
          delay: scaleD(0.06 + b * 0.05),
          maxLife: dur(0.7),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b === 0 ? 'supernova' : 'meteor',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 28,
          y: heroFootY,
          width: 24,
          height: isUlt ? 138 : 98,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.07,
          kind: 'monolith',
          color: s % 2 === 0 ? '#f59e0b' : '#dc2626',
          coreColor: '#fef08a',
          delay: scaleD(0.14 + s * 0.04),
          maxLife: dur(0.86),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 20 + (i % 4) * 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 16,
          arcHeight: i % 2 === 0 ? -32 : 24,
          delay: scaleD(i * 0.032),
          duration: dur(0.27),
          color: i % 2 === 0 ? '#fbbf24' : '#ef4444',
          coreColor: '#fffbeb',
          element: 'fire',
          radius: isUlt ? 11 : 8.5,
          style: i % 2 === 0 ? 'orb' : 'boulder',
          burstCount: 14,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 78 : 50, 8, '#fbbf24', '#ef4444', scaleD(0.2), dur(0.65));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 34 : 20, 215, 'prism');
      break;
    }

    case 'boss_aurora_crystal_empress': {
      makeOverlay('aurora_curtain_prism', {
        x: enemyX,
        y: enemyY - 20,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#22d3ee',
        coreColor: '#f0fdfa',
        accentColor: '#a855f7',
        scale: isUlt ? 1.56 : isSig ? 1.24 : 0.94,
        delay: 0.02,
        maxLife: isUlt ? 1.38 : 0.96,
      });
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'ice',
          sx: enemyX - 14 + b * 8,
          sy: 20,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 18,
          ty: heroFootY,
          width: isUlt ? 46 : 28,
          delay: scaleD(0.06 + b * 0.05),
          maxLife: dur(0.68),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b === 0 ? 'vortex' : 'pillar',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 26,
          y: heroFootY,
          width: 24,
          height: isUlt ? 146 : 104,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.1,
          kind: 'ice',
          color: s % 2 === 0 ? '#67e8f9' : '#c084fc',
          coreColor: '#ffffff',
          delay: scaleD(0.12 + s * 0.04),
          maxLife: dur(0.88),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 22 + (i % 4) * 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 15,
          arcHeight: i % 2 === 0 ? -28 : 22,
          delay: scaleD(i * 0.032),
          duration: dur(0.28),
          color: i % 3 === 0 ? '#22d3ee' : i % 3 === 1 ? '#34d399' : '#a855f7',
          coreColor: '#f8fafc',
          element: 'ice',
          radius: isUlt ? 11 : 8.5,
          style: i % 2 === 0 ? 'lance' : 'wisp',
          burstCount: 14,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 76 : 48, 8, '#67e8f9', '#c084fc', scaleD(0.2), dur(0.66));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 34 : 18, 210, 'shard');
      break;
    }

    case 'boss_starship_admiral_chrononaut': {
      makeOverlay('starship_chrono_anchor', {
        x: enemyX,
        y: enemyY - 12,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#facc15',
        coreColor: '#fefce8',
        accentColor: '#0ea5e9',
        scale: isUlt ? 1.56 : isSig ? 1.24 : 0.94,
        delay: 0.02,
        maxLife: isUlt ? 1.38 : 0.96,
      });
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'lightning',
          sx: enemyX - 16 + b * 8,
          sy: 24,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 18,
          ty: heroFootY,
          width: isUlt ? 46 : 28,
          delay: scaleD(0.05 + b * 0.05),
          maxLife: dur(0.66),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b === 0 ? 'supernova' : 'pillar',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 30,
          y: heroFootY,
          width: 24,
          height: isUlt ? 136 : 96,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.06,
          kind: 'monolith',
          color: s % 2 === 0 ? '#0284c7' : '#eab308',
          coreColor: '#f8fafc',
          delay: scaleD(0.14 + s * 0.045),
          maxLife: dur(0.84),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 18 + (i % 4) * 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 15,
          arcHeight: i % 2 === 0 ? -24 : 24,
          delay: scaleD(i * 0.032),
          duration: dur(0.25),
          color: i % 2 === 0 ? '#fde047' : '#38bdf8',
          coreColor: '#ffffff',
          element: 'lightning',
          radius: isUlt ? 11 : 8.5,
          style: i % 2 === 0 ? 'lance' : 'orb',
          burstCount: 14,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 76 : 48, 4, '#fde047', '#38bdf8', scaleD(0.18), dur(0.62));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 34 : 18, 220, 'prism');
      break;
    }

    case 'boss_astral_forge_master_vulcan': {
      makeOverlay('forge_starfire_anvil', {
        x: enemyX,
        y: enemyY - 10,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#f97316',
        coreColor: '#fffbeb',
        accentColor: '#7c2d12',
        scale: isUlt ? 1.58 : isSig ? 1.26 : 0.96,
        delay: 0.02,
        maxLife: isUlt ? 1.42 : 1.0,
      });
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'fire',
          sx: enemyX - 18 + b * 8,
          sy: 18,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 18,
          ty: heroFootY,
          width: isUlt ? 50 : 30,
          delay: scaleD(0.06 + b * 0.048),
          maxLife: dur(0.72),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b === 0 ? 'supernova' : 'meteor',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 28,
          y: heroFootY,
          width: 26,
          height: isUlt ? 142 : 102,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.07,
          kind: 'monolith',
          color: s % 2 === 0 ? '#ea580c' : '#fbbf24',
          coreColor: '#fef3c7',
          delay: scaleD(0.14 + s * 0.04),
          maxLife: dur(0.88),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 20 + (i % 4) * 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 16,
          arcHeight: i % 2 === 0 ? -36 : 18,
          delay: scaleD(i * 0.032),
          duration: dur(0.27),
          color: i % 2 === 0 ? '#fb923c' : '#fde047',
          coreColor: '#ffffff',
          element: 'fire',
          radius: isUlt ? 11.5 : 9,
          style: i % 2 === 0 ? 'boulder' : 'orb',
          burstCount: 15,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 82 : 52, 8, '#fb923c', '#fef08a', scaleD(0.18), dur(0.68));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 38 : 22, 224, 'dot');
      break;
    }

    case 'boss_genesis_eternity_ouroboros': {
      // Live 4-element adaptation matching Ouroboros's phase element cycle (lightning -> fire -> ice -> earth)!
      const activeElem: ElementType = vfx.element;
      const primaryColor = livePal.main;
      const accentColor =
        activeElem === 'fire'
          ? '#b91c1c'
          : activeElem === 'ice'
            ? '#0284c7'
            : activeElem === 'earth'
              ? '#15803d'
              : '#7e22ce';

      makeOverlay('ouroboros_eternity_ring', {
        x: enemyX - 10,
        y: enemyY - 16,
        tx: heroCenterX,
        ty: heroCenterY,
        color: primaryColor,
        coreColor: '#ffffff',
        accentColor,
        scale: isUlt ? 1.66 : isSig ? 1.32 : 0.98,
        delay: 0.02,
        maxLife: isUlt ? 1.52 : 1.06,
      });
      if (isUlt) {
        makeOverlay('zodiac_judgment', {
          x: heroCenterX,
          y: heroCenterY,
          color: '#fde047',
          coreColor: '#ffffff',
          accentColor: primaryColor,
          scale: 1.52,
          delay: 0.16,
          maxLife: 1.34,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: activeElem,
          sx: enemyX - 16 + b * 8,
          sy: 18,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 16,
          ty: heroFootY,
          width: isUlt ? 54 : 32,
          delay: scaleD(0.05 + b * 0.048),
          maxLife: dur(0.74),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b === 0 ? 'supernova' : 'vortex',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 28,
          y: heroFootY,
          width: 26,
          height: isUlt ? 152 : 108,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.08,
          kind: activeElem === 'ice' ? 'ice' : activeElem === 'earth' ? 'worldtree' : 'monolith',
          color: s % 2 === 0 ? '#fde047' : primaryColor,
          coreColor: '#ffffff',
          delay: scaleD(0.14 + s * 0.04),
          maxLife: dur(0.92),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 22 + (i % 4) * 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 16,
          arcHeight: i % 2 === 0 ? -28 : 28,
          delay: scaleD(i * 0.03),
          duration: dur(0.25),
          color: i % 2 === 0 ? primaryColor : '#fef08a',
          coreColor: '#ffffff',
          element: activeElem,
          radius: isUlt ? 12 : 9,
          style: i % 2 === 0 ? 'wisp' : 'lance',
          burstCount: 16,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 90 : 56, 8, '#fde047', primaryColor, scaleD(0.18), dur(0.72));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 42 : 24, 232, 'prism');
      break;
    }

    case 'boss_starsea_beacon_keeper_pharos': {
      makeOverlay('pharos_beacon_sweep', {
        x: enemyX - 10,
        y: enemyY - 22,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#fde047',
        coreColor: '#ffffff',
        accentColor: '#38bdf8',
        scale: isUlt ? 1.56 : isSig ? 1.24 : 0.94,
        delay: 0.02,
        maxLife: isUlt ? 1.38 : 0.96,
      });
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'lightning',
          sx: enemyX - 18 + b * 10,
          sy: 16,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 16,
          ty: heroFootY,
          width: isUlt ? 46 : 28,
          delay: scaleD(0.05 + b * 0.05),
          maxLife: dur(0.66),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b === 0 ? 'supernova' : 'pillar',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 28,
          y: heroFootY,
          width: 22,
          height: isUlt ? 132 : 94,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.05,
          kind: 'monolith',
          color: s % 2 === 0 ? '#fde047' : '#38bdf8',
          coreColor: '#ffffff',
          delay: scaleD(0.14 + s * 0.045),
          maxLife: dur(0.84),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 22 + (i % 4) * 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: i % 2 === 0 ? -24 : 24,
          delay: scaleD(i * 0.036),
          duration: dur(0.3),
          color: i % 2 === 0 ? '#fde047' : '#7dd3fc',
          coreColor: '#ffffff',
          element: 'lightning',
          radius: isUlt ? 12 : 9,
          style: 'lance',
          burstCount: 15,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 78 : 50, 8, '#fde047', '#38bdf8', scaleD(0.18), dur(0.64));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 34 : 18, 218, 'prism');
      break;
    }

    case 'boss_starsea_coral_siren_lorelei': {
      makeOverlay('siren_coral_aria', {
        x: enemyX - 12,
        y: enemyY - 12,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#67e8f9',
        coreColor: '#f0fdfa',
        accentColor: '#f472b6',
        scale: isUlt ? 1.56 : isSig ? 1.24 : 0.94,
        delay: 0.02,
        maxLife: isUlt ? 1.4 : 0.98,
      });
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'ice',
          sx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 24,
          sy: 12,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 14,
          ty: heroFootY,
          width: isUlt ? 42 : 28,
          delay: scaleD(0.06 + b * 0.05),
          maxLife: dur(0.66),
          isFinisher: isUlt && b === 0,
          kind: 'pillar',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 24,
          y: heroFootY,
          width: 24,
          height: isUlt ? 140 : 96,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.08,
          kind: 'ice',
          color: s % 2 === 0 ? '#67e8f9' : '#f9a8d4',
          coreColor: '#ffffff',
          delay: scaleD(0.12 + s * 0.04),
          maxLife: dur(0.86),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 18 + (i % 4) * 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 15,
          arcHeight: i % 2 === 0 ? 32 : -26,
          delay: scaleD(i * 0.036),
          duration: dur(0.32),
          color: i % 2 === 0 ? '#67e8f9' : '#f9a8d4',
          coreColor: '#ffffff',
          element: 'ice',
          radius: isUlt ? 12 : 9,
          style: i % 2 === 0 ? 'lance' : 'wisp',
          burstCount: 14,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 76 : 48, 8, '#67e8f9', '#f9a8d4', scaleD(0.18), dur(0.64));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 34 : 18, 210, 'shard');
      break;
    }

    case 'boss_starsea_chrono_sphinx_aion': {
      makeOverlay('sphinx_zero_g_dial', {
        x: enemyX - 10,
        y: enemyY - 14,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#a3e635',
        coreColor: '#fef9c3',
        accentColor: '#d97706',
        scale: isUlt ? 1.56 : isSig ? 1.24 : 0.94,
        delay: 0.02,
        maxLife: isUlt ? 1.42 : 0.98,
      });
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'earth',
          sx: enemyX - 20 + b * 12,
          sy: 16,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 16,
          ty: heroFootY,
          width: isUlt ? 44 : 28,
          delay: scaleD(0.06 + b * 0.05),
          maxLife: dur(0.68),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: 'meteor',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 26,
          y: heroFootY,
          width: 26,
          height: isUlt ? 142 : 98,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.09,
          kind: s % 2 === 0 ? 'monolith' : 'worldtree',
          color: s % 2 === 0 ? '#eab308' : '#84cc16',
          coreColor: '#fef9c3',
          delay: scaleD(0.12 + s * 0.042),
          maxLife: dur(0.88),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 20 + (i % 4) * 11,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: i % 2 === 0 ? 38 : -18,
          delay: scaleD(i * 0.036),
          duration: dur(0.32),
          color: i % 2 === 0 ? '#a3e635' : '#facc15',
          coreColor: '#fefce8',
          element: 'earth',
          radius: isUlt ? 12 : 9,
          style: i % 2 === 0 ? 'boulder' : 'wing',
          burstCount: 15,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 78 : 50, 8, '#facc15', '#84cc16', scaleD(0.18), dur(0.66));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 34 : 18, 212, 'leaf');
      break;
    }

    case 'boss_starsea_nebula_twins_castor': {
      makeOverlay('nebula_twins_orbit', {
        x: enemyX - 10,
        y: enemyY - 14,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#fb7185',
        coreColor: '#fff7ed',
        accentColor: '#a855f7',
        scale: isUlt ? 1.62 : isSig ? 1.3 : 0.96,
        delay: 0.02,
        maxLife: isUlt ? 1.48 : 1.04,
      });
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'fire',
          sx: enemyX - 18 + b * 10,
          sy: 14,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 16,
          ty: heroFootY,
          width: isUlt ? 50 : 32,
          delay: scaleD(0.05 + b * 0.048),
          maxLife: dur(0.72),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b === 0 ? 'supernova' : 'vortex',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 28,
          y: heroFootY,
          width: 26,
          height: isUlt ? 144 : 102,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.07,
          kind: 'monolith',
          color: s % 2 === 0 ? '#f97316' : '#a855f7',
          coreColor: '#fef3c7',
          delay: scaleD(0.14 + s * 0.04),
          maxLife: dur(0.88),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 22 + (i % 4) * 11,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 16,
          arcHeight: i % 2 === 0 ? -34 : 34,
          delay: scaleD(i * 0.032),
          duration: dur(0.31),
          color: i % 2 === 0 ? '#ff6e30' : '#c084fc',
          coreColor: '#fff7ed',
          element: 'fire',
          radius: isUlt ? 12.5 : 9.5,
          style: i % 2 === 0 ? 'wing' : 'orb',
          burstCount: 16,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 84 : 52, 8, '#ff7a45', '#c084fc', scaleD(0.18), dur(0.68));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 38 : 22, 224, 'prism');
      break;
    }

    case 'boss_starsea_ark_leviathan_tiamat': {
      makeOverlay('ark_leviathan_surge', {
        x: enemyX - 10,
        y: enemyY - 16,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#38bdf8',
        coreColor: '#f0f9ff',
        accentColor: '#fde047',
        scale: isUlt ? 1.66 : isSig ? 1.32 : 0.98,
        delay: 0.02,
        maxLife: isUlt ? 1.52 : 1.06,
      });
      if (isUlt) {
        makeOverlay('zodiac_judgment', {
          x: heroCenterX,
          y: heroCenterY,
          color: '#38bdf8',
          coreColor: '#ffffff',
          accentColor: '#fde047',
          scale: 1.44,
          delay: 0.16,
          maxLife: 1.3,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'ice',
          sx: enemyX - 20 + b * 8,
          sy: 14,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 16,
          ty: heroFootY,
          width: isUlt ? 52 : 32,
          delay: scaleD(0.05 + b * 0.045),
          maxLife: dur(0.74),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b === 0 ? 'supernova' : 'pillar',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 24,
          y: heroFootY,
          width: 28,
          height: isUlt ? 152 : 108,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.09,
          kind: 'ice',
          color: s % 2 === 0 ? '#38bdf8' : '#818cf8',
          coreColor: '#f0f9ff',
          delay: scaleD(0.12 + s * 0.038),
          maxLife: dur(0.92),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 22 + (i % 4) * 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 16,
          arcHeight: i % 2 === 0 ? -28 : 28,
          delay: scaleD(i * 0.03),
          duration: dur(0.31),
          color: i % 2 === 0 ? '#38bdf8' : '#fde047',
          coreColor: '#ffffff',
          element: 'ice',
          radius: isUlt ? 12.5 : 9.5,
          style: 'lance',
          burstCount: 16,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 86 : 54, 8, '#38bdf8', '#fde047', scaleD(0.18), dur(0.7));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 40 : 24, 228, 'shard');
      break;
    }

    case 'boss_starsea_dawn_creator_lumiere': {
      // Live 4-element adaptation matching Lumiere's transcendent dawn cycle!
      const activeElem: ElementType = vfx.element;
      const primaryColor = livePal.main;
      const accentColor =
        activeElem === 'fire'
          ? '#f97316'
          : activeElem === 'ice'
            ? '#38bdf8'
            : activeElem === 'earth'
              ? '#4ade80'
              : '#c084fc';

      makeOverlay('dawn_genesis_corona', {
        x: enemyX - 10,
        y: enemyY - 18,
        tx: heroCenterX,
        ty: heroCenterY,
        color: primaryColor,
        coreColor: '#ffffff',
        accentColor,
        scale: isUlt ? 1.72 : isSig ? 1.36 : 1.0,
        delay: 0.02,
        maxLife: isUlt ? 1.56 : 1.1,
      });
      if (isUlt) {
        makeOverlay('zodiac_judgment', {
          x: heroCenterX,
          y: heroCenterY,
          color: '#fde047',
          coreColor: '#ffffff',
          accentColor: primaryColor,
          scale: 1.58,
          delay: 0.14,
          maxLife: 1.4,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: activeElem,
          sx: enemyX - 18 + b * 7,
          sy: 14,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 14,
          ty: heroFootY,
          width: isUlt ? 56 : 34,
          delay: scaleD(0.04 + b * 0.044),
          maxLife: dur(0.76),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b % 3 === 0 ? 'supernova' : 'vortex',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 26,
          y: heroFootY,
          width: 28,
          height: isUlt ? 158 : 112,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.08,
          kind: activeElem === 'ice' ? 'ice' : activeElem === 'earth' ? 'worldtree' : 'monolith',
          color: s % 2 === 0 ? '#fde047' : primaryColor,
          coreColor: '#ffffff',
          delay: scaleD(0.12 + s * 0.036),
          maxLife: dur(0.94),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 24 + (i % 4) * 11,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 16,
          arcHeight: i % 2 === 0 ? -32 : 32,
          delay: scaleD(i * 0.028),
          duration: dur(0.32),
          color: i % 2 === 0 ? primaryColor : '#fef08a',
          coreColor: '#ffffff',
          element: activeElem,
          radius: isUlt ? 13 : 9.5,
          style: i % 2 === 0 ? 'wing' : 'lance',
          burstCount: 16,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 94 : 58, 8, '#fde047', primaryColor, scaleD(0.16), dur(0.76));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 44 : 26, 236, 'prism');
      break;
    }

    case 'boss_tirnanog_ferryman_manannan': {
      makeOverlay('fairy_ferry_mist', {
        x: enemyX - 10,
        y: enemyY - 12,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#7dd3fc',
        coreColor: '#f0f9ff',
        accentColor: '#c4b5fd',
        scale: isUlt ? 1.56 : isSig ? 1.24 : 0.94,
        delay: 0.02,
        maxLife: isUlt ? 1.42 : 0.98,
      });
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'ice',
          sx: enemyX - 16 + b * 12,
          sy: 14,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 16,
          ty: heroFootY,
          width: isUlt ? 42 : 28,
          delay: scaleD(0.06 + b * 0.05),
          maxLife: dur(0.68),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: 'pillar',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 24,
          y: heroFootY,
          width: 24,
          height: isUlt ? 136 : 94,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.08,
          kind: 'ice',
          color: s % 2 === 0 ? '#7dd3fc' : '#c4b5fd',
          coreColor: '#f0f9ff',
          delay: scaleD(0.12 + s * 0.042),
          maxLife: dur(0.86),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 18 + (i % 4) * 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: i % 2 === 0 ? 30 : -22,
          delay: scaleD(i * 0.036),
          duration: dur(0.32),
          color: i % 2 === 0 ? '#7dd3fc' : '#c4b5fd',
          coreColor: '#f8fafc',
          element: 'ice',
          radius: isUlt ? 12 : 9,
          style: i % 2 === 0 ? 'lance' : 'wisp',
          burstCount: 15,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 76 : 48, 8, '#bae6fd', '#c4b5fd', scaleD(0.18), dur(0.64));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 34 : 18, 210, 'shard');
      break;
    }

    case 'boss_tirnanog_mushroom_king_oberon': {
      makeOverlay('mushroom_spore_crown', {
        x: enemyX - 10,
        y: enemyY - 8,
        tx: heroCenterX,
        ty: heroFootY - 12,
        color: '#4ade80',
        coreColor: '#fef9c3',
        accentColor: '#d8b4fe',
        scale: isUlt ? 1.56 : isSig ? 1.24 : 0.94,
        delay: 0.02,
        maxLife: isUlt ? 1.44 : 1.0,
      });
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'earth',
          sx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 24,
          sy: 12,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 14,
          ty: heroFootY,
          width: isUlt ? 44 : 28,
          delay: scaleD(0.06 + b * 0.05),
          maxLife: dur(0.68),
          isFinisher: isUlt && b === 0,
          kind: 'pillar',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 24,
          y: heroFootY,
          width: s === Math.floor(spec.spireCount / 2) ? 38 : 22,
          height: isUlt ? 132 : 92,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.06,
          kind: s % 2 === 0 ? 'worldtree' : 'thorn',
          color: s % 2 === 0 ? '#4ade80' : '#c084fc',
          coreColor: '#fef9c3',
          delay: scaleD(0.12 + s * 0.04),
          maxLife: dur(0.88),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 14 + (i % 4) * 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: i % 2 === 0 ? 34 : 18,
          delay: scaleD(i * 0.036),
          duration: dur(0.32),
          color: i % 3 === 0 ? '#fde047' : i % 2 === 0 ? '#4ade80' : '#d8b4fe',
          coreColor: '#fefce8',
          element: 'earth',
          radius: isUlt ? 12 : 9,
          style: i % 2 === 0 ? 'orb' : 'wisp',
          burstCount: 15,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 76 : 48, 8, '#fde047', '#4ade80', scaleD(0.18), dur(0.64));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 34 : 20, 214, 'leaf');
      break;
    }

    case 'boss_tirnanog_teaparty_duchess_mab': {
      makeOverlay('rose_teaparty_parasol', {
        x: enemyX - 10,
        y: enemyY - 14,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#fb7185',
        coreColor: '#fff1f2',
        accentColor: '#fbbf24',
        scale: isUlt ? 1.58 : isSig ? 1.24 : 0.94,
        delay: 0.02,
        maxLife: isUlt ? 1.44 : 1.0,
      });
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'fire',
          sx: enemyX - 14 + b * 10,
          sy: 14,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 14,
          ty: heroFootY,
          width: isUlt ? 46 : 30,
          delay: scaleD(0.05 + b * 0.048),
          maxLife: dur(0.7),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b % 2 === 0 ? 'vortex' : 'pillar',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 26,
          y: heroFootY,
          width: 24,
          height: isUlt ? 128 : 92,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.1,
          kind: 'thorn',
          color: s % 2 === 0 ? '#f43f5e' : '#fbbf24',
          coreColor: '#fff1f2',
          delay: scaleD(0.12 + s * 0.042),
          maxLife: dur(0.84),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 20 + (i % 4) * 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: i % 2 === 0 ? 28 : -24,
          delay: scaleD(i * 0.034),
          duration: dur(0.31),
          color: i % 2 === 0 ? '#fb7185' : '#fbbf24',
          coreColor: '#fff7ed',
          element: 'fire',
          radius: isUlt ? 12.5 : 9.5,
          style: i % 2 === 0 ? 'wing' : 'orb',
          burstCount: 16,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 80 : 50, 8, '#fbbf24', '#fb7185', scaleD(0.18), dur(0.68));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 36 : 20, 222, 'prism');
      break;
    }

    case 'boss_tirnanog_autumn_chronicler_ogma': {
      const activeElem: ElementType = vfx.element;
      const primaryColor = activeElem === 'lightning' ? '#f59e0b' : livePal.main;
      makeOverlay('autumn_rune_tablets', {
        x: enemyX - 10,
        y: enemyY - 14,
        tx: heroCenterX,
        ty: heroCenterY,
        color: primaryColor,
        coreColor: '#fef3c7',
        accentColor: '#c084fc',
        scale: isUlt ? 1.62 : isSig ? 1.28 : 0.96,
        delay: 0.02,
        maxLife: isUlt ? 1.48 : 1.04,
      });
      for (let b = 0; b < spec.beamCount; b += 1) {
        if (activeElem === 'lightning') {
          spawnBolt({
            sx: enemyX - 16 + b * 8,
            sy: 10,
            mx: midX + (b % 2 === 0 ? -24 : 24),
            my: midY - 26,
            tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 12,
            ty: heroCenterY,
            color: b % 2 === 0 ? '#fbbf24' : '#c084fc',
            coreColor: '#ffffff',
            width: isUlt ? 7.5 : 5.2,
            branches: isUlt ? 4 : 2,
            delay: scaleD(0.05 + b * 0.048),
            maxLife: dur(0.46),
          });
        } else {
          spawnBeam({
            element: activeElem,
            sx: enemyX - 16 + b * 8,
            sy: 12,
            tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 14,
            ty: heroFootY,
            width: isUlt ? 48 : 30,
            delay: scaleD(0.05 + b * 0.048),
            maxLife: dur(0.72),
            isFinisher: isUlt && b === spec.beamCount - 1,
            kind: isUlt && b === 0 ? 'supernova' : 'pillar',
          });
        }
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 26,
          y: heroFootY,
          width: 24,
          height: isUlt ? 142 : 98,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.07,
          kind: activeElem === 'ice' ? 'ice' : 'monolith',
          color: s % 2 === 0 ? '#fb923c' : '#fde047',
          coreColor: '#fef3c7',
          delay: scaleD(0.12 + s * 0.04),
          maxLife: dur(0.88),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 22 + (i % 4) * 10,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 15,
          arcHeight: i % 2 === 0 ? -28 : 28,
          delay: scaleD(i * 0.032),
          duration: dur(0.31),
          color: i % 2 === 0 ? '#fb923c' : '#c084fc',
          coreColor: '#fffbeb',
          element: activeElem,
          radius: isUlt ? 12.5 : 9.5,
          style: i % 2 === 0 ? 'lance' : 'wing',
          burstCount: 16,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 86 : 54, 8, '#fde047', '#fb923c', scaleD(0.16), dur(0.7));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 38 : 22, 224, 'prism');
      break;
    }

    case 'boss_tirnanog_root_guardian_cernunnos': {
      makeOverlay('worldtree_root_antlers', {
        x: enemyX - 10,
        y: enemyY - 16,
        tx: heroCenterX,
        ty: heroCenterY,
        color: '#22c55e',
        coreColor: '#fef9c3',
        accentColor: '#eab308',
        scale: isUlt ? 1.66 : isSig ? 1.3 : 0.98,
        delay: 0.02,
        maxLife: isUlt ? 1.5 : 1.06,
      });
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: 'earth',
          sx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 24,
          sy: 10,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 14,
          ty: heroFootY,
          width: isUlt ? 50 : 32,
          delay: scaleD(0.05 + b * 0.048),
          maxLife: dur(0.74),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b % 2 === 0 ? 'vortex' : 'pillar',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 22,
          y: heroFootY,
          width: s % 3 === 0 ? 44 : 26,
          height: isUlt ? 152 : 104,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.09,
          kind: s % 2 === 0 ? 'worldtree' : 'thorn',
          color: s % 2 === 0 ? '#22c55e' : '#ca8a04',
          coreColor: '#fef9c3',
          delay: scaleD(0.1 + s * 0.036),
          maxLife: dur(0.92),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 22 + (i % 4) * 11,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 15,
          arcHeight: i % 2 === 0 ? 34 : 16,
          delay: scaleD(i * 0.032),
          duration: dur(0.32),
          color: i % 2 === 0 ? '#4ade80' : '#facc15',
          coreColor: '#fefce8',
          element: 'earth',
          radius: isUlt ? 13 : 9.5,
          style: i % 2 === 0 ? 'boulder' : 'lance',
          burstCount: 16,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 88 : 54, 8, '#facc15', '#4ade80', scaleD(0.16), dur(0.72));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 40 : 24, 228, 'leaf');
      break;
    }

    case 'boss_tirnanog_seasons_queen_titania': {
      const activeElem: ElementType = vfx.element;
      const seasonPrimary = livePal.main;
      const seasonAccent =
        activeElem === 'fire'
          ? '#fb923c'
          : activeElem === 'ice'
            ? '#7dd3fc'
            : activeElem === 'lightning'
              ? '#c4b5fd'
              : '#f9a8d4';
      makeOverlay('four_seasons_crown_aura', {
        x: enemyX - 10,
        y: enemyY - 18,
        tx: heroCenterX,
        ty: heroCenterY,
        color: seasonPrimary,
        coreColor: '#ffffff',
        accentColor: seasonAccent,
        scale: isUlt ? 1.74 : isSig ? 1.38 : 1.02,
        delay: 0.02,
        maxLife: isUlt ? 1.58 : 1.12,
      });
      if (isUlt) {
        makeOverlay('zodiac_judgment', {
          x: heroCenterX,
          y: heroCenterY,
          color: '#fde047',
          coreColor: '#ffffff',
          accentColor: seasonAccent,
          scale: 1.56,
          delay: 0.14,
          maxLife: 1.4,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: activeElem,
          sx: enemyX - 18 + b * 7,
          sy: 12,
          tx: heroCenterX + (b - (spec.beamCount - 1) / 2) * 14,
          ty: heroFootY,
          width: isUlt ? 56 : 34,
          delay: scaleD(0.04 + b * 0.042),
          maxLife: dur(0.76),
          isFinisher: isUlt && b === spec.beamCount - 1,
          kind: isUlt && b % 3 === 0 ? 'supernova' : 'vortex',
        });
      }
      for (let s = 0; s < spec.spireCount; s += 1) {
        spawnSpire({
          x: heroCenterX + (s - (spec.spireCount - 1) / 2) * 24,
          y: heroFootY,
          width: s % 3 === 0 ? 36 : 24,
          height: isUlt ? 158 : 112,
          tilt: (s % 2 === 0 ? -1 : 1) * 0.08,
          kind: activeElem === 'ice' ? 'ice' : s % 2 === 0 ? 'worldtree' : 'thorn',
          color: ['#f9a8d4', '#4ade80', '#fb923c', '#7dd3fc'][s % 4],
          coreColor: '#ffffff',
          delay: scaleD(0.11 + s * 0.036),
          maxLife: dur(0.94),
        });
      }
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 24 + (i % 4) * 11,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 16,
          arcHeight: i % 2 === 0 ? -32 : 32,
          delay: scaleD(i * 0.028),
          duration: dur(0.32),
          color: ['#f9a8d4', '#4ade80', '#fb923c', '#7dd3fc'][i % 4],
          coreColor: '#ffffff',
          element: activeElem,
          radius: isUlt ? 13 : 9.5,
          style: i % 2 === 0 ? 'wing' : 'lance',
          burstCount: 16,
        });
      }
      spawnStar(heroCenterX, heroCenterY, isUlt ? 96 : 60, 8, '#fde047', seasonAccent, scaleD(0.16), dur(0.76));
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 44 : 26, 236, 'prism');
      break;
    }

    default: {
      for (let i = 0; i < spec.projectileCount; i += 1) {
        spawnOrb({
          sx: enemyX,
          sy: enemyY - 8,
          tx: heroCenterX,
          ty: heroCenterY + ((i % 3) - 1) * 14,
          arcHeight: 18,
          delay: scaleD(i * 0.06),
          duration: dur(0.3),
          color: livePal.main,
          coreColor: livePal.core,
          element: vfx.element,
          radius: 8,
          style: 'orb',
          burstCount: 9,
        });
      }
      for (let b = 0; b < spec.beamCount; b += 1) {
        spawnBeam({
          element: vfx.element,
          sx: heroCenterX + (b - 1) * 24,
          sy: 12,
          tx: heroCenterX,
          ty: heroFootY,
          width: 28,
          delay: scaleD(0.14 + b * 0.07),
          maxLife: dur(0.54),
          isFinisher: isUlt && b === 0,
          kind: 'pillar',
        });
      }
      spawnBurst(heroCenterX, heroCenterY, isUlt ? 20 : 10, 150, 'shard');
      break;
    }
  }

  // Guarantee every boss launches visible hand-painted watercolor projectiles (normal>=1, sig>=2, ult>=3)
  const minVolumetricOrbs = isUlt ? 3 : isSig ? 2 : 1;
  if (spawnedBossOrbs < minVolumetricOrbs) {
    const missing = minVolumetricOrbs - spawnedBossOrbs;
    for (let i = 0; i < missing; i += 1) {
      spawnOrb({
        sx: enemyX - 24,
        sy: enemyY + (i - (missing - 1) * 0.5) * 12,
        tx: heroCenterX + 14,
        ty: heroCenterY + (i - (missing - 1) * 0.5) * 8,
        arcHeight: (i % 2 === 0 ? 1 : -1) * (18 + i * 8),
        delay: scaleD(i * 0.055),
        duration: Math.max(0.28, dur(0.32)),
        color: livePal.main,
        coreColor: livePal.core,
        element: vfx.element,
        radius: isUlt ? 12 : isSig ? 10 : 8.5,
        style: isUlt ? 'lance' : 'orb',
        burstCount: isUlt ? 16 : 12,
      });
    }
  }
}

function drawBossOverlayEffect(
  ctx: CanvasRenderingContext2D,
  eff: BossOverlayEffect,
  prog: number
): void {
  const env = prog < 0.16 ? prog / 0.16 : 1 - (prog - 0.16) / 0.84;
  const alpha = clamp(env, 0, 1);
  if (alpha <= 0.01) return;
  const sc = Math.max(0.4, eff.scale);
  const accent = eff.accentColor ?? eff.coreColor;
  const dx = eff.tx - eff.x;
  const dy = eff.ty - eff.y;
  const angle = Math.atan2(dy, dx);
  const dist = Math.max(24, Math.hypot(dx, dy));

  ctx.save();
  ctx.globalAlpha = alpha;

  switch (eff.kind) {
    case 'eclipse_sun': {
      const r = 46 * sc * (0.8 + 0.35 * Math.sin(prog * Math.PI * 0.85));
      const g = ctx.createRadialGradient(eff.x, eff.y, r * 0.4, eff.x, eff.y, r * 2.5);
      g.addColorStop(0, '#0a0512');
      g.addColorStop(0.32, '#160c26');
      g.addColorStop(0.42, eff.color);
      g.addColorStop(0.65, `${accent}66`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(eff.x, eff.y, r * 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Corona diamond rays
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 16; i += 1) {
        const a = prog * 0.65 + (i * Math.PI) / 8;
        const len = r * (i % 2 === 0 ? 2.25 : 1.55);
        ctx.beginPath();
        ctx.moveTo(eff.x + Math.cos(a) * r * 0.82, eff.y + Math.sin(a) * r * 0.82);
        ctx.lineTo(eff.x + Math.cos(a) * len, eff.y + Math.sin(a) * len);
        ctx.stroke();
      }

      // Obsidian eclipsed disk
      ctx.fillStyle = eff.coreColor;
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(eff.x, eff.y, r * 0.78, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Outer zodiac halo ring
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([9, 7]);
      ctx.beginPath();
      ctx.arc(eff.x, eff.y, r * 1.4, -prog * 2.2, -prog * 2.2 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    }

    case 'scythe_arc': {
      const cx = (eff.x + eff.tx) * 0.5;
      const cy = (eff.y + eff.ty) * 0.5;
      const r = 68 * sc;
      const sweepStart = -Math.PI * 0.75 + prog * 0.7;
      const sweepEnd = sweepStart + Math.PI * 1.15;
      ctx.translate(cx, cy);
      ctx.rotate(-0.35);
      ctx.lineCap = 'round';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 18 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, r, sweepStart, sweepEnd);
      ctx.stroke();
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 9 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, r + 3, sweepStart + 0.08, sweepEnd - 0.04);
      ctx.stroke();
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 3 * sc;
      ctx.beginPath();
      ctx.arc(0, 0, r + 6, sweepStart + 0.16, sweepEnd - 0.02);
      ctx.stroke();
      break;
    }

    case 'prism_web': {
      // Cast crest halo at boss + shimmering faceted mirror burst at hero (ZERO cross-stage wireframes!)
      ctx.save();
      ctx.translate(eff.x, eff.y - 10 * sc);
      ctx.rotate(prog * 1.4);
      const castR = 30 * sc * (0.75 + 0.35 * prog);
      ctx.fillStyle = `${eff.color}38`;
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 4.2 * sc * alpha;
      ctx.beginPath();
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3;
        const px = Math.cos(a) * castR;
        const py = Math.sin(a) * castR;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      const burstR = (22 + prog * 54) * sc;
      ctx.save();
      ctx.translate(eff.tx, eff.ty);
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3 + eff.seed * 0.4 + prog * 1.1;
        const nx = Math.cos(a) * burstR;
        const ny = Math.sin(a) * burstR * 0.82;
        ctx.save();
        ctx.translate(nx, ny);
        ctx.rotate(a);
        ctx.fillStyle = i % 2 === 0 ? `${eff.color}cc` : `${accent}cc`;
        ctx.beginPath();
        ctx.moveTo(0, -10 * sc);
        ctx.lineTo(14 * sc, 0);
        ctx.lineTo(0, 10 * sc);
        ctx.lineTo(-6 * sc, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 4.4 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, burstR * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      drawFourPointStar(ctx, 0, 0, 28 * sc * alpha, 9 * sc * alpha, prog * 2.4);
      ctx.fillStyle = eff.coreColor;
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'dragon_breath': {
      const reach = dist * clamp(prog * 1.9, 0.1, 1);
      const ex = eff.x + Math.cos(angle) * reach;
      const ey = eff.y + Math.sin(angle) * reach;
      const nx = -Math.sin(angle);
      const ny = Math.cos(angle);
      const mouthW = 10 * sc;
      const endW = 46 * sc * (0.75 + 0.3 * Math.sin(prog * Math.PI * 3));

      const grad = ctx.createLinearGradient(eff.x, eff.y, ex, ey);
      grad.addColorStop(0, eff.coreColor);
      grad.addColorStop(0.35, eff.color);
      grad.addColorStop(0.8, accent);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(eff.x + nx * mouthW, eff.y + ny * mouthW);
      ctx.lineTo(ex + nx * endW, ey + ny * endW);
      ctx.lineTo(ex - nx * endW, ey - ny * endW);
      ctx.lineTo(eff.x - nx * mouthW, eff.y - ny * mouthW);
      ctx.closePath();
      ctx.fill();

      // Inner searing stream ribbon
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 5 * sc;
      ctx.beginPath();
      for (let s = 0; s <= 12; s += 1) {
        const u = s / 12;
        const wob = Math.sin(u * 11 - prog * 18 + eff.seed) * (4 + u * 12) * sc;
        const px = eff.x + Math.cos(angle) * reach * u + nx * wob;
        const py = eff.y + Math.sin(angle) * reach * u + ny * wob;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      break;
    }

    case 'clock_sword_gears': {
      // Rotating gilded brass clockwork cast halo at boss + sweeping crescent impact arc at hero
      ctx.save();
      drawGearPolygon(ctx, eff.x, eff.y, 40 * sc, 10, prog * 3.4);
      ctx.strokeStyle = eff.color;
      ctx.fillStyle = `${accent}55`;
      ctx.lineWidth = 4.2 * sc;
      ctx.fill();
      ctx.stroke();
      drawGearPolygon(ctx, eff.x + 26 * sc, eff.y - 22 * sc, 22 * sc, 8, -prog * 5.2);
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 3.2 * sc;
      ctx.stroke();
      ctx.restore();

      const impactR = (38 + prog * 28) * sc;
      const start = -Math.PI * 0.72 + prog * 0.85;
      const end = start + Math.PI * 1.18;
      ctx.save();
      ctx.translate(eff.tx, eff.ty);
      ctx.lineCap = 'round';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 18 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, impactR, start, end);
      ctx.stroke();
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 9.5 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, impactR + 2, start + 0.08, end - 0.04);
      ctx.stroke();
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 4.2 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, impactR + 4, start + 0.14, end - 0.04);
      ctx.stroke();
      drawFourPointStar(ctx, 0, 0, 22 * sc * alpha, 7 * sc * alpha, prog * 3);
      ctx.fillStyle = eff.coreColor;
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'seal_chains_x': {
      const span = 62 * sc * clamp(prog * 2.2, 0.2, 1);
      for (let d = 0; d < 2; d += 1) {
        const dir = d === 0 ? 1 : -1;
        const x1 = eff.x - span;
        const y1 = eff.y - span * 0.72 * dir;
        const x2 = eff.x + span;
        const y2 = eff.y + span * 0.72 * dir;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 7 * sc;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.strokeStyle = eff.color;
        ctx.lineWidth = 4.2 * sc;
        ctx.setLineDash([10, 6]);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      drawFourPointStar(ctx, eff.x, eff.y, 16 * sc, 6 * sc, prog * 2);
      ctx.fillStyle = eff.coreColor;
      ctx.fill();
      break;
    }

    case 'puppet_threads': {
      // Compact floating golden bobbin/rune crest at boss + encircling crimson-violet ring burst at hero
      ctx.save();
      ctx.translate(eff.x - 8 * sc, eff.y - 26 * sc);
      ctx.rotate(prog * 2.2);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, 20 * sc, 0, Math.PI * 2);
      ctx.stroke();
      drawFourPointStar(ctx, 0, 0, 24 * sc, 8 * sc, -prog * 3.1);
      ctx.fillStyle = eff.coreColor;
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(eff.tx, eff.ty);
      const ringR = (28 + prog * 38) * sc;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 10 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, prog * 2.5, prog * 2.5 + Math.PI * 1.45);
      ctx.stroke();
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 5.5 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, ringR * 0.78, -prog * 3.2, -prog * 3.2 + Math.PI * 1.6);
      ctx.stroke();
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3 + prog * 2.4;
        const px = Math.cos(a) * ringR * 1.05;
        const py = Math.sin(a) * ringR * 0.85;
        drawFourPointStar(ctx, px, py, 9 * sc * alpha, 3 * sc * alpha, a);
        ctx.fillStyle = i % 2 === 0 ? eff.coreColor : eff.color;
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'hourglass_shock': {
      const s = 42 * sc;
      ctx.translate(eff.x, eff.y);
      ctx.rotate(prog * Math.PI * 0.5);
      // Hourglass silhouette
      ctx.strokeStyle = eff.color;
      ctx.fillStyle = `${accent}44`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-s * 0.65, -s);
      ctx.lineTo(s * 0.65, -s);
      ctx.lineTo(0, 0);
      ctx.lineTo(s * 0.65, s);
      ctx.lineTo(-s * 0.65, s);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Reversed sand beam flash
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.85);
      ctx.lineTo(0, s * 0.85);
      ctx.stroke();

      // Expanding time ripple
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, s * (0.9 + prog * 1.4), 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'black_hole_corona': {
      const r = 38 * sc * (0.7 + 0.45 * Math.sin(prog * Math.PI));
      const g = ctx.createRadialGradient(eff.x, eff.y, r * 0.3, eff.x, eff.y, r * 2.4);
      g.addColorStop(0, '#05020a');
      g.addColorStop(0.35, '#120821');
      g.addColorStop(0.5, eff.color);
      g.addColorStop(0.76, `${accent}55`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(eff.x, eff.y, r * 2.4, 0, Math.PI * 2);
      ctx.fill();

      // Swirling accretion disk
      ctx.save();
      ctx.translate(eff.x, eff.y);
      ctx.rotate(-0.28);
      ctx.scale(1, 0.32);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5 * sc;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.9, prog * 5, prog * 5 + Math.PI * 1.6);
      ctx.stroke();
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 3 * sc;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.4, -prog * 7, -prog * 7 + Math.PI * 1.5);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = eff.coreColor;
      ctx.beginPath();
      ctx.arc(eff.x, eff.y, r * 0.65, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'cross_spear_drop': {
      const dropT = clamp(prog * 2.2, 0, 1);
      const sy = eff.y + (eff.ty - eff.y) * dropT;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 14 * sc;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(eff.x, Math.max(0, sy - 110 * sc));
      ctx.lineTo(eff.x, sy + 18 * sc);
      ctx.moveTo(eff.x - 36 * sc, sy - 54 * sc);
      ctx.lineTo(eff.x + 36 * sc, sy - 54 * sc);
      ctx.stroke();

      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 6 * sc;
      ctx.stroke();

      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 2.5 * sc;
      ctx.stroke();
      break;
    }

    case 'zodiac_judgment': {
      const r = 64 * sc * (0.7 + 0.38 * prog);
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(eff.x, eff.y, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(eff.x, eff.y, r * 0.72, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 12; i += 1) {
        const a = prog * 1.4 + (i * Math.PI) / 6;
        const px = eff.x + Math.cos(a) * r;
        const py = eff.y + Math.sin(a) * r;
        drawFourPointStar(ctx, px, py, 6.5 * sc, 2.2 * sc, a);
        ctx.fillStyle = i % 2 === 0 ? eff.coreColor : eff.color;
        ctx.fill();
      }
      // Cross judgment rays
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 2.4;
      for (let j = 0; j < 4; j += 1) {
        const a = -prog * 1.2 + (j * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(eff.x + Math.cos(a) * r * 0.25, eff.y + Math.sin(a) * r * 0.25);
        ctx.lineTo(eff.x + Math.cos(a) * r * 1.2, eff.y + Math.sin(a) * r * 1.2);
        ctx.stroke();
      }
      break;
    }

    case 'meteor_slash': {
      const headT = clamp(prog * 1.85, 0, 1);
      const tailT = Math.max(0, headT - 0.6);
      const x1 = eff.x + dx * tailT;
      const y1 = eff.y + dy * tailT;
      const x2 = eff.x + dx * headT;
      const y2 = eff.y + dy * headT;

      ctx.lineCap = 'round';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 20 * sc * alpha;
      ctx.beginPath();
      ctx.moveTo(x1, y1 - 12);
      ctx.lineTo(x2, y2 + 6);
      ctx.stroke();

      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 10 * sc * alpha;
      ctx.stroke();

      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 4 * sc;
      ctx.stroke();
      break;
    }

    case 'feather_flurry': {
      for (let i = 0; i < 12; i += 1) {
        const u = clamp(prog * 1.35 - hash01(eff.seed + i) * 0.35, 0, 1);
        const spreadY = (hash01(eff.seed + i * 3.1) - 0.5) * 90 * sc;
        const px = eff.x + dx * u;
        const py = eff.y + dy * u + spreadY * Math.sin(u * Math.PI);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(angle + Math.sin(prog * 10 + i) * 0.5);
        ctx.fillStyle = i % 3 === 0 ? eff.coreColor : i % 2 === 0 ? eff.color : accent;
        ctx.beginPath();
        ctx.ellipse(0, 0, 11 * sc, 3.2 * sc, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'tidal_vortex': {
      ctx.translate(eff.x, eff.y + 10);
      ctx.scale(1, 0.42);
      for (let ring = 0; ring < 3; ring += 1) {
        const r = (24 + ring * 26) * sc * (0.75 + 0.3 * prog);
        const start = prog * (4.5 - ring) + ring * 1.6;
        ctx.strokeStyle = ring === 0 ? eff.coreColor : ring === 1 ? eff.color : accent;
        ctx.lineWidth = (6 - ring * 1.2) * sc;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, r, start, start + Math.PI * 1.35);
        ctx.stroke();
      }
      break;
    }

    case 'thorn_mist': {
      for (let i = 0; i < 7; i += 1) {
        const ox = (hash01(eff.seed + i * 2.7) - 0.5) * 96 * sc;
        const oy = (hash01(eff.seed + i * 5.3) - 0.5) * 44 * sc;
        const rad = (24 + (i % 3) * 14) * sc * (0.65 + 0.5 * prog);
        const mg = ctx.createRadialGradient(eff.x + ox, eff.y + oy, 2, eff.x + ox, eff.y + oy, rad);
        mg.addColorStop(0, `${eff.color}66`);
        mg.addColorStop(0.55, `${accent}44`);
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(eff.x + ox, eff.y + oy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      // Floating glowing spores
      for (let j = 0; j < 8; j += 1) {
        const px = eff.x + (hash01(eff.seed + j * 9.1) - 0.5) * 86 * sc;
        const py = eff.y + 18 - prog * 54 * sc - (j % 3) * 10;
        ctx.fillStyle = eff.coreColor;
        ctx.beginPath();
        ctx.arc(px, py, 3 * sc, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'solar_halo': {
      const r = 52 * sc * (0.8 + 0.25 * prog);
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 4 * sc;
      ctx.beginPath();
      ctx.arc(eff.x, eff.y, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(eff.x, eff.y, r * 0.78, 0, Math.PI * 2);
      ctx.stroke();

      // Armillary bands
      ctx.save();
      ctx.translate(eff.x, eff.y);
      ctx.rotate(prog * 2.1);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.25, r * 0.42, 0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.25, r * 0.42, -0.8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'cog_bite': {
      const jawGap = 24 * sc * Math.max(0.05, Math.abs(Math.cos(prog * Math.PI * 1.4)));
      drawGearPolygon(ctx, eff.x, eff.y - jawGap, 28 * sc, 8, prog * 4);
      ctx.strokeStyle = eff.color;
      ctx.fillStyle = `${accent}55`;
      ctx.lineWidth = 2.8;
      ctx.fill();
      ctx.stroke();

      drawGearPolygon(ctx, eff.x, eff.y + jawGap, 28 * sc, 8, -prog * 4);
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 2.4;
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'spear_pierce': {
      const t = clamp(prog * 2.0, 0, 1);
      const px = eff.x + dx * t;
      const py = eff.y + dy * t;
      const tailLen = 96 * sc;
      const sx = px - Math.cos(angle) * tailLen;
      const sy = py - Math.sin(angle) * tailLen;
      const nx = -Math.sin(angle);
      const ny = Math.cos(angle);

      // Motion beam
      ctx.strokeStyle = accent;
      ctx.lineWidth = 14 * sc * alpha;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(px, py);
      ctx.stroke();

      // Spear head diamond
      ctx.fillStyle = eff.color;
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px + Math.cos(angle) * 26 * sc, py + Math.sin(angle) * 26 * sc);
      ctx.lineTo(px + nx * 12 * sc, py + ny * 12 * sc);
      ctx.lineTo(px - Math.cos(angle) * 24 * sc, py - Math.sin(angle) * 24 * sc);
      ctx.lineTo(px - nx * 12 * sc, py - ny * 12 * sc);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'mirror_refract': {
      // Floating mirror shards crest at boss + prismatic diamond shatter starburst at hero
      for (let i = 0; i < 3; i += 1) {
        const mx = eff.x + (i - 1) * 16 * sc;
        const my = eff.y + (i - 1) * 28 * sc;
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(-0.3 + i * 0.28 + prog * 0.6);
        ctx.fillStyle = `${eff.coreColor}77`;
        ctx.strokeStyle = i % 2 === 0 ? eff.color : accent;
        ctx.lineWidth = 4 * sc * alpha;
        ctx.beginPath();
        ctx.moveTo(0, -22 * sc);
        ctx.lineTo(12 * sc, 0);
        ctx.lineTo(0, 22 * sc);
        ctx.lineTo(-12 * sc, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.translate(eff.tx, eff.ty);
      const shatterR = (24 + prog * 46) * sc;
      const mg = ctx.createRadialGradient(0, 0, 2, 0, 0, shatterR);
      mg.addColorStop(0, eff.coreColor);
      mg.addColorStop(0.5, `${eff.color}88`);
      mg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(0, 0, shatterR, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3 + prog * 1.8;
        ctx.save();
        ctx.translate(Math.cos(a) * shatterR * 0.72, Math.sin(a) * shatterR * 0.72);
        ctx.rotate(a);
        ctx.fillStyle = i % 2 === 0 ? eff.coreColor : accent;
        ctx.beginPath();
        ctx.moveTo(10 * sc, 0);
        ctx.lineTo(0, -6 * sc);
        ctx.lineTo(-10 * sc, 0);
        ctx.lineTo(0, 6 * sc);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      drawFourPointStar(ctx, 0, 0, 32 * sc * alpha, 10 * sc * alpha, -prog * 2.2);
      ctx.fillStyle = eff.coreColor;
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'rose_score_storm': {
      // Swirling crimson rose petals & golden treble halo ring framing hero (NO thin horizontal lines!)
      ctx.save();
      ctx.translate(eff.tx, eff.ty);
      const haloR = (32 + prog * 36) * sc;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 6 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, haloR, prog * 1.8, prog * 1.8 + Math.PI * 1.65);
      ctx.stroke();
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 4.2 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, haloR * 0.74, -prog * 2.4, -prog * 2.4 + Math.PI * 1.5);
      ctx.stroke();
      // Stylized luminous treble clef emblem silhouette at center
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 4.5 * sc * alpha;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, -10 * sc, 12 * sc, Math.PI * 0.5, Math.PI * 2.1);
      ctx.arc(0, 12 * sc, 16 * sc, -Math.PI * 0.5, Math.PI * 1.2);
      ctx.stroke();
      for (let p = 0; p < 10; p += 1) {
        const a = (p * Math.PI * 2) / 10 + prog * 2.8;
        const rad = (24 + prog * 46 + (p % 3) * 10) * sc;
        ctx.save();
        ctx.translate(Math.cos(a) * rad, Math.sin(a) * rad * 0.78);
        ctx.rotate(a + prog * 5);
        ctx.fillStyle = p % 3 === 0 ? eff.coreColor : eff.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9.5 * sc, 5 * sc, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      break;
    }

    case 'glacier_breath': {
      const reach = dist * clamp(prog * 1.85, 0.12, 1);
      const ex = eff.x + Math.cos(angle) * reach;
      const ey = eff.y + Math.sin(angle) * reach;
      const nx = -Math.sin(angle);
      const ny = Math.cos(angle);

      const g = ctx.createLinearGradient(eff.x, eff.y, ex, ey);
      g.addColorStop(0, eff.coreColor);
      g.addColorStop(0.45, eff.color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(eff.x + nx * 8 * sc, eff.y + ny * 8 * sc);
      ctx.lineTo(ex + nx * 50 * sc, ey + ny * 50 * sc);
      ctx.lineTo(ex - nx * 50 * sc, ey - ny * 50 * sc);
      ctx.lineTo(eff.x - nx * 8 * sc, eff.y - ny * 8 * sc);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 5; i += 1) {
        const u = clamp(prog * 1.3 + i * 0.14, 0, 1);
        const sx = eff.x + Math.cos(angle) * reach * u;
        const sy = eff.y + Math.sin(angle) * reach * u + ((i % 2) - 0.5) * 26 * sc;
        drawSnowflakeGlyph(ctx, sx, sy, 9 * sc, prog * 4 + i);
      }
      break;
    }

    case 'halberd_cleave': {
      const cx = (eff.x + eff.tx) * 0.5;
      const cy = (eff.y + eff.ty) * 0.5;
      const r = 82 * sc;
      const start = -Math.PI * 0.9 + prog * 0.55;
      const end = start + Math.PI * 1.3;
      ctx.translate(cx, cy);
      ctx.rotate(-0.22);
      ctx.lineCap = 'round';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 28 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, r, start, end);
      ctx.stroke();

      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 14 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, r + 4, start + 0.05, end);
      ctx.stroke();

      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 4.5 * sc;
      ctx.beginPath();
      ctx.arc(0, 0, r + 8, start + 0.1, end);
      ctx.stroke();
      break;
    }

    case 'malleus_cataclysm': {
      // Triple live-element-tinted cataclysm rays from right/top into target + black-gold prism shockwave
      const origins = [
        { ox: eff.x, oy: eff.y - 38 * sc },
        { ox: eff.x + 26 * sc, oy: eff.y },
        { ox: eff.x - 10 * sc, oy: eff.y + 42 * sc },
      ];
      for (let rIdx = 0; rIdx < 3; rIdx += 1) {
        const o = origins[rIdx];
        const rayT = clamp(prog * 2.1 - rIdx * 0.08, 0, 1);
        const rx = o.ox + (eff.tx - o.ox) * rayT;
        const ry = o.oy + (eff.ty - o.oy) * rayT;

        // Obsidian outer envelope
        ctx.strokeStyle = '#120820';
        ctx.lineWidth = (24 - rIdx * 2) * sc * alpha;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(o.ox, o.oy);
        ctx.lineTo(rx, ry);
        ctx.stroke();

        // Live element body
        ctx.strokeStyle = eff.color;
        ctx.lineWidth = (13 - rIdx * 1.2) * sc * alpha;
        ctx.stroke();

        // Gold/ivory core streak
        ctx.strokeStyle = rIdx === 1 ? eff.coreColor : accent;
        ctx.lineWidth = 4.2 * sc;
        ctx.stroke();
      }

      // Black-gold prism shockwave expanding from hero impact point
      if (prog > 0.18) {
        const shockProg = clamp((prog - 0.18) / 0.82, 0, 1);
        const sr = (26 + shockProg * 124) * sc;
        ctx.strokeStyle = '#120820';
        ctx.lineWidth = 10 * (1 - shockProg * 0.65);
        ctx.beginPath();
        ctx.arc(eff.tx, eff.ty, sr, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = accent;
        ctx.lineWidth = 4.2 * (1 - shockProg * 0.55);
        ctx.beginPath();
        ctx.arc(eff.tx, eff.ty, sr + 3, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = eff.color;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let k = 0; k < 8; k += 1) {
          const a = shockProg * 1.6 + (k * Math.PI) / 4;
          const px = eff.tx + Math.cos(a) * sr * 0.82;
          const py = eff.ty + Math.sin(a) * sr * 0.82;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
      break;
    }

    case 'windmill_blades': {
      // Spinning 4-blade autumn windmill sweeping toward target + pumpkin ember/vine spiral
      const spinX = eff.x + dx * clamp(prog * 0.65, 0, 0.72);
      const spinY = eff.y + dy * clamp(prog * 0.65, 0, 0.72);
      const bladeLen = 68 * sc;
      const rot = prog * Math.PI * 3.4;

      ctx.save();
      ctx.translate(spinX, spinY);
      ctx.rotate(rot);
      for (let i = 0; i < 4; i += 1) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 2);
        ctx.fillStyle = i % 2 === 0 ? `${eff.color}99` : `${accent}99`;
        ctx.strokeStyle = eff.coreColor;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, -6 * sc);
        ctx.lineTo(bladeLen, -14 * sc);
        ctx.lineTo(bladeLen, 10 * sc);
        ctx.lineTo(0, 6 * sc);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = eff.coreColor;
      ctx.beginPath();
      ctx.arc(0, 0, 10 * sc, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Orbiting autumn leaf/ember swirl around the windmill hub + hero impact (NO cross-stage lines!)
      for (let k = 0; k < 8; k += 1) {
        const a = (k * Math.PI) / 4 + prog * 4.2;
        const rad = (24 + (k % 2) * 16 + prog * 28) * sc;
        const lx = eff.tx + Math.cos(a) * rad;
        const ly = eff.ty + Math.sin(a) * rad * 0.72;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(a + prog * 5);
        ctx.fillStyle = k % 2 === 0 ? eff.color : accent;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9.5 * sc, 4.6 * sc, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'twin_hydra_breath': {
      // Twin intersecting aqua-frost dragon breath arcs + impact splash ring
      const reachT = clamp(prog * 1.75, 0.08, 1);
      for (let hIdx = 0; hIdx < 2; hIdx += 1) {
        const sign = hIdx === 0 ? -1 : 1;
        const ox = eff.x + (hIdx === 0 ? -14 * sc : 6 * sc);
        const oy = eff.y + sign * 24 * sc;
        const cpx = (ox + eff.tx) * 0.5;
        const cpy = (oy + eff.ty) * 0.5 + sign * 64 * sc * (0.75 + 0.25 * Math.sin(prog * 10));

        ctx.strokeStyle = accent;
        ctx.lineWidth = 18 * sc * alpha;
        ctx.lineCap = 'round';
        ctx.beginPath();
        const steps = 16;
        for (let s = 0; s <= steps; s += 1) {
          const t = (s / steps) * reachT;
          const inv = 1 - t;
          const bx = inv * inv * ox + 2 * inv * t * cpx + t * t * eff.tx;
          const by = inv * inv * oy + 2 * inv * t * cpy + t * t * eff.ty;
          if (s === 0) ctx.moveTo(bx, by);
          else ctx.lineTo(bx, by);
        }
        ctx.stroke();

        ctx.strokeStyle = eff.color;
        ctx.lineWidth = 9.5 * sc * alpha;
        ctx.stroke();

        ctx.strokeStyle = eff.coreColor;
        ctx.lineWidth = 3.2 * sc;
        ctx.stroke();
      }

      if (reachT > 0.6) {
        const sr = (18 + (prog - 0.3) * 86) * sc;
        ctx.strokeStyle = eff.coreColor;
        ctx.lineWidth = 2.6 * alpha;
        ctx.beginPath();
        ctx.arc(eff.tx, eff.ty, Math.max(8, sr), 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'plague_flask_barrage': {
      // Tumbling glowing emerald alchemical flasks bursting into toxic ring ripples
      for (let i = 0; i < 4; i += 1) {
        const local = clamp((prog - i * 0.08) / 0.76, 0, 1);
        const arcY = -Math.sin(local * Math.PI) * (58 + i * 16) * sc;
        const spreadX = (i - 1.5) * 18 * sc;
        const fx = eff.x + (eff.tx + spreadX - eff.x) * local;
        const fy = eff.y + (eff.ty - eff.y) * local + arcY;

        if (local < 0.78) {
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(local * Math.PI * 4 + i);
          ctx.fillStyle = i % 2 === 0 ? eff.color : '#a3e635';
          ctx.strokeStyle = eff.coreColor;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(0, 3 * sc, 7.5 * sc, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = eff.coreColor;
          ctx.fillRect(-2.5 * sc, -9 * sc, 5 * sc, 6 * sc);
          ctx.restore();
        } else {
          const burstP = (local - 0.78) / 0.22;
          const br = (12 + burstP * 44) * sc;
          ctx.strokeStyle = i % 2 === 0 ? eff.color : '#a855f7';
          ctx.lineWidth = 3.2 * (1 - burstP);
          ctx.beginPath();
          ctx.arc(eff.tx + spreadX, eff.ty, br, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      break;
    }

    case 'cerberus_fang_rush': {
      // Triple-headed ember fang jaws clamping across hero + diagonal iron warden chains
      for (let d = 0; d < 2; d += 1) {
        const dir = d === 0 ? 1 : -1;
        ctx.strokeStyle = '#374151';
        ctx.lineWidth = 7 * sc * alpha;
        ctx.beginPath();
        ctx.moveTo(eff.tx - 78 * sc, eff.ty - 52 * sc * dir);
        ctx.lineTo(eff.tx + 78 * sc, eff.ty + 52 * sc * dir);
        ctx.stroke();
        ctx.strokeStyle = eff.color;
        ctx.lineWidth = 2.6 * sc;
        ctx.setLineDash([8, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      const clampAmt = Math.sin(clamp(prog * 1.4, 0, 1) * Math.PI);
      const jawOpen = 36 * sc * (1 - clampAmt * 0.78);
      for (let j = -1; j <= 1; j += 1) {
        const jx = eff.tx + j * 28 * sc;
        const jy = eff.ty + Math.abs(j) * 10 * sc;
        for (const side of [-1, 1]) {
          ctx.fillStyle = side === -1 ? eff.color : accent;
          ctx.strokeStyle = eff.coreColor;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let f = -2; f <= 2; f += 1) {
            const fx = jx + f * 7 * sc;
            const baseY = jy + side * (jawOpen + 14 * sc);
            const tipY = jy + side * Math.max(2 * sc, jawOpen - 12 * sc);
            if (f === -2) ctx.moveTo(fx - 4 * sc, baseY);
            ctx.lineTo(fx, tipY);
            ctx.lineTo(fx + 4 * sc, baseY);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
      break;
    }

    case 'magitek_orbital_cannon': {
      // Rotating geometric clockwork targeting reticle + cascading orbital cannon lock beam
      const r = 68 * sc * (1.15 - prog * 0.25);
      ctx.save();
      ctx.translate(eff.x, eff.y);
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      drawGearPolygon(ctx, 0, 0, r * 0.84, 12, prog * 2.8);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Crosshair lines locking onto target
      for (let k = 0; k < 4; k += 1) {
        const a = -prog * 1.4 + (k * Math.PI) / 2;
        ctx.strokeStyle = eff.coreColor;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3);
        ctx.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25);
        ctx.stroke();
      }
      ctx.restore();

      // Vertical orbital lance drop
      const beamW = (20 + Math.sin(prog * Math.PI) * 34) * sc;
      const bg = ctx.createLinearGradient(eff.x - beamW, 0, eff.x + beamW, 0);
      bg.addColorStop(0, 'rgba(0,0,0,0)');
      bg.addColorStop(0.28, `${accent}bb`);
      bg.addColorStop(0.5, eff.coreColor);
      bg.addColorStop(0.72, `${eff.color}cc`);
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bg;
      ctx.fillRect(eff.x - beamW, 0, beamW * 2, eff.ty + 18 * sc);
      break;
    }

    case 'eclipse_twin_cross': {
      // Crossing silver-ice crescent greatsword arc & solar-lightning halberd arc (live eff.color!)
      const cx = (eff.x + eff.tx) * 0.5;
      const cy = (eff.y + eff.ty) * 0.5;
      const r = 84 * sc;
      const sweep = prog * 0.9;

      for (let side = 0; side < 2; side += 1) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(side === 0 ? -0.45 : 0.45);
        const start = side === 0 ? -Math.PI * 0.85 + sweep : Math.PI * 0.15 - sweep;
        const end = start + Math.PI * 1.15;

        ctx.lineCap = 'round';
        ctx.strokeStyle = accent;
        ctx.lineWidth = 26 * sc * alpha;
        ctx.beginPath();
        ctx.arc(0, 0, r, start, end);
        ctx.stroke();

        ctx.strokeStyle = side === 0 ? eff.color : eff.coreColor;
        ctx.lineWidth = 13 * sc * alpha;
        ctx.beginPath();
        ctx.arc(0, 0, r + 4, start + 0.06, end);
        ctx.stroke();

        ctx.strokeStyle = eff.coreColor;
        ctx.lineWidth = 4 * sc;
        ctx.beginPath();
        ctx.arc(0, 0, r + 8, start + 0.12, end);
        ctx.stroke();
        ctx.restore();
      }

      drawFourPointStar(ctx, eff.tx, eff.ty, 34 * sc * alpha, 10 * sc * alpha, prog * 2.5);
      ctx.fillStyle = eff.coreColor;
      ctx.fill();
      break;
    }

    case 'rose_clock_cards': {
      const cx = eff.tx;
      const cy = eff.ty;
      const r = 68 * sc;
      // Clockface rose ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(prog * 0.9);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4 * sc;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 2 * sc;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
      ctx.stroke();
      // 4 swirling trump card diamonds + rose petals
      for (let k = 0; k < 6; k += 1) {
        const a = (k * Math.PI * 2) / 6 + prog * 1.4;
        const px = Math.cos(a) * r * (0.95 - prog * 0.25);
        const py = Math.sin(a) * r * (0.95 - prog * 0.25);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(a + Math.PI * 0.5);
        ctx.fillStyle = k % 2 === 0 ? eff.color : eff.coreColor;
        ctx.fillRect(-7 * sc, -11 * sc, 14 * sc, 22 * sc);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.6 * sc;
        ctx.strokeRect(-7 * sc, -11 * sc, 14 * sc, 22 * sc);
        ctx.restore();
      }
      // Clock hands snapping together
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 3 * sc;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(prog * 4) * r * 0.56, Math.sin(prog * 4) * r * 0.56);
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(prog * 1.1) * r * 0.36, Math.sin(prog * 1.1) * r * 0.36);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'zephyr_storm_compass': {
      // Gale vortex crescent crest at boss (ZERO cross-stage diagonal line!)
      ctx.save();
      ctx.translate(eff.x - 10 * sc, eff.y - 8 * sc);
      ctx.rotate(prog * 2.1);
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 8 * sc * alpha;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, 28 * sc, -Math.PI * 0.65, Math.PI * 0.45);
      ctx.stroke();
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 4 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, 18 * sc, Math.PI * 0.25, Math.PI * 1.45);
      ctx.stroke();
      ctx.restore();

      const cx = eff.tx;
      const cy = eff.ty;
      const r = 74 * sc;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-prog * 1.2);
      // Gale vortex arcs at hero
      for (let k = 0; k < 3; k += 1) {
        const a = (k * Math.PI * 2) / 3;
        ctx.strokeStyle = k === 0 ? eff.coreColor : eff.color;
        ctx.lineWidth = (9 - k * 2) * sc * alpha;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, r * (0.48 + k * 0.22), a, a + Math.PI * 1.15);
        ctx.stroke();
      }
      // Golden compass rose star burst
      drawFourPointStar(ctx, 0, 0, 44 * sc * alpha, 12 * sc * alpha, prog * 2.1);
      ctx.fillStyle = eff.coreColor;
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.6 * sc;
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'starfall_cascade': {
      // Inverted galactic waterfall rushing UPWARD around target
      const w = 64 * sc;
      const topY = eff.ty - 120 * sc;
      const botY = eff.ty + 64 * sc;
      const grad = ctx.createLinearGradient(eff.tx - w, botY, eff.tx + w, topY);
      grad.addColorStop(0, `${accent}00`);
      grad.addColorStop(0.28, `${accent}99`);
      grad.addColorStop(0.5, `${eff.color}cc`);
      grad.addColorStop(0.75, `${eff.coreColor}bb`);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(eff.tx - w * 0.65, topY, w * 1.3, botY - topY);
      // Rising starlight droplets/streaks
      for (let i = 0; i < 10; i += 1) {
        const px = eff.tx + ((i - 4.5) / 5) * w * 0.85;
        const rise = ((prog * 1.9 + i * 0.17) % 1) * (botY - topY);
        const py = botY - rise;
        ctx.strokeStyle = i % 2 === 0 ? eff.coreColor : eff.color;
        ctx.lineWidth = (2 + (i % 3)) * sc;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, py + 24 * sc);
        ctx.stroke();
      }
      drawFourPointStar(ctx, eff.tx, eff.ty, 30 * sc * alpha, 9 * sc * alpha, -prog * 1.8);
      ctx.fillStyle = eff.coreColor;
      ctx.fill();
      break;
    }

    case 'equinox_golden_scales': {
      // Giant golden celestial balance tipping across the target
      const cx = eff.tx;
      const cy = eff.ty - 26 * sc;
      const beamHalf = 68 * sc;
      const tilt = Math.sin(prog * Math.PI * 2.2) * 0.16;
      ctx.save();
      ctx.translate(cx, cy);
      // Central pillar
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 4.5 * sc;
      ctx.beginPath();
      ctx.moveTo(0, -18 * sc);
      ctx.lineTo(0, 82 * sc);
      ctx.stroke();
      // Rotating beam & sun/moon pans
      ctx.rotate(tilt);
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 5 * sc;
      ctx.beginPath();
      ctx.moveTo(-beamHalf, 0);
      ctx.lineTo(beamHalf, 0);
      ctx.stroke();
      // Left pan (Sun gold)
      ctx.fillStyle = eff.color;
      ctx.beginPath();
      ctx.arc(-beamHalf, 28 * sc, 16 * sc, 0, Math.PI * 2);
      ctx.fill();
      // Right pan (Moon indigo)
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(beamHalf, 28 * sc, 16 * sc, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 2.2 * sc;
      ctx.beginPath();
      ctx.moveTo(-beamHalf, 0);
      ctx.lineTo(-beamHalf, 24 * sc);
      ctx.moveTo(beamHalf, 0);
      ctx.lineTo(beamHalf, 24 * sc);
      ctx.stroke();
      ctx.restore();
      drawFourPointStar(ctx, cx, cy - 18 * sc, 28 * sc * alpha, 9 * sc * alpha, prog * 1.4);
      ctx.fillStyle = eff.coreColor;
      ctx.fill();
      break;
    }

    case 'skywhale_nebula_song': {
      // Rich aurora harmonic ripples at hero + floating star-mote crest at boss (ZERO cross-stage bezier!)
      const cx = eff.tx;
      const cy = eff.ty;
      for (let i = 0; i < 4; i += 1) {
        const wave = ((prog * 1.5 + i * 0.24) % 1);
        const rad = (18 + wave * 92) * sc;
        ctx.save();
        ctx.globalAlpha = alpha * (1 - wave) * 0.9;
        ctx.strokeStyle = i % 2 === 0 ? eff.color : eff.coreColor;
        ctx.lineWidth = (10 - i * 1.8) * sc;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      // Floating star-mote crest at boss origin
      ctx.save();
      ctx.translate(eff.x - 10 * sc, eff.y - 18 * sc);
      const crestR = 26 * sc;
      const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, crestR * 1.5);
      cg.addColorStop(0, eff.coreColor);
      cg.addColorStop(0.5, `${accent}77`);
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, crestR * 1.5, 0, Math.PI * 2);
      ctx.fill();
      for (let m = 0; m < 5; m += 1) {
        const a = (m * Math.PI * 2) / 5 + prog * 2.6;
        drawFourPointStar(
          ctx,
          Math.cos(a) * crestR * 0.85,
          Math.sin(a) * crestR * 0.65,
          7 * sc * alpha,
          2.4 * sc * alpha,
          a
        );
        ctx.fillStyle = m % 2 === 0 ? eff.coreColor : eff.color;
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'seraph_empyrean_wings': {
      // Six radiant seraphic wings + solar-prism halo descending in live eff.color
      const cx = eff.tx;
      const cy = eff.ty - 14 * sc;
      const flap = Math.sin(prog * Math.PI * 2.4) * 0.14;
      ctx.save();
      ctx.translate(cx, cy);
      // Outer radiant halo
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 5 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, -18 * sc, (54 + prog * 28) * sc, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 2.4 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, -18 * sc, (38 + prog * 20) * sc, 0, Math.PI * 2);
      ctx.stroke();
      // 3 paired seraph wings
      for (let pair = 0; pair < 3; pair += 1) {
        const yOff = (pair - 1) * 18 * sc;
        const len = (84 - pair * 14) * sc;
        const wingAngle = -0.35 + pair * 0.28 + flap;
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(side * 12 * sc, yOff);
          ctx.scale(side, 1);
          ctx.rotate(wingAngle);
          ctx.fillStyle = pair % 2 === 0 ? eff.color : eff.coreColor;
          ctx.globalAlpha = alpha * (0.85 - pair * 0.12);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(len * 0.55, -24 * sc, len, -8 * sc);
          ctx.quadraticCurveTo(len * 0.62, 16 * sc, 0, 8 * sc);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = accent;
          ctx.lineWidth = 1.6 * sc;
          ctx.stroke();
          ctx.restore();
        }
      }
      drawFourPointStar(ctx, 0, 0, 44 * sc * alpha, 13 * sc * alpha, prog * 2.0);
      ctx.fillStyle = eff.coreColor;
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'orchard_apple_blossom': {
      // Golden orchard canopy swirl + falling apple blossom petals & glowing honey rings
      const cx = eff.tx;
      const cy = eff.ty;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 4 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, (28 + prog * 54) * sc, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 2.2 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, (18 + prog * 40) * sc, prog * 2, prog * 2 + Math.PI * 1.4);
      ctx.stroke();
      for (let i = 0; i < 8; i += 1) {
        const a = (i * Math.PI * 2) / 8 + prog * 2.1;
        const rad = (24 + prog * 52 + (i % 2) * 14) * sc;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad * 0.72;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(a + prog * 3);
        ctx.fillStyle = i % 3 === 0 ? accent : i % 3 === 1 ? '#fbcfe8' : eff.coreColor;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9 * sc, 4.5 * sc, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      break;
    }

    case 'stained_prism_wings': {
      // Cathedral stained-glass rose window halo + rainbow diamond shards
      const cx = eff.tx;
      const cy = eff.ty - 10 * sc;
      const palette = ['#38bdf8', '#c084fc', '#f472b6', '#fde047', '#34d399', '#fb923c'];
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(prog * 0.85);
      for (let i = 0; i < 6; i += 1) {
        const a0 = (i * Math.PI) / 3;
        const a1 = a0 + Math.PI / 3;
        const r = (48 + prog * 36) * sc;
        ctx.fillStyle = palette[i];
        ctx.globalAlpha = alpha * 0.36;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, r, a0, a1);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = alpha * 0.9;
        ctx.strokeStyle = eff.coreColor;
        ctx.lineWidth = 2.2 * sc;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
        ctx.stroke();
      }
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 3.5 * sc;
      ctx.beginPath();
      ctx.arc(0, 0, (48 + prog * 36) * sc, 0, Math.PI * 2);
      ctx.stroke();
      drawFourPointStar(ctx, 0, 0, 36 * sc * alpha, 11 * sc * alpha, -prog * 1.8);
      ctx.fillStyle = eff.coreColor;
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'orrery_planetary_rings': {
      // Counter-rotating brass celestial armillary rings + orbiting planet nodes
      const cx = eff.tx;
      const cy = eff.ty;
      ctx.save();
      ctx.translate(cx, cy);
      for (let k = 0; k < 3; k += 1) {
        ctx.save();
        ctx.rotate(k * 0.65 + (k % 2 === 0 ? prog * 1.4 : -prog * 1.1));
        ctx.scale(1, 0.42 + k * 0.14);
        ctx.strokeStyle = k === 1 ? eff.coreColor : eff.color;
        ctx.lineWidth = (3.8 - k * 0.6) * sc * alpha;
        const r = (46 + k * 20) * sc;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        const pa = prog * (2.6 + k * 0.9) + k * 2;
        ctx.fillStyle = k === 2 ? accent : eff.coreColor;
        ctx.beginPath();
        ctx.arc(Math.cos(pa) * r, Math.sin(pa) * r, 7 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      drawGearPolygon(ctx, 0, 0, 32 * sc, 10, prog * 2.2);
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 2.4 * sc;
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'treasury_gold_torrent': {
      // Molten gold crown burst + swirling cursed coin discs & crimson shockwave
      const cx = eff.tx;
      const cy = eff.ty;
      ctx.save();
      ctx.translate(cx, cy);
      const r = (36 + prog * 62) * sc;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 6 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 3 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 10; i += 1) {
        const a = (i * Math.PI * 2) / 10 + prog * 2.4;
        const dist = (18 + prog * 66 + (i % 2) * 14) * sc;
        const px = Math.cos(a) * dist;
        const py = Math.sin(a) * dist;
        ctx.fillStyle = i % 3 === 0 ? accent : '#fbbf24';
        ctx.strokeStyle = eff.coreColor;
        ctx.lineWidth = 1.6 * sc;
        ctx.beginPath();
        ctx.ellipse(px, py, 7.5 * sc, 4.5 * sc, a + prog * 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      drawFourPointStar(ctx, 0, -14 * sc, 36 * sc * alpha, 11 * sc * alpha, prog * 1.4);
      ctx.fillStyle = eff.coreColor;
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'aurora_curtain_prism': {
      // Sweeping ribbon curtains of cyan, emerald, and violet polar light
      const baseX = eff.tx;
      const baseY = eff.ty - 48 * sc;
      const ribbons = ['#22d3ee', '#34d399', '#a855f7'];
      for (let r = 0; r < ribbons.length; r += 1) {
        ctx.save();
        ctx.strokeStyle = ribbons[r];
        ctx.globalAlpha = alpha * (0.68 - r * 0.14);
        ctx.lineWidth = (18 - r * 3) * sc;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let s = 0; s <= 12; s += 1) {
          const t = s / 12;
          const x = baseX + (t - 0.5) * 170 * sc;
          const y =
            baseY +
            r * 24 * sc +
            Math.sin(t * Math.PI * 2.5 + prog * 4 + r * 1.1) * 20 * sc +
            prog * 22 * sc;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      }
      drawFourPointStar(ctx, eff.tx, eff.ty, 38 * sc * alpha, 11 * sc * alpha, -prog * 1.6);
      ctx.fillStyle = eff.coreColor;
      ctx.fill();
      break;
    }

    case 'starship_chrono_anchor': {
      // Giant luminous celestial compass anchor slamming down with lightning ripple
      const cx = eff.tx;
      const dropY = eff.ty - (1 - Math.min(1, prog * 1.8)) * 90 * sc;
      ctx.save();
      ctx.translate(cx, dropY);
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 5.5 * sc * alpha;
      ctx.lineCap = 'round';
      // Anchor shank & crossbar
      ctx.beginPath();
      ctx.moveTo(0, -48 * sc);
      ctx.lineTo(0, 38 * sc);
      ctx.moveTo(-26 * sc, -26 * sc);
      ctx.lineTo(26 * sc, -26 * sc);
      ctx.stroke();
      // Fluke crescent arc
      ctx.strokeStyle = accent;
      ctx.lineWidth = 7 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 12 * sc, 34 * sc, Math.PI * 0.14, Math.PI * 0.86);
      ctx.stroke();
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 2.6 * sc * alpha;
      ctx.stroke();
      // Top ring
      ctx.beginPath();
      ctx.arc(0, -56 * sc, 10 * sc, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      // Impact compass shockwave
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 3 * sc * alpha;
      ctx.beginPath();
      ctx.ellipse(eff.tx, eff.ty + 28 * sc, (26 + prog * 68) * sc, (10 + prog * 24) * sc, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'forge_starfire_anvil': {
      // Radiant molten anvil shockwave + hammer strike cross spark
      const cx = eff.tx;
      const cy = eff.ty;
      const strike = Math.sin(clamp(prog * 1.7, 0, 1) * Math.PI);
      ctx.save();
      ctx.translate(cx, cy);
      // Expanding forge heat ring
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = (12 * strike + 2) * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, (24 + prog * 74) * sc, 0, Math.PI * 2);
      ctx.stroke();
      // Diagonal hammer impact flare
      ctx.rotate(-0.3 + prog * 0.25);
      ctx.fillStyle = eff.coreColor;
      ctx.globalAlpha = alpha * 0.9;
      ctx.fillRect(-58 * sc, -4 * sc, 116 * sc, 8 * sc);
      ctx.fillStyle = accent;
      ctx.fillRect(-26 * sc, 10 * sc, 52 * sc, 16 * sc);
      ctx.fillStyle = eff.color;
      ctx.fillRect(-38 * sc, 6 * sc, 76 * sc, 8 * sc);
      ctx.restore();
      drawFourPointStar(ctx, cx, cy, 46 * sc * alpha, 13 * sc * alpha, prog * 2.2);
      ctx.fillStyle = eff.coreColor;
      ctx.fill();
      break;
    }

    case 'ouroboros_eternity_ring': {
      // Infinite cosmic Ouroboros ring cycling live 4-element energy & zodiac starlight
      const cx = eff.tx;
      const cy = eff.ty;
      const r = (58 + Math.sin(prog * Math.PI) * 24) * sc;
      ctx.save();
      ctx.translate(cx, cy);
      // Outer infinity halo
      ctx.strokeStyle = accent;
      ctx.lineWidth = 14 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 7 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, r, prog * 2.2, prog * 2.2 + Math.PI * 1.65);
      ctx.stroke();
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 2.6 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.78, -prog * 2.6, -prog * 2.6 + Math.PI * 1.5);
      ctx.stroke();
      // Lemniscate (∞) eternal arc
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.2 * sc * alpha;
      ctx.beginPath();
      for (let i = 0; i <= 32; i += 1) {
        const t = (i / 32) * Math.PI * 2;
        const denom = 1 + Math.sin(t) * Math.sin(t);
        const lx = (r * 0.92 * Math.cos(t)) / denom;
        const ly = (r * 0.92 * Math.sin(t) * Math.cos(t)) / denom;
        if (i === 0) ctx.moveTo(lx, ly);
        else ctx.lineTo(lx, ly);
      }
      ctx.closePath();
      ctx.stroke();
      // 8 constellation star nodes along ring
      for (let k = 0; k < 8; k += 1) {
        const a = (k * Math.PI) / 4 + prog * 1.2;
        drawFourPointStar(
          ctx,
          Math.cos(a) * r,
          Math.sin(a) * r,
          (k % 2 === 0 ? 11 : 7) * sc * alpha,
          (k % 2 === 0 ? 3.5 : 2.2) * sc * alpha,
          a
        );
        ctx.fillStyle = k % 2 === 0 ? '#fde047' : eff.coreColor;
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'pharos_beacon_sweep': {
      // Rotating golden-cyan galactic lighthouse halo crest at boss + radiant sweeping lens arcs over hero
      ctx.save();
      ctx.translate(eff.x - 10 * sc, eff.y - 16 * sc);
      ctx.rotate(prog * 2.2);
      const bGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 38 * sc);
      bGrad.addColorStop(0, eff.coreColor);
      bGrad.addColorStop(0.45, `${eff.color}bb`);
      bGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 38 * sc, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 4; i += 1) {
        const a = (i * Math.PI) / 2;
        ctx.strokeStyle = i % 2 === 0 ? eff.color : accent;
        ctx.lineWidth = 6 * sc * alpha;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, 26 * sc, a, a + 0.55);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.translate(eff.tx, eff.ty);
      const r = (34 + prog * 42) * sc;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 10 * sc * alpha;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, r, prog * 2.6, prog * 2.6 + Math.PI * 1.15);
      ctx.stroke();
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 5.5 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, -prog * 3.1, -prog * 3.1 + Math.PI * 1.35);
      ctx.stroke();
      drawFourPointStar(ctx, 0, 0, 38 * sc * alpha, 11 * sc * alpha, prog * 1.9);
      ctx.fillStyle = eff.coreColor;
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'siren_coral_aria': {
      // Iridescent seafoam-pearl harmonic rings + floating coral crystal petals around hero + pearl crest at boss
      ctx.save();
      ctx.translate(eff.x - 10 * sc, eff.y - 12 * sc);
      const pGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 30 * sc);
      pGrad.addColorStop(0, eff.coreColor);
      pGrad.addColorStop(0.55, `${accent}88`);
      pGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 30 * sc, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(eff.tx, eff.ty);
      for (let i = 0; i < 3; i += 1) {
        const wave = (prog * 1.45 + i * 0.3) % 1;
        ctx.globalAlpha = alpha * (1 - wave) * 0.92;
        ctx.strokeStyle = i % 2 === 0 ? eff.color : accent;
        ctx.lineWidth = (9 - i * 1.8) * sc;
        ctx.beginPath();
        ctx.arc(0, 0, (20 + wave * 76) * sc, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = alpha;
      for (let p = 0; p < 8; p += 1) {
        const a = (p * Math.PI) / 4 + prog * 2.2;
        const rad = (28 + prog * 44) * sc;
        ctx.save();
        ctx.translate(Math.cos(a) * rad, Math.sin(a) * rad * 0.78);
        ctx.rotate(a + prog * 3.5);
        ctx.fillStyle = p % 2 === 0 ? accent : eff.coreColor;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9.5 * sc, 4.8 * sc, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      break;
    }

    case 'sphinx_zero_g_dial': {
      // Floating zero-gravity brass astrolabe dial + emerald time-ripple shards at hero
      ctx.save();
      ctx.translate(eff.x - 10 * sc, eff.y - 16 * sc);
      drawGearPolygon(ctx, 0, 0, 28 * sc, 8, prog * 2.4);
      ctx.strokeStyle = accent;
      ctx.fillStyle = `${eff.color}33`;
      ctx.lineWidth = 4 * sc * alpha;
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(eff.tx, eff.ty);
      for (let k = 0; k < 2; k += 1) {
        ctx.save();
        ctx.rotate((k === 0 ? 1 : -1) * prog * 1.6 + k * 0.55);
        ctx.scale(1, 0.44 + k * 0.22);
        ctx.strokeStyle = k === 0 ? accent : eff.color;
        ctx.lineWidth = 5.5 * sc * alpha;
        ctx.beginPath();
        ctx.arc(0, 0, (44 + k * 18) * sc, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      drawGearPolygon(ctx, 0, 0, 34 * sc, 10, -prog * 2.2);
      ctx.strokeStyle = eff.coreColor;
      ctx.lineWidth = 4 * sc * alpha;
      ctx.stroke();
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3 + prog * 1.8;
        const rad = (26 + prog * 48) * sc;
        drawFourPointStar(ctx, Math.cos(a) * rad, Math.sin(a) * rad * 0.72, 9 * sc * alpha, 3 * sc * alpha, a);
        ctx.fillStyle = i % 2 === 0 ? eff.coreColor : eff.color;
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'nebula_twins_orbit': {
      // Twin counter-orbiting crimson/violet nebula stars with glowing crescent wakes at hero
      ctx.save();
      ctx.translate(eff.tx, eff.ty);
      const orbitR = (38 + Math.sin(prog * Math.PI) * 20) * sc;
      for (let t = 0; t < 2; t += 1) {
        const dir = t === 0 ? 1 : -1;
        const ang = prog * Math.PI * 3.2 * dir + t * Math.PI;
        const starCol = t === 0 ? eff.color : accent;
        ctx.strokeStyle = starCol;
        ctx.lineWidth = 8 * sc * alpha;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, orbitR, ang - 1.1 * dir, ang, dir < 0);
        ctx.stroke();
        const sx = Math.cos(ang) * orbitR;
        const sy = Math.sin(ang) * orbitR * 0.72;
        const sg = ctx.createRadialGradient(sx, sy, 1, sx, sy, 22 * sc);
        sg.addColorStop(0, eff.coreColor);
        sg.addColorStop(0.45, starCol);
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sx, sy, 22 * sc, 0, Math.PI * 2);
        ctx.fill();
        drawFourPointStar(ctx, sx, sy, 16 * sc * alpha, 5 * sc * alpha, ang);
        ctx.fillStyle = eff.coreColor;
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'ark_leviathan_surge': {
      // Ancient celestial ark tidal crown + frost-gold leviathan scale arcs cresting over hero
      ctx.save();
      ctx.translate(eff.tx, eff.ty);
      const baseR = (42 + prog * 36) * sc;
      const g = ctx.createRadialGradient(0, 0, baseR * 0.15, 0, 0, baseR * 1.45);
      g.addColorStop(0, 'rgba(240,249,255,0.4)');
      g.addColorStop(0.5, `${eff.color}66`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 1.45, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 3; i += 1) {
        const rad = baseR * (0.68 + i * 0.22);
        ctx.strokeStyle = i === 1 ? accent : i === 0 ? eff.coreColor : eff.color;
        ctx.lineWidth = (10 - i * 2) * sc * alpha;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 8 * sc, rad, -Math.PI * 0.9 + prog * 0.5, -Math.PI * 0.1 - prog * 0.25);
        ctx.stroke();
      }
      for (let k = 0; k < 6; k += 1) {
        const a = -Math.PI * 0.85 + (k / 5) * Math.PI * 0.7;
        drawFourPointStar(ctx, Math.cos(a) * baseR, Math.sin(a) * baseR * 0.85, 11 * sc * alpha, 3.5 * sc * alpha, prog * 2.5 + k);
        ctx.fillStyle = k % 2 === 0 ? accent : eff.coreColor;
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'dawn_genesis_corona': {
      // Transcendent 4-element chromatic dawn-sun halo + golden constellation burst crowning hero
      const elemColors = ['#ff6e30', '#38bdf8', '#4ade80', '#c084fc'];
      const r = (52 + Math.sin(prog * Math.PI) * 32) * sc;
      ctx.save();
      ctx.translate(eff.tx, eff.ty - 10 * sc);
      const dg = ctx.createRadialGradient(0, 0, r * 0.12, 0, 0, r * 1.7);
      dg.addColorStop(0, eff.coreColor);
      dg.addColorStop(0.35, '#fde047cc');
      dg.addColorStop(0.68, `${eff.color}66`);
      dg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.7, 0, Math.PI * 2);
      ctx.fill();

      for (let q = 0; q < 4; q += 1) {
        const a0 = prog * 1.9 + (q * Math.PI) / 2;
        ctx.strokeStyle = elemColors[q];
        ctx.lineWidth = 9 * sc * alpha;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, r, a0, a0 + Math.PI * 0.42);
        ctx.stroke();
      }
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4.5 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      for (let k = 0; k < 8; k += 1) {
        const a = (k * Math.PI) / 4 - prog * 1.4;
        drawFourPointStar(
          ctx,
          Math.cos(a) * r * 1.05,
          Math.sin(a) * r * 1.05,
          (k % 2 === 0 ? 13 : 8) * sc * alpha,
          4 * sc * alpha,
          a
        );
        ctx.fillStyle = k % 2 === 0 ? '#fde047' : elemColors[k % 4];
        ctx.fill();
      }
      drawFourPointStar(ctx, 0, 0, 42 * sc * alpha, 13 * sc * alpha, prog * 1.6);
      ctx.fillStyle = eff.coreColor;
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'fairy_ferry_mist': {
      // Silver-cyan fairy ferry lantern halo at boss + sweeping misty crescent river arcs over hero
      ctx.save();
      ctx.translate(eff.x - 10 * sc, eff.y - 12 * sc);
      const lGrad = ctx.createRadialGradient(0, 0, 3 * sc, 0, 0, 34 * sc);
      lGrad.addColorStop(0, eff.coreColor);
      lGrad.addColorStop(0.5, `${eff.color}aa`);
      lGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 34 * sc, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(eff.tx, eff.ty + 6 * sc);
      for (let i = 0; i < 3; i += 1) {
        const wave = (prog * 1.35 + i * 0.28) % 1;
        const rx = (34 + wave * 64) * sc;
        const ry = (14 + wave * 24) * sc;
        ctx.globalAlpha = alpha * (1 - wave * 0.65) * 0.85;
        ctx.strokeStyle = i % 2 === 0 ? eff.color : accent;
        ctx.lineWidth = (9 - i * 2) * sc;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.ellipse(0, (i - 1) * 14 * sc, rx, ry, 0, Math.PI * 0.12, Math.PI * 0.88);
        ctx.stroke();
      }
      ctx.globalAlpha = alpha * 0.9;
      for (let k = 0; k < 7; k += 1) {
        const a = (k * Math.PI * 2) / 7 + prog * 2.1;
        const rad = (24 + prog * 46) * sc;
        drawFourPointStar(
          ctx,
          Math.cos(a) * rad,
          Math.sin(a) * rad * 0.65 - 12 * sc,
          8.5 * sc * alpha,
          2.8 * sc * alpha,
          a
        );
        ctx.fillStyle = k % 2 === 0 ? eff.coreColor : accent;
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'mushroom_spore_crown': {
      // Glowing fairy-ring toadstool silhouettes + drifting emerald/lavender luminous spore halo rings
      ctx.save();
      ctx.translate(eff.tx, eff.ty + 10 * sc);
      const rise = prog < 0.28 ? 1 - Math.pow(1 - prog / 0.28, 3) : 1;
      for (let i = 0; i < 3; i += 1) {
        const wave = (prog * 1.2 + i * 0.3) % 1;
        ctx.globalAlpha = alpha * (1 - wave) * 0.78;
        ctx.strokeStyle = i % 2 === 0 ? eff.color : accent;
        ctx.lineWidth = (8 - i * 1.8) * sc;
        ctx.beginPath();
        ctx.ellipse(0, 0, (24 + wave * 68) * sc, (10 + wave * 26) * sc, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = alpha * 0.9;
      const caps = [-44, 0, 44];
      caps.forEach((ox, idx) => {
        const capW = (idx === 1 ? 26 : 19) * sc * rise;
        const capH = (idx === 1 ? 18 : 13) * sc * rise;
        const cy = idx % 2 === 0 ? -12 * sc * rise : -20 * sc * rise;
        ctx.fillStyle = idx === 1 ? eff.coreColor : `${accent}cc`;
        ctx.fillRect((ox - 3) * sc, cy, 6 * sc, 20 * sc * rise);
        ctx.fillStyle = idx === 1 ? accent : eff.color;
        ctx.beginPath();
        ctx.ellipse(ox * sc, cy, capW, capH, 0, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = eff.coreColor;
        ctx.beginPath();
        ctx.arc((ox - 5) * sc, cy - capH * 0.38, 2.6 * sc, 0, Math.PI * 2);
        ctx.arc((ox + 5) * sc, cy - capH * 0.25, 2.2 * sc, 0, Math.PI * 2);
        ctx.fill();
      });
      for (let s = 0; s < 10; s += 1) {
        const ang = s * 0.68 + prog * 1.8;
        const rad = (20 + (s % 3) * 18) * sc;
        const sy = -prog * 58 * sc - (s % 4) * 8 * sc;
        ctx.fillStyle = s % 2 === 0 ? eff.coreColor : eff.color;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * rad, sy, (3.2 + (s % 2)) * sc * alpha, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'rose_teaparty_parasol': {
      // Twirling crimson-gold scalloped parasol canopy arcs + swirling rose petal ribbons around hero
      ctx.save();
      ctx.translate(eff.tx, eff.ty - 14 * sc);
      const canopyR = (42 + Math.sin(prog * Math.PI) * 20) * sc;
      const g = ctx.createRadialGradient(0, 0, canopyR * 0.14, 0, 0, canopyR * 1.5);
      g.addColorStop(0, eff.coreColor);
      g.addColorStop(0.5, `${eff.color}77`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, canopyR * 1.5, 0, Math.PI * 2);
      ctx.fill();

      for (let p = 0; p < 6; p += 1) {
        const a0 = prog * 2.8 + (p * Math.PI) / 3;
        ctx.strokeStyle = p % 2 === 0 ? eff.color : accent;
        ctx.lineWidth = 10 * sc * alpha;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, canopyR * 0.85, a0, a0 + 0.65);
        ctx.stroke();
      }
      for (let r = 0; r < 8; r += 1) {
        const a = (r * Math.PI) / 4 - prog * 3.1;
        const rad = (24 + prog * 48) * sc;
        ctx.save();
        ctx.translate(Math.cos(a) * rad, Math.sin(a) * rad * 0.8 + 10 * sc);
        ctx.rotate(a + prog * 4.2);
        ctx.fillStyle = r % 2 === 0 ? eff.color : eff.coreColor;
        ctx.beginPath();
        ctx.ellipse(0, 0, 10 * sc, 5.2 * sc, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      drawFourPointStar(ctx, 0, 0, 26 * sc * alpha, 8 * sc * alpha, prog * 2.4);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'autumn_rune_tablets': {
      // Orbiting autumn maple-gold rune tablets + drifting crimson/amber leaves & golden rings
      ctx.save();
      ctx.translate(eff.tx, eff.ty);
      const orbitR = (46 + Math.sin(prog * Math.PI) * 18) * sc;
      ctx.strokeStyle = eff.color;
      ctx.lineWidth = 4.5 * sc * alpha;
      ctx.beginPath();
      ctx.ellipse(0, 0, orbitR, orbitR * 0.56, -0.18, 0, Math.PI * 2);
      ctx.stroke();

      for (let t = 0; t < 5; t += 1) {
        const a = prog * 2.3 + (t * Math.PI * 2) / 5;
        const tx = Math.cos(a) * orbitR;
        const ty = Math.sin(a) * orbitR * 0.56;
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(Math.sin(prog * 3 + t) * 0.25);
        ctx.fillStyle = t % 2 === 0 ? '#78350f' : '#581c87';
        ctx.strokeStyle = eff.coreColor;
        ctx.lineWidth = 2.2 * sc * alpha;
        ctx.beginPath();
        ctx.roundRect(-8 * sc, -13 * sc, 16 * sc, 26 * sc, 3 * sc);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = eff.color;
        ctx.lineWidth = 1.6 * sc * alpha;
        ctx.beginPath();
        ctx.moveTo(0, -8 * sc);
        ctx.lineTo(0, 8 * sc);
        ctx.moveTo(-4 * sc, -3 * sc);
        ctx.lineTo(4 * sc, -3 * sc);
        ctx.stroke();
        ctx.restore();
      }
      for (let l = 0; l < 6; l += 1) {
        const a = -prog * 2.8 + (l * Math.PI) / 3;
        const rad = (20 + prog * 52) * sc;
        ctx.save();
        ctx.translate(Math.cos(a) * rad, Math.sin(a) * rad * 0.72);
        ctx.rotate(a * 1.4);
        ctx.fillStyle = l % 2 === 0 ? '#fb923c' : accent;
        ctx.beginPath();
        ctx.ellipse(0, 0, 8.5 * sc, 4.2 * sc, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      break;
    }

    case 'worldtree_root_antlers': {
      // Sweeping golden-emerald stag antlers crowning hero + curling World-Tree root arcs below
      ctx.save();
      ctx.translate(eff.tx, eff.ty);
      const grow = prog < 0.24 ? 1 - Math.pow(1 - prog / 0.24, 3) : 1;
      const g = ctx.createRadialGradient(0, -10 * sc, 6 * sc, 0, -10 * sc, 72 * sc);
      g.addColorStop(0, `${eff.coreColor}88`);
      g.addColorStop(0.5, `${eff.color}44`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -10 * sc, 72 * sc, 0, Math.PI * 2);
      ctx.fill();

      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side * grow, grow);
        // Main sweeping golden antler arc
        ctx.strokeStyle = accent;
        ctx.lineWidth = 7.5 * sc * alpha;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(8 * sc, -24 * sc);
        ctx.bezierCurveTo(36 * sc, -30 * sc, 56 * sc, -56 * sc, 42 * sc, -78 * sc);
        ctx.stroke();
        // Inner emerald core highlight
        ctx.strokeStyle = eff.coreColor;
        ctx.lineWidth = 2.6 * sc * alpha;
        ctx.stroke();
        // Secondary curling branch
        ctx.strokeStyle = eff.color;
        ctx.lineWidth = 5 * sc * alpha;
        ctx.beginPath();
        ctx.moveTo(28 * sc, -38 * sc);
        ctx.quadraticCurveTo(44 * sc, -42 * sc, 52 * sc, -58 * sc);
        ctx.stroke();
        // Curling root tendril rising from beneath hero
        ctx.strokeStyle = '#15803d';
        ctx.lineWidth = 6.5 * sc * alpha;
        ctx.beginPath();
        ctx.moveTo(4 * sc, 36 * sc);
        ctx.bezierCurveTo(48 * sc, 38 * sc, 62 * sc, 8 * sc, 38 * sc, -6 * sc);
        ctx.stroke();
        ctx.restore();
      }
      drawFourPointStar(ctx, 0, -48 * sc, 22 * sc * alpha, 7 * sc * alpha, prog * 1.4);
      ctx.fillStyle = eff.coreColor;
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'four_seasons_crown_aura': {
      // Transcendent 4-season chromatic fairy crown + iridescent butterfly-wing light plumes
      const seasonColors = ['#f9a8d4', '#4ade80', '#fb923c', '#7dd3fc'];
      const r = (54 + Math.sin(prog * Math.PI) * 32) * sc;
      ctx.save();
      ctx.translate(eff.tx, eff.ty - 10 * sc);
      const sg = ctx.createRadialGradient(0, 0, r * 0.14, 0, 0, r * 1.75);
      sg.addColorStop(0, eff.coreColor);
      sg.addColorStop(0.36, '#fde047cc');
      sg.addColorStop(0.68, `${accent}66`);
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.75, 0, Math.PI * 2);
      ctx.fill();

      // Translucent chromatic butterfly-wing plumes
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        for (let wIdx = 0; wIdx < 2; wIdx += 1) {
          ctx.fillStyle = `${seasonColors[wIdx * 2 + (side > 0 ? 0 : 1)]}66`;
          ctx.strokeStyle = '#fef9c3';
          ctx.lineWidth = 2.4 * sc * alpha;
          ctx.beginPath();
          ctx.ellipse(
            (38 + wIdx * 10) * sc,
            (wIdx === 0 ? -18 : 16) * sc,
            (34 - wIdx * 6) * sc,
            (18 - wIdx * 3) * sc,
            wIdx === 0 ? -0.45 : 0.35,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4-season rotating chromatic crown arcs
      for (let q = 0; q < 4; q += 1) {
        const a0 = prog * 2.0 + (q * Math.PI) / 2;
        ctx.strokeStyle = seasonColors[q];
        ctx.lineWidth = 9.5 * sc * alpha;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, r, a0, a0 + Math.PI * 0.42);
        ctx.stroke();
      }
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4.2 * sc * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      for (let k = 0; k < 8; k += 1) {
        const a = (k * Math.PI) / 4 - prog * 1.45;
        drawFourPointStar(
          ctx,
          Math.cos(a) * r * 1.06,
          Math.sin(a) * r * 1.06,
          (k % 2 === 0 ? 14 : 9) * sc * alpha,
          4.2 * sc * alpha,
          a
        );
        ctx.fillStyle = k % 2 === 0 ? '#fde047' : seasonColors[k % 4];
        ctx.fill();
      }
      drawFourPointStar(ctx, 0, 0, 44 * sc * alpha, 14 * sc * alpha, prog * 1.6);
      ctx.fillStyle = eff.coreColor;
      ctx.fill();
      ctx.restore();
      break;
    }
  }

  ctx.restore();
}

export function stepAndDrawBossOverlayEffects(
  ctx: CanvasRenderingContext2D,
  effects: BossOverlayEffect[],
  dt: number
): void {
  const safeDt = Number.isFinite(dt) && dt > 0 ? dt : 0;

  // Step & filter expired entries in-place, then cap active length <= 24 (keep newest)
  let write = 0;
  for (let i = 0; i < effects.length; i += 1) {
    const eff = effects[i];
    if (eff.delay > 0) {
      eff.delay -= safeDt;
      effects[write] = eff;
      write += 1;
      continue;
    }
    eff.life += safeDt;
    if (eff.life >= eff.maxLife) continue;
    effects[write] = eff;
    write += 1;
  }
  effects.length = write;
  if (effects.length > MAX_BOSS_OVERLAY_EFFECTS) {
    effects.splice(0, effects.length - MAX_BOSS_OVERLAY_EFFECTS);
  }

  for (let i = 0; i < effects.length; i += 1) {
    const eff = effects[i];
    if (eff.delay > 0) continue;
    const prog = eff.maxLife > 0 ? clamp(eff.life / eff.maxLife, 0, 1) : 1;
    ctx.save();
    drawBossOverlayEffect(ctx, eff, prog);
    ctx.restore();
  }
}

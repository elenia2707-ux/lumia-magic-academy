export type ElementType = 'fire' | 'ice' | 'earth' | 'lightning';

export type GoldFurnaceTrackId = 'solar' | 'aegis' | 'chrono';

export type StatusEffectId =
  | 'burn'
  | 'freeze'
  | 'slow_yellow'
  | 'atk_down_red'
  | 'def_down_blue'
  | 'blind_black'
  | 'poison'
  | 'shock'
  | 'shield'
  | 'haste'
  | 'astral_bind';

export interface ActiveStatus {
  id: StatusEffectId;
  turns: number;
  value?: number;
}

export type TeacherId =
  | 'homeroom'
  | 'fire'
  | 'ice'
  | 'earth'
  | 'lightning'
  | 'headmaster'
  | 'librarian'
  | 'infirmary'
  | 'workshop'
  | 'bestiary'
  | 'tactics';

export type ClassmateId = 'leon' | 'yuna' | 'toby' | 'fina';

export interface TeacherData {
  id: TeacherId;
  name: string;
  title: string;
  element?: ElementType;
  sprite: string;
  artbook?: string;
  accentColor: string;
  lessonName?: string;
  lessonSeconds?: number;
  passiveDesc: string;
  greetings: string[];
  lessonStartLine?: string;
  lessonCompleteLine?: string;
  offlineLine?: string;
  affinityLines: string[]; // Lv 1..5
  graduationLetter?: string; // Unlocked upon Grade 3 graduation (grade >= 4)
  graduationPs?: string; // Special postscript unlocked at Affinity Lv.5
  abyssEpilogueLines?: string[]; // v5.5 Post-graduation Abyss & Clocktower epilogue dialogues (3 per teacher)
  seminarTitle?: string; // v5.5 Graduate Special Seminar title
  seminarBonusSummary?: string; // v5.5 Per-level Special Seminar buff summary
  seminarMaterialId?: string; // v5.5 Endgame material used for Seminar (mat_star_crystal / mat_clock_gear / item_scroll)
  favoriteGiftId?: string;
}

export type SlotCondition =
  | 'default'
  | 'priority_cd'
  | 'no_debuff'
  | 'weakness_only'
  | 'low_hp_60';

export interface SpellData {
  id: string;
  name: string;
  element: ElementType;
  icon: string;
  kind: 'single' | 'aoe' | 'heal' | 'shield' | 'buff';
  tier?: 1 | 2 | 3 | 4 | 5; // 1=T1 Basic, 2=T2 Arcane, 3=T3 Ultimate, 4=T4 Transcendent Awakening, 5=T5 Origin Mythic
  isOrigin?: boolean; // Dedicated 5th manual slot ONLY — NEVER auto-cast!
  requiresHeroLv?: number; // Optional hero level requirement (e.g. Lv.52 for Tier-4 Awakening)
  hits?: number; // Multi-hit count (e.g. 2..6)
  critBonus?: number; // Extra crit rate
  lifestealRatio?: number; // Heal ratio of damage dealt
  bonusShieldRatio?: number; // Bonus self shield ratio of MATK
  atbRefund?: number; // Instant hero ATB gauge refund after cast
  mpRefund?: number; // Instant MP refund on cast
  cleanseDebuff?: boolean; // Cleanses negative status debuffs on hero
  burnBonusBurst?: number; // Bonus MATK ratio detonation when enemy is burning
  originHealPct?: number; // Instant % Max HP heal on Origin cast
  secondaryStatusEffect?: {
    id: StatusEffectId;
    chance: number;
    turns: number;
  };
  requiresScrollDecode?: {
    costGold: number;
    costScrolls: number;
    costMaterialId: string;
    costMaterialQty: number;
  };
  basePower: number; // multiplier of MATK (e.g. 1.35) or heal/shield ratio
  mpCost: number;
  cooldownTurns: number;
  statusEffect?: {
    id: StatusEffectId;
    chance: number;
    turns: number;
  };
  unlockLessonLv: number; // Required lesson level in that element (0 = starter / grad origin)
  description: string;
}

export type PetAstralBonusType = 'bind_dmg' | 'boss_dmg' | 'reaction_dmg' | 'crit_dmg';

export interface PetData {
  id: string;
  name: string;
  species: string;
  element: ElementType;
  grade: number; // 1..3 regular, 4 = Constellation Awakened Mythic Partner
  sprite: string;
  artbook?: string;
  speech: string;
  passiveLabel: string;
  passiveStat: 'matk' | 'def' | 'hp' | 'spd';
  passivePerLv: number;
  skillName: string;
  skillDesc: string;
  skillKind: 'attack' | 'heal' | 'shield' | 'haste';
  skillPower: number;
  statusEffect?: {
    id: StatusEffectId;
    chance: number;
    turns: number;
  };
  recruitLessonLv?: number;
  recruitGold?: number;
  recruitStoryId?: string;
  recruitMaterials?: Record<string, number>;
  awakensFromPetId?: string; // Grade-3 pet ID required at Lv.50 + Affinity 100
  awakeningCost?: {
    gold: number;
    starCrystals: number;
    clockGears: number;
    scrolls: number;
  };
  originChargePct?: number; // Active companion bonus: +% Origin gauge charge speed (100% main, 50% sub)
  astralBonusType?: PetAstralBonusType;
  astralBonusPct?: number; // Active companion bonus (100% main, 50% sub)
  astralAuraLabel?: string;
  unlockHint: string;
}

export type BossPatternId =
  | 'scarecrow'
  | 'owl'
  | 'frost_colossus'
  | 'masked_raven'
  | 'clockwork_warden'
  | 'astra_dragon'
  | 'night_crow'
  | 'crystal_king'
  | 'comet_drake'
  | 'chrono_hound'
  | 'coral_turtle'
  | 'grimoire_archon'
  | 'mandragora_queen'
  | 'solar_lion'
  | 'chronos_archivist'
  | 'eclipse_leviathan'
  | 'founder_echo'
  | 'mirror_archmage'
  | 'marionette_queen'
  | 'glacier_wyrm'
  | 'vellum_gargoyle'
  | 'shadow_inquisitor'
  | 'abyss_vanguard'
  | 'archduke_balor'
  | 'demon_king_malleus'
  | 'cult_veronica'
  | 'cult_lucian'
  | 'cult_gideon'
  | 'archbishop_malakai'
  | 'windmill_baron'
  | 'aqueduct_hydradrake'
  | 'marsh_alchemist'
  | 'warden_cerberus'
  | 'magitek_colossus'
  | 'eclipse_twins'
  | 'rose_queen_alice'
  | 'zephyros_archon'
  | 'starfall_celestia'
  | 'equinox_astraea'
  | 'skywhale_okeanos'
  | 'seraph_luminas'
  | 'orchard_pomona'
  | 'stained_vitrius'
  | 'orrery_archimedes'
  | 'treasury_mammon'
  | 'aurora_borealis'
  | 'admiral_nautilus'
  | 'forge_vulcan'
  | 'eternity_ouroboros'
  | 'pharos_keeper'
  | 'siren_lorelei'
  | 'sphinx_aion'
  | 'nebula_castor'
  | 'ark_tiamat'
  | 'dawn_lumiere'
  | 'manannan_ferry'
  | 'oberon_spore'
  | 'duchess_mab'
  | 'ogma_chronicler'
  | 'cernunnos_root'
  | 'queen_titania';

export interface MonsterData {
  id: string;
  name: string;
  element: ElementType;
  zoneId: string;
  sprite: string;
  artbook?: string; // Full hand-painted watercolor artbook plate (Codex viewer & Boss intro cut-in)
  isBoss?: boolean;
  bossTitle?: string;
  bossPattern?: BossPatternId;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
  expReward: number;
  goldReward: number;
  dropMaterialId: string;
  dropChance: number;
  lore: string;
  codexBonusType: 'matk' | 'hp' | 'def' | 'spd';
  codexBonusValue: number; // per research tier (1..3)
}

export interface ZoneData {
  id: string;
  name: string;
  grade: number;
  order: number;
  recommendedLv: number;
  background: string;
  description: string;
  dominantElements: ElementType[];
  monsterIds: string[];
  unlockStoryId?: string;
}

export type GearSlot = 'staff' | 'robe' | 'hat' | 'boots' | 'accessory';

export type GearSetId =
  | 'set_g1_apprentice'
  | 'set_g2_warden'
  | 'set_g3_clockwork'
  | 'set_g3_astral'
  | 'set_g4_abyss'
  | 'set_g4_eclipse'
  | 'set_g4_aetheria'
  | 'set_g4_starsea'
  | 'set_g4_tirnanog'
  | 'set_elemental_school';

export type MonsterCardSlot = 'weapon' | 'armor' | 'accessory';

export type MonsterCardStatType =
  | 'matk_pct'
  | 'hp_pct'
  | 'def_pct'
  | 'spd_flat'
  | 'elem_pct'
  | 'reaction_pct'
  | 'boss_dmg_pct'
  | 'crit_rate_pct'
  | 'crit_dmg_pct'
  | 'origin_charge_pct';

export interface MonsterCardData {
  monsterId: string;
  slot: MonsterCardSlot;
  rarity: 'normal' | 'elite' | 'boss';
  statType: MonsterCardStatType;
  element?: ElementType;
  tierValues: [number, number, number];
  title: string;
}

export type ConstellationNodeId = string;
export type TrophyId = string;
export type CampusBuffId =
  | 'buff_exp_surge'
  | 'buff_gold_merchant'
  | 'buff_card_clover'
  | 'buff_origin_overclock'
  | 'buff_library_focus'
  | 'buff_tactics_insight';

export interface ActiveCampusBuff {
  buffId: CampusBuffId | string;
  expiresAtMs: number;
}

export interface PetExpeditionSlot {
  slotIndex: 0 | 1 | 2;
  routeId: string;
  petIds: string[]; // 1..2 idle owned pet IDs (never activePetIds)
  startedAt: number; // timestamp ms
  durationMs: number; // duration ms
}

export type GearEngravingStat =
  | 'matk_pct'
  | 'hp_pct'
  | 'all_elem_pct'
  | 'boss_dmg_pct'
  | 'origin_dmg_pct'
  | 'origin_charge_pct'
  | 'crit_rate_pct'
  | 'crit_dmg_pct'
  | 'reaction_pct';

export type GearEngravingTier = 'A' | 'S' | 'SS';

export interface GearEngravingLine {
  stat: GearEngravingStat;
  tier: GearEngravingTier;
  value: number;
}

export interface GearItemData {
  id: string;
  name: string;
  slot: GearSlot;
  setId?: GearSetId;
  grade?: 1 | 2 | 3 | 4;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'mythic';
  elementBonus?: ElementType;
  elementPct?: number;
  allElementPct?: number; // Omni-element damage % bonus (Grade 4 Abyss Mythic set)
  matk: number;
  hp: number;
  def: number;
  spd: number;
  costGold: number;
  costMaterialId?: string;
  costMaterialQty?: number;
  requiresStoryId?: string;
  description: string;
}

export interface MaterialData {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface DialogueLine {
  speakerId: TeacherId | ClassmateId | 'hero' | 'pet' | 'narrator' | 'mystery' | 'raven' | 'astra' | 'crow';
  speakerName: string;
  text: string;
  sprite?: string;
}

export interface StoryEpisodeData {
  id: string;
  code: string;
  grade: number;
  isSideStory?: boolean;
  isBondStory?: boolean;
  isChronicleStory?: boolean;
  bondTeacherId?: TeacherId;
  title: string;
  subtitle: string;
  background: string;
  triggerType: 'auto' | 'manual';
  requiresStoryId?: string;
  requiresZoneKills?: { zoneId: string; count: number };
  requiresHeroLv?: number;
  requiresMaxLessonLv?: number;
  requiresAffinity?: { teacherId: TeacherId; level: number };
  requiresTowerFloor?: number;
  chooseStarter?: boolean;
  examBossId?: string;
  examRewardGold?: number;
  examRewardExp?: number;
  storyRewardGold?: number;
  storyRewardCredits?: number;
  storyRewardMaterials?: Record<string, number>;
  bondBlessingLabel?: string;
  unlocksZoneId?: string;
  unlocksPetId?: string;
  lines: DialogueLine[];
  clearLines?: DialogueLine[];
}

export type AutoDeckMode = 'balanced' | 'aggressive' | 'defensive';

export interface DeckPreset {
  name: string;
  equippedSpells: string[];
  equippedOriginSpell?: string | null;
  slotConditions: SlotCondition[];
  autoDeckMode: AutoDeckMode;
  activePetIds: [string | null, string | null];
  staffId?: string;
  accessoryId?: string;
}

export type TowerTrialId =
  | 'trial_chrono_accel'
  | 'trial_reaction_prism'
  | 'trial_mana_squall'
  | 'trial_golden_jackpot'
  | 'trial_weakness_seal'
  | 'trial_astral_sanctuary';

export interface TowerTrialInfo {
  id: TowerTrialId;
  name: string;
  badge: string;
  shortRule: string;
  accentColor: string;
}

export type HeroSkinGrade = 1 | 2 | 3 | 4;

export type DormRoomThemeId = 'hearth' | 'study' | 'greenhouse' | 'aetheria' | 'starsea';

export interface PlayerSaveState {
  version: number; // 3 in v3.0+
  playerName: string;
  grade: number; // 1 = 1학년, 2 = 2학년, 3 = 3학년, 4 = 루미아 졸업생!
  skinGrade: HeroSkinGrade;
  heroGrowthV63Migrated?: boolean; // One-time v6.3 promotion of existing Grade 4 graduates from skinGrade 3 -> 4
  starterElement: ElementType | null;
  level: number;
  exp: number;
  starlightMasteryLv: number; // 만렙 이후 초과 경험치 무한 각성 레벨
  arcaneResearchLevels: Record<ElementType, number>; // 고대 도서관 4원소 마도 학위 연구
  relicLevel: number; // 졸업생 시계탑 별빛 성물 연성
  petFeastLevel: number; // 파트너 펫 별빛 특제 만찬
  gold: number;
  credits: number; // 학점 (선생님 수업 보상)
  currentZoneId: string;
  infiniteTowerBestFloor: number; // 졸업 후 해금되는 무한 시계탑 최고 돌파 층수
  autoDeckMode: AutoDeckMode;
  battleSpeed: 1 | 1.5 | 2;
  // Spells & Passive Mastery (v4.1 Skill Core + v5.0 5th Awakening & 6th Manual Origin)
  spellLevels: Record<string, number>; // 1..50 (G1:10, G2:20, G3:30, Grad:50)
  spellCoreMigrated?: boolean; // One-time legacy Lv.2->8 / Lv.3->16 lossless migration flag
  pacingV42Migrated?: boolean; // v4.2 grade-floor level uplift (G2->18, G3->38, Grad->60)
  passiveLevels: Record<string, number>; // 6 passive magic skills (0..30)
  equippedSpells: string[]; // up to 4 auto slots (NEVER contains Origin spells)
  equippedOriginSpell: string | null; // Dedicated 5th slot: 6th-Job Origin Skill (Manual button ONLY!)
  slotConditions: SlotCondition[]; // 4 slots
  decodedScrollIds: string[]; // Grade 2 Tier-2, Grade 3 Tier-3 & Tier-4 Awakening decoded scrolls
  deckPresets: (DeckPreset | null)[]; // 3 presets
  // Pets
  ownedPets: Record<string, { level: number; exp: number }>;
  petAffinity: Record<string, number>; // 0..100 -> 교감 Lv.1..5
  activePetId: string | null; // Legacy mirror of activePetIds[0] for safety
  activePetIds: [string | null, string | null]; // [main, sub (Grade 2+)]
  // Gear & Inventory
  ownedGearIds: string[];
  equippedGear: Partial<Record<GearSlot, string>>;
  gearEnhancements: Record<string, number>; // gearId -> 0..5 (졸업생 grade>=4: 0..10)
  gearEngravings?: Record<string, GearEngravingLine[]>; // v5.3 3-Line Starlight Engraving (별빛 각인)
  materials: Record<string, number>;
  // Classroom idle lesson
  lessonLevels: Record<ElementType, number>; // 0..10 (G1), 0..20 (G2), 0..30 (G3)
  lessonProgressByElement: Record<ElementType, number>; // 속성별 개별 수업 진행 초 보존
  activeLesson: {
    element: ElementType;
    progressSec: number;
  };
  // Teacher affinity (0..100 -> Lv 1..5)
  teacherAffinity: Record<TeacherId, number>;
  // Story & Codex
  completedStories: string[];
  monsterKills: Record<string, number>;
  zoneKills: Record<string, number>;
  // Daily Quests & Permanent Achievements (Track D v3.1)
  dailyDateKey: string; // YYYY-MM-DD local date key
  dailyStats: {
    kills: number;
    lessons: number;
    enhancesOrFeeds: number;
  };
  dailyClaimedIds: string[];
  claimedAchievementIds: string[];
  // v5.5 Honor Title Badge & 7-Teacher Post-Grad Special Seminars (0..5)
  equippedTitleId?: string | null;
  teacherSeminarLevels?: Record<TeacherId, number>;
  // v5.7 12 Founding Relics Collection (0..5 per relic)
  foundingRelicLevels?: Record<string, number>;
  // v5.8 Pure-Gold Golden Astral Mana Furnace (0..100 per track, 0 credits / 0 materials)
  goldFurnaceLevels?: Record<GoldFurnaceTrackId, number>;
  // v6.1 Homeroom Classmates Joint Study & 4-Element Friendship Synergy (0..5 per classmate)
  classmateBondLevels?: Record<ClassmateId, number>;
  // v7.0 Monster Cards, Classmate Combat Striker & 30-Wave Boss Rush
  ownedMonsterCards: Record<string, number>;
  equippedMonsterCards: Record<MonsterCardSlot, string | null>;
  activeStrikerClassmateId: ClassmateId | null;
  bossRushBestWave: number;
  bossRushClaimedMilestones: number[];
  // v8.0 Constellation Tree, Campus Events, Pet Expeditions & Dormitory Trophies
  unlockedConstellationNodes: string[];
  activeCampusBuffs: Record<string, number>;
  seenCampusEventCount: number;
  petExpeditions: Array<PetExpeditionSlot | null>;
  unlockedTrophyIds: string[];
  // v10.0 QoL preference (default true)
  autoAdvanceZone?: boolean;
  // v14.0 Dormitory My-Room watercolor theme (default 'hearth')
  dormRoomTheme?: DormRoomThemeId;
  // Timestamps
  lastSavedAt: number;
  createdAt: number;
}

export interface CombatDamageBreakdown {
  heroSpell: number;
  reaction: number;
  pet: number;
  striker: number;
}

export interface FloatingText {
  id: number;
  target: 'hero' | 'pet' | 'subPet' | 'enemy';
  text: string;
  kind:
    | 'damage'
    | 'pet_damage'
    | 'striker_damage'
    | 'advantage'
    | 'disadvantage'
    | 'crit'
    | 'heal'
    | 'status'
    | 'reaction'
    | 'origin_hit'
    | 'origin_finisher';
  hitSlot?: number;
  createdAt: number;
}

export interface BattleCombatant {
  name: string;
  element: ElementType;
  sprite: string;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  matk: number;
  def: number;
  spd: number;
  atb: number; // 0..100
  shield: number;
  statuses: ActiveStatus[];
  infirmaryElixirUsed?: boolean; // v6.1 Nurse Clara's once-per-battle emergency elixir trigger
}

export interface BattlePetUnit {
  id: string;
  name: string;
  element: ElementType;
  sprite: string;
  atb: number;
}

export type BattleVfxStyle =
  | 'fire_projectile'
  | 'ice_lance'
  | 'earth_rise'
  | 'lightning_strike'
  | 'heal_aura'
  | 'shield_aura'
  | 'buff_aura'
  | 'pet_orb'
  | 'enemy_bolt';

export type BossSkillRank = 'normal' | 'signature' | 'ultimate';

export type BossProjectileSpriteId =
  | 'crimson_claw'
  | 'frost_lance'
  | 'thorn_scythe'
  | 'thunder_spear'
  | 'mirror_prism'
  | 'clockwork_rose'
  | 'abyss_eclipse';

export interface EnemyChargingVisualState {
  active: boolean;
  isAstral: boolean;
  element: ElementType;
  bossPattern?: BossPatternId;
  bossMonsterId?: string;
}

export interface BossSignatureVisualSpec {
  bossMonsterId: string;
  rank: BossSkillRank;
  title: string;
  beamCount: number;
  projectileCount: number;
  spireCount: number;
  ringCount: number;
  hasEclipseCorona: boolean;
}

export interface BattleVfx {
  id: number;
  element: ElementType;
  caster: 'hero' | 'pet' | 'subPet' | 'striker' | 'enemy';
  target: 'hero' | 'enemy';
  style: BattleVfxStyle;
  spellId?: string; // Exact spell ID across all 32 spells for v6.4 dedicated 60fps choreography
  spellLevel?: number; // 1..50 (mapped to 1..3 visual/audio impact tiers)
  spellTier?: number; // 1..5 (4 = Tier-4 Awakening, 5 = Tier-5 Manual Origin)
  spellName?: string;
  hits?: number; // Multi-hit count (1..6)
  isCrit?: boolean; // True when critical strike occurred
  reactionLabel?: string; // Present when 4-element combo reaction triggered
  originHitIndex?: number; // 1..6 sequential multi-hit strike index
  originTotalHits?: number; // 5 or 6
  isOriginFinisher?: boolean;
  heroGrade?: 1 | 2 | 3 | 4;
  bonusProjectiles?: number;
  astralMeteorFollowup?: boolean;
  strikerId?: ClassmateId;
  bossMonsterId?: string;
  bossPattern?: BossPatternId;
  bossSkillRank?: BossSkillRank;
  isAstralBarrierUnleash?: boolean;
  shieldBlocked?: boolean;
  hpDamageDealt?: number;
  bossProjectileSprite?: BossProjectileSpriteId;
  createdAt: number;
}

export interface OriginHitPacket {
  triggerElapsedMs: number; // Real-time ms offset within the 1900ms Origin domain window
  damage: number;
  isCrit: boolean;
  isFinisher: boolean;
  applied: boolean;
}

export interface OriginSequenceState {
  spellId: string;
  spellName: string;
  spellLevel: number;
  element: ElementType;
  elapsedRealMs: number;
  durationRealMs: number; // 1900ms (1.9s real-time Time-Stop & multi-hit domain!)
  hits: OriginHitPacket[];
}

export interface BattleState {
  mode: 'farm' | 'exam' | 'mock' | 'tower' | 'boss_rush';
  examEpisodeId?: string;
  towerFloor?: number;
  towerTrial?: TowerTrialInfo;
  bossRushWave?: number;
  strikerCooldownTurns?: number;
  activeStrikerId?: ClassmateId | null;
  zoneId: string;
  skinGrade: HeroSkinGrade;
  hero: BattleCombatant;
  pet: BattlePetUnit | null;
  subPet: BattlePetUnit | null;
  enemy: BattleCombatant & {
    monsterId: string;
    isBoss: boolean;
    bossPattern?: BossPatternId;
    artbook?: string;
    bossTitle?: string;
    bossPhase?: 1 | 2 | 3 | 4;
    chargeTurns?: number; // Boss charging countdown (2 -> 1 -> unleash)
    isAstralCharge?: boolean; // Ch.5 Abyss / Grand Trial Astral Barrier: immune to normal Freeze; shattered ONLY by Manual Tier-5 Origin!
    hasAstralSanctuaryTrial?: boolean; // True on 30F+ 10-floor Grand Trial Bosses without native Ch.5 Astral pattern
    astralTrialTriggered?: boolean; // Ensures 30F+ Grand Trial Sanctuary triggers once at <=50% HP
    turnCount?: number;
    elementShiftCount?: number; // Astra Dragon 4-element cycle shift counter
  };
  spellCooldowns: Record<string, number>;
  originGauge: number; // 0..100 (charges in combat; waits at 100% until MANUAL tap!)
  originLockoutMs?: number; // Post-cast astral stabilization timer before gauge starts recharging
  originSequence?: OriginSequenceState; // Active 1.9s Full-Screen Watercolor Origin Domain & sequential multi-hit state
  lastActionText: string;
  activeVfx: BattleVfx | null;
  strikerActiveVfx?: BattleVfx | null;
  enemyActiveVfx?: BattleVfx | null;
  heroAnim: 'idle' | 'cast' | 'hit';
  enemyAnim: 'idle' | 'cast' | 'hit' | 'defeated';
  petAnim: 'idle' | 'cast';
  subPetAnim: 'idle' | 'cast';
  floatingTexts: FloatingText[];
  waveTransitionMs: number;
}

export interface OfflineRewardSummary {
  elapsedSec: number;
  expGained: number;
  goldGained: number;
  creditsGained: number;
  killsGained: number;
  lessonsCompleted: number;
  selfStudiesCompleted: number;
  petExpGained: number;
  lessonElement: ElementType;
  materialsGained: Record<string, number>;
  petTreatsGained: number;
  cardsGained?: Record<string, number>;
}

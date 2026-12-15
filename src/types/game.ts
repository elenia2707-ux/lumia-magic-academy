export type ElementType = 'fire' | 'ice' | 'earth' | 'lightning';

export type StatusEffectId =
  | 'burn'
  | 'freeze'
  | 'slow_yellow'
  | 'atk_down_red'
  | 'def_down_blue'
  | 'poison'
  | 'shock'
  | 'shield'
  | 'haste';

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
  | 'librarian';

export interface TeacherData {
  id: TeacherId;
  name: string;
  title: string;
  element?: ElementType;
  sprite: string;
  accentColor: string;
  lessonName?: string;
  lessonSeconds?: number;
  passiveDesc: string;
  greetings: string[];
  lessonStartLine?: string;
  lessonCompleteLine?: string;
  offlineLine?: string;
  affinityLines: string[]; // Lv 1..5
  favoriteGiftId?: string;
}

export interface SpellData {
  id: string;
  name: string;
  element: ElementType;
  icon: string;
  kind: 'single' | 'aoe' | 'heal' | 'shield' | 'buff';
  basePower: number; // multiplier of MATK (e.g. 1.35) or heal/shield ratio
  mpCost: number;
  cooldownTurns: number;
  statusEffect?: {
    id: StatusEffectId;
    chance: number;
    turns: number;
  };
  unlockLessonLv: number; // Required lesson level in that element (0 = starter)
  description: string;
}

export interface PetData {
  id: string;
  name: string;
  species: string;
  element: ElementType;
  grade: number;
  sprite: string;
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
  unlockHint: string;
}

export interface MonsterData {
  id: string;
  name: string;
  element: ElementType;
  zoneId: string;
  sprite: string;
  isBoss?: boolean;
  bossTitle?: string;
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

export interface GearItemData {
  id: string;
  name: string;
  slot: GearSlot;
  icon: string;
  rarity: 'common' | 'rare' | 'epic';
  elementBonus?: ElementType;
  elementPct?: number;
  matk: number;
  hp: number;
  def: number;
  spd: number;
  costGold: number;
  costMaterialId?: string;
  costMaterialQty?: number;
  description: string;
}

export interface MaterialData {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface DialogueLine {
  speakerId: TeacherId | 'hero' | 'pet' | 'narrator' | 'mystery';
  speakerName: string;
  text: string;
  sprite?: string;
}

export interface StoryEpisodeData {
  id: string;
  code: string;
  grade: number;
  isSideStory?: boolean;
  title: string;
  subtitle: string;
  background: string;
  triggerType: 'auto' | 'manual';
  requiresStoryId?: string;
  requiresZoneKills?: { zoneId: string; count: number };
  requiresHeroLv?: number;
  chooseStarter?: boolean;
  examBossId?: string;
  examRewardGold?: number;
  examRewardExp?: number;
  storyRewardGold?: number;
  storyRewardCredits?: number;
  unlocksZoneId?: string;
  unlocksPetId?: string;
  lines: DialogueLine[];
  clearLines?: DialogueLine[];
}

export type AutoDeckMode = 'balanced' | 'aggressive' | 'defensive';

export interface PlayerSaveState {
  version: number;
  playerName: string;
  grade: number; // 1 = 1학년, 2 = 1학년 진급 완료(2학년 예고)
  starterElement: ElementType | null;
  level: number;
  exp: number;
  gold: number;
  credits: number; // 학점 (선생님 수업 보상)
  currentZoneId: string;
  autoDeckMode: AutoDeckMode;
  battleSpeed: 1 | 1.5 | 2;
  // Spells
  spellLevels: Record<string, number>; // 1..3
  equippedSpells: string[]; // up to 4
  // Pets
  ownedPets: Record<string, { level: number; exp: number }>;
  activePetId: string | null;
  // Gear & Inventory
  ownedGearIds: string[];
  equippedGear: Partial<Record<GearSlot, string>>;
  materials: Record<string, number>;
  // Classroom idle lesson
  lessonLevels: Record<ElementType, number>; // 0..10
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
  // Timestamps
  lastSavedAt: number;
  createdAt: number;
}

export interface FloatingText {
  id: number;
  target: 'hero' | 'pet' | 'enemy';
  text: string;
  kind: 'damage' | 'advantage' | 'disadvantage' | 'crit' | 'heal' | 'status';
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

export interface BattleVfx {
  id: number;
  element: ElementType;
  caster: 'hero' | 'pet' | 'enemy';
  target: 'hero' | 'enemy';
  style: BattleVfxStyle;
  spellLevel?: number; // 1..3 (scales visual impact & particle density)
  spellTier?: number;  // 1=Grade1, 2=Grade2, 3=Grade3
  spellName?: string;
  createdAt: number;
}

export interface BattleState {
  mode: 'farm' | 'exam';
  examEpisodeId?: string;
  zoneId: string;
  hero: BattleCombatant;
  pet: {
    id: string;
    name: string;
    element: ElementType;
    sprite: string;
    atb: number;
  } | null;
  enemy: BattleCombatant & { monsterId: string; isBoss: boolean };
  spellCooldowns: Record<string, number>;
  lastActionText: string;
  activeVfx: BattleVfx | null;
  heroAnim: 'idle' | 'cast' | 'hit';
  enemyAnim: 'idle' | 'cast' | 'hit' | 'defeated';
  petAnim: 'idle' | 'cast';
  floatingTexts: FloatingText[];
  waveTransitionMs: number;
}

export interface OfflineRewardSummary {
  elapsedSec: number;
  expGained: number;
  goldGained: number;
  killsGained: number;
  lessonsCompleted: number;
  lessonElement: ElementType;
  materialsGained: Record<string, number>;
  petTreatsGained: number;
}

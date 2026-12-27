import { BOSS_RUSH_MAX_WAVE, getBossRushWaveConfig } from '../data/bossRush';
import {
  ALL_CLASSMATE_IDS,
  CLASSMATES,
  computeClassmateStrikerMultiplier,
  isClassmateStrikerUnlocked,
} from '../data/classmates';
import { ELEMENTS, getElementMultiplier, STATUS_META } from '../data/elements';
import { MONSTER_MAP, ZONE_MAP } from '../data/monsters';
import { PET_MAP } from '../data/pets';
import { ORIGIN_SPELL_BY_ELEMENT, SPELL_MAP } from '../data/spells';
import { STORY_MAP } from '../data/stories';
import type {
  ActiveStatus,
  BattleState,
  BattleVfx,
  BossPatternId,
  BossSkillRank,
  ClassmateId,
  CombatDamageBreakdown,
  ElementType,
  FloatingText,
  OriginHitPacket,
  PlayerSaveState,
  SlotCondition,
  SpellData,
  StatusEffectId,
  TowerTrialId,
  TowerTrialInfo,
} from '../types/game';
import { getHeroPortraitSrc } from './assets';
import { getBossSignatureVisualSpec } from './bossVfxChoreography';
import {
  computeConstellationBonuses,
  computeHeroStats,
  getBestiaryPetBonusMult,
  getInfirmaryElixirHealPct,
  getPetAffinityMultiplier,
  getSpellLevelMultiplier,
  getSpellMasteryBonuses,
  getTacticsCombatBonuses,
  getTowerFloorConfig,
  isSpellUnlocked,
  type ComputedHeroStats,
} from './progression';

let floatingIdCounter = 1;
let vfxIdCounter = 1;

const MAX_FLOATING_TEXTS = 24;

function capFloaters(list: FloatingText[]): FloatingText[] {
  return list.length > MAX_FLOATING_TEXTS ? list.slice(-MAX_FLOATING_TEXTS) : list;
}

function clampNonNegFinite(value: number, fallback = 0): number {
  if (!Number.isFinite(value)) return fallback;
  return value < 0 ? 0 : value;
}

function sanitizeBattleNumbers(battle: BattleState): BattleState {
  const rawHeroMaxHp = battle.hero.maxHp;
  const heroMaxHp = Math.max(1, clampNonNegFinite(rawHeroMaxHp, 1));
  const rawHeroHp = battle.hero.hp;
  const heroHp = Math.min(heroMaxHp, clampNonNegFinite(rawHeroHp, 0));
  const rawHeroMaxMp = battle.hero.maxMp;
  const heroMaxMp = clampNonNegFinite(rawHeroMaxMp, 0);
  const rawHeroMp = battle.hero.mp;
  const heroMp = Math.min(heroMaxMp, clampNonNegFinite(rawHeroMp, 0));
  const rawHeroAtb = battle.hero.atb;
  const heroAtb = Math.min(100, clampNonNegFinite(rawHeroAtb, 0));
  const rawHeroShield = battle.hero.shield;
  const heroShield = clampNonNegFinite(rawHeroShield, 0);

  const rawEnemyMaxHp = battle.enemy.maxHp;
  const enemyMaxHp = Math.max(1, clampNonNegFinite(rawEnemyMaxHp, 1));
  const rawEnemyHp = battle.enemy.hp;
  const enemyHp = Math.min(enemyMaxHp, clampNonNegFinite(rawEnemyHp, 0));
  const rawEnemyAtb = battle.enemy.atb;
  const enemyAtb = Math.min(100, clampNonNegFinite(rawEnemyAtb, 0));
  const rawEnemyShield = battle.enemy.shield;
  const enemyShield = clampNonNegFinite(rawEnemyShield, 0);

  const rawOriginGauge = battle.originGauge;
  const originGauge = Math.min(100, clampNonNegFinite(rawOriginGauge, 0));
  const needsFloatersCap =
    !Array.isArray(battle.floatingTexts) || battle.floatingTexts.length > MAX_FLOATING_TEXTS;

  const rawEnemyVfx = battle.enemyActiveVfx;
  let enemyActiveVfx = rawEnemyVfx;
  let enemyVfxChanged = false;
  if (rawEnemyVfx) {
    const rawHpDmg = rawEnemyVfx.hpDamageDealt;
    const nextHpDmg = rawHpDmg !== undefined ? clampNonNegFinite(rawHpDmg, 0) : undefined;
    const nextShieldBlocked =
      rawEnemyVfx.shieldBlocked !== undefined ? Boolean(rawEnemyVfx.shieldBlocked) : undefined;
    if (
      (rawHpDmg !== undefined && !Object.is(nextHpDmg, rawHpDmg)) ||
      (rawEnemyVfx.shieldBlocked !== undefined && nextShieldBlocked !== rawEnemyVfx.shieldBlocked)
    ) {
      enemyVfxChanged = true;
      enemyActiveVfx = {
        ...rawEnemyVfx,
        ...(nextHpDmg !== undefined ? { hpDamageDealt: nextHpDmg } : {}),
        ...(nextShieldBlocked !== undefined ? { shieldBlocked: nextShieldBlocked } : {}),
      };
    }
  }

  const heroChanged =
    heroMaxHp !== rawHeroMaxHp ||
    heroHp !== rawHeroHp ||
    heroMaxMp !== rawHeroMaxMp ||
    heroMp !== rawHeroMp ||
    heroAtb !== rawHeroAtb ||
    heroShield !== rawHeroShield;
  const enemyChanged =
    enemyMaxHp !== rawEnemyMaxHp ||
    enemyHp !== rawEnemyHp ||
    enemyAtb !== rawEnemyAtb ||
    enemyShield !== rawEnemyShield;
  const originChanged = originGauge !== rawOriginGauge;

  if (!heroChanged && !enemyChanged && !originChanged && !needsFloatersCap && !enemyVfxChanged) {
    return battle;
  }

  return {
    ...battle,
    hero: heroChanged
      ? {
          ...battle.hero,
          maxHp: heroMaxHp,
          hp: heroHp,
          maxMp: heroMaxMp,
          mp: heroMp,
          atb: heroAtb,
          shield: heroShield,
        }
      : battle.hero,
    enemy: enemyChanged
      ? {
          ...battle.enemy,
          maxHp: enemyMaxHp,
          hp: enemyHp,
          atb: enemyAtb,
          shield: enemyShield,
        }
      : battle.enemy,
    originGauge,
    ...(enemyVfxChanged ? { enemyActiveVfx } : {}),
    floatingTexts: Array.isArray(battle.floatingTexts)
      ? capFloaters(battle.floatingTexts)
      : [],
  };
}

const NEGATIVE_HERO_DEBUFFS = new Set<StatusEffectId>([
  'burn',
  'freeze',
  'slow_yellow',
  'atk_down_red',
  'def_down_blue',
  'blind_black',
  'poison',
  'shock',
]);

export function formatCombatNumber(raw: number): string {
  const n = Math.round(Math.abs(raw));
  if (n >= 100_000_000) {
    return `${(n / 100_000_000).toFixed(2).replace(/\.?0+$/, '')}억`;
  }
  if (n >= 10_000_000) {
    return `${Math.round(n / 10_000).toLocaleString('en-US')}만`;
  }
  return n.toLocaleString('en-US');
}

function nextFloating(
  target: FloatingText['target'],
  text: string,
  kind: FloatingText['kind'],
  hitSlot?: number
): FloatingText {
  floatingIdCounter += 1;
  return { id: floatingIdCounter, target, text, kind, hitSlot, createdAt: Date.now() };
}

function hasStatus(list: ActiveStatus[], id: StatusEffectId): boolean {
  return list.some((s) => s.id === id && s.turns > 0);
}

function getStatusTurns(list: ActiveStatus[], id: StatusEffectId): number {
  return list.find((s) => s.id === id)?.turns ?? 0;
}

function addOrRefreshStatus(
  list: ActiveStatus[],
  id: StatusEffectId,
  turns: number
): ActiveStatus[] {
  const existing = list.find((s) => s.id === id);
  if (existing) {
    return list.map((s) => (s.id === id ? { ...s, turns: Math.max(s.turns, turns) } : s));
  }
  return [...list, { id, turns }];
}

function removeStatus(list: ActiveStatus[], id: StatusEffectId): ActiveStatus[] {
  return list.filter((s) => s.id !== id);
}

function tickStatusesOnTurnStart(
  list: ActiveStatus[],
  maxHp: number,
  heroMatkForEnemyCap?: number
): { nextList: ActiveStatus[]; dotDamage: number; frozen: boolean; bound: boolean } {
  let dotDamage = 0;
  let frozen = false;
  let bound = false;
  const nextList: ActiveStatus[] = [];

  for (const st of list) {
    if (st.id === 'burn') {
      const raw = Math.max(4, Math.round(maxHp * 0.06));
      dotDamage +=
        typeof heroMatkForEnemyCap === 'number'
          ? Math.min(raw, Math.max(40, Math.round(heroMatkForEnemyCap * 12)))
          : raw;
    }
    if (st.id === 'poison') {
      const raw = Math.max(5, Math.round(maxHp * 0.07));
      dotDamage +=
        typeof heroMatkForEnemyCap === 'number'
          ? Math.min(raw, Math.max(50, Math.round(heroMatkForEnemyCap * 14)))
          : raw;
    }
    if (st.id === 'freeze') frozen = true;
    if (st.id === 'astral_bind') bound = true;
    if (st.turns - 1 > 0) {
      nextList.push({ ...st, turns: st.turns - 1 });
    }
  }
  return { nextList, dotDamage, frozen, bound };
}

export function isOriginSystemUnlocked(save: Pick<PlayerSaveState, 'grade' | 'completedStories'>): boolean {
  return save.grade >= 4 || save.completedStories.includes('ep_3_5');
}

export function pickRandomZoneMonsterId(zoneId: string, prevId?: string): string {
  const zone = ZONE_MAP[zoneId] ?? ZONE_MAP.hill_trail;
  const pool = zone.monsterIds;
  if (pool.length <= 1) return pool[0];
  const candidates = pool.filter((id) => id !== prevId);
  const pickFrom = candidates.length > 0 && Math.random() < 0.7 ? candidates : pool;
  return pickFrom[Math.floor(Math.random() * pickFrom.length)];
}

export interface WaveCarryOver {
  hp: number;
  mp: number;
  spellCooldowns: Record<string, number>;
  originGauge?: number;
  originLockoutMs?: number;
  strikerCooldownTurns?: number;
}

/**
 * Smooth hyperbolic diminishing returns above SPD 115:
 * - Grade 1..3 progression (SPD <= 115) is 100% untouched.
 * - Endgame Mythic builds (SPD 150..400+) remain faster than bosses without hitting 100ms tick machine-gunning at 2x speed.
 */
function computeEffectiveCombatSpd(rawSpd: number): number {
  const s = Math.max(1, rawSpd);
  if (s <= 115) return s;
  return 115 + Math.sqrt(s - 115) * 4.8;
}

export function getEffectiveSpellMpCost(spell: SpellData, trialId?: TowerTrialId): number {
  if (trialId === 'trial_mana_squall') {
    return Math.ceil(spell.mpCost * 1.2);
  }
  return spell.mpCost;
}

export function createBattleState(
  save: PlayerSaveState,
  mode: BattleState['mode'],
  examEpisodeId?: string,
  prevMonsterId?: string,
  carryOver?: WaveCarryOver,
  towerFloor?: number,
  bossRushWave?: number
): BattleState {
  const stats = computeHeroStats(save);
  let zoneId = save.currentZoneId;
  const activeTowerFloor = mode === 'tower' ? Math.max(1, Math.floor(towerFloor ?? 1)) : undefined;
  const activeBossRushWave =
    mode === 'boss_rush' ? Math.max(1, Math.floor(bossRushWave ?? 1)) : undefined;
  let towerTrial: TowerTrialInfo | undefined;

  let enemyConfig: {
    monsterId: string;
    isBoss: boolean;
    bossPattern?: BattleState['enemy']['bossPattern'];
    artbook?: string;
    bossTitle?: string;
    name: string;
    element: ElementType;
    sprite: string;
    hp: number;
    atk: number;
    def: number;
    spd: number;
    introText: string;
  };

  if (mode === 'tower' && activeTowerFloor) {
    const cfg = getTowerFloorConfig(activeTowerFloor);
    zoneId = cfg.zoneId;
    towerTrial = cfg.towerTrial;
    const trialTag = cfg.towerTrial ? ` · [${cfg.towerTrial.badge}]` : '';
    enemyConfig = {
      monsterId: cfg.monsterId,
      isBoss: cfg.isMilestoneBoss,
      bossPattern: cfg.bossPattern,
      artbook: cfg.artbook,
      bossTitle: cfg.bossTitle,
      name: cfg.name,
      element: cfg.element,
      sprite: cfg.sprite,
      hp: cfg.hp,
      atk: cfg.atk,
      def: cfg.def,
      spd: cfg.spd,
      introText: cfg.isMilestoneBoss
        ? `⏳ 무한 시계탑 ${cfg.floor}층 수호 보스 [${cfg.name}] 등장! (${ELEMENTS[cfg.element].emoji}${ELEMENTS[cfg.element].label})${trialTag}`
        : `⏳ 무한 시계탑 ${cfg.floor}층 — ${cfg.name} 출현!${trialTag}`,
    };
  } else if (mode === 'boss_rush' && activeBossRushWave) {
    const brCfg = getBossRushWaveConfig(activeBossRushWave);
    zoneId = brCfg.zoneId;
    enemyConfig = {
      monsterId: brCfg.monsterId,
      isBoss: true,
      bossPattern: brCfg.bossPattern,
      artbook: brCfg.artbook,
      bossTitle: brCfg.bossTitle,
      name: brCfg.name,
      element: brCfg.element,
      sprite: brCfg.sprite,
      hp: brCfg.hp,
      atk: brCfg.atk,
      def: brCfg.def,
      spd: brCfg.spd,
      introText: `⚔️ 차원 성식 보스 러시 Wave ${brCfg.wave}/${BOSS_RUSH_MAX_WAVE} — [${brCfg.name}] 출현!`,
    };
  } else {
    let monsterId: string;
    if ((mode === 'exam' || mode === 'mock') && examEpisodeId) {
      const ep = STORY_MAP[examEpisodeId];
      monsterId = ep?.examBossId ?? 'boss_scarecrow_golem';
      const mon = MONSTER_MAP[monsterId];
      if (mon) zoneId = mon.zoneId;
    } else {
      monsterId = pickRandomZoneMonsterId(zoneId, prevMonsterId);
    }
    const mon = MONSTER_MAP[monsterId] ?? MONSTER_MAP.mon_leaf_sprite;
    const isCh6MalakaiRematch =
      (mode === 'exam' || mode === 'mock') &&
      examEpisodeId === 'ep_6_cult_gate' &&
      mon.id === 'boss_archbishop_malakai';
    if (isCh6MalakaiRematch) {
      zoneId = 'demon_king_citadel';
    }
    const displayName = isCh6MalakaiRematch ? '각성 대주교 말라카이' : mon.name;
    enemyConfig = {
      monsterId: mon.id,
      isBoss: Boolean(mon.isBoss),
      bossPattern: mon.bossPattern,
      artbook: mon.artbook,
      bossTitle: isCh6MalakaiRematch
        ? 'Ch.6 마계 성문 숙적 · 마왕혈 각성 일식회 대주교'
        : mon.bossTitle,
      name: displayName,
      element: mon.element,
      sprite: mon.sprite,
      hp: isCh6MalakaiRematch ? 14400000 : mon.baseHp,
      atk: isCh6MalakaiRematch ? 2340 : mon.baseAtk,
      def: isCh6MalakaiRematch ? 655 : mon.baseDef,
      spd: isCh6MalakaiRematch ? 126 : mon.baseSpd,
      introText:
        mode === 'mock'
          ? `⚔️ 모의전 보스 [${displayName}] 등장!`
          : isCh6MalakaiRematch
            ? `🌑 마계 성문 숙적 [각성 대주교 말라카이] 강림! (${ELEMENTS[mon.element].emoji}${ELEMENTS[mon.element].label})`
            : mon.isBoss
              ? `🎓 시험 보스 [${mon.name}] 등장! (${ELEMENTS[mon.element].emoji}${ELEMENTS[mon.element].label})`
              : `${mon.name}과(와) 조우했습니다!`,
    };
  }

  const mainPetId = save.activePetIds[0] ?? save.activePetId;
  const subPetId = save.grade >= 2 ? save.activePetIds[1] : null;
  const petData = mainPetId && save.ownedPets[mainPetId] ? PET_MAP[mainPetId] : null;
  const subPetData =
    subPetId && subPetId !== mainPetId && save.ownedPets[subPetId] ? PET_MAP[subPetId] : null;
  const heroEl: ElementType = save.starterElement ?? 'fire';
  const skinGrade: 1 | 2 | 3 | 4 =
    save.skinGrade ?? (save.grade >= 4 ? 4 : save.grade >= 3 ? 3 : save.grade >= 2 ? 2 : 1);

  const isNativeCh5Astral =
    enemyConfig.bossPattern === 'chronos_archivist' ||
    enemyConfig.bossPattern === 'eclipse_leviathan' ||
    enemyConfig.bossPattern === 'founder_echo' ||
    enemyConfig.bossPattern === 'glacier_wyrm' ||
    enemyConfig.bossPattern === 'archduke_balor' ||
    enemyConfig.bossPattern === 'demon_king_malleus' ||
    enemyConfig.bossPattern === 'magitek_colossus' ||
    enemyConfig.bossPattern === 'eclipse_twins' ||
    enemyConfig.bossPattern === 'equinox_astraea' ||
    enemyConfig.bossPattern === 'skywhale_okeanos' ||
    enemyConfig.bossPattern === 'seraph_luminas' ||
    enemyConfig.bossPattern === 'treasury_mammon' ||
    enemyConfig.bossPattern === 'forge_vulcan' ||
    enemyConfig.bossPattern === 'eternity_ouroboros' ||
    enemyConfig.bossPattern === 'nebula_castor' ||
    enemyConfig.bossPattern === 'ark_tiamat' ||
    enemyConfig.bossPattern === 'dawn_lumiere' ||
    enemyConfig.bossPattern === 'ogma_chronicler' ||
    enemyConfig.bossPattern === 'cernunnos_root' ||
    enemyConfig.bossPattern === 'queen_titania' ||
    (enemyConfig.bossPattern === 'archbishop_malakai' && enemyConfig.hp >= 1000000);

  // Wave HP/MP & Origin Gauge continuity in farm, tower & boss_rush modes
  let heroHp = stats.maxHp;
  let heroMp = stats.maxMp;
  let spellCooldowns: Record<string, number> = {};
  let originGauge = 0;
  let originLockoutMs = 0;
  if ((mode === 'farm' || mode === 'tower' || mode === 'boss_rush') && carryOver) {
    const hpBreather = mode === 'boss_rush' ? 0.25 : mode === 'tower' ? 0.15 : 0.08;
    const mpBreather = mode === 'boss_rush' ? 0.25 : mode === 'tower' ? 0.22 : 0.14;
    heroHp = Math.min(
      stats.maxHp,
      Math.max(1, Math.round(carryOver.hp + stats.maxHp * hpBreather))
    );
    heroMp = Math.min(
      stats.maxMp,
      Math.max(0, Math.round(carryOver.mp + stats.maxMp * mpBreather))
    );
    spellCooldowns = { ...carryOver.spellCooldowns };
    if (isOriginSystemUnlocked(save) && typeof carryOver.originGauge === 'number') {
      originGauge = Math.max(0, Math.min(100, carryOver.originGauge));
    }
    if (typeof carryOver.originLockoutMs === 'number' && carryOver.originLockoutMs > 0) {
      originLockoutMs = carryOver.originLockoutMs;
    }
  } else if (
    ((mode === 'exam' || mode === 'mock') &&
      isOriginSystemUnlocked(save) &&
      (isNativeCh5Astral || examEpisodeId === 'ep_6_cult_gate')) ||
    (mode === 'boss_rush' && isOriginSystemUnlocked(save) && isNativeCh5Astral)
  ) {
    originGauge = 65;
  } else if (
    mode === 'tower' &&
    towerTrial?.id === 'trial_astral_sanctuary' &&
    isOriginSystemUnlocked(save)
  ) {
    originGauge = 50;
  }

  const candidateStriker = save.activeStrikerClassmateId;
  const activeStrikerId: ClassmateId | null =
    candidateStriker &&
    ALL_CLASSMATE_IDS.includes(candidateStriker) &&
    isClassmateStrikerUnlocked(save, candidateStriker)
      ? candidateStriker
      : null;
  const strikerCooldownTurns = activeStrikerId
    ? (mode === 'farm' || mode === 'tower' || mode === 'boss_rush') &&
      typeof carryOver?.strikerCooldownTurns === 'number'
      ? Math.max(1, carryOver.strikerCooldownTurns)
      : 3
    : 0;

  const constel = computeConstellationBonuses(save.unlockedConstellationNodes);
  const baseStartAtb = Math.min(80, 30 + getTacticsCombatBonuses(save).startAtbBonus);
  const startAtb =
    constel.initialAtbBonus > 0
      ? Math.min(95, baseStartAtb + constel.initialAtbBonus)
      : baseStartAtb;
  const startShield =
    constel.battleStartShieldPct > 0
      ? Math.round(stats.maxHp * (constel.battleStartShieldPct / 100))
      : 0;
  const startStatuses: ActiveStatus[] =
    startShield > 0 ? addOrRefreshStatus([], 'shield', 3) : [];

  return {
    mode,
    examEpisodeId,
    towerFloor: activeTowerFloor,
    towerTrial,
    bossRushWave: mode === 'boss_rush' ? activeBossRushWave : undefined,
    activeStrikerId,
    strikerCooldownTurns,
    zoneId,
    skinGrade,
    hero: {
      name: save.playerName,
      element: heroEl,
      sprite: getHeroPortraitSrc(skinGrade, heroEl),
      hp: heroHp,
      maxHp: stats.maxHp,
      mp: heroMp,
      maxMp: stats.maxMp,
      matk: stats.matk,
      def: stats.def,
      spd: stats.spd,
      atb: startAtb,
      shield: startShield,
      statuses: startStatuses,
      infirmaryElixirUsed: false,
    },
    pet: petData
      ? {
          id: petData.id,
          name: petData.name,
          element: petData.element,
          sprite: petData.sprite,
          atb: 20,
        }
      : null,
    subPet: subPetData
      ? {
          id: subPetData.id,
          name: subPetData.name,
          element: subPetData.element,
          sprite: subPetData.sprite,
          atb: 12,
        }
      : null,
    enemy: {
      monsterId: enemyConfig.monsterId,
      isBoss: enemyConfig.isBoss,
      bossPattern: enemyConfig.bossPattern,
      artbook: enemyConfig.artbook,
      bossTitle: enemyConfig.bossTitle,
      bossPhase: 1,
      chargeTurns: 0,
      isAstralCharge: false,
      hasAstralSanctuaryTrial:
        towerTrial?.id === 'trial_astral_sanctuary' && enemyConfig.isBoss && !isNativeCh5Astral,
      astralTrialTriggered: false,
      turnCount: 0,
      elementShiftCount: 0,
      name: enemyConfig.name,
      element: enemyConfig.element,
      sprite: enemyConfig.sprite,
      hp: enemyConfig.hp,
      maxHp: enemyConfig.hp,
      mp: 0,
      maxMp: 0,
      matk: enemyConfig.atk,
      def: enemyConfig.def,
      spd: enemyConfig.spd,
      atb: 10,
      shield: 0,
      statuses: [],
    },
    spellCooldowns,
    originGauge,
    originLockoutMs,
    lastActionText: enemyConfig.introText,
    activeVfx: null,
    strikerActiveVfx: null,
    enemyActiveVfx: null,
    heroAnim: 'idle',
    enemyAnim: 'idle',
    petAnim: 'idle',
    subPetAnim: 'idle',
    floatingTexts: [],
    waveTransitionMs: 0,
  };
}

function chooseAutoSpell(
  save: PlayerSaveState,
  battle: BattleState
): SpellData | null {
  const hpRatio = battle.hero.hp / Math.max(1, battle.hero.maxHp);
  const healThreshold =
    save.autoDeckMode === 'defensive'
      ? 0.72
      : save.autoDeckMode === 'balanced'
        ? 0.54
        : 0.32;

  interface SlotCandidate {
    spell: SpellData;
    cond: SlotCondition;
  }

  const ready: SlotCandidate[] = [];
  for (let i = 0; i < save.equippedSpells.length; i += 1) {
    const id = save.equippedSpells[i];
    const sp = SPELL_MAP[id];
    // CRITICAL INVARIANT: 6th-Job Origin skills MUST NEVER auto-cast!
    if (!sp || sp.isOrigin) continue;
    if ((battle.spellCooldowns[sp.id] ?? 0) > 0) continue;
    if (battle.hero.mp < getEffectiveSpellMpCost(sp, battle.towerTrial?.id)) continue;
    const cond: SlotCondition = save.slotConditions[i] ?? 'default';

    // Evaluate explicit slot gate conditions
    if (cond === 'low_hp_60' && hpRatio > 0.6) continue;
    if (cond === 'weakness_only') {
      const { relation } = getElementMultiplier(sp.element, battle.enemy.element);
      if (relation !== 'advantage') continue;
    }
    if (cond === 'no_debuff') {
      if (sp.kind === 'buff') {
        const buffId = sp.statusEffect?.id ?? 'haste';
        if (hasStatus(battle.hero.statuses, buffId)) continue;
      } else if (sp.kind === 'shield') {
        if (battle.hero.shield > 0 || hasStatus(battle.hero.statuses, 'shield')) continue;
      } else if (sp.statusEffect || sp.secondaryStatusEffect) {
        const primaryMissing =
          Boolean(sp.statusEffect) && !hasStatus(battle.enemy.statuses, sp.statusEffect!.id);
        const secondaryMissing =
          Boolean(sp.secondaryStatusEffect) &&
          !hasStatus(battle.enemy.statuses, sp.secondaryStatusEffect!.id);
        if (!primaryMissing && !secondaryMissing) continue;
      }
    }

    ready.push({ spell: sp, cond });
  }

  if (ready.length === 0) return null;

  // 0. Explicit low_hp_60 survival slots first
  for (const item of ready) {
    if (item.cond === 'low_hp_60' && hpRatio <= 0.6) {
      return item.spell;
    }
  }

  // 1. Emergency Heal / Shield ALWAYS takes priority over priority_cd attacks when HP is low
  if (hpRatio <= healThreshold) {
    const heal = ready.find((c) => c.spell.kind === 'heal');
    if (heal) return heal.spell;
    if (battle.hero.shield <= 0) {
      const shield = ready.find((c) => c.spell.kind === 'shield');
      if (shield) return shield.spell;
    }
  }

  // 2. Explicit priority_cd and no_debuff slots in user slot order
  for (const item of ready) {
    if (item.cond === 'priority_cd') {
      return item.spell;
    }
  }
  for (const item of ready) {
    if (
      item.cond === 'no_debuff' &&
      (item.spell.kind === 'buff' ||
        item.spell.kind === 'shield' ||
        item.spell.statusEffect ||
        item.spell.secondaryStatusEffect)
    ) {
      return item.spell;
    }
  }

  // 3. Haste buff when not active
  if (!hasStatus(battle.hero.statuses, 'haste')) {
    const buff = ready.find((c) => c.spell.kind === 'buff');
    if (buff) return buff.spell;
  }

  // 4. Attack spells scored by elemental advantage + reaction + Raven/Astra freeze cancel + power
  const attacks = ready.filter((c) => c.spell.kind === 'single' || c.spell.kind === 'aoe');
  if (attacks.length > 0) {
    let best = attacks[0].spell;
    let bestScore = -1;
    const enemyChargingCancelable =
      (battle.enemy.chargeTurns ?? 0) > 0 && !battle.enemy.isAstralCharge;

    for (const { spell: sp, cond } of attacks) {
      const { mult } = getElementMultiplier(sp.element, battle.enemy.element);
      const lvMult = getSpellLevelMultiplier(save.spellLevels[sp.id] ?? 1);
      const hits = sp.hits ?? 1;
      let bonus = 1.0;

      // Smart bonus for triggering 4-elemental skull reactions
      if (sp.element === 'ice' && hasStatus(battle.enemy.statuses, 'burn')) bonus += 0.28;
      if (
        sp.element === 'earth' &&
        (hasStatus(battle.enemy.statuses, 'freeze') || hasStatus(battle.enemy.statuses, 'slow_yellow'))
      ) {
        bonus += 0.26;
      }
      if (
        sp.element === 'lightning' &&
        (hasStatus(battle.enemy.statuses, 'def_down_blue') || hasStatus(battle.enemy.statuses, 'poison'))
      ) {
        bonus += 0.26;
      }
      if (
        sp.element === 'fire' &&
        (hasStatus(battle.enemy.statuses, 'shock') || hasStatus(battle.enemy.statuses, 'blind_black'))
      ) {
        bonus += 0.3;
      }
      if (enemyChargingCancelable && sp.statusEffect?.id === 'freeze') {
        bonus += 0.55;
      }
      if (cond === 'weakness_only') {
        bonus += 0.15;
      }

      const score = sp.basePower * hits * mult * lvMult * bonus;
      if (score > bestScore) {
        bestScore = score;
        best = sp;
      }
    }
    return best;
  }

  return null;
}

function elementAttackVfxStyle(el: ElementType): BattleVfx['style'] {
  if (el === 'fire') return 'fire_projectile';
  if (el === 'ice') return 'ice_lance';
  if (el === 'earth') return 'earth_rise';
  return 'lightning_strike';
}

function makeVfx(
  element: ElementType,
  caster: BattleVfx['caster'],
  target: BattleVfx['target'],
  style: BattleVfx['style'],
  spellLevel = 1,
  spellName?: string,
  spellTier = 1,
  originExtras?: {
    spellId?: string;
    hits?: number;
    isCrit?: boolean;
    reactionLabel?: string;
    originHitIndex?: number;
    originTotalHits?: number;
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
    bossProjectileSprite?: BattleVfx['bossProjectileSprite'];
  }
): BattleVfx {
  vfxIdCounter += 1;
  return {
    id: vfxIdCounter,
    element,
    caster,
    target,
    style,
    spellLevel,
    spellTier,
    spellName,
    ...originExtras,
    createdAt: Date.now(),
  };
}

interface ReactionOutcome {
  label: string;
  mult: number;
  extraDmg: number;
  appliedStatus?: { id: StatusEffectId; turns: number };
  consumeStatus?: StatusEffectId;
  heroAtbGain?: number;
}

/**
 * 4-Elemental Skull Reaction (해골 연쇄):
 * - burn + ice -> ❄️💥 열충격 (+30% dmg & immediate remaining burn burst)
 * - freeze/slow_yellow + earth -> 🌿💥 쇄빙 (+28% dmg & def_down_blue 2t)
 * - def_down_blue/poison + lightning -> ⚡💥 과전도 (+28% dmg & hero ATB +22)
 * - shock/blind_black + fire -> 🔥💥 과부하 (+32% dmg & atk_down_red 2t)
 */
function checkElementalReaction(
  attackEl: ElementType,
  enemyStatuses: ActiveStatus[],
  enemyMaxHp: number,
  heroMatk?: number
): ReactionOutcome | null {
  if (attackEl === 'ice' && hasStatus(enemyStatuses, 'burn')) {
    const turnsLeft = Math.max(1, getStatusTurns(enemyStatuses, 'burn'));
    const rawBurst = Math.max(8, Math.round(enemyMaxHp * 0.055 * turnsLeft));
    const burst =
      typeof heroMatk === 'number'
        ? Math.min(rawBurst, Math.max(80, Math.round(heroMatk * 10 * turnsLeft)))
        : rawBurst;
    return {
      label: '❄️💥 열충격!',
      mult: 1.3,
      extraDmg: burst,
      consumeStatus: 'burn',
    };
  }
  if (
    attackEl === 'earth' &&
    (hasStatus(enemyStatuses, 'freeze') || hasStatus(enemyStatuses, 'slow_yellow'))
  ) {
    return {
      label: '🌿💥 쇄빙!',
      mult: 1.28,
      extraDmg: 0,
      appliedStatus: { id: 'def_down_blue', turns: 2 },
    };
  }
  if (
    attackEl === 'lightning' &&
    (hasStatus(enemyStatuses, 'def_down_blue') || hasStatus(enemyStatuses, 'poison'))
  ) {
    return {
      label: '⚡💥 과전도!',
      mult: 1.28,
      extraDmg: 0,
      heroAtbGain: 22,
    };
  }
  if (
    attackEl === 'fire' &&
    (hasStatus(enemyStatuses, 'shock') || hasStatus(enemyStatuses, 'blind_black'))
  ) {
    return {
      label: '🔥💥 과부하!',
      mult: 1.32,
      extraDmg: 0,
      appliedStatus: { id: 'atk_down_red', turns: 2 },
    };
  }
  return null;
}

function applyDamageToEnemy(
  enemy: BattleState['enemy'],
  dmg: number
): { hpDamage: number; shieldAbsorbed: number } {
  let remaining = Math.max(0, Math.round(clampNonNegFinite(dmg, 0)));
  let shieldAbsorbed = 0;
  if (enemy.shield > 0) {
    shieldAbsorbed = Math.min(enemy.shield, remaining);
    enemy.shield -= shieldAbsorbed;
    remaining -= shieldAbsorbed;
    if (enemy.shield <= 0) {
      enemy.statuses = removeStatus(enemy.statuses, 'shield');
    }
  }
  let nextHp = Math.max(0, enemy.hp - remaining);
  // Guarantee Raven & Night Crow Phase 2 transition cannot be skipped by a single overkill burst
  if (
    (enemy.bossPattern === 'masked_raven' ||
      enemy.bossPattern === 'night_crow' ||
      enemy.bossPattern === 'owl' ||
      enemy.bossPattern === 'vellum_gargoyle' ||
      enemy.bossPattern === 'shadow_inquisitor' ||
      enemy.bossPattern === 'abyss_vanguard' ||
      enemy.bossPattern === 'frost_colossus' ||
      enemy.bossPattern === 'grimoire_archon' ||
      enemy.bossPattern === 'mandragora_queen' ||
      enemy.bossPattern === 'solar_lion' ||
      enemy.bossPattern === 'clockwork_warden' ||
      enemy.bossPattern === 'windmill_baron' ||
      enemy.bossPattern === 'aqueduct_hydradrake' ||
      enemy.bossPattern === 'marsh_alchemist' ||
      enemy.bossPattern === 'warden_cerberus' ||
      enemy.bossPattern === 'rose_queen_alice' ||
      enemy.bossPattern === 'zephyros_archon' ||
      enemy.bossPattern === 'starfall_celestia' ||
      enemy.bossPattern === 'stained_vitrius' ||
      enemy.bossPattern === 'orrery_archimedes' ||
      enemy.bossPattern === 'aurora_borealis' ||
      enemy.bossPattern === 'admiral_nautilus' ||
      enemy.bossPattern === 'pharos_keeper' ||
      enemy.bossPattern === 'siren_lorelei' ||
      enemy.bossPattern === 'sphinx_aion' ||
      enemy.bossPattern === 'manannan_ferry' ||
      enemy.bossPattern === 'oberon_spore' ||
      enemy.bossPattern === 'duchess_mab') &&
    enemy.bossPhase === 1
  ) {
    const phaseGate = Math.floor(enemy.maxHp * 0.48);
    if (nextHp < phaseGate) {
      nextHp = phaseGate;
    }
  }
  // Guarantee Astra Dragon's, Luminas's & Ouroboros's iconic 4-element cycles
  if (
    enemy.bossPattern === 'astra_dragon' ||
    enemy.bossPattern === 'seraph_luminas' ||
    enemy.bossPattern === 'eternity_ouroboros'
  ) {
    if (enemy.bossPhase === 1) {
      const gate = Math.floor(enemy.maxHp * 0.74);
      if (nextHp < gate) nextHp = gate;
    } else if (enemy.bossPhase === 2) {
      const gate = Math.floor(enemy.maxHp * 0.49);
      if (nextHp < gate) nextHp = gate;
    } else if (enemy.bossPhase === 3) {
      const gate = Math.floor(enemy.maxHp * 0.24);
      if (nextHp < gate) nextHp = gate;
    }
  }
  // Dawn Creator Lumiere: 4-element cycle (lightning -> fire -> ice -> earth) + 2x Astral Barriers (68% / 32%)
  if (enemy.bossPattern === 'dawn_lumiere') {
    if (enemy.bossPhase === 1) {
      const gate = Math.floor(enemy.maxHp * 0.66);
      if (nextHp < gate) nextHp = gate;
    } else if (enemy.bossPhase === 2) {
      const gate =
        enemy.element === 'fire'
          ? Math.floor(enemy.maxHp * 0.48)
          : Math.floor(enemy.maxHp * 0.3);
      if (nextHp < gate) nextHp = gate;
    }
  }
  // Queen Titania: Four-Seasons 4-element cycle (earth -> fire -> lightning -> ice) + 2x Astral Barriers (68% / 32%)
  if (enemy.bossPattern === 'queen_titania') {
    if (enemy.bossPhase === 1) {
      const gate = Math.floor(enemy.maxHp * 0.66);
      if (nextHp < gate) nextHp = gate;
    } else if (enemy.bossPhase === 2) {
      const gate = Math.floor(enemy.maxHp * 0.48);
      if (nextHp < gate) nextHp = gate;
    } else if (enemy.bossPhase === 3) {
      const gate = Math.floor(enemy.maxHp * 0.3);
      if (nextHp < gate) nextHp = gate;
    }
  }
  // Ch.5 Origin-Counter Abyss Raid Bosses phase gates
  if (enemy.bossPattern === 'chronos_archivist') {
    if (enemy.bossPhase === 1) {
      const gate = Math.floor(enemy.maxHp * 0.53);
      if (nextHp < gate) nextHp = gate;
    } else if (enemy.bossPhase === 2) {
      const gate = Math.floor(enemy.maxHp * 0.23);
      if (nextHp < gate) nextHp = gate;
    }
  }
  if (enemy.bossPattern === 'eclipse_leviathan') {
    if (enemy.bossPhase === 1) {
      const gate = Math.floor(enemy.maxHp * 0.58);
      if (nextHp < gate) nextHp = gate;
    } else if (enemy.bossPhase === 2) {
      const gate = Math.floor(enemy.maxHp * 0.26);
      if (nextHp < gate) nextHp = gate;
    }
  }
  if (enemy.bossPattern === 'founder_echo') {
    if (enemy.bossPhase === 1) {
      const gate = Math.floor(enemy.maxHp * 0.63);
      if (nextHp < gate) nextHp = gate;
    } else if (enemy.bossPhase === 2) {
      const gate = Math.floor(enemy.maxHp * 0.28);
      if (nextHp < gate) nextHp = gate;
    }
  }
  if (enemy.bossPattern === 'mirror_archmage' && enemy.bossPhase === 1) {
    const gate = Math.floor(enemy.maxHp * 0.48);
    if (nextHp < gate) nextHp = gate;
  }
  if (enemy.bossPattern === 'marionette_queen' && enemy.bossPhase === 1) {
    const gate = Math.floor(enemy.maxHp * 0.5);
    if (nextHp < gate) nextHp = gate;
  }
  if (
    enemy.bossPattern === 'glacier_wyrm' ||
    enemy.bossPattern === 'archduke_balor' ||
    enemy.bossPattern === 'magitek_colossus' ||
    enemy.bossPattern === 'equinox_astraea' ||
    enemy.bossPattern === 'skywhale_okeanos' ||
    enemy.bossPattern === 'treasury_mammon' ||
    enemy.bossPattern === 'forge_vulcan'
  ) {
    if (enemy.bossPhase === 1) {
      const gate = Math.floor(enemy.maxHp * 0.58);
      if (nextHp < gate) nextHp = gate;
    } else if (enemy.bossPhase === 2) {
      const gate = Math.floor(enemy.maxHp * 0.26);
      if (nextHp < gate) nextHp = gate;
    }
  }
  if (
    enemy.bossPattern === 'eclipse_twins' ||
    enemy.bossPattern === 'nebula_castor' ||
    enemy.bossPattern === 'ark_tiamat' ||
    enemy.bossPattern === 'ogma_chronicler' ||
    enemy.bossPattern === 'cernunnos_root'
  ) {
    if (enemy.bossPhase === 1) {
      const gate = Math.floor(enemy.maxHp * 0.6);
      if (nextHp < gate) nextHp = gate;
    } else if (enemy.bossPhase === 2) {
      const gate = Math.floor(enemy.maxHp * 0.28);
      if (nextHp < gate) nextHp = gate;
    }
  }
  if (enemy.bossPattern === 'demon_king_malleus') {
    if (enemy.bossPhase === 1) {
      const gate = Math.floor(enemy.maxHp * 0.64);
      if (nextHp < gate) nextHp = gate;
    } else if (enemy.bossPhase === 2) {
      const gate = Math.floor(enemy.maxHp * 0.31);
      if (nextHp < gate) nextHp = gate;
    }
  }
  if (enemy.hasAstralSanctuaryTrial && !enemy.astralTrialTriggered) {
    const gate = Math.floor(enemy.maxHp * 0.48);
    if (nextHp < gate) nextHp = gate;
  }
  enemy.hp = nextHp;
  return { hpDamage: remaining, shieldAbsorbed };
}

function tryApplyEnemyStatus(
  enemy: BattleState['enemy'],
  statusId: StatusEffectId,
  turns: number,
  floatingTexts: FloatingText[]
): { cancelledCharge: boolean; resistedAstralFreeze: boolean } {
  let cancelledCharge = false;
  let resistedAstralFreeze = false;

  // Ch.5 Abyss Boss Astral Barrier: immune to normal Freeze stun & charge-cancel; must be shattered by Manual 6th-Job Origin!
  if (statusId === 'freeze' && enemy.isAstralCharge && (enemy.chargeTurns ?? 0) > 0) {
    enemy.statuses = removeStatus(enemy.statuses, 'freeze');
    floatingTexts.push(nextFloating('enemy', '🌟초월결계(빙결면역)!', 'status'));
    resistedAstralFreeze = true;
    return { cancelledCharge, resistedAstralFreeze };
  }

  enemy.statuses = addOrRefreshStatus(enemy.statuses, statusId, turns);
  if (statusId === 'freeze' || statusId === 'astral_bind') {
    const meta = STATUS_META[statusId];
    floatingTexts.push(nextFloating('enemy', `${meta.badge}${meta.label}`, 'status'));
  }

  // Strategic Boss Counterplay: Freeze cancels Raven / Astra charging!
  if (statusId === 'freeze' && (enemy.chargeTurns ?? 0) > 0 && !enemy.isAstralCharge) {
    enemy.chargeTurns = 0;
    enemy.shield = 0;
    enemy.statuses = removeStatus(enemy.statuses, 'shield');
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'def_down_blue', 3);
    floatingTexts.push(nextFloating('enemy', '❄️ 차징 캔슬!', 'reaction'));
    cancelledCharge = true;
  }
  return { cancelledCharge, resistedAstralFreeze };
}

function checkRavenPhase2(
  enemy: BattleState['enemy'],
  floatingTexts: FloatingText[],
  inOriginDomain = false
): string | null {
  // 30F+ 10-Floor Grand Trial Astral Sanctuary takes precedence at <=50% HP (outside active Origin shatter domain)
  if (
    !inOriginDomain &&
    enemy.hasAstralSanctuaryTrial &&
    !enemy.astralTrialTriggered &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.astralTrialTriggered = true;
    if ((enemy.bossPhase ?? 1) < 2) {
      enemy.bossPhase = 2;
    }
    if (enemy.bossPattern === 'astra_dragon' && enemy.element === 'fire') {
      enemy.element = 'earth';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
    }
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = true;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.2));
    enemy.statuses = removeStatus(enemy.statuses, 'freeze');
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '🌟대시련 초월 결계!', 'reaction'));
    return `🌟 [${enemy.name}] 성좌 초월 대시련 결계 전개! (빙결 면역 · 수동 [Tier-5 오리진]으로 완전 파쇄!)`;
  }

  if (
    enemy.bossPattern === 'masked_raven' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.14));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '⚡과부하 방출 준비!', 'status'));
    return '🎭 레이븐: "시계탑 지하의 탁한 마력이… 억눌러지지 않아…!" (⚡과부하 방출 2턴 차징!)';
  }

  if (
    enemy.bossPattern === 'night_crow' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    const barrier = Math.round(enemy.maxHp * 0.11);
    enemy.shield = Math.max(enemy.shield, barrier);
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'haste', 3);
    floatingTexts.push(nextFloating('enemy', '💀 사신의 밤!', 'reaction'));
    return `🦅 크로우: "까악…… 칠흑의 날개가 밤을 부르리라!" (어둠 장벽 +${barrier} · 신속 가속!)`;
  }

  if (enemy.bossPattern === 'astra_dragon' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.75) {
      enemy.bossPhase = 2;
      enemy.element = 'ice';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = false;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.1));
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '❄️ 원소 전환 · 얼음!', 'reaction'));
      return '🐉 아스트라: "화염의 시험을 넘었구나… 만년 빙하의 결계를 견뎌보거라!" (❄️얼음 전환 · 별빛 브레스 차징!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.5) {
      enemy.bossPhase = 3;
      enemy.element = 'earth';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = false;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.1));
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌿 원소 전환 · 대지!', 'reaction'));
      return '🐉 아스트라: "훌륭하다, 대지의 맥동이 네 지팡이에 응할지 시험하마!" (🌿대지 전환 · 별빛 브레스 차징!)';
    }
    if (enemy.bossPhase === 3 && ratio <= 0.25) {
      enemy.bossPhase = 4;
      enemy.element = 'lightning';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = false;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.12));
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '⚡ 원소 전환 · 번개!', 'reaction'));
      return '🐉 아스트라: "마지막 별빛의 뇌전이다! 루미아의 진정한 계승자임을 증명하라!" (⚡번개 전환 · 성좌 브레스 차징!)';
    }
  }

  if (
    enemy.bossPattern === 'mirror_archmage' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.15));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '🪞프리즘 대폭발 차징!', 'reaction'));
    return '🪞 아스텔: "거울 미궁의 모든 별빛이여, 하나의 프리즘으로 모여라!" (🪞환영 프리즘 2턴 차징 · ❄️빙결·🌟오리진 캔슬!)';
  }

  if (
    enemy.bossPattern === 'marionette_queen' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.52
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.16));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '🎭그랑 피날레 차징!', 'reaction'));
    return '🎭 코펠리아: "마지막 막이 올랐어요… 황금 태엽의 그랑 피날레를 추어 볼까요?" (🎭그랑 피날레 2턴 차징 · ❄️빙결·🌟오리진 캔슬!)';
  }

  // v6.0 School Bosses & School-Arc Demon Scout Phase-2 Transitions!
  if (
    (enemy.bossPattern === 'scarecrow' ||
      enemy.bossPattern === 'coral_turtle' ||
      enemy.bossPattern === 'vellum_gargoyle' ||
      enemy.bossPattern === 'owl' ||
      enemy.bossPattern === 'grimoire_archon' ||
      enemy.bossPattern === 'frost_colossus' ||
      enemy.bossPattern === 'mandragora_queen' ||
      enemy.bossPattern === 'solar_lion' ||
      enemy.bossPattern === 'clockwork_warden') &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    const barrier = Math.round(enemy.maxHp * 0.12);
    enemy.shield = Math.max(enemy.shield, barrier);
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    if (enemy.bossPattern === 'owl') {
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'haste', 2);
      floatingTexts.push(nextFloating('enemy', '🦉황금 성좌안 개안!', 'reaction'));
      return `🦉 고대 올빼미 수호상: "대현자 루미아의 이름으로… 네 진정한 지팡이를 보이거라!" (2페이즈 성좌 방벽 +${barrier}!)`;
    }
    if (enemy.bossPattern === 'vellum_gargoyle') {
      floatingTexts.push(nextFloating('enemy', '📜초대 사서 봉인진!', 'reaction'));
      return `📜 양피지 봉인 가고일이 금서고 제0서가 방어 결계를 펼칩니다! (양피지 방벽 +${barrier} · ❄️얼음 약점!)`;
    }
    if (enemy.bossPattern === 'clockwork_warden') {
      floatingTexts.push(nextFloating('enemy', '⚙️중심 태엽 과열!', 'reaction'));
      return `⚙️ 황금 태엽 수호기사의 중심 태엽이 붉게 달아오릅니다! (황금 방벽 +${barrier} · ❄️얼음 약점!)`;
    }
    floatingTexts.push(nextFloating('enemy', `🛡️2페이즈 결계 +${barrier}!`, 'reaction'));
    return `⚔️ [${enemy.name}] 2페이즈 돌입! 마력을 끌어올려 수호 방벽(+${barrier})을 전개합니다!`;
  }

  if (
    enemy.bossPattern === 'shadow_inquisitor' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.14));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '🌑칠흑 성식 단검 차징!', 'reaction'));
    return '🌑 심문관 녹스: "호오, 2학년치고는 제법이군… 마왕 폐하의 성식 그림자를 받아 봐라!" (2턴 차징 · ❄️빙결로 캔슬 가능!)';
  }

  if (
    enemy.bossPattern === 'abyss_vanguard' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.15));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '⚔️성식 파성격 차징!', 'reaction'));
    return '⚔️ 마장기병 두라한: "시계탑의 낡은 봉인 따위… 이 마창으로 꿰뚫어 주마!" (2턴 차징 · ❄️빙결·🌟오리진 캔슬 가능!)';
  }

  // v6.1 Eclipse Order 4 Sleeper Cultist Bosses Phase Transitions!
  if (
    enemy.bossPattern === 'cult_veronica' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    const barrier = Math.round(enemy.maxHp * 0.13);
    enemy.shield = Math.max(enemy.shield, barrier);
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', `🎎저주 실타래 +${formatCombatNumber(barrier)}`, 'reaction'));
    return `🎎 베로니카: "어머, 단골 학생한테 본색을 들켜버렸네? 일식회의 저주 인형들이여, 춤춰라!" (방벽 +${formatCombatNumber(barrier)} · ❄️얼음 약점!)`;
  }

  if (
    enemy.bossPattern === 'cult_lucian' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.14));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '📖금서 환영 일식 차징!', 'reaction'));
    return '📖 루시안: "도서부의 얌전한 동기 노릇도 오늘로 끝이야… 금서 환영 일식에 잠겨라!" (2턴 차징 · ❄️빙결로 캔슬 가능!)';
  }

  if (
    enemy.bossPattern === 'cult_gideon' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.15));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '⚖️이단 심판창 차징!', 'reaction'));
    return '⚖️ 기드온: "감찰을 방해하는 건방진 애송이들! 칠흑 일식회의 흑염 심판창으로 태워 주마!" (2턴 차징 · ❄️빙결로 캔슬 가능!)';
  }

  if (
    enemy.bossPattern === 'archbishop_malakai' &&
    enemy.maxHp < 1000000 &&
    enemy.hp > 0
  ) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.55) {
      enemy.bossPhase = 2;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = false;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.15));
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌑칠흑 대주교 성식진!', 'reaction'));
      return '🌑 대주교 말라카이: "3년 동안 행정실에서 너희 성적표를 매기던 보람이 있군… 일식회의 본진을 맛보아라!" (2턴 차징 · ❄️빙결로 캔슬 가능!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.25) {
      enemy.bossPhase = 3;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = false;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.15));
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌑최후의 성식 역류진!', 'reaction'));
      return '🌑 대주교 말라카이: "시계탑 봉인축이여, 마왕 폐하를 위해 열려라!" (2차 차징 · ❄️빙결로 캔슬 가능!)';
    }
  }

  // v10.0 New Boss Phase Transitions (shield + 3 Freeze-cancellable 2-turn charges)
  if (
    enemy.bossPattern === 'windmill_baron' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    const barrier = Math.round(enemy.maxHp * 0.13);
    enemy.shield = Math.max(enemy.shield, barrier);
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', `🌾호박 결계 +${formatCombatNumber(barrier)}`, 'reaction'));
    return `🌾 풍차 남작: "황금 호박 들판의 바람은 멈추지 않는다!" (2페이즈 호박 방벽 +${formatCombatNumber(barrier)}!)`;
  }

  if (
    enemy.bossPattern === 'aqueduct_hydradrake' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.14));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '💧빙류 브레스 차징!', 'reaction'));
    return '💧 수로 히드라드레이크가 지하 수로의 냉기를 깊게 빨아들입니다! (2턴 차징 · ❄️빙결로 캔슬 가능!)';
  }

  if (
    enemy.bossPattern === 'marsh_alchemist' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.14));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '⚗️맹독 플라스크 차징!', 'reaction'));
    return '⚗️ 늪지 연금술사가 금단의 맹독 플라스크를 가열합니다! (2턴 차징 · ❄️빙결로 캔슬 가능!)';
  }

  if (
    enemy.bossPattern === 'warden_cerberus' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.15));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '🔥삼두 화뢰 폭주 차징!', 'reaction'));
    return '🔥 파수견 케르베로스의 세 머리가 홍염과 뇌전을 모읍니다! (2턴 차징 · ❄️빙결로 캔슬 가능!)';
  }

  // v11.0 Academy & Aetheria Vanguard Phase Transitions (Freeze-cancellable 2-turn charges)
  if (
    enemy.bossPattern === 'rose_queen_alice' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.14));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '🌹시계탑 정각 포격 차징!', 'reaction'));
    return '🌹 시계여왕 하트리아: "시침이 열두 시를 가리킬 때, 모든 트럼프는 붉게 타오르리라!" (2턴 차징 · ❄️빙결로 캔슬 가능!)';
  }

  if (
    enemy.bossPattern === 'zephyros_archon' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.15));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '⚡폭풍 나침반 뇌격 차징!', 'reaction'));
    return '⚡ 창공 제독 제피로스: "에테리아 항로의 폭풍을 뚫을 자격이 있는지 시험해 보겠다!" (2턴 차징 · ❄️빙결·🌟오리진 캔슬 가능!)';
  }

  if (
    enemy.bossPattern === 'starfall_celestia' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.15));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '🌊은하 역류 해일 차징!', 'reaction'));
    return '🌊 천상수룡 셀레스티아: "거꾸로 흐르는 은하수의 파도를 거슬러 보아라!" (2턴 차징 · ❄️빙결·🌟오리진 캔슬 가능!)';
  }

  // v12.0 Freeze-cancellable 2-turn phase transitions
  if (
    enemy.bossPattern === 'stained_vitrius' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.14));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '🌈색유리 프리즘 성광포 차징!', 'reaction'));
    return '🌈 프리즘 성수 비트리우스: "일곱 빛깔 성당의 심판이 내려오리라!" (2턴 차징 · ❄️빙결로 캔슬 가능!)';
  }

  if (
    enemy.bossPattern === 'orrery_archimedes' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.16));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '🪐행성 직렬 포격 차징!', 'reaction'));
    return '🪐 태엽 설계자 아키메데스: "모든 행성이 일직선에 정렬되었다! 태엽의 중력을 견뎌라!" (2턴 차징 · ❄️빙결로 캔슬 가능!)';
  }

  if (
    enemy.bossPattern === 'aurora_borealis' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.16));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '🌌극광 영원설 차징!', 'reaction'));
    return '🌌 극광 여제 보레알리스: "북단 하늘의 오로라가 영원한 겨울을 수놓으리라!" (2턴 차징 · ❄️빙결·🌟오리진 캔슬 가능!)';
  }

  if (
    enemy.bossPattern === 'admiral_nautilus' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.16));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '⚓성좌선 주포 일제사격 차징!', 'reaction'));
    return '⚓ 시공 함장 노틸러스: "전 포문 개방! 침몰 성좌선 아스트랄 호의 포격을 받아라!" (2턴 차징 · ❄️빙결·🌟오리진 캔슬 가능!)';
  }

  // v13.0 Ch.8 Starsea mid-boss Phase 2 freeze-cancellable charges (<= 52% HP)
  if (
    enemy.bossPattern === 'pharos_keeper' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.52
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.15));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '🏮은하 등대 성광포 차징!', 'reaction'));
    return '🏮 은하 등대지기 파로스: "은하 항로를 비추는 천둥의 등대가 폭발한다!" (2턴 차징 · ❄️빙결로 캔슬 가능!)';
  }

  if (
    enemy.bossPattern === 'siren_lorelei' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.52
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.15));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '🐚별바다 해류 아리아 차징!', 'reaction'));
    return '🐚 산호 세이렌 로렐라이: "깊은 별바다의 노래가 파도를 잠재우리라!" (2턴 차징 · ❄️빙결로 캔슬 가능!)';
  }

  if (
    enemy.bossPattern === 'sphinx_aion' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.52
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.16));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '⏳무중력 모래시계 정지 차징!', 'reaction'));
    return '⏳ 시간 스핑크스 아이온: "중력과 시간의 수수께끼를 풀지 못하면 부서지리라!" (2턴 차징 · ❄️빙결로 캔슬 가능!)';
  }

  // v14.0 Ch.9 Tir na nÓg mid-boss Phase 2 freeze-cancellable charges (<= 50% HP)
  if (
    enemy.bossPattern === 'manannan_ferry' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.15));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '🌊은안개 대나룻 해일 차징!', 'reaction'));
    return '🌊 나룻배지기 마난난: "티르 나 노그로 향하는 은안개 바다가 거세진다!" (2턴 차징 · ❄️빙결로 캔슬 가능!)';
  }

  if (
    enemy.bossPattern === 'oberon_spore' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.16));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '🍄달빛 환몽 포자 폭풍 차징!', 'reaction'));
    return '🍄 포자군주 오베론: "천년 거대 버섯의 환몽 포자가 숲을 뒤덮는다!" (2턴 차징 · ❄️빙결로 캔슬 가능!)';
  }

  if (
    enemy.bossPattern === 'duchess_mab' &&
    enemy.bossPhase === 1 &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.5
  ) {
    enemy.bossPhase = 2;
    enemy.chargeTurns = 2;
    enemy.isAstralCharge = false;
    enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.16));
    enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
    floatingTexts.push(nextFloating('enemy', '🫖홍차 폭주 만찬회 차징!', 'reaction'));
    return '🫖 공작부인 매브: "예의 없는 손님께는 끓어오르는 요정 다과회의 정각 타종을!" (2턴 차징 · ❄️빙결로 캔슬 가능!)';
  }

  // Ch.5 & EX-4 Origin-Counter Abyss Raid Bosses: deploy Astral Barrier (never re-raises mid-Origin shatter domain!)
  if (inOriginDomain) {
    return null;
  }
  if (enemy.bossPattern === 'chronos_archivist' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.55) {
      enemy.bossPhase = 2;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟성좌 초월 결계!', 'reaction'));
      return '⏳ 크로노스: "멈춘 시간의 금서 결계여, 열려라!" (🌟초월 결계 차징 · 빙결 면역 · 수동 [Tier-5 오리진]으로 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.25) {
      enemy.bossPhase = 3;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.2));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟종언 서고 결계!', 'reaction'));
      return '⏳ 크로노스: "마지막 금서의 봉인이다! 그대의 성좌 영역을 보여 보아라!" (🌟2차 초월 결계 차징!)';
    }
  }

  if (enemy.bossPattern === 'eclipse_leviathan' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.6) {
      enemy.bossPhase = 2;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟개기일식 초월 결계!', 'reaction'));
      return '🐉 레비아탄: "개기일식의 코로나여, 시공간을 집어삼켜라!" (🌟초월 결계 차징 · 수동 [Tier-5 오리진]으로 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.28) {
      enemy.bossPhase = 3;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟종언 일식 결계!', 'reaction'));
      return '🐉 레비아탄: "마지막 흑점 폭발이다! 성좌의 권능으로 맞서 보아라!" (🌟2차 초월 결계 차징!)';
    }
  }

  if (enemy.bossPattern === 'founder_echo' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.68) {
      enemy.bossPhase = 2;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.24));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟창세 12궁 초월 결계!', 'reaction'));
      return '✨ 창립자 루미아: "열두 별자리의 혼천의여, 나의 후배를 시험하라!" (🌟창세 초월 결계 차징 · 수동 [Tier-5 오리진]으로 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.3) {
      enemy.bossPhase = 3;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.24));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟천년의 성좌 결계!', 'reaction'));
      return '✨ 창립자 루미아: "이것이 천 년 전 아스트라와 빚어낸 마지막 성광이니라!" (🌟최종 초월 결계 차징!)';
    }
  }

  if (enemy.bossPattern === 'glacier_wyrm' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.58) {
      enemy.bossPhase = 2;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟절대영도 초월 결계!', 'reaction'));
      return '❄️ 베르글라: "시계탑 만년설의 심연이여, 영원히 얼어붙어라!" (🌟절대영도 초월 결계 차징 · 빙결 면역 · 수동 [Tier-5 오리진]으로 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.26) {
      enemy.bossPhase = 3;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟종언 만년빙 결계!', 'reaction'));
      return '❄️ 베르글라: "이것이 북방 성좌의 마지막 빙하 숨결이다!" (🌟2차 초월 결계 차징!)';
    }
  }

  if (enemy.bossPattern === 'archduke_balor' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.6) {
      enemy.bossPhase = 2;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟홍련 마갑 초월 결계!', 'reaction'));
      return '🔥 홍련대공 발로르: "루미아의 애송이들이 마왕성 성문을 넘보느냐! 지옥의 홍련이여, 타올라라!" (🌟초월 결계 · 수동 [Tier-5 오리진] 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.28) {
      enemy.bossPhase = 3;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟멸화의 대공 결계!', 'reaction'));
      return '🔥 홍련대공 발로르: "내 용린 갑주가 부서지더라도 말레우스 폐하께는 한 걸음도 못 간다!" (🌟2차 초월 결계 차징!)';
    }
  }

  if (
    enemy.bossPattern === 'archbishop_malakai' &&
    enemy.maxHp >= 1000000 &&
    enemy.hp > 0
  ) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.68) {
      enemy.bossPhase = 2;
      enemy.element = 'fire';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟마계 성식 초월 결계!', 'reaction'));
      return '🌑 각성 말라카이: "학원에선 미처 다 쓰지 못한 마왕혈의 성식 권능이다! 홍련의 어둠 속에 무릎 꿇어라!" (🔥불꽃 전환 · 수동 [Tier-5 오리진] 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.4) {
      enemy.bossPhase = 3;
      enemy.element = 'lightning';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟종언 대주교 성식 결계!', 'reaction'));
      return '🌑 각성 말라카이: "네놈들과 루미아 교직원들 때문에 내 7년 대계가…! 이 성문만큼은 절대 못 넘는다!!" (⚡번개 전환 · 2차 초월 결계!)';
    }
  }

  if (enemy.bossPattern === 'demon_king_malleus' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.66) {
      enemy.bossPhase = 2;
      enemy.element = 'fire';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.24));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟제1성식 · 홍련 일식!', 'reaction'));
      return '👑 마왕 말레우스: "천 년 전 루미아의 봉인을 넘어 여기까지 왔는가… 좋다, 홍련의 일식을 견뎌 보아라!" (🔥불꽃 전환 · 수동 [Tier-5 오리진] 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.33) {
      enemy.bossPhase = 3;
      enemy.element = 'lightning';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.25));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟종언 성식 · 천년 마왕 결계!', 'reaction'));
      return '👑 마왕 말레우스: "미리암 사서의 은빛 서판과 네 원소의 지팡이라니… 이 마지막 천 년 성식을 깨뜨려 보아라!" (⚡번개 전환 · 최종 초월 결계!)';
    }
  }

  if (enemy.bossPattern === 'magitek_colossus' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.6) {
      enemy.bossPhase = 2;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟마도포 초월 결계!', 'reaction'));
      return '🤖 마도 거신 콜로서스가 과출력 성좌 방벽을 가동합니다! (🌟초월 결계 · 빙결 면역 · 수동 [Tier-5 오리진]으로 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.28) {
      enemy.bossPhase = 3;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟최종 포격 성좌 결계!', 'reaction'));
      return '🤖 마도 거신 콜로서스의 주포 코어가 임계점을 돌파합니다! (🌟2차 초월 결계 차징!)';
    }
  }

  if (enemy.bossPattern === 'eclipse_twins' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.62) {
      enemy.bossPhase = 2;
      enemy.element = 'lightning';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟쌍둥이 일식 · ⚡뇌전 전환!', 'reaction'));
      return '⚔️ 일식 쌍둥이 기사: "얼음의 서약은 끝났다… 이제 쌍검의 흑뢰를 받아라!" (⚡번개 전환 · 🌟초월 결계 · 수동 [Tier-5 오리진] 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.3) {
      enemy.bossPhase = 3;
      enemy.element = 'ice';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.23));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟쌍둥이 종언 · ❄️빙결 회귀!', 'reaction'));
      return '⚔️ 일식 쌍둥이 기사: "두 별의 궤도가 맞물린다! 종언의 성식 결계를 뚫어 보아라!" (❄️얼음 전환 · 2차 초월 결계!)';
    }
  }

  // Ch.7 Sky-Continent Aetheria Astral Bosses
  if (enemy.bossPattern === 'equinox_astraea' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.6) {
      enemy.bossPhase = 2;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟천칭 초월 결계!', 'reaction'));
      return '⚖️ 심판관 아스트레아: "태양과 달의 황금 천칭이 기울기 시작했다!" (🌟초월 결계 · 빙결 면역 · 수동 [Tier-5 오리진] 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.28) {
      enemy.bossPhase = 3;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟주야평분 최종 결계!', 'reaction'));
      return '⚖️ 심판관 아스트레아: "마지막 심판의 저울 위에 네 모든 별빛을 올려라!" (🌟2차 초월 결계 차징!)';
    }
  }

  if (enemy.bossPattern === 'skywhale_okeanos' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.6) {
      enemy.bossPhase = 2;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟성운 초월 결계!', 'reaction'));
      return '🐋 하늘고래 오케아노스: "태고 성운의 노래가 오로라 결계를 부른다!" (🌟초월 결계 · 빙결 면역 · 수동 [Tier-5 오리진] 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.28) {
      enemy.bossPhase = 3;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟태고 해역 종언 결계!', 'reaction'));
      return '🐋 하늘고래 오케아노스: "은하 바다가 갈라진다! 마지막 창세곡을 견뎌 내라!" (🌟2차 초월 결계 차징!)';
    }
  }

  if (enemy.bossPattern === 'seraph_luminas' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.75) {
      enemy.bossPhase = 2;
      enemy.element = 'ice';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟천상 빙결 · 1차 초월 결계!', 'reaction'));
      return '🕊️ 신장 루미나스: "네 빛을 증명하라! 천상의 얼음 성광으로 첫 번째 시험을 내리리라!" (❄️얼음 전환 · 🌟초월 결계 · 수동 [Tier-5 오리진] 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.5) {
      enemy.bossPhase = 3;
      enemy.element = 'earth';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.isAstralCharge = false;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.16));
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'haste', 2);
      floatingTexts.push(nextFloating('enemy', '🪨대지 전환 · 천상 가속!', 'reaction'));
      return '🕊️ 신장 루미나스: "대륙을 떠받치는 백옥의 권능이여, 내 여섯 날개에 깃들어라!" (🪨대지 전환 · 방벽+신속!)';
    }
    if (enemy.bossPhase === 3 && ratio <= 0.25) {
      enemy.bossPhase = 4;
      enemy.element = 'lightning';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.24));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟천상 뇌전 · 최종 초월 결계!', 'reaction'));
      return '🕊️ 신장 루미나스: "이것이 창세 에테리아의 마지막 심판이다! 그대의 오리진으로 하늘을 열어라!" (⚡번개 전환 · 🌟최종 초월 결계!)';
    }
  }

  // v12.0 Astral Barrier Bosses & 50th Grand Finale Ouroboros
  if (enemy.bossPattern === 'treasury_mammon' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.6) {
      enemy.bossPhase = 2;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟황금 탐욕 초월 결계!', 'reaction'));
      return '👑 황금 마공 마몬: "보물고의 금화가 모두 불타올라 결계를 이루리라!" (🌟초월 결계 · 빙결 면역 · 수동 [Tier-5 오리진] 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.28) {
      enemy.bossPhase = 3;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟칠흑 금고 최종 결계!', 'reaction'));
      return '👑 황금 마공 마몬: "내 마지막 왕관까지 걸겠다! 탐욕의 금고를 뚫어 보아라!" (🌟2차 초월 결계 차징!)';
    }
  }

  if (enemy.bossPattern === 'forge_vulcan' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.6) {
      enemy.bossPhase = 2;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.23));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟별불꽃 신단조 초월 결계!', 'reaction'));
      return '🔨 대장신 발칸: "창세의 별불꽃 모루가 그대의 마법을 단련할 것이다!" (🌟초월 결계 · 빙결 면역 · 수동 [Tier-5 오리진] 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.28) {
      enemy.bossPhase = 3;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.23));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟천상 대장간 최종 결계!', 'reaction'));
      return '🔨 대장신 발칸: "완벽한 한 방이 아니면 내 신화 방벽은 결코 부서지지 않는다!" (🌟2차 초월 결계 차징!)';
    }
  }

  if (enemy.bossPattern === 'eternity_ouroboros' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.75) {
      enemy.bossPhase = 2;
      enemy.element = 'fire';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.24));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟영원 화염 · 1차 초월 결계!', 'reaction'));
      return '♾️ 영원 성좌룡 우로보로스: "시작과 끝의 고리가 타오른다! 첫 번째 영원 결계를 열어 보아라!" (🔥불꽃 전환 · 🌟초월 결계 · 수동 [Tier-5 오리진] 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.5) {
      enemy.bossPhase = 3;
      enemy.element = 'ice';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.isAstralCharge = false;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.18));
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'haste', 2);
      floatingTexts.push(nextFloating('enemy', '❄️빙결 전환 · 별바다 가속!', 'reaction'));
      return '♾️ 영원 성좌룡 우로보로스: "별의 바다가 거울처럼 얼어붙으며 시공이 가속한다!" (❄️얼음 전환 · 방벽+신속!)';
    }
    if (enemy.bossPhase === 3 && ratio <= 0.25) {
      enemy.bossPhase = 4;
      enemy.element = 'earth';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.25));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟영원 대지 · 최종 초월 결계!', 'reaction'));
      return '♾️ 영원 성좌룡 우로보로스: "오십 번째 수평선, 창세의 마지막 고리다! 그대의 오리진으로 영원을 증명하라!" (🌿대지 전환 · 🌟최종 초월 결계!)';
    }
  }

  // v13.0 Ch.8 Starsea Finale Astral Barrier Bosses
  if (enemy.bossPattern === 'nebula_castor' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.64) {
      enemy.bossPhase = 2;
      enemy.element = 'ice';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟쌍성 거울 · ❄️빙결 초월 결계!', 'reaction'));
      return '♊ 성령 카스토르: "불꽃의 거울은 닫혔다! 성운 쌍둥이의 빙결 초월 결계여!" (❄️얼음 전환 · 🌟초월 결계 · 수동 [Tier-5 오리진] 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.3) {
      enemy.bossPhase = 3;
      enemy.element = 'fire';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟쌍성 종언 · 🔥화염 초월 결계!', 'reaction'));
      return '♊ 성령 카스토르: "두 별빛이 다시 겹쳐 타오른다! 마지막 성운 결계를 뚫어 보아라!" (🔥불꽃 전환 · 2차 초월 결계!)';
    }
  }

  if (enemy.bossPattern === 'ark_tiamat' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.64) {
      enemy.bossPhase = 2;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.23));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟태초 방주 초월 결계!', 'reaction'));
      return '🐉 태초룡 티아마트: "성좌 방주를 감싸는 태초의 빙하 결계가 깨어난다!" (🌟초월 결계 · 빙결 면역 · 수동 [Tier-5 오리진] 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.3) {
      enemy.bossPhase = 3;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.23));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟태초 해역 최종 결계!', 'reaction'));
      return '🐉 태초룡 티아마트: "방주의 용골이 울부짖는다! 태초 해역의 마지막 결계를 버텨 보아라!" (🌟2차 초월 결계 차징!)';
    }
  }

  if (enemy.bossPattern === 'dawn_lumiere' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.68) {
      enemy.bossPhase = 2;
      enemy.element = 'fire';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.24));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟여명 화염 · 1차 초월 결계!', 'reaction'));
      return '🌅 창세신 루미에르: "영원한 새벽의 첫 번째 불꽃이 하늘을 가른다!" (🔥불꽃 전환 · 🌟초월 결계 · 수동 [Tier-5 오리진] 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.5 && enemy.element === 'fire') {
      enemy.element = 'ice';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.16));
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'haste', 2);
      floatingTexts.push(nextFloating('enemy', '❄️새벽 빙결 전환 · 천상 가속!', 'reaction'));
      return '🌅 창세신 루미에르: "새벽 이슬이 성좌의 수정으로 얼어붙는다!" (❄️얼음 전환 · 방벽+신속!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.32) {
      enemy.bossPhase = 3;
      enemy.element = 'earth';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.24));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟여명 대지 · 최종 초월 결계!', 'reaction'));
      return '🌅 창세신 루미에르: "별바다의 마지막 새벽이 밝는다! 그대의 오리진으로 창세를 이어라!" (🌿대지 전환 · 🌟최종 초월 결계!)';
    }
  }

  // v14.0 Ch.9 Tir na nÓg Finale Astral Barrier Bosses
  if (enemy.bossPattern === 'ogma_chronicler' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.6) {
      enemy.bossPhase = 2;
      enemy.element = 'earth';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.22));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟가을 룬 서고 · 🌿대지 초월 결계!', 'reaction'));
      return '📜 기록관 오그마: "번개의 장은 끝났다! 단풍 룬으로 새긴 대지의 초월 결계를 열어라!" (🌿대지 전환 · 🌟초월 결계 · 수동 [Tier-5 오리진] 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.28) {
      enemy.bossPhase = 3;
      enemy.element = 'lightning';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.23));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟가을 룬 종언 · ⚡뇌격 초월 결계!', 'reaction'));
      return '📜 기록관 오그마: "마지막 룬 문자가 번개로 깨어난다! 오리진으로 최종 장을 기록하라!" (⚡번개 전환 · 2차 초월 결계!)';
    }
  }

  if (enemy.bossPattern === 'cernunnos_root' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.6) {
      enemy.bossPhase = 2;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.23));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟세계수 뿌리 초월 결계!', 'reaction'));
      return '🦌 수호신 케르눈노스: "티르 나 노그의 뿌리가 성좌의 힘을 끌어올린다!" (🌟초월 결계 · 빙결 면역 · 수동 [Tier-5 오리진] 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.28) {
      enemy.bossPhase = 3;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.23));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟세계수 태초 뿌리 최종 결계!', 'reaction'));
      return '🦌 수호신 케르눈노스: "대지의 심장이 울린다! 세계수의 마지막 성역을 뚫어 보아라!" (🌟2차 초월 결계 차징!)';
    }
  }

  if (enemy.bossPattern === 'queen_titania' && enemy.hp > 0) {
    const ratio = enemy.hp / Math.max(1, enemy.maxHp);
    if (enemy.bossPhase === 1 && ratio <= 0.68) {
      enemy.bossPhase = 2;
      enemy.element = 'fire';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.24));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟하계 화염 · 1차 초월 결계!', 'reaction'));
      return '👑 사계절 여왕 티타니아: "봄의 정원은 지나갔다! 한여름 태양의 1차 초월 결계가 피어난다!" (🔥불꽃 전환 · 🌟초월 결계 · 수동 [Tier-5 오리진] 파쇄!)';
    }
    if (enemy.bossPhase === 2 && ratio <= 0.5) {
      enemy.bossPhase = 3;
      enemy.element = 'lightning';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 0;
      enemy.isAstralCharge = false;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.18));
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'haste', 2);
      floatingTexts.push(nextFloating('enemy', '⚡추계 뇌격 전환 · 사계 가속!', 'reaction'));
      return '👑 사계절 여왕 티타니아: "가을 천둥이 왕관 위를 달리며 사계절의 시침이 가속한다!" (⚡번개 전환 · 방벽+신속!)';
    }
    if (enemy.bossPhase === 3 && ratio <= 0.32) {
      enemy.bossPhase = 4;
      enemy.element = 'ice';
      enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
      enemy.chargeTurns = 2;
      enemy.isAstralCharge = true;
      enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.25));
      enemy.statuses = removeStatus(enemy.statuses, 'freeze');
      enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
      floatingTexts.push(nextFloating('enemy', '🌟동계 빙하 · 최종 초월 결계!', 'reaction'));
      return '👑 사계절 여왕 티타니아: "영원한 겨울의 옥좌가 열린다! 그대의 오리진으로 사계절의 정점을 증명하라!" (❄️얼음 전환 · 🌟최종 초월 결계!)';
    }
  }

  return null;
}

export interface BattleStepResult {
  battle: BattleState;
  outcome: 'ongoing' | 'victory' | 'defeat';
  defeatedMonsterId?: string;
  damageBreakdown?: CombatDamageBreakdown;
}

/**
 * MANUAL-ONLY 6th-Job Origin Mythic Skill Activation!
 * - NEVER called inside stepBattle; triggered strictly when the player taps the Origin button.
 * - Launches a 1.9-second (1900ms real-time) World Time-Stop + Full-Screen 2005-Watercolor Origin Domain
 *   (NO character portrait zoom-in card, ZERO screen shake!), shatters boss charge/Astral Barrier, locks enemy in
 *   2-turn Constellation Bind (+20% + astralBindBonusPct dmg taken & stun), and lands 5~6 rhythmic sequential multi-hits!
 */
export function castManualOriginSpell(
  prev: BattleState,
  save: PlayerSaveState,
  precomputedStats?: ComputedHeroStats
): BattleStepResult {
  if (
    !isOriginSystemUnlocked(save) ||
    Boolean(prev.originSequence) ||
    !Number.isFinite(prev.originGauge) ||
    (prev.originGauge ?? 0) < 100 ||
    !Number.isFinite(prev.enemy.hp) ||
    prev.enemy.hp <= 0 ||
    !Number.isFinite(prev.hero.hp) ||
    prev.hero.hp <= 0 ||
    prev.waveTransitionMs > 0
  ) {
    return { battle: sanitizeBattleNumbers(prev), outcome: 'ongoing' };
  }

  const fallbackOriginId = ORIGIN_SPELL_BY_ELEMENT[save.starterElement ?? 'fire'];
  const originId = save.equippedOriginSpell ?? fallbackOriginId;
  const chosen = originId ? SPELL_MAP[originId] : null;
  if (!chosen || !chosen.isOrigin || !isSpellUnlocked(save, chosen.id)) {
    return { battle: sanitizeBattleNumbers(prev), outcome: 'ongoing' };
  }

  const now = Date.now();
  const stats = precomputedStats ?? computeHeroStats(save);
  const constel = computeConstellationBonuses(save.unlockedConstellationNodes);
  const clampedHeroGrade = Math.max(1, Math.min(4, Math.floor(save.grade || 1))) as 1 | 2 | 3 | 4;
  const safeHeroMaxHp = Math.max(1, clampNonNegFinite(stats.maxHp, 1));
  const safeHeroMaxMp = clampNonNegFinite(stats.maxMp, 0);
  const hero = {
    ...prev.hero,
    maxHp: safeHeroMaxHp,
    maxMp: safeHeroMaxMp,
    matk: clampNonNegFinite(stats.matk, 1),
    def: clampNonNegFinite(stats.def, 0),
    spd: Math.max(1, clampNonNegFinite(stats.spd, 1)),
    hp: Math.min(safeHeroMaxHp, clampNonNegFinite(prev.hero.hp, 0)),
    mp: Math.min(safeHeroMaxMp, clampNonNegFinite(prev.hero.mp, 0)),
    atb: Math.min(100, clampNonNegFinite(prev.hero.atb, 0)),
    shield: clampNonNegFinite(prev.hero.shield, 0),
    statuses: [...prev.hero.statuses],
  };
  const safeEnemyMaxHp = Math.max(1, clampNonNegFinite(prev.enemy.maxHp, 1));
  const enemy = {
    ...prev.enemy,
    maxHp: safeEnemyMaxHp,
    hp: Math.min(safeEnemyMaxHp, clampNonNegFinite(prev.enemy.hp, 0)),
    atb: Math.min(100, clampNonNegFinite(prev.enemy.atb, 0)),
    shield: clampNonNegFinite(prev.enemy.shield, 0),
    statuses: [...prev.enemy.statuses],
  };
  let floatingTexts = capFloaters(prev.floatingTexts.filter((f) => now - f.createdAt < 1150));

  const spellLv = save.spellLevels[chosen.id] ?? 1;
  const lvMult = getSpellLevelMultiplier(spellLv);
  const mastery = getSpellMasteryBonuses(spellLv);
  const elemPct = 1 + (stats.elementBonusPct[chosen.element] ?? 0) / 100;

  // 1) Cleanse hero debuffs & apply Origin self-restoration / barrier / ATB acceleration
  if (chosen.cleanseDebuff) {
    const beforeLen = hero.statuses.length;
    hero.statuses = hero.statuses.filter((s) => !NEGATIVE_HERO_DEBUFFS.has(s.id));
    if (hero.statuses.length < beforeLen) {
      floatingTexts = [...floatingTexts, nextFloating('hero', '✨약화 정화!', 'status')];
    }
  }
  if (chosen.originHealPct && chosen.originHealPct > 0) {
    const healMult = constel.healAndLifestealPct > 0 ? 1 + constel.healAndLifestealPct / 100 : 1.0;
    const healAmt = Math.max(20, Math.round(hero.maxHp * chosen.originHealPct * healMult));
    hero.hp = Math.min(hero.maxHp, hero.hp + healAmt);
    floatingTexts = [...floatingTexts, nextFloating('hero', `+${healAmt}`, 'heal')];
  }
  if (chosen.mpRefund && chosen.mpRefund > 0) {
    hero.mp = Math.min(hero.maxMp, hero.mp + chosen.mpRefund);
  }
  if (chosen.bonusShieldRatio) {
    const shAmt = Math.round(hero.matk * chosen.bonusShieldRatio * lvMult * elemPct);
    hero.shield = Math.max(hero.shield, shAmt);
    hero.statuses = addOrRefreshStatus(hero.statuses, 'shield', 3);
    floatingTexts = [...floatingTexts, nextFloating('hero', `절대장벽 +${shAmt}`, 'heal')];
  }
  if (chosen.atbRefund) {
    hero.atb = Math.min(95, hero.atb + chosen.atbRefund);
    floatingTexts = [...floatingTexts, nextFloating('hero', `ATB +${chosen.atbRefund}!`, 'status')];
  }

  // 2) Forced Boss Charge / Ch.5 Astral Barrier Shatter + 2-Turn Constellation Bind
  let brokeCharge = false;
  let shatteredAstralBarrier = false;
  if ((enemy.chargeTurns ?? 0) > 0) {
    shatteredAstralBarrier = Boolean(enemy.isAstralCharge);
    enemy.chargeTurns = 0;
    enemy.isAstralCharge = false;
    enemy.shield = 0;
    enemy.statuses = removeStatus(enemy.statuses, 'shield');
    floatingTexts = [
      ...floatingTexts,
      nextFloating(
        'enemy',
        shatteredAstralBarrier ? '🌟 초월 결계 완전 파쇄!!' : '🌟 차징 강제 붕괴!',
        'reaction'
      ),
    ];
    brokeCharge = true;
  }
  enemy.statuses = addOrRefreshStatus(enemy.statuses, 'astral_bind', 2);
  enemy.statuses = addOrRefreshStatus(enemy.statuses, 'def_down_blue', shatteredAstralBarrier ? 4 : 3);
  floatingTexts = [...floatingTexts, nextFloating('enemy', '🌟성좌 결박!', 'reaction')];

  // 3) Mythic 5~6 Hit Origin Burst Calculation (scales with v5.3 originDamagePct & astralBindBonusPct!)
  const trialId = prev.towerTrial?.id;
  const { mult: baseElemMult, relation: origRelation } = getElementMultiplier(
    chosen.element,
    enemy.element
  );
  const mult =
    baseElemMult *
    (trialId === 'trial_weakness_seal' ? (origRelation === 'advantage' ? 1.25 : 0.85) : 1.0);
  const reaction = checkElementalReaction(chosen.element, enemy.statuses, enemy.maxHp, hero.matk);
  const enemyDef = enemy.def * 0.75; // def_down_blue guaranteed active
  const shockMult = hasStatus(enemy.statuses, 'shock') ? 1.18 : 1.0;
  const chilledMult =
    constel.chilledTargetDmgPct > 0 &&
    (hasStatus(enemy.statuses, 'freeze') || hasStatus(enemy.statuses, 'slow_yellow'))
      ? 1 + constel.chilledTargetDmgPct / 100
      : 1.0;
  const astralBindMult = 1.2 + (stats.astralBindBonusPct ?? 0) / 100;
  const originBonusMult = 1 + (stats.originDamagePct ?? 0) / 100;
  const reactionScale =
    1 + ((stats.reactionBonusPct ?? 0) + (trialId === 'trial_reaction_prism' ? 45 : 0)) / 100;
  const reactionMult = reaction ? 1 + (reaction.mult - 1) * reactionScale : 1.0;
  const bossMult = enemy.isBoss ? 1 + (stats.bossDamagePct ?? 0) / 100 : 1.0;
  const hits = chosen.hits ?? 5;
  const critRate = Math.min(
    0.95,
    0.18 + (chosen.critBonus ?? 0) + (stats.critRateBonus ?? 0) + mastery.critRateBonus
  );
  const baseCritMult =
    1.48 +
    (stats.critDmgBonus ?? 0) +
    mastery.critDmgBonus +
    (trialId === 'trial_chrono_accel' ? 0.25 : 0);
  const originDefPen = Math.min(0.65, mastery.defPen + 0.2);
  const effectiveDef = enemyDef * (1 - originDefPen);
  const perHitDef = (effectiveDef * 0.42) / hits;

  // Build rhythmic 5~6 sequential hit packets across the 1.9-second (1900ms real-time) domain window!
  const earlyWeight = 0.93;
  const finisherWeight = 1 + (1 - earlyWeight) * (hits - 1);
  const astralShatterFirstBonus = shatteredAstralBarrier ? Math.round(enemy.maxHp * 0.06) : 0;
  const astralShatterFinisherBonus = shatteredAstralBarrier ? Math.round(enemy.maxHp * 0.06) : 0;
  const bonusFinisherFlat =
    astralShatterFinisherBonus +
    (chosen.burnBonusBurst && hasStatus(enemy.statuses, 'burn')
      ? Math.round(hero.matk * chosen.burnBonusBurst * lvMult * elemPct)
      : 0) +
    (reaction?.extraDmg ? Math.round(reaction.extraDmg * reactionScale) : 0);

  const hitTimestamps =
    hits >= 6 ? [0, 260, 520, 780, 1040, 1340] : [0, 320, 640, 960, 1340];

  const packets: OriginHitPacket[] = [];
  for (let h = 0; h < hits; h += 1) {
    const isFinisher = h === hits - 1;
    const weight = isFinisher ? finisherWeight : earlyWeight;
    const isCrit = Math.random() < critRate;
    const critMult = isCrit ? baseCritMult : 1.0;
    const raw =
      hero.matk *
      chosen.basePower *
      weight *
      lvMult *
      elemPct *
      mult *
      shockMult *
      chilledMult *
      astralBindMult *
      originBonusMult *
      reactionMult *
      bossMult *
      critMult;
    const hitDmg =
      Math.max(12, Math.round(raw - perHitDef)) +
      (h === 0 ? astralShatterFirstBonus : 0) +
      (isFinisher ? bonusFinisherFlat : 0);
    packets.push({
      triggerElapsedMs: hitTimestamps[h] ?? h * 280,
      damage: hitDmg,
      isCrit,
      isFinisher,
      applied: h === 0, // Hit #1 lands immediately at 0ms on tap!
    });
  }

  if (reaction) {
    floatingTexts = [...floatingTexts, nextFloating('enemy', reaction.label, 'reaction')];
    if (reaction.consumeStatus) {
      enemy.statuses = removeStatus(enemy.statuses, reaction.consumeStatus);
    }
    if (reaction.appliedStatus) {
      enemy.statuses = addOrRefreshStatus(
        enemy.statuses,
        reaction.appliedStatus.id,
        reaction.appliedStatus.turns
      );
    }
  }

  if (chosen.statusEffect) {
    tryApplyEnemyStatus(enemy, chosen.statusEffect.id, chosen.statusEffect.turns, floatingTexts);
  }
  if (chosen.secondaryStatusEffect) {
    tryApplyEnemyStatus(
      enemy,
      chosen.secondaryStatusEffect.id,
      chosen.secondaryStatusEffect.turns,
      floatingTexts
    );
  }

  // Apply Hit #1 immediately at t = 0ms so thumb tap feels razor-responsive!
  const firstHit = packets[0];
  applyDamageToEnemy(enemy, firstHit.damage);
  const phaseMsg = checkRavenPhase2(enemy, floatingTexts, true);

  floatingTexts = [
    ...floatingTexts,
    nextFloating(
      'enemy',
      firstHit.isCrit
        ? `💥1타 ${formatCombatNumber(firstHit.damage)}!`
        : `🌟1타 ${formatCombatNumber(firstHit.damage)}`,
      'origin_hit',
      0
    ),
  ];

  const activeVfx = makeVfx(
    chosen.element,
    'hero',
    'enemy',
    elementAttackVfxStyle(chosen.element),
    spellLv,
    chosen.name,
    5,
    {
      spellId: chosen.id,
      hits,
      isCrit: firstHit.isCrit,
      originHitIndex: 1,
      originTotalHits: hits,
      isOriginFinisher: false,
      heroGrade: clampedHeroGrade,
      bonusProjectiles: constel.bonusProjectiles[chosen.element] ?? 0,
    }
  );

  const lastActionText = shatteredAstralBarrier
    ? `🌟 [${chosen.name} Lv.${spellLv}] 성좌 초월 결계 완전 파쇄 & 고유 성역 전개! (1/${hits}타 ${firstHit.damage})`
    : brokeCharge
      ? `🌟 [${chosen.name} Lv.${spellLv}] 차징 강제 붕괴 & 고유 성역 전개! (1/${hits}타 ${firstHit.damage})`
      : phaseMsg
        ? phaseMsg
        : `🌟 [${chosen.name} Lv.${spellLv}] 성좌 고유 영역 전개! (1/${hits}타 ${firstHit.damage})`;

  const nowOrigin = Date.now();
  const prevStrikerVfxLifetime = 1020;
  const preservedStrikerVfx =
    prev.strikerActiveVfx && nowOrigin - prev.strikerActiveVfx.createdAt < prevStrikerVfxLifetime
      ? prev.strikerActiveVfx
      : null;
  const prevEnemyTier = prev.enemyActiveVfx?.spellTier ?? 1;
  const prevEnemyVfxLifetime = prevEnemyTier >= 3 ? 980 : prevEnemyTier === 2 ? 860 : 680;
  const preservedEnemyVfx =
    prev.enemyActiveVfx && nowOrigin - prev.enemyActiveVfx.createdAt < prevEnemyVfxLifetime
      ? prev.enemyActiveVfx
      : null;

  const nextBattle: BattleState = {
    ...prev,
    hero,
    enemy,
    originGauge: 0,
    originLockoutMs: 16000, // 16s game-time (8s at 2x) astral stabilization before recharging
    originSequence: {
      spellId: chosen.id,
      spellName: chosen.name,
      spellLevel: spellLv,
      element: chosen.element,
      elapsedRealMs: 0,
      durationRealMs: 1900,
      hits: packets,
    },
    lastActionText,
    activeVfx,
    strikerActiveVfx: preservedStrikerVfx,
    enemyActiveVfx: preservedEnemyVfx,
    heroAnim: 'cast',
    enemyAnim: 'hit',
    floatingTexts: capFloaters(floatingTexts),
  };

  // Victory settles cleanly at the 1.9s finale so all 5~6 sequential hits play through uninterrupted!
  const firstHitDmg = clampNonNegFinite(Math.round(firstHit.damage), 0);
  const firstReactDmg =
    reaction && reactionMult > 1
      ? Math.max(0, Math.min(firstHitDmg, Math.round(firstHitDmg * (1 - 1 / reactionMult))))
      : 0;
  return {
    battle: sanitizeBattleNumbers(nextBattle),
    outcome: 'ongoing',
    damageBreakdown: {
      heroSpell: Math.max(0, firstHitDmg - firstReactDmg),
      reaction: firstReactDmg,
      pet: 0,
      striker: 0,
    },
  };
}

export function stepBattle(
  prev: BattleState,
  save: PlayerSaveState,
  dtMs: number,
  precomputedStats?: ComputedHeroStats
): BattleStepResult {
  const now = Date.now();
  const safeDt = Number.isFinite(dtMs) ? Math.max(0, Math.min(1000, dtMs)) : 0;
  const safeSpeed = save.battleSpeed === 2 ? 2 : save.battleSpeed === 1.5 ? 1.5 : 1;
  const speedDt = safeDt * safeSpeed;

  // Keep recent floating texts (1.55s during Origin multi-hit cascade, 1.15s otherwise)
  const tier = prev.activeVfx?.spellTier ?? 1;
  const vfxLifetime =
    tier >= 5 ? 1900 : tier >= 4 ? 1080 : tier >= 3 ? 960 : tier >= 2 ? 860 : 780;
  const strikerVfxLifetime = 1020;
  const enemyVfxTier = prev.enemyActiveVfx?.spellTier ?? 1;
  const enemyVfxLifetime = enemyVfxTier >= 3 ? 980 : enemyVfxTier === 2 ? 860 : 680;
  const floaterLifetime = prev.originSequence ? 1550 : 1150;
  let floatingTexts = prev.floatingTexts.filter((f) => now - f.createdAt < floaterLifetime);
  if (floatingTexts.length > MAX_FLOATING_TEXTS) {
    floatingTexts = floatingTexts.slice(-MAX_FLOATING_TEXTS);
  }
  let activeVfx =
    prev.activeVfx && now - prev.activeVfx.createdAt < vfxLifetime ? prev.activeVfx : null;
  let strikerActiveVfx: BattleVfx | null =
    prev.strikerActiveVfx && now - prev.strikerActiveVfx.createdAt < strikerVfxLifetime
      ? prev.strikerActiveVfx
      : null;
  let enemyActiveVfx =
    prev.enemyActiveVfx && now - prev.enemyActiveVfx.createdAt < enemyVfxLifetime
      ? prev.enemyActiveVfx
      : null;
  let allySpawnedVfxThisTick = false;

  const originLockoutMs = Math.max(0, (prev.originLockoutMs ?? 0) - speedDt);
  const constel = computeConstellationBonuses(save.unlockedConstellationNodes);
  const clampedHeroGrade = Math.max(1, Math.min(4, Math.floor(save.grade || 1))) as 1 | 2 | 3 | 4;

  // 0) 1.9-SECOND REAL-TIME 6TH-JOB ORIGIN WORLD TIME-STOP & SEQUENTIAL MULTI-HIT EXECUTION!
  if (prev.originSequence) {
    const seq = prev.originSequence;
    const nextElapsed = clampNonNegFinite(seq.elapsedRealMs, 0) + safeDt;
    const safeSeqEnemyMaxHp = Math.max(1, clampNonNegFinite(prev.enemy.maxHp, 1));
    const enemy = {
      ...prev.enemy,
      maxHp: safeSeqEnemyMaxHp,
      hp: Math.min(safeSeqEnemyMaxHp, clampNonNegFinite(prev.enemy.hp, 0)),
      atb: Math.min(100, clampNonNegFinite(prev.enemy.atb, 0)),
      shield: clampNonNegFinite(prev.enemy.shield, 0),
      statuses: [...prev.enemy.statuses],
    };
    const nextHits = seq.hits.map((h) => ({ ...h }));
    let lastActionText = prev.lastActionText;
    let firedThisTick = false;
    let originTickDmg = 0;

    for (let idx = 0; idx < nextHits.length; idx += 1) {
      const pkt = nextHits[idx];
      if (!pkt.applied && nextElapsed >= pkt.triggerElapsedMs) {
        pkt.applied = true;
        firedThisTick = true;
        applyDamageToEnemy(enemy, pkt.damage);
        originTickDmg += clampNonNegFinite(Math.round(pkt.damage), 0);
        const phaseMsg = checkRavenPhase2(enemy, floatingTexts, true);

        const fmtPkt = formatCombatNumber(pkt.damage);
        const label = pkt.isFinisher
          ? pkt.isCrit
            ? `💥피니시 ${fmtPkt}!!`
            : `🌟피니시 ${fmtPkt}!`
          : pkt.isCrit
            ? `💥${idx + 1}타 ${fmtPkt}!`
            : `🌟${idx + 1}타 ${fmtPkt}`;

        floatingTexts = [
          ...floatingTexts,
          nextFloating('enemy', label, pkt.isFinisher ? 'origin_finisher' : 'origin_hit', idx),
        ];

        allySpawnedVfxThisTick = true;
        activeVfx = makeVfx(
          seq.element,
          'hero',
          'enemy',
          elementAttackVfxStyle(seq.element),
          seq.spellLevel,
          seq.spellName,
          5,
          {
            spellId: seq.spellId,
            hits: nextHits.length,
            isCrit: pkt.isCrit,
            originHitIndex: idx + 1,
            originTotalHits: nextHits.length,
            isOriginFinisher: pkt.isFinisher,
            heroGrade: clampedHeroGrade,
            bonusProjectiles: constel.bonusProjectiles[seq.element] ?? 0,
          }
        );

        const cumDamage = nextHits
          .filter((h) => h.applied)
          .reduce((acc, h) => acc + h.damage, 0);
        lastActionText = phaseMsg
          ? phaseMsg
          : pkt.isFinisher
            ? `🌟 [${seq.spellName} Lv.${seq.spellLevel}] 최종 ${nextHits.length}타 피니시! (총 ${cumDamage} 신화 피해!)`
            : `🌟 [${seq.spellName} Lv.${seq.spellLevel}] ${idx + 1}/${nextHits.length}연타 폭격! (누적 ${cumDamage})`;
      }
    }

    const originBreakdown =
      originTickDmg > 0
        ? { heroSpell: originTickDmg, reaction: 0, pet: 0, striker: 0 }
        : undefined;

    if (nextElapsed >= seq.durationRealMs) {
      const totalDealt = nextHits.reduce((acc, h) => acc + h.damage, 0);
      if (enemy.hp <= 0) {
        return {
          battle: sanitizeBattleNumbers({
            ...prev,
            enemy,
            originLockoutMs,
            originSequence: undefined,
            lastActionText: `🌟 [${seq.spellName} Lv.${seq.spellLevel}] ${nextHits.length}연타 총 ${totalDealt} 신화 피해! ${enemy.name} 완벽 격파!`,
            activeVfx,
            strikerActiveVfx,
            enemyActiveVfx,
            heroAnim: 'idle',
            enemyAnim: 'defeated',
            petAnim: 'idle',
            subPetAnim: 'idle',
            floatingTexts: capFloaters(floatingTexts),
            waveTransitionMs: 650,
          }),
          outcome: 'victory',
          defeatedMonsterId: enemy.monsterId,
          ...(originBreakdown ? { damageBreakdown: originBreakdown } : {}),
        };
      }
      const postOriginPhaseMsg = checkRavenPhase2(enemy, floatingTexts, false);
      return {
        battle: sanitizeBattleNumbers({
          ...prev,
          enemy,
          originLockoutMs,
          originSequence: undefined,
          lastActionText:
            postOriginPhaseMsg ??
            `🌟 [${seq.spellName} Lv.${seq.spellLevel}] ${nextHits.length}연타 총 ${formatCombatNumber(totalDealt)} 신화 피해 & 성좌 결박 완료!`,
          activeVfx,
          strikerActiveVfx,
          enemyActiveVfx,
          heroAnim: 'idle',
          enemyAnim: 'idle',
          petAnim: 'idle',
          subPetAnim: 'idle',
          floatingTexts: capFloaters(floatingTexts),
        }),
        outcome: 'ongoing',
        ...(originBreakdown ? { damageBreakdown: originBreakdown } : {}),
      };
    }

    const allHitsDone = nextHits.every((h) => h.applied);
    return {
      battle: sanitizeBattleNumbers({
        ...prev,
        enemy,
        originLockoutMs,
        originSequence: {
          ...seq,
          elapsedRealMs: nextElapsed,
          hits: nextHits,
        },
        lastActionText,
        activeVfx,
        strikerActiveVfx,
        enemyActiveVfx,
        heroAnim: 'cast',
        enemyAnim: enemy.hp <= 0 && allHitsDone ? 'defeated' : firedThisTick ? 'hit' : 'idle',
        petAnim: 'idle',
        subPetAnim: 'idle',
        floatingTexts: capFloaters(floatingTexts),
      }),
      outcome: 'ongoing',
      ...(originBreakdown ? { damageBreakdown: originBreakdown } : {}),
    };
  }

  // Brief wave transition pause after enemy defeat
  if (prev.waveTransitionMs > 0) {
    const left = Math.max(0, prev.waveTransitionMs - speedDt);
    return {
      battle: sanitizeBattleNumbers({
        ...prev,
        originLockoutMs,
        floatingTexts: capFloaters(floatingTexts),
        activeVfx,
        strikerActiveVfx,
        enemyActiveVfx,
        waveTransitionMs: left,
        heroAnim: 'idle',
        petAnim: 'idle',
        subPetAnim: 'idle',
      }),
      outcome: 'ongoing',
    };
  }

  const originUnlocked = isOriginSystemUnlocked(save);
  let originGauge = originUnlocked ? Math.min(100, clampNonNegFinite(prev.originGauge ?? 0, 0)) : 0;

  const stats = precomputedStats ?? computeHeroStats(save);
  const safeHeroMaxHp = Math.max(1, clampNonNegFinite(stats.maxHp, 1));
  const safeHeroMaxMp = clampNonNegFinite(stats.maxMp, 0);
  const hero = {
    ...prev.hero,
    maxHp: safeHeroMaxHp,
    maxMp: safeHeroMaxMp,
    matk: clampNonNegFinite(stats.matk, 1),
    def: clampNonNegFinite(stats.def, 0),
    spd: Math.max(1, clampNonNegFinite(stats.spd, 1)),
    hp: Math.min(safeHeroMaxHp, clampNonNegFinite(prev.hero.hp, 0)),
    mp: Math.min(safeHeroMaxMp, clampNonNegFinite(prev.hero.mp, 0)),
    atb: Math.min(100, clampNonNegFinite(prev.hero.atb, 0)),
    shield: clampNonNegFinite(prev.hero.shield, 0),
    statuses: [...prev.hero.statuses],
  };
  const safeEnemyMaxHp = Math.max(1, clampNonNegFinite(prev.enemy.maxHp, 1));
  const enemy = {
    ...prev.enemy,
    maxHp: safeEnemyMaxHp,
    hp: Math.min(safeEnemyMaxHp, clampNonNegFinite(prev.enemy.hp, 0)),
    atb: Math.min(100, clampNonNegFinite(prev.enemy.atb, 0)),
    shield: clampNonNegFinite(prev.enemy.shield, 0),
    statuses: [...prev.enemy.statuses],
  };
  const pet = prev.pet ? { ...prev.pet } : null;
  const subPet = prev.subPet ? { ...prev.subPet } : null;
  const cooldowns = { ...prev.spellCooldowns };
  const activeStrikerId = prev.activeStrikerId ?? null;
  let strikerCooldownTurns = prev.strikerCooldownTurns ?? (activeStrikerId ? 3 : 0);

  let lastActionText = prev.lastActionText;
  let heroAnim: BattleState['heroAnim'] = 'idle';
  let enemyAnim: BattleState['enemyAnim'] = 'idle';
  let petAnim: BattleState['petAnim'] = 'idle';
  let subPetAnim: BattleState['subPetAnim'] = 'idle';
  const damageBreakdown: CombatDamageBreakdown = {
    heroSpell: 0,
    reaction: 0,
    pet: 0,
    striker: 0,
  };
  const recordDamage = (key: keyof CombatDamageBreakdown, amount: number) => {
    if (Number.isFinite(amount) && amount > 0) {
      damageBreakdown[key] += Math.round(amount);
    }
  };
  const exportBreakdown = (): { damageBreakdown?: CombatDamageBreakdown } =>
    damageBreakdown.heroSpell +
      damageBreakdown.reaction +
      damageBreakdown.pet +
      damageBreakdown.striker >
    0
      ? { damageBreakdown }
      : {};

  const gainOriginGauge = (baseGain: number) => {
    if (!originUnlocked || originLockoutMs > 0 || originGauge >= 100) return;
    const bossResonance = enemy.isBoss ? 1.35 : 1.0;
    const chargeAccel = 1 + (stats.originChargeBonusPct ?? 0) / 100;
    originGauge = Math.min(
      100,
      Math.round((originGauge + baseGain * bossResonance * chargeAccel) * 100) / 100
    );
  };

  const activeAstralBindMult = () =>
    hasStatus(enemy.statuses, 'astral_bind')
      ? 1.2 + (stats.astralBindBonusPct ?? 0) / 100
      : 1.0;

  const trialId = prev.towerTrial?.id;
  const trialAtbMult = trialId === 'trial_chrono_accel' ? 1.18 : 1.0;

  // Advance ATB gauges (with smooth >115 SPD soft-cap & per-tick cadence guard for crisp 2x playback)
  const heroSpdMod =
    (hasStatus(hero.statuses, 'haste') ? 1.25 : 1) *
    (hasStatus(hero.statuses, 'slow_yellow') ? 0.75 : 1) *
    trialAtbMult;
  const enemySpdMod =
    (hasStatus(enemy.statuses, 'haste') ? 1.2 : 1) *
    (hasStatus(enemy.statuses, 'slow_yellow') ? 0.72 : 1) *
    trialAtbMult;

  const effHeroSpd = computeEffectiveCombatSpd(hero.spd);
  const effEnemySpd = computeEffectiveCombatSpd(enemy.spd);
  const dtCapScale = Math.max(0.1, safeDt / 100);
  hero.atb = Math.min(
    100,
    hero.atb + Math.min(45 * dtCapScale, (effHeroSpd * heroSpdMod * speedDt) / 520)
  );
  if (pet) {
    const petSpd = Math.max(17, effHeroSpd * 0.44);
    pet.atb = Math.min(100, pet.atb + Math.min(34 * dtCapScale, (petSpd * speedDt) / 520));
  }
  if (subPet) {
    const subPetSpd = Math.max(13.5, effHeroSpd * 0.35);
    subPet.atb = Math.min(100, subPet.atb + Math.min(28 * dtCapScale, (subPetSpd * speedDt) / 520));
  }
  enemy.atb = Math.min(
    100,
    enemy.atb + Math.min(42 * dtCapScale, (effEnemySpd * enemySpdMod * speedDt) / 560)
  );

  // 1) HERO TURN
  if (hero.atb >= 100) {
    hero.atb = 0;
    for (const k of Object.keys(cooldowns)) {
      if (cooldowns[k] > 0) cooldowns[k] -= 1;
    }
    const mpRegen =
      Math.max(5, Math.round(hero.maxMp * 0.045)) +
      (stats.mpRegenPerTurn ?? 0) +
      (trialId === 'trial_mana_squall' ? 8 : 0);
    hero.mp = Math.min(hero.maxMp, hero.mp + mpRegen);

    // Snapshot offensive debuffs active for this hero turn before turn-start tick decrements durations
    const heroAtkDown = hasStatus(hero.statuses, 'atk_down_red');
    const heroBlinded = hasStatus(hero.statuses, 'blind_black');

    const { nextList, dotDamage, frozen } = tickStatusesOnTurnStart(
      hero.statuses,
      hero.maxHp
    );
    hero.statuses = nextList;
    if (dotDamage > 0) {
      hero.hp = Math.max(1, hero.hp - dotDamage);
      floatingTexts = [...floatingTexts, nextFloating('hero', `-${formatCombatNumber(dotDamage)}`, 'damage')];
    }

    if (frozen) {
      lastActionText = '❄️ 빙결 상태로 행동이 잠시 멈췄습니다!';
      floatingTexts = [...floatingTexts, nextFloating('hero', '빙결!', 'status')];
    } else {
      const chosen = chooseAutoSpell(save, { ...prev, hero, enemy, spellCooldowns: cooldowns });
      heroAnim = 'cast';

      // Hero attack debuff modifiers (atk_down_red -20%, blind_black -10% & 22% glancing blow 0.55x)
      const heroAtkMod = (heroAtkDown ? 0.8 : 1.0) * (heroBlinded ? 0.9 : 1.0);

      if (chosen) {
        hero.mp = Math.max(0, hero.mp - getEffectiveSpellMpCost(chosen, trialId));
        if (chosen.mpRefund && chosen.mpRefund > 0) {
          hero.mp = Math.min(hero.maxMp, hero.mp + chosen.mpRefund);
        }
        if (chosen.cooldownTurns > 0) {
          cooldowns[chosen.id] = chosen.cooldownTurns;
        }
        const spellLv = save.spellLevels[chosen.id] ?? 1;
        const spellTier = chosen.tier ?? 1;
        const lvMult = getSpellLevelMultiplier(spellLv);
        const mastery = getSpellMasteryBonuses(spellLv);
        const elemPct = 1 + (stats.elementBonusPct[chosen.element] ?? 0) / 100;

        gainOriginGauge(
          spellTier >= 4 ? 2.2 : spellTier === 3 ? 1.85 : spellTier === 2 ? 1.5 : 1.2
        );

        if (chosen.cleanseDebuff) {
          const beforeLen = hero.statuses.length;
          hero.statuses = hero.statuses.filter((s) => !NEGATIVE_HERO_DEBUFFS.has(s.id));
          if (hero.statuses.length < beforeLen) {
            floatingTexts = [...floatingTexts, nextFloating('hero', '✨정화!', 'status')];
          }
        }

        if (chosen.kind === 'heal') {
          const healMult =
            constel.healAndLifestealPct > 0 ? 1 + constel.healAndLifestealPct / 100 : 1.0;
          const healAmt = Math.round(
            hero.matk * chosen.basePower * lvMult * mastery.healShieldMult * elemPct * healMult
          );
          hero.hp = Math.min(hero.maxHp, hero.hp + healAmt);
          allySpawnedVfxThisTick = true;
          activeVfx = makeVfx(
            chosen.element,
            'hero',
            'hero',
            'heal_aura',
            spellLv,
            chosen.name,
            spellTier,
            {
              spellId: chosen.id,
              heroGrade: clampedHeroGrade,
              bonusProjectiles: constel.bonusProjectiles[chosen.element] ?? 0,
            }
          );
          lastActionText = `🌿 [${chosen.name} Lv.${spellLv}] HP +${healAmt} 회복!`;
          floatingTexts = [...floatingTexts, nextFloating('hero', `+${formatCombatNumber(healAmt)}`, 'heal')];
        } else if (chosen.kind === 'shield') {
          const shieldAmt = Math.round(
            hero.matk * chosen.basePower * lvMult * mastery.healShieldMult * elemPct
          );
          hero.shield = Math.max(hero.shield, shieldAmt);
          hero.statuses = addOrRefreshStatus(hero.statuses, 'shield', 3);
          allySpawnedVfxThisTick = true;
          activeVfx = makeVfx(
            chosen.element,
            'hero',
            'hero',
            'shield_aura',
            spellLv,
            chosen.name,
            spellTier,
            {
              spellId: chosen.id,
              heroGrade: clampedHeroGrade,
              bonusProjectiles: constel.bonusProjectiles[chosen.element] ?? 0,
            }
          );
          lastActionText = `🛡️ [${chosen.name} Lv.${spellLv}] 보호막 ${shieldAmt} 전개!`;
          floatingTexts = [...floatingTexts, nextFloating('hero', `🛡️+${formatCombatNumber(shieldAmt)}`, 'heal')];
        } else if (chosen.kind === 'buff') {
          const buffTurns = 4 + mastery.buffBonusTurns;
          hero.statuses = addOrRefreshStatus(hero.statuses, 'haste', buffTurns);
          if (spellLv >= 2) {
            const windShield = Math.round(hero.matk * 0.35 * lvMult * elemPct);
            hero.shield = Math.max(hero.shield, windShield);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'shield', 2);
          }
          allySpawnedVfxThisTick = true;
          activeVfx = makeVfx(
            chosen.element,
            'hero',
            'hero',
            'buff_aura',
            spellLv,
            chosen.name,
            spellTier,
            {
              spellId: chosen.id,
              heroGrade: clampedHeroGrade,
              bonusProjectiles: constel.bonusProjectiles[chosen.element] ?? 0,
            }
          );
          lastActionText = `⚡ [${chosen.name} Lv.${spellLv}] 행동 속도 25% 가속 (${buffTurns}턴)!`;
          floatingTexts = [...floatingTexts, nextFloating('hero', '신속 UP!', 'status')];
        } else {
          const { mult: baseElemMult, relation } = getElementMultiplier(
            chosen.element,
            enemy.element
          );
          const trialWeaknessMult =
            trialId === 'trial_weakness_seal' ? (relation === 'advantage' ? 1.25 : 0.85) : 1.0;
          const trialSpellMult = trialId === 'trial_mana_squall' ? 1.22 : 1.0;
          const mult = baseElemMult * trialWeaknessMult * trialSpellMult;
          const reaction = checkElementalReaction(chosen.element, enemy.statuses, enemy.maxHp, hero.matk);
          const enemyDef = hasStatus(enemy.statuses, 'def_down_blue')
            ? enemy.def * 0.75
            : enemy.def;
          const shockMult = hasStatus(enemy.statuses, 'shock') ? 1.18 : 1.0;
          const chilledMult =
            constel.chilledTargetDmgPct > 0 &&
            (hasStatus(enemy.statuses, 'freeze') || hasStatus(enemy.statuses, 'slow_yellow'))
              ? 1 + constel.chilledTargetDmgPct / 100
              : 1.0;
          const astralBindMult = activeAstralBindMult();
          const reactionScale =
            1 +
            ((stats.reactionBonusPct ?? 0) + (trialId === 'trial_reaction_prism' ? 45 : 0)) / 100;
          const reactionMult = reaction ? 1 + (reaction.mult - 1) * reactionScale : 1.0;
          const bossMult = enemy.isBoss ? 1 + (stats.bossDamagePct ?? 0) / 100 : 1.0;
          const hits = chosen.hits ?? 1;
          const critRate = Math.min(
            0.85,
            0.14 + (chosen.critBonus ?? 0) + (stats.critRateBonus ?? 0) + mastery.critRateBonus
          );
          const baseCritMult =
            1.42 +
            (stats.critDmgBonus ?? 0) +
            mastery.critDmgBonus +
            (trialId === 'trial_chrono_accel' ? 0.25 : 0);
          const heroGlanced = heroBlinded && Math.random() < 0.22;
          const glanceMult = heroGlanced ? 0.55 : 1.0;
          const effectiveDef = enemyDef * (1 - mastery.defPen);
          const perHitDef = (effectiveDef * 0.48) / hits;

          let totalDmg = 0;
          let reactionShare = 0;
          let anyCrit = false;
          for (let h = 0; h < hits; h += 1) {
            const isCrit = !heroGlanced && Math.random() < critRate;
            if (isCrit) anyCrit = true;
            const critMult = isCrit ? baseCritMult : 1.0;
            const raw =
              hero.matk *
              chosen.basePower *
              lvMult *
              elemPct *
              mult *
              shockMult *
              chilledMult *
              astralBindMult *
              reactionMult *
              bossMult *
              heroAtkMod *
              glanceMult *
              critMult;
            const hitDmg = Math.max(6, Math.round(raw - perHitDef));
            totalDmg += hitDmg;
            if (reaction && reactionMult > 1) {
              const noReactHit = Math.max(0, Math.round(raw / reactionMult - perHitDef));
              reactionShare += Math.max(0, hitDmg - Math.min(hitDmg, noReactHit));
            }
          }
          if (chosen.burnBonusBurst && hasStatus(enemy.statuses, 'burn')) {
            totalDmg += Math.round(hero.matk * chosen.burnBonusBurst * lvMult * elemPct);
          }
          if (reaction?.extraDmg) {
            const extraReactDmg = Math.round(reaction.extraDmg * reactionScale);
            totalDmg += extraReactDmg;
            reactionShare += extraReactDmg;
          }
          if (enemy.isAstralCharge && (enemy.chargeTurns ?? 0) > 0) {
            totalDmg = Math.max(6, Math.round(totalDmg * 0.18));
            reactionShare = Math.min(totalDmg, Math.round(reactionShare * 0.18));
            gainOriginGauge(6.5);
          }
          reactionShare = Math.max(0, Math.min(totalDmg, reactionShare));
          recordDamage('heroSpell', totalDmg - reactionShare);
          recordDamage('reaction', reactionShare);

          applyDamageToEnemy(enemy, totalDmg);
          const triggerAstralMeteor =
            constel.hasAstralMeteorKeystone &&
            totalDmg > 0 &&
            (anyCrit || Boolean(reaction?.label));
          let meteorDmg = 0;
          if (triggerAstralMeteor) {
            meteorDmg = Math.max(1, Math.round(totalDmg * 0.18));
            applyDamageToEnemy(enemy, meteorDmg);
            recordDamage('heroSpell', meteorDmg);
          }
          enemyAnim = enemy.hp <= 0 ? 'defeated' : 'hit';
          allySpawnedVfxThisTick = true;
          activeVfx = makeVfx(
            chosen.element,
            'hero',
            'enemy',
            elementAttackVfxStyle(chosen.element),
            spellLv,
            chosen.name,
            spellTier,
            {
              spellId: chosen.id,
              hits,
              isCrit: anyCrit,
              reactionLabel: reaction?.label,
              heroGrade: clampedHeroGrade,
              bonusProjectiles: constel.bonusProjectiles[chosen.element] ?? 0,
              ...(triggerAstralMeteor ? { astralMeteorFollowup: true } : {}),
            }
          );

          if (triggerAstralMeteor) {
            floatingTexts = [...floatingTexts, nextFloating('enemy', '☄️성좌 유성!', 'reaction')];
          }

          if (heroGlanced) {
            floatingTexts = [...floatingTexts, nextFloating('enemy', '빗맞음!', 'disadvantage')];
          }

          // Apply reaction side effects (+ bonus Origin gauge charge!)
          if (reaction) {
            gainOriginGauge(1.0);
            floatingTexts = [...floatingTexts, nextFloating('enemy', reaction.label, 'reaction')];
            if (reaction.consumeStatus) {
              enemy.statuses = removeStatus(enemy.statuses, reaction.consumeStatus);
            }
            if (reaction.appliedStatus && enemy.hp > 0) {
              enemy.statuses = addOrRefreshStatus(
                enemy.statuses,
                reaction.appliedStatus.id,
                reaction.appliedStatus.turns
              );
            }
            if (reaction.heroAtbGain) {
              hero.atb = Math.min(100, hero.atb + reaction.heroAtbGain);
              floatingTexts = [...floatingTexts, nextFloating('hero', 'ATB +22!', 'status')];
            }
          }

          // Tier-2/Tier-4 lifesteal, bonus shield & ATB refund effects
          if (chosen.lifestealRatio && totalDmg > 0) {
            const healMult =
              constel.healAndLifestealPct > 0 ? 1 + constel.healAndLifestealPct / 100 : 1.0;
            const drained = Math.max(6, Math.round(totalDmg * chosen.lifestealRatio * healMult));
            hero.hp = Math.min(hero.maxHp, hero.hp + drained);
            floatingTexts = [...floatingTexts, nextFloating('hero', `+${formatCombatNumber(drained)}`, 'heal')];
          }
          if (chosen.bonusShieldRatio) {
            const bonusShield = Math.round(hero.matk * chosen.bonusShieldRatio * lvMult);
            hero.shield = Math.max(hero.shield, bonusShield);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'shield', 2);
            floatingTexts = [...floatingTexts, nextFloating('hero', `🛡️+${formatCombatNumber(bonusShield)}`, 'heal')];
          }
          if (chosen.atbRefund) {
            hero.atb = Math.min(95, hero.atb + chosen.atbRefund);
            floatingTexts = [...floatingTexts, nextFloating('hero', `ATB +${chosen.atbRefund}!`, 'status')];
          }

          const hitTag = hits > 1 ? ` ${hits}연타` : '';
          const relTag =
            relation === 'advantage'
              ? ' 상성유리!'
              : relation === 'disadvantage'
                ? ' 상성불리'
                : '';
          const reactTag = reaction ? ` ${reaction.label}` : '';
          const meteorTag = triggerAstralMeteor
            ? ` ☄️성좌유성(+${formatCombatNumber(meteorDmg)})`
            : '';
          const glanceTag = heroGlanced ? ' (빗맞음!)' : '';
          const fmtTotal = formatCombatNumber(totalDmg);
          lastActionText = `${ELEMENTS[chosen.element].emoji} [${chosen.name} Lv.${spellLv}]${hitTag} ${fmtTotal} 피해!${relTag}${reactTag}${meteorTag}${glanceTag}`;
          floatingTexts = [
            ...floatingTexts,
            nextFloating(
              'enemy',
              anyCrit ? `💥 ${fmtTotal}!` : relation === 'advantage' ? `✦ ${fmtTotal}` : fmtTotal,
              anyCrit
                ? 'crit'
                : relation === 'advantage'
                  ? 'advantage'
                  : relation === 'disadvantage'
                    ? 'disadvantage'
                    : 'damage'
            ),
          ];

          const chanceBonus =
            (relation === 'advantage' ? 0.15 : 0) +
            mastery.statusChanceBonus +
            (trialId === 'trial_reaction_prism' ? 0.15 : 0);
          if (chosen.statusEffect && enemy.hp > 0) {
            if (Math.random() < Math.min(1, chosen.statusEffect.chance + chanceBonus)) {
              const { cancelledCharge, resistedAstralFreeze } = tryApplyEnemyStatus(
                enemy,
                chosen.statusEffect.id,
                chosen.statusEffect.turns,
                floatingTexts
              );
              if (cancelledCharge) {
                lastActionText = `❄️ 빙결로 [${enemy.name}]의 과부하 차징을 캔슬하고 방어력을 무너뜨렸습니다!`;
              } else if (resistedAstralFreeze) {
                lastActionText = `🌟 [${enemy.name}]의 성좌 초월 결계가 빙결을 튕겨냈습니다! ([🌟 Tier-5 오리진] 수동 발동으로 파쇄 가능!)`;
              }
            }
          }
          if (chosen.secondaryStatusEffect && enemy.hp > 0) {
            if (Math.random() < Math.min(1, chosen.secondaryStatusEffect.chance + chanceBonus * 0.5)) {
              const { cancelledCharge, resistedAstralFreeze } = tryApplyEnemyStatus(
                enemy,
                chosen.secondaryStatusEffect.id,
                chosen.secondaryStatusEffect.turns,
                floatingTexts
              );
              if (cancelledCharge) {
                lastActionText = `❄️ 빙결로 [${enemy.name}]의 과부하 차징을 캔슬했습니다!`;
              } else if (resistedAstralFreeze) {
                lastActionText = `🌟 [${enemy.name}]의 성좌 초월 결계에는 일반 빙결이 통하지 않습니다!`;
              }
            }
          }

          const phaseMsg = checkRavenPhase2(enemy, floatingTexts);
          if (phaseMsg) {
            lastActionText = phaseMsg;
          }
        }
      } else {
        gainOriginGauge(0.8);
        const { mult: baseWandMult, relation } = getElementMultiplier(hero.element, enemy.element);
        const wandTrialWeakMult =
          trialId === 'trial_weakness_seal' ? (relation === 'advantage' ? 1.25 : 0.85) : 1.0;
        const mult = baseWandMult * wandTrialWeakMult;
        const astralBindMult = activeAstralBindMult();
        const heroGlanced = heroBlinded && Math.random() < 0.22;
        const glanceMult = heroGlanced ? 0.55 : 1.0;
        const rawWandDmg = Math.max(
          5,
          Math.round(hero.matk * 0.95 * mult * astralBindMult * heroAtkMod * glanceMult - enemy.def * 0.45)
        );
        const dmg =
          enemy.isAstralCharge && (enemy.chargeTurns ?? 0) > 0
            ? Math.max(5, Math.round(rawWandDmg * 0.18))
            : rawWandDmg;
        applyDamageToEnemy(enemy, dmg);
        recordDamage('heroSpell', dmg);
        enemyAnim = enemy.hp <= 0 ? 'defeated' : 'hit';
        allySpawnedVfxThisTick = true;
        activeVfx = makeVfx(
          hero.element,
          'hero',
          'enemy',
          elementAttackVfxStyle(hero.element),
          1,
          undefined,
          1,
          {
            heroGrade: clampedHeroGrade,
            bonusProjectiles: constel.bonusProjectiles[hero.element] ?? 0,
          }
        );
        if (heroGlanced) {
          floatingTexts = [...floatingTexts, nextFloating('enemy', '빗맞음!', 'disadvantage')];
        }
        const fmtWand = formatCombatNumber(dmg);
        lastActionText = heroGlanced
          ? `✨ 지팡이 마탄! ${fmtWand} 피해 (빗맞음!)`
          : `✨ 지팡이 마탄! ${fmtWand} 피해`;
        floatingTexts = [
          ...floatingTexts,
          nextFloating(
            'enemy',
            relation === 'advantage' ? `✦ ${fmtWand}` : fmtWand,
            relation === 'advantage' ? 'advantage' : 'damage'
          ),
        ];
        const phaseMsg = checkRavenPhase2(enemy, floatingTexts);
        if (phaseMsg) lastActionText = phaseMsg;
      }

      // v7.0 Classmate Striker Support (triggers every 3 hero non-frozen turns)
      if (enemy.hp > 0 && activeStrikerId && isClassmateStrikerUnlocked(save, activeStrikerId)) {
        strikerCooldownTurns -= 1;
        if (strikerCooldownTurns <= 0) {
          strikerCooldownTurns = 3;
          const cm = CLASSMATES[activeStrikerId];
          const bondLv = save.classmateBondLevels?.[activeStrikerId] ?? 0;
          const strikerMult = computeClassmateStrikerMultiplier(activeStrikerId, bondLv);
          const { mult: strikerElemMult } = getElementMultiplier(cm.element, enemy.element);
          const strikerAstralBindMult = activeAstralBindMult();
          const isAstralShielded = Boolean(enemy.isAstralCharge && (enemy.chargeTurns ?? 0) > 0);

          let strikerDmg = 0;
          if (activeStrikerId === 'fina') {
            const hits = cm.strikerSkill.hits;
            for (let h = 0; h < hits; h += 1) {
              const rawHit = Math.max(
                5,
                Math.round(
                  hero.matk * strikerMult * strikerElemMult * strikerAstralBindMult -
                    (enemy.def * 0.3) / hits
                )
              );
              strikerDmg += isAstralShielded ? Math.max(4, Math.round(rawHit * 0.18)) : rawHit;
            }
          } else {
            const rawStriker = Math.max(
              8,
              Math.round(
                hero.matk * strikerMult * strikerElemMult * strikerAstralBindMult - enemy.def * 0.3
              )
            );
            strikerDmg = isAstralShielded ? Math.max(6, Math.round(rawStriker * 0.18)) : rawStriker;
          }

          applyDamageToEnemy(enemy, strikerDmg);
          recordDamage('striker', strikerDmg);
          enemyAnim = enemy.hp <= 0 ? 'defeated' : 'hit';
          const fmtStriker = formatCombatNumber(strikerDmg);
          let strikerMsg = `${ELEMENTS[cm.element].emoji} ${cm.name}의 지원 [${cm.strikerSkill.name}] ${fmtStriker} 피해!`;

          if (activeStrikerId === 'leon') {
            floatingTexts = [
              ...floatingTexts,
              nextFloating('enemy', `🔥 레온 지원! ${fmtStriker}`, 'striker_damage'),
            ];
            if (enemy.hp > 0) {
              if (Math.random() < 0.85) {
                tryApplyEnemyStatus(enemy, 'burn', 2, floatingTexts);
              }
              if (Math.random() < 0.85) {
                tryApplyEnemyStatus(enemy, 'def_down_blue', 2, floatingTexts);
              }
            }
          } else if (activeStrikerId === 'yuna') {
            floatingTexts = [
              ...floatingTexts,
              nextFloating('enemy', `❄️ 유나 지원! ${fmtStriker}`, 'striker_damage'),
            ];
            const yunaShield = Math.max(Math.round(hero.maxHp * 0.14), Math.round(hero.matk * 0.9));
            hero.shield = Math.max(hero.shield, yunaShield);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'shield', 2);
            floatingTexts = [
              ...floatingTexts,
              nextFloating('hero', `🛡️+${formatCombatNumber(yunaShield)}`, 'heal'),
            ];
            if (enemy.hp > 0 && (enemy.chargeTurns ?? 0) > 0 && !enemy.isAstralCharge) {
              const { cancelledCharge } = tryApplyEnemyStatus(enemy, 'freeze', 1, floatingTexts);
              if (cancelledCharge) {
                strikerMsg = `❄️ 유나의 지원 빙결로 [${enemy.name}]의 차징을 캔슬하고 보호막을 전개했습니다!`;
              }
            }
          } else if (activeStrikerId === 'toby') {
            floatingTexts = [
              ...floatingTexts,
              nextFloating('enemy', `🌿 토비 지원! ${fmtStriker}`, 'striker_damage'),
            ];
            const tobyHeal = Math.round(hero.maxHp * 0.16);
            hero.hp = Math.min(hero.maxHp, hero.hp + tobyHeal);
            const negIdx = hero.statuses.findIndex((s) => NEGATIVE_HERO_DEBUFFS.has(s.id));
            if (negIdx >= 0) {
              hero.statuses = hero.statuses.filter((_, i) => i !== negIdx);
              floatingTexts = [...floatingTexts, nextFloating('hero', '✨정화!', 'status')];
            }
            const tobyShield = Math.round(hero.maxHp * 0.12);
            hero.shield = Math.max(hero.shield, tobyShield);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'shield', 2);
            floatingTexts = [
              ...floatingTexts,
              nextFloating('hero', `+${formatCombatNumber(tobyHeal)}`, 'heal'),
            ];
          } else {
            floatingTexts = [
              ...floatingTexts,
              nextFloating('enemy', `⚡ 피나 지원! ${fmtStriker}`, 'striker_damage'),
            ];
            if (enemy.hp > 0 && Math.random() < 0.75) {
              tryApplyEnemyStatus(enemy, 'shock', 2, floatingTexts);
            }
            hero.atb = Math.min(100, hero.atb + 20);
            floatingTexts = [...floatingTexts, nextFloating('hero', 'ATB +20!', 'status')];
            if (originUnlocked) {
              gainOriginGauge(5);
            }
          }

          allySpawnedVfxThisTick = true;
          strikerActiveVfx = makeVfx(
            cm.element,
            'striker',
            'enemy',
            'pet_orb',
            1,
            cm.strikerSkill.name,
            3,
            { strikerId: activeStrikerId }
          );
          lastActionText = strikerMsg;
          const strikerPhaseMsg = checkRavenPhase2(enemy, floatingTexts);
          if (strikerPhaseMsg) lastActionText = strikerPhaseMsg;

          if (enemy.hp <= 0) {
            return {
              battle: sanitizeBattleNumbers({
                ...prev,
                hero,
                pet,
                subPet,
                enemy,
                spellCooldowns: cooldowns,
                originGauge,
                originLockoutMs,
                strikerCooldownTurns,
                lastActionText: `🎉 ${cm.name}의 지원 마무리! ${enemy.name} 처치 완료!`,
                activeVfx,
                strikerActiveVfx,
                enemyActiveVfx,
                heroAnim,
                enemyAnim: 'defeated',
                petAnim,
                subPetAnim,
                floatingTexts: capFloaters(floatingTexts),
                waveTransitionMs: 650,
              }),
              outcome: 'victory',
              defeatedMonsterId: enemy.monsterId,
              ...exportBreakdown(),
            };
          }
        }
      }
    }

    if (enemy.hp <= 0) {
      return {
        battle: sanitizeBattleNumbers({
          ...prev,
          hero,
          pet,
          subPet,
          enemy,
          spellCooldowns: cooldowns,
          originGauge,
          originLockoutMs,
          strikerCooldownTurns,
          lastActionText: `🎉 ${enemy.name} 처치 완료!`,
          activeVfx,
          strikerActiveVfx,
          enemyActiveVfx,
          heroAnim,
          enemyAnim: 'defeated',
          petAnim,
          subPetAnim,
          floatingTexts: capFloaters(floatingTexts),
          waveTransitionMs: 650,
        }),
        outcome: 'victory',
        defeatedMonsterId: enemy.monsterId,
        ...exportBreakdown(),
      };
    }
  }

  // Helper to resolve main or sub companion pet turn cleanly
  const runPetTurn = (
    unit: NonNullable<BattleState['pet']>,
    caster: 'pet' | 'subPet',
    powerRatio: number
  ): BattleStepResult | null => {
    unit.atb = 0;
    const petData = PET_MAP[unit.id];
    const petLv = save.ownedPets[unit.id]?.level ?? 1;
    if (!petData) return null;

    gainOriginGauge(caster === 'pet' ? 0.4 : 0.25);

    if (caster === 'pet') petAnim = 'cast';
    else subPetAnim = 'cast';

    const affMult = getPetAffinityMultiplier(save.petAffinity?.[unit.id] ?? 0);
    const feastMult = 1 + Math.max(0, save.petFeastLevel ?? 0) * 0.02;
    const bestiaryMult = getBestiaryPetBonusMult(save);
    const petScale = (1 + (petLv - 1) * 0.14) * powerRatio * affMult * feastMult * bestiaryMult;
    const { mult } = getElementMultiplier(petData.element, enemy.element);
    const astralBindMult = activeAstralBindMult();
    const badge = caster === 'subPet' ? '🐾[보조]' : '🐾';

    if (petData.skillKind === 'heal') {
      const healAmt = Math.round(hero.matk * petData.skillPower * petScale * 0.85);
      hero.hp = Math.min(hero.maxHp, hero.hp + healAmt);
      allySpawnedVfxThisTick = true;
      activeVfx = makeVfx(petData.element, caster, 'hero', 'heal_aura');
      floatingTexts = [...floatingTexts, nextFloating('hero', `🐾 +${formatCombatNumber(healAmt)}`, 'heal')];
      lastActionText = `${badge} ${petData.name}의 [${petData.skillName}] HP +${formatCombatNumber(healAmt)}!`;
    } else if (petData.skillKind === 'shield') {
      const shAmt = Math.round(hero.matk * petData.skillPower * petScale * 0.85);
      hero.shield = Math.max(hero.shield, shAmt);
      hero.statuses = addOrRefreshStatus(hero.statuses, 'shield', 2);
      allySpawnedVfxThisTick = true;
      activeVfx = makeVfx(petData.element, caster, 'hero', 'shield_aura');
      floatingTexts = [...floatingTexts, nextFloating('hero', `🐾 🛡️+${formatCombatNumber(shAmt)}`, 'heal')];
      lastActionText = `${badge} ${petData.name}의 [${petData.skillName}] 보호막 전개!`;
    } else {
      const rawPetDmg = Math.max(
        5,
        Math.round(hero.matk * petData.skillPower * petScale * mult * astralBindMult - enemy.def * 0.35)
      );
      const dmg =
        enemy.isAstralCharge && (enemy.chargeTurns ?? 0) > 0
          ? Math.max(5, Math.round(rawPetDmg * 0.18))
          : rawPetDmg;
      applyDamageToEnemy(enemy, dmg);
      recordDamage('pet', dmg);
      enemyAnim = enemy.hp <= 0 ? 'defeated' : 'hit';
      allySpawnedVfxThisTick = true;
      activeVfx = makeVfx(petData.element, caster, 'enemy', 'pet_orb');
      const fmtPet = formatCombatNumber(dmg);
      floatingTexts = [...floatingTexts, nextFloating('enemy', `🐾 ${fmtPet}`, 'pet_damage')];
      lastActionText = `${badge} ${petData.name}의 [${petData.skillName}] ${fmtPet} 피해!`;
      if (petData.skillKind === 'haste') {
        hero.statuses = addOrRefreshStatus(hero.statuses, 'haste', 2);
      }
    }

    if (petData.statusEffect && enemy.hp > 0 && Math.random() < petData.statusEffect.chance) {
      const { cancelledCharge } = tryApplyEnemyStatus(
        enemy,
        petData.statusEffect.id,
        petData.statusEffect.turns,
        floatingTexts
      );
      if (cancelledCharge) {
        lastActionText = `❄️ ${petData.name}의 빙결로 [${enemy.name}]의 차징이 캔슬되었습니다!`;
      }
    }

    const phaseMsg = checkRavenPhase2(enemy, floatingTexts);
    if (phaseMsg) lastActionText = phaseMsg;

    if (enemy.hp <= 0) {
      return {
        battle: sanitizeBattleNumbers({
          ...prev,
          hero,
          pet,
          subPet,
          enemy,
          spellCooldowns: cooldowns,
          originGauge,
          originLockoutMs,
          strikerCooldownTurns,
          lastActionText: `🎉 ${petData.name}의 마무리! ${enemy.name} 처치!`,
          activeVfx,
          strikerActiveVfx,
          enemyActiveVfx,
          heroAnim,
          enemyAnim: 'defeated',
          petAnim,
          subPetAnim,
          floatingTexts: capFloaters(floatingTexts),
          waveTransitionMs: 650,
        }),
        outcome: 'victory',
        defeatedMonsterId: enemy.monsterId,
        ...exportBreakdown(),
      };
    }
    return null;
  };

  // 2) MAIN PET TURN
  if (pet && pet.atb >= 100 && enemy.hp > 0) {
    const victory = runPetTurn(pet, 'pet', 1.0);
    if (victory) return victory;
  }

  // 2.5) SUB PET TURN (Grade 2+)
  if (subPet && subPet.atb >= 100 && enemy.hp > 0) {
    const victory = runPetTurn(subPet, 'subPet', 0.78);
    if (victory) return victory;
  }

  // 3) ENEMY TURN
  if (enemy.atb >= 100 && enemy.hp > 0) {
    enemy.atb = 0;
    enemy.turnCount = (enemy.turnCount ?? 0) + 1;

    const { nextList, dotDamage, frozen, bound } = tickStatusesOnTurnStart(
      enemy.statuses,
      enemy.maxHp,
      hero.matk
    );
    enemy.statuses = nextList;

    if (dotDamage > 0) {
      const effectiveDot =
        enemy.isAstralCharge && (enemy.chargeTurns ?? 0) > 0
          ? Math.max(4, Math.round(dotDamage * 0.18))
          : dotDamage;
      applyDamageToEnemy(enemy, effectiveDot);
      floatingTexts = [...floatingTexts, nextFloating('enemy', `-${formatCombatNumber(effectiveDot)}`, 'status')];
      if (enemy.hp <= 0) {
        return {
          battle: sanitizeBattleNumbers({
            ...prev,
            hero,
            pet,
            subPet,
            enemy,
            spellCooldowns: cooldowns,
            originGauge,
            originLockoutMs,
            strikerCooldownTurns,
            lastActionText: `🔥 지속 피해로 ${enemy.name} 처치!`,
            activeVfx,
            strikerActiveVfx,
            enemyActiveVfx,
            heroAnim,
            enemyAnim: 'defeated',
            petAnim,
            subPetAnim,
            floatingTexts: capFloaters(floatingTexts),
            waveTransitionMs: 650,
          }),
          outcome: 'victory',
          defeatedMonsterId: enemy.monsterId,
          ...exportBreakdown(),
        };
      }
      const phaseMsg = checkRavenPhase2(enemy, floatingTexts);
      if (phaseMsg) lastActionText = phaseMsg;
    }

    const isCh6AwakenedMalakai =
      enemy.bossPattern === 'archbishop_malakai' && enemy.maxHp >= 1000000;
    const isCh5AstralBoss =
      enemy.bossPattern === 'chronos_archivist' ||
      enemy.bossPattern === 'eclipse_leviathan' ||
      enemy.bossPattern === 'founder_echo' ||
      enemy.bossPattern === 'glacier_wyrm' ||
      enemy.bossPattern === 'archduke_balor' ||
      enemy.bossPattern === 'demon_king_malleus' ||
      enemy.bossPattern === 'magitek_colossus' ||
      enemy.bossPattern === 'eclipse_twins' ||
      enemy.bossPattern === 'equinox_astraea' ||
      enemy.bossPattern === 'skywhale_okeanos' ||
      enemy.bossPattern === 'seraph_luminas' ||
      enemy.bossPattern === 'treasury_mammon' ||
      enemy.bossPattern === 'forge_vulcan' ||
      enemy.bossPattern === 'eternity_ouroboros' ||
      enemy.bossPattern === 'nebula_castor' ||
      enemy.bossPattern === 'ark_tiamat' ||
      enemy.bossPattern === 'dawn_lumiere' ||
      enemy.bossPattern === 'ogma_chronicler' ||
      enemy.bossPattern === 'cernunnos_root' ||
      enemy.bossPattern === 'queen_titania' ||
      isCh6AwakenedMalakai;

    if (bound) {
      lastActionText = `🌟 ${enemy.name}은(는) 성좌 결박에 묶여 행동할 수 없습니다!`;
      floatingTexts = [...floatingTexts, nextFloating('enemy', '🌟성좌 결박!', 'status')];
    } else if (frozen && !enemy.isAstralCharge) {
      lastActionText = `❄️ ${enemy.name}은(는) 빙결되어 움직이지 못했습니다!`;
      floatingTexts = [...floatingTexts, nextFloating('enemy', '빙결!', 'status')];
    } else if (
      (enemy.bossPattern === 'masked_raven' ||
        enemy.bossPattern === 'astra_dragon' ||
        enemy.bossPattern === 'mirror_archmage' ||
        enemy.bossPattern === 'marionette_queen' ||
        enemy.bossPattern === 'shadow_inquisitor' ||
        enemy.bossPattern === 'abyss_vanguard' ||
        enemy.bossPattern === 'cult_lucian' ||
        enemy.bossPattern === 'cult_gideon' ||
        enemy.bossPattern === 'archbishop_malakai' ||
        enemy.bossPattern === 'aqueduct_hydradrake' ||
        enemy.bossPattern === 'marsh_alchemist' ||
        enemy.bossPattern === 'warden_cerberus' ||
        enemy.bossPattern === 'rose_queen_alice' ||
        enemy.bossPattern === 'zephyros_archon' ||
        enemy.bossPattern === 'starfall_celestia' ||
        enemy.bossPattern === 'stained_vitrius' ||
        enemy.bossPattern === 'orrery_archimedes' ||
        enemy.bossPattern === 'aurora_borealis' ||
        enemy.bossPattern === 'admiral_nautilus' ||
        enemy.bossPattern === 'pharos_keeper' ||
        enemy.bossPattern === 'siren_lorelei' ||
        enemy.bossPattern === 'sphinx_aion' ||
        enemy.bossPattern === 'manannan_ferry' ||
        enemy.bossPattern === 'oberon_spore' ||
        enemy.bossPattern === 'duchess_mab' ||
        isCh5AstralBoss ||
        enemy.isAstralCharge) &&
      (enemy.chargeTurns ?? 0) > 1
    ) {
      // Raven / Astra / Ch.5 Abyss Astral Barrier charging telegraph turn
      enemy.chargeTurns = (enemy.chargeTurns ?? 2) - 1;
      enemyAnim = 'cast';
      const isAstra = enemy.bossPattern === 'astra_dragon';
      const isAstral = Boolean(enemy.isAstralCharge || isCh5AstralBoss);
      const chargeVfx = makeVfx(
        enemy.element,
        'enemy',
        'enemy',
        'buff_aura',
        isAstra || isAstral ? 3 : 2,
        isAstral
          ? '성좌 초월 결계 차징'
          : isAstra
            ? '별빛 성좌 브레스 차징'
            : '과부하 방출 차징',
        isAstra || isAstral ? 3 : 2,
        enemy.isBoss
          ? {
              bossMonsterId: enemy.monsterId,
              bossPattern: enemy.bossPattern,
            }
          : undefined
      );
      enemyActiveVfx = chargeVfx;
      if (!allySpawnedVfxThisTick) {
        activeVfx = chargeVfx;
      }
      floatingTexts = [
        ...floatingTexts,
        nextFloating(
          'enemy',
          isAstral ? '🌟초월 방출 1턴 전!' : isAstra ? '✦브레스 1턴 전!' : '⚡방출 1턴 전!',
          'status'
        ),
      ];
      lastActionText = isAstral
        ? `🌟 ${enemy.name}이(가) 성좌 초월 결계를 응축합니다! (빙결 면역 · [🌟 Tier-5 오리진] 수동 발동으로 파쇄!)`
        : isAstra
          ? `🐉 아스트라가 [${ELEMENTS[enemy.element].label}] 별빛 브레스를 응축합니다! (❄️빙결·🌟오리진 캔슬 가능!)`
          : enemy.bossPattern === 'mirror_archmage'
            ? '🪞 아스텔이 거울 프리즘 광선을 모으고 있습니다! (❄️빙결·🌟오리진 캔슬 가능!)'
            : enemy.bossPattern === 'marionette_queen'
              ? '🎭 코펠리아가 황금 태엽 그랑 피날레를 준비합니다! (❄️빙결·🌟오리진 캔슬 가능!)'
              : enemy.bossPattern === 'shadow_inquisitor'
                ? '🌑 심문관 녹스가 칠흑 성식 단검에 냉기를 응축합니다! (❄️빙결로 차징 캔슬 가능!)'
                : enemy.bossPattern === 'abyss_vanguard'
                  ? '⚔️ 마장기병 두라한이 성식 마창 파성격을 겨눕니다! (❄️빙결·🌟오리진 캔슬 가능!)'
                  : enemy.bossPattern === 'cult_lucian'
                    ? '📖 루시안이 금서 환영 일식을 응축합니다! (❄️빙결로 차징 캔슬 가능!)'
                    : enemy.bossPattern === 'cult_gideon'
                      ? '⚖️ 기드온이 이단 심판의 흑염창을 모읍니다! (❄️빙결로 차징 캔슬 가능!)'
                      : enemy.bossPattern === 'archbishop_malakai'
                        ? '🌑 대주교 말라카이가 칠흑 성식진을 응축합니다! (❄️빙결·🌟오리진 캔슬 가능!)'
                        : enemy.bossPattern === 'aqueduct_hydradrake'
                          ? '💧 수로 히드라드레이크가 극한의 빙류 브레스를 응축합니다! (❄️빙결로 차징 캔슬 가능!)'
                          : enemy.bossPattern === 'marsh_alchemist'
                            ? '⚗️ 늪지 연금술사가 맹독 폭발 플라스크를 과열시킵니다! (❄️빙결로 차징 캔슬 가능!)'
                            : enemy.bossPattern === 'warden_cerberus'
                              ? '🔥 파수견 케르베로스가 삼두 화뢰 폭주를 준비합니다! (❄️빙결로 차징 캔슬 가능!)'
                              : enemy.bossPattern === 'rose_queen_alice'
                                ? '🌹 시계여왕 하트리아가 장미 미궁 시계탑 포격을 준비합니다! (❄️빙결로 차징 캔슬 가능!)'
                                : enemy.bossPattern === 'zephyros_archon'
                                  ? '⚡ 창공 제독 제피로스가 폭풍 나침반 뇌격포를 응축합니다! (❄️빙결·🌟오리진 캔슬 가능!)'
                                  : enemy.bossPattern === 'starfall_celestia'
                                    ? '🌊 천상수룡 셀레스티아가 은하 역류 해일을 끌어올립니다! (❄️빙결·🌟오리진 캔슬 가능!)'
                                    : enemy.bossPattern === 'stained_vitrius'
                                      ? '🌈 프리즘 성수 비트리우스가 색유리 프리즘 성광포를 모읍니다! (❄️빙결로 차징 캔슬 가능!)'
                                      : enemy.bossPattern === 'orrery_archimedes'
                                        ? '🪐 태엽 설계자 아키메데스가 대천구 행성 직렬 포격을 준비합니다! (❄️빙결로 차징 캔슬 가능!)'
                                        : enemy.bossPattern === 'aurora_borealis'
                                          ? '🌌 극광 여제 보레알리스가 극광 프리즘 영원설을 응축합니다! (❄️빙결·🌟오리진 캔슬 가능!)'
                                          : enemy.bossPattern === 'admiral_nautilus'
                                            ? '⚓ 시공 함장 노틸러스가 성좌선 주포 일제사격을 겨눕니다! (❄️빙결·🌟오리진 캔슬 가능!)'
                                            : enemy.bossPattern === 'pharos_keeper'
                                              ? '🏮 파로스가 은하 등대 성광포를 응축합니다! (❄️빙결로 차징 캔슬 가능!)'
                                              : enemy.bossPattern === 'siren_lorelei'
                                                ? '🐚 로렐라이가 별바다 해류 아리아를 끌어올립니다! (❄️빙결로 차징 캔슬 가능!)'
                                                : enemy.bossPattern === 'sphinx_aion'
                                                  ? '⏳ 아이온이 무중력 모래시계를 거꾸로 뒤집습니다! (❄️빙결로 차징 캔슬 가능!)'
                                                  : enemy.bossPattern === 'manannan_ferry'
                                                    ? '🌊 마난난이 은안개 대나룻 해일을 끌어올립니다! (❄️빙결로 차징 캔슬 가능!)'
                                                    : enemy.bossPattern === 'oberon_spore'
                                                      ? '🍄 오베론이 달빛 환몽 포자 폭풍을 응축합니다! (❄️빙결로 차징 캔슬 가능!)'
                                                      : enemy.bossPattern === 'duchess_mab'
                                                        ? '🫖 공작부인 매브가 홍차 폭주 만찬회 종을 들어 올립니다! (❄️빙결로 차징 캔슬 가능!)'
                                                        : '⚡ 레이븐이 암흑 번개를 모으고 있습니다! (빙결로 차징 캔슬 가능!)';
    } else {
      // Blind (검은 해골): -22% accuracy & -10% ATK
      const blinded = hasStatus(enemy.statuses, 'blind_black');
      const isRavenUnleash = enemy.bossPattern === 'masked_raven' && enemy.chargeTurns === 1;
      const isAstraUnleash = enemy.bossPattern === 'astra_dragon' && enemy.chargeTurns === 1;
      const isMirrorUnleash = enemy.bossPattern === 'mirror_archmage' && enemy.chargeTurns === 1;
      const isMarionetteUnleash =
        enemy.bossPattern === 'marionette_queen' && enemy.chargeTurns === 1;
      const isInquisitorUnleash =
        enemy.bossPattern === 'shadow_inquisitor' && enemy.chargeTurns === 1;
      const isVanguardUnleash =
        enemy.bossPattern === 'abyss_vanguard' && enemy.chargeTurns === 1;
      const isLucianUnleash =
        enemy.bossPattern === 'cult_lucian' && enemy.chargeTurns === 1;
      const isGideonUnleash =
        enemy.bossPattern === 'cult_gideon' && enemy.chargeTurns === 1;
      const isSchoolMalakaiUnleash =
        enemy.bossPattern === 'archbishop_malakai' &&
        !isCh6AwakenedMalakai &&
        enemy.chargeTurns === 1;
      const isHydradrakeUnleash =
        enemy.bossPattern === 'aqueduct_hydradrake' && enemy.chargeTurns === 1;
      const isMarshAlchemistUnleash =
        enemy.bossPattern === 'marsh_alchemist' && enemy.chargeTurns === 1;
      const isCerberusUnleash =
        enemy.bossPattern === 'warden_cerberus' && enemy.chargeTurns === 1;
      const isRoseQueenUnleash =
        enemy.bossPattern === 'rose_queen_alice' && enemy.chargeTurns === 1;
      const isZephyrosUnleash =
        enemy.bossPattern === 'zephyros_archon' && enemy.chargeTurns === 1;
      const isStarfallUnleash =
        enemy.bossPattern === 'starfall_celestia' && enemy.chargeTurns === 1;
      const isStainedVitriusUnleash =
        enemy.bossPattern === 'stained_vitrius' && enemy.chargeTurns === 1;
      const isOrreryUnleash =
        enemy.bossPattern === 'orrery_archimedes' && enemy.chargeTurns === 1;
      const isAuroraUnleash =
        enemy.bossPattern === 'aurora_borealis' && enemy.chargeTurns === 1;
      const isNautilusUnleash =
        enemy.bossPattern === 'admiral_nautilus' && enemy.chargeTurns === 1;
      const isPharosUnleash =
        enemy.bossPattern === 'pharos_keeper' && enemy.chargeTurns === 1;
      const isSirenUnleash =
        enemy.bossPattern === 'siren_lorelei' && enemy.chargeTurns === 1;
      const isSphinxUnleash =
        enemy.bossPattern === 'sphinx_aion' && enemy.chargeTurns === 1;
      const isManannanUnleash =
        enemy.bossPattern === 'manannan_ferry' && enemy.chargeTurns === 1;
      const isOberonUnleash =
        enemy.bossPattern === 'oberon_spore' && enemy.chargeTurns === 1;
      const isDuchessMabUnleash =
        enemy.bossPattern === 'duchess_mab' && enemy.chargeTurns === 1;
      const isAstralUnleash =
        (isCh5AstralBoss || Boolean(enemy.isAstralCharge)) && enemy.chargeTurns === 1;
      const isBigUnleash =
        isRavenUnleash ||
        isAstraUnleash ||
        isMirrorUnleash ||
        isMarionetteUnleash ||
        isInquisitorUnleash ||
        isVanguardUnleash ||
        isLucianUnleash ||
        isGideonUnleash ||
        isSchoolMalakaiUnleash ||
        isHydradrakeUnleash ||
        isMarshAlchemistUnleash ||
        isCerberusUnleash ||
        isRoseQueenUnleash ||
        isZephyrosUnleash ||
        isStarfallUnleash ||
        isStainedVitriusUnleash ||
        isOrreryUnleash ||
        isAuroraUnleash ||
        isNautilusUnleash ||
        isPharosUnleash ||
        isSirenUnleash ||
        isSphinxUnleash ||
        isManannanUnleash ||
        isOberonUnleash ||
        isDuchessMabUnleash ||
        isAstralUnleash;
      const wasAstralUnleash = Boolean(isAstralUnleash);

      if (blinded && !isBigUnleash && Math.random() < 0.22) {
        enemyAnim = 'cast';
        floatingTexts = [...floatingTexts, nextFloating('hero', '회피!', 'status')];
        lastActionText = `⚫ 검은 해골의 영향으로 ${enemy.name}의 공격이 빗나갔습니다!`;
      } else {
        const heroShockMult = hasStatus(hero.statuses, 'shock') ? 1.18 : 1.0;
        let atkMod = hasStatus(enemy.statuses, 'atk_down_red') ? 0.8 : 1.0;
        if (blinded) atkMod *= 0.9;
        let skillLabel = `${enemy.name}의 원소 공격!`;
        let restartedChargeThisTurn = false;

        // Boss-specific special moves
        if (isRavenUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.65;
          skillLabel = '⚡ 레이븐의 [암흑 과부하 방출]!';
        } else if (isAstraUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.55;
          skillLabel = `🐉 아스트라의 [✦ ${ELEMENTS[enemy.element].label} 성좌 브레스]!`;
        } else if (isAstralUnleash) {
          enemy.chargeTurns = 0;
          enemy.isAstralCharge = false;
          atkMod *= 1.95;
          skillLabel =
            enemy.bossPattern === 'founder_echo'
              ? '🌟 창립자 루미아의 [창세 12궁 성좌 대폭발]!'
              : enemy.bossPattern === 'eclipse_leviathan'
                ? '🌟 성좌룡 레비아탄의 [개기일식 초신성 브레스]!'
                : enemy.bossPattern === 'chronos_archivist'
                  ? '🌟 대서기관 크로노스의 [영원 서고 시공간 붕괴]!'
                  : enemy.bossPattern === 'glacier_wyrm'
                    ? '🌟 성좌백룡 베르글라의 [만년빙하 절대영도 대폭발]!'
                    : enemy.bossPattern === 'archduke_balor'
                      ? '🌟 홍련대공 발로르의 [지옥염 마갑 초신성 참격]!'
                      : enemy.bossPattern === 'demon_king_malleus'
                        ? '👑 마왕 말레우스의 [천년 칠흑 성식 · 종언의 심판검]!'
                        : enemy.bossPattern === 'magitek_colossus'
                          ? '🤖 마도 거신 콜로서스의 [성좌 주포 과출력 일제포격]!'
                          : enemy.bossPattern === 'eclipse_twins'
                            ? '⚔️ 일식 쌍둥이 기사의 [쌍성 개기일식 종언연격]!'
                            : enemy.bossPattern === 'equinox_astraea'
                              ? '⚖️ 심판관 아스트레아의 [주야평분 황금 천칭 대심판]!'
                              : enemy.bossPattern === 'skywhale_okeanos'
                                ? '🐋 하늘고래 오케아노스의 [성운 해역 태고 창세곡]!'
                                : enemy.bossPattern === 'seraph_luminas'
                                  ? `🕊️ 천상 수호신장 루미나스의 [창세 에테리아 · ${ELEMENTS[enemy.element].label} 신성 천벌]!`
                                  : enemy.bossPattern === 'treasury_mammon'
                                    ? '👑 황금 마공 마몬의 [황금 탐욕 초월 대붕괴]!'
                                    : enemy.bossPattern === 'forge_vulcan'
                                      ? '🔨 천상 대장신 발칸의 [별불꽃 신단조 대성염]!'
                                      : enemy.bossPattern === 'eternity_ouroboros'
                                        ? `♾️ 영원 성좌룡 우로보로스의 [영원 환상 · ${ELEMENTS[enemy.element].label} 종언파]!`
                                        : enemy.bossPattern === 'nebula_castor'
                                          ? '♊ 성운 쌍둥이 카스토르의 [쌍성 성운 초신성 폭발]!'
                                          : enemy.bossPattern === 'ark_tiamat'
                                            ? '🐉 태초룡 티아마트의 [성좌 방주 태초 빙해폭발]!'
                                            : enemy.bossPattern === 'dawn_lumiere'
                                              ? `🌅 창세신 루미에르의 [영원 여명 · ${ELEMENTS[enemy.element].label} 창세 심판]!`
                                              : enemy.bossPattern === 'ogma_chronicler'
                                                ? `📜 기록관 오그마의 [가을 룬 서고 · ${ELEMENTS[enemy.element].label} 심판]!`
                                                : enemy.bossPattern === 'cernunnos_root'
                                                  ? '🦌 수호신 케르눈노스의 [세계수 태초 뿌리 대붕괴]!'
                                                  : enemy.bossPattern === 'queen_titania'
                                                    ? `👑 사계절 여왕 티타니아의 [티르 나 노그 사계절 · ${ELEMENTS[enemy.element].label} 대관식]!`
                                                    : enemy.bossPattern === 'archbishop_malakai'
                                                      ? '🌑 각성 대주교 말라카이의 [마왕혈 개기일식 대붕괴]!'
                                                      : `🌟 ${enemy.name}의 [성좌 대시련 초월 폭발]!`;
        } else if (isMirrorUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.6;
          skillLabel = '🪞 환영 대마도사 아스텔의 [수경 프리즘 대폭발]!';
        } else if (isMarionetteUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.7;
          skillLabel = '🎭 태엽 여왕 코펠리아의 [종막의 그랑 피날레]!';
        } else if (isInquisitorUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.58;
          skillLabel = '🌑 그림자 심문관 녹스의 [칠흑 성식 단검 난무]!';
        } else if (isVanguardUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.62;
          skillLabel = '⚔️ 칠흑 마장기병 두라한의 [성식 마장 파성격]!';
        } else if (isLucianUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.56;
          skillLabel = '📖 환영 흑마술사 루시안의 [금서 환영 개기일식]!';
        } else if (isGideonUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.6;
          skillLabel = '⚖️ 성식 심판관 기드온의 [이단 심판의 흑염창]!';
        } else if (isSchoolMalakaiUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.64;
          skillLabel = '🌑 일식회 대주교 말라카이의 [칠흑 성식 대붕괴진]!';
        } else if (isHydradrakeUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.56;
          skillLabel = '💧 수로 히드라드레이크의 [지하 빙류 대분출]!';
        } else if (isMarshAlchemistUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.54;
          skillLabel = '⚗️ 늪지 연금술사의 [맹독 안개 연쇄폭발]!';
        } else if (isCerberusUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.6;
          skillLabel = '🔥 파수견 케르베로스의 [삼두 화뢰 폭주연격]!';
        } else if (isRoseQueenUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.58;
          skillLabel = '🌹 시계여왕 하트리아의 [장미 시계탑 정각 포격]!';
        } else if (isZephyrosUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.64;
          skillLabel = '⚡ 창공 제독 제피로스의 [폭풍 나침반 창공 뇌격]!';
        } else if (isStarfallUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.66;
          skillLabel = '🌊 천상수룡 셀레스티아의 [은하 역류 성좌 해일]!';
        } else if (isStainedVitriusUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.58;
          skillLabel = '🌈 프리즘 성수 비트리우스의 [색유리 프리즘 성광포]!';
        } else if (isOrreryUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.62;
          skillLabel = '🪐 태엽 설계자 아키메데스의 [대천구 행성 직렬 포격]!';
        } else if (isAuroraUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.68;
          skillLabel = '🌌 극광 여제 보레알리스의 [극광 프리즘 영원설]!';
        } else if (isNautilusUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.7;
          skillLabel = '⚓ 시공 함장 노틸러스의 [시공 성좌선 주포 일제사격]!';
        } else if (isPharosUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.6;
          skillLabel = '🏮 은하 등대지기 파로스의 [은하 등대 성광포]!';
        } else if (isSirenUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.62;
          skillLabel = '🐚 산호 세이렌 로렐라이의 [심해 성운 대아리아]!';
        } else if (isSphinxUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.64;
          skillLabel = '⏳ 시간 스핑크스 아이온의 [무중력 시공간 대역전]!';
        } else if (isManannanUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.6;
          skillLabel = '🌊 나룻배지기 마난난의 [은안개 대나룻 해일]!';
        } else if (isOberonUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.62;
          skillLabel = '🍄 포자군주 오베론의 [달빛 환몽 포자 폭풍]!';
        } else if (isDuchessMabUnleash) {
          enemy.chargeTurns = 0;
          atkMod *= 1.64;
          skillLabel = '🫖 공작부인 매브의 [홍차 폭주 만찬회]!';
        } else if (enemy.bossPattern === 'cult_veronica') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.16;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'poison', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'atk_down_red', 2);
            skillLabel = '🎎 저주인형 마녀 베로니카의 [칠흑 저주인형 가시실]!';
          } else {
            skillLabel = '🎎 베로니카의 [흑마술 바늘 마탄]!';
          }
        } else if (enemy.bossPattern === 'cult_lucian') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.18;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'blind_black', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            skillLabel = '📖 환영 흑마술사 루시안의 [거짓 서고의 칠흑 환영진]!';
          } else {
            skillLabel = '❄️ 루시안의 [빙영 흑마탄]!';
          }
        } else if (enemy.bossPattern === 'cult_gideon') {
          if (enemy.turnCount % 3 === 0) {
            const barrier = Math.round(enemy.maxHp * 0.11);
            enemy.shield = Math.max(enemy.shield, barrier);
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'burn', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            floatingTexts = [
              ...floatingTexts,
              nextFloating('enemy', `심판 방벽 +${formatCombatNumber(barrier)}`, 'status'),
            ];
            atkMod *= 1.2;
            skillLabel = '⚖️ 성식 심판관 기드온의 [성식 감찰 봉인령]!';
          } else {
            skillLabel = '🔥 기드온의 [흑염 심판장]!';
          }
        } else if (enemy.bossPattern === 'archbishop_malakai') {
          if (isCh6AwakenedMalakai && (enemy.bossPhase ?? 1) >= 2 && enemy.turnCount % 6 === 0) {
            enemy.chargeTurns = 2;
            restartedChargeThisTurn = true;
            enemy.isAstralCharge = true;
            enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.17));
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '🌟마계 성식 재전개!', 'status')];
          } else if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.24;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'shock', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'blind_black', 2);
            skillLabel = '🌑 대주교 말라카이의 [일식회 대주교의 흑뢰 심판]!';
          } else {
            skillLabel = `🌑 말라카이의 [${ELEMENTS[enemy.element].emoji} 성식 마탄]!`;
          }
        } else if (enemy.bossPattern === 'vellum_gargoyle') {
          if (enemy.turnCount % 3 === 0) {
            const barrier = Math.round(enemy.maxHp * 0.11);
            enemy.shield = Math.max(enemy.shield, barrier);
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            floatingTexts = [
              ...floatingTexts,
              nextFloating('enemy', `양피지 방벽 +${barrier}`, 'status'),
            ];
            atkMod *= 1.12;
            skillLabel = '📜 양피지 봉인 가고일의 [금서 봉인 사슬진]!';
          } else {
            skillLabel = '📜 양피지 봉인 가고일의 [고문서 석상 강타]!';
          }
        } else if (enemy.bossPattern === 'shadow_inquisitor') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.2;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'blind_black', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            
            skillLabel = '🌑 심문관 녹스의 [성식 그림자 등불]!';
          } else {
            skillLabel = '❄️ 심문관 녹스의 [서리 그림자 세검]!';
          }
        } else if (enemy.bossPattern === 'abyss_vanguard') {
          if (enemy.turnCount % 3 === 0) {
            const barrier = Math.round(enemy.maxHp * 0.11);
            enemy.shield = Math.max(enemy.shield, barrier);
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'shock', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            floatingTexts = [
              ...floatingTexts,
              nextFloating('enemy', `마갑 방벽 +${barrier}`, 'status'),
            ];
            atkMod *= 1.22;
            skillLabel = '⚔️ 마장기병 두라한의 [칠흑 마창 돌격]!';
          } else {
            skillLabel = '⚡ 두라한의 [영혼불 마창 베기]!';
          }
        } else if (enemy.bossPattern === 'archduke_balor') {
          if ((enemy.bossPhase ?? 1) >= 2 && enemy.turnCount % 6 === 0) {
            enemy.chargeTurns = 2;
            restartedChargeThisTurn = true;
            enemy.isAstralCharge = true;
            enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.16));
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '🌟홍련 마갑 재차징!', 'status')];
          } else if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.26;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'burn', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            
            skillLabel = '🔥 홍련대공 발로르의 [홍련 지옥화 미늘창]!';
          } else {
            skillLabel = '🔥 발로르의 [용린 화염 참격]!';
          }
        } else if (enemy.bossPattern === 'demon_king_malleus') {
          if ((enemy.bossPhase ?? 1) >= 2 && enemy.turnCount % 6 === 0) {
            enemy.chargeTurns = 2;
            restartedChargeThisTurn = true;
            enemy.isAstralCharge = true;
            enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.18));
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '🌟천년 성식 재전개!', 'status')];
          } else if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.3;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'shock', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'blind_black', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'atk_down_red', 2);
            
            skillLabel = '👑 마왕 말레우스의 [칠흑 성식 왕권 검기]!';
          } else {
            skillLabel = `👑 마왕 말레우스의 [${ELEMENTS[enemy.element].emoji} 성식 흑광참]!`;
          }
        } else if (enemy.bossPattern === 'chronos_archivist') {
          if ((enemy.bossPhase ?? 1) >= 2 && enemy.turnCount % 6 === 0) {
            enemy.chargeTurns = 2;
            restartedChargeThisTurn = true;
            enemy.isAstralCharge = true;
            enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.16));
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '🌟초월 결계 재전개!', 'status')];
          } else if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.22;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            
            skillLabel = '⏳ 대서기관 크로노스의 [역행의 모래시계]!';
          } else {
            skillLabel = '❄️ 크로노스의 [금서 빙결 룬탄]!';
          }
        } else if (enemy.bossPattern === 'eclipse_leviathan') {
          if ((enemy.bossPhase ?? 1) >= 2 && enemy.turnCount % 6 === 0) {
            enemy.chargeTurns = 2;
            restartedChargeThisTurn = true;
            enemy.isAstralCharge = true;
            enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.16));
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '🌟개기일식 재차징!', 'status')];
          } else if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.25;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'burn', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'blind_black', 2);
            
            skillLabel = '☄️ 성좌룡 레비아탄의 [개기일식 코로나 숨결]!';
          } else {
            skillLabel = '🔥 레비아탄의 [성좌 흑염 발톱]!';
          }
        } else if (enemy.bossPattern === 'founder_echo') {
          if ((enemy.bossPhase ?? 1) >= 3 && enemy.turnCount % 6 === 0) {
            enemy.chargeTurns = 2;
            restartedChargeThisTurn = true;
            enemy.isAstralCharge = true;
            enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.18));
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '🌟12궁 결계 재전개!', 'status')];
          } else if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.28;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'shock', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'atk_down_red', 2);
            
            skillLabel = '✨ 창립자 루미아의 [창세 성좌의 심판광]!';
          } else {
            skillLabel = '⚡ 창립자 루미아의 [은하 혼천의 마탄]!';
          }
        } else if (enemy.bossPattern === 'glacier_wyrm') {
          if ((enemy.bossPhase ?? 1) >= 2 && enemy.turnCount % 6 === 0) {
            enemy.chargeTurns = 2;
            restartedChargeThisTurn = true;
            enemy.isAstralCharge = true;
            enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.16));
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '🌟절대영도 재전개!', 'status')];
          } else if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.26;
            const barrier = Math.round(enemy.maxHp * 0.14);
            enemy.shield = Math.max(enemy.shield, barrier);
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            floatingTexts = [
              ...floatingTexts,
              nextFloating('enemy', `만년빙 장벽 +${barrier}`, 'status'),
            ];
            skillLabel = '❄️ 성좌백룡 베르글라의 [영구동토의 성좌 빙람]!';
          } else {
            skillLabel = '❄️ 베르글라의 [만년빙하 성광 숨결]!';
          }
        } else if (enemy.bossPattern === 'magitek_colossus') {
          if ((enemy.bossPhase ?? 1) >= 2 && enemy.turnCount % 6 === 0) {
            enemy.chargeTurns = 2;
            restartedChargeThisTurn = true;
            enemy.isAstralCharge = true;
            enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.16));
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '🌟마도포 재차징!', 'status')];
          } else if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.26;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'shock', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            skillLabel = '🤖 마도 거신 콜로서스의 [성좌 주포 일제포격]!';
          } else {
            skillLabel = '⚡ 콜로서스의 [고출력 마도 포탄]!';
          }
        } else if (enemy.bossPattern === 'eclipse_twins') {
          if ((enemy.bossPhase ?? 1) >= 2 && enemy.turnCount % 6 === 0) {
            enemy.chargeTurns = 2;
            restartedChargeThisTurn = true;
            enemy.isAstralCharge = true;
            enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.17));
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '🌟쌍성 결계 재전개!', 'status')];
          } else if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.28;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'blind_black', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            skillLabel = '⚔️ 일식 쌍둥이 기사의 [쌍성 일식 협공참]!';
          } else {
            skillLabel = `⚔️ 쌍둥이 기사의 [${ELEMENTS[enemy.element].emoji} 성식 쌍검격]!`;
          }
        } else if (enemy.bossPattern === 'rose_queen_alice') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.2;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'burn', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'blind_black', 2);
            skillLabel = '🌹 시계여왕 하트리아의 [하트 트럼프 회전난무]!';
          } else {
            skillLabel = '🌹 하트리아의 [홍장미 바늘 마탄]!';
          }
        } else if (enemy.bossPattern === 'zephyros_archon') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.26;
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'haste', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'shock', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '⚡순풍 가속!', 'status')];
            skillLabel = '⚡ 창공 제독 제피로스의 [창공 회오리 함대포]!';
          } else {
            skillLabel = '⚡ 제피로스의 [제피르 뇌격 검기]!';
          }
        } else if (enemy.bossPattern === 'starfall_celestia') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.26;
            const barrier = Math.round(enemy.maxHp * 0.12);
            enemy.shield = Math.max(enemy.shield, barrier);
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            floatingTexts = [
              ...floatingTexts,
              nextFloating('enemy', `별물 장벽 +${formatCombatNumber(barrier)}`, 'status'),
            ];
            skillLabel = '🌊 천상수룡 셀레스티아의 [은하 폭포 수룡격]!';
          } else {
            skillLabel = '❄️ 셀레스티아의 [역류 별물 냉탄]!';
          }
        } else if (enemy.bossPattern === 'equinox_astraea') {
          if ((enemy.bossPhase ?? 1) >= 2 && enemy.turnCount % 6 === 0) {
            enemy.chargeTurns = 2;
            restartedChargeThisTurn = true;
            enemy.isAstralCharge = true;
            enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.17));
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '🌟천칭 결계 재전개!', 'status')];
          } else if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.28;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'atk_down_red', 2);
            skillLabel = '⚖️ 심판관 아스트레아의 [황금 천칭 주야 심판]!';
          } else {
            skillLabel = '🪨 아스트레아의 [성좌 무게추 강타]!';
          }
        } else if (enemy.bossPattern === 'skywhale_okeanos') {
          if ((enemy.bossPhase ?? 1) >= 2 && enemy.turnCount % 6 === 0) {
            enemy.chargeTurns = 2;
            restartedChargeThisTurn = true;
            enemy.isAstralCharge = true;
            enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.18));
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '🌟성운 결계 재전개!', 'status')];
          } else if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.29;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'blind_black', 2);
            skillLabel = '🐋 하늘고래 오케아노스의 [성운 산호 오로라파]!';
          } else {
            skillLabel = '❄️ 오케아노스의 [태고 성운 파동]!';
          }
        } else if (enemy.bossPattern === 'seraph_luminas') {
          if ((enemy.bossPhase ?? 1) >= 4 && enemy.turnCount % 6 === 0) {
            enemy.chargeTurns = 2;
            restartedChargeThisTurn = true;
            enemy.isAstralCharge = true;
            enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.18));
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '🌟천상 결계 재전개!', 'status')];
          } else if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.32;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'shock', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'blind_black', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            skillLabel = `🕊️ 신장 루미나스의 [육익 ${ELEMENTS[enemy.element].label} 창세 성광]!`;
          } else {
            skillLabel = `🕊️ 루미나스의 [${ELEMENTS[enemy.element].emoji} 천상 광익탄]!`;
          }
        } else if (enemy.bossPattern === 'orchard_pomona') {
          if (enemy.turnCount % 3 === 0) {
            const barrier = Math.round(enemy.maxHp * 0.11);
            enemy.shield = Math.max(enemy.shield, barrier);
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            floatingTexts = [
              ...floatingTexts,
              nextFloating('enemy', `사과 방벽 +${formatCombatNumber(barrier)}`, 'status'),
            ];
            atkMod *= 0.96;
            skillLabel = '🍎 고목지기 포모나의 [황금 꿀사과 방벽]!';
          } else {
            skillLabel = '🌿 포모나의 [꿀사과 가지 타격]!';
          }
        } else if (enemy.bossPattern === 'stained_vitrius') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.21;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'blind_black', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'shock', 2);
            skillLabel = '🌈 프리즘 성수 비트리우스의 [성가대 프리즘 뇌명]!';
          } else {
            skillLabel = '⚡ 비트리우스의 [오색 유리 깃털탄]!';
          }
        } else if (enemy.bossPattern === 'orrery_archimedes') {
          if (enemy.turnCount % 3 === 0) {
            const barrier = Math.round(enemy.maxHp * 0.13);
            enemy.shield = Math.max(enemy.shield, barrier);
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'atk_down_red', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            floatingTexts = [
              ...floatingTexts,
              nextFloating('enemy', `천구 방벽 +${formatCombatNumber(barrier)}`, 'status'),
            ];
            atkMod *= 1.18;
            skillLabel = '🪐 태엽 설계자 아키메데스의 [태엽 천구 공전 방벽]!';
          } else {
            skillLabel = '🪨 아키메데스의 [황동 위성 궤도탄]!';
          }
        } else if (enemy.bossPattern === 'treasury_mammon') {
          if ((enemy.bossPhase ?? 1) >= 2 && enemy.turnCount % 6 === 0) {
            enemy.chargeTurns = 2;
            restartedChargeThisTurn = true;
            enemy.isAstralCharge = true;
            enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.17));
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '🌟탐욕 결계 재전개!', 'status')];
          } else if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.28;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'burn', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            skillLabel = '👑 황금 마공 마몬의 [황금 보물고 화염 폭우]!';
          } else {
            skillLabel = '🔥 마몬의 [홍련 금화 탄환]!';
          }
        } else if (enemy.bossPattern === 'aurora_borealis') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.27;
            const barrier = Math.round(enemy.maxHp * 0.13);
            enemy.shield = Math.max(enemy.shield, barrier);
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'blind_black', 2);
            floatingTexts = [
              ...floatingTexts,
              nextFloating('enemy', `극광 장막 +${formatCombatNumber(barrier)}`, 'status'),
            ];
            skillLabel = '🌌 극광 여제 보레알리스의 [북극성 오로라 장막]!';
          } else {
            skillLabel = '❄️ 보레알리스의 [극광 수정 파편]!';
          }
        } else if (enemy.bossPattern === 'admiral_nautilus') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.28;
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'haste', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'shock', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '⚡항해 가속!', 'status')];
            skillLabel = '⚓ 시공 함장 노틸러스의 [침몰 성좌선 닻 뇌격]!';
          } else {
            skillLabel = '⚡ 노틸러스의 [시공 나침반 뇌탄]!';
          }
        } else if (enemy.bossPattern === 'forge_vulcan') {
          if ((enemy.bossPhase ?? 1) >= 2 && enemy.turnCount % 6 === 0) {
            enemy.chargeTurns = 2;
            restartedChargeThisTurn = true;
            enemy.isAstralCharge = true;
            enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.18));
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '🌟별불꽃 결계 재전개!', 'status')];
          } else if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.3;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'burn', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'atk_down_red', 2);
            skillLabel = '🔨 천상 대장신 발칸의 [미스릴 단조 화염 파동]!';
          } else {
            skillLabel = '🔥 발칸의 [별불꽃 모루 불티]!';
          }
        } else if (enemy.bossPattern === 'eternity_ouroboros') {
          if ((enemy.bossPhase ?? 1) >= 4 && enemy.turnCount % 6 === 0) {
            enemy.chargeTurns = 2;
            restartedChargeThisTurn = true;
            enemy.isAstralCharge = true;
            enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.19));
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 3);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '🌟영원 결계 재전개!', 'status')];
          } else if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.34;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'shock', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            skillLabel = `♾️ 영원 성좌룡 우로보로스의 [창세 수평선 · ${ELEMENTS[enemy.element].label} 공명]!`;
          } else {
            skillLabel = `♾️ 우로보로스의 [${ELEMENTS[enemy.element].emoji} 영원 성좌 환탄]!`;
          }
        } else if (enemy.bossPattern === 'pharos_keeper') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.24;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'blind_black', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'shock', 2);
            skillLabel = '🏮 은하 등대지기 파로스의 [뇌광 등대섬광]!';
          } else {
            skillLabel = '⚡ 파로스의 [등대 전광탄]!';
          }
        } else if (enemy.bossPattern === 'siren_lorelei') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.24;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'atk_down_red', 2);
            skillLabel = '🐚 산호 세이렌 로렐라이의 [산호 해류 자장가]!';
          } else {
            skillLabel = '❄️ 로렐라이의 [진주 빙류음]!';
          }
        } else if (enemy.bossPattern === 'sphinx_aion') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.25;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'blind_black', 2);
            skillLabel = '⏳ 시간 스핑크스 아이온의 [역중력 모래폭풍]!';
          } else {
            skillLabel = '🪨 아이온의 [부유 유적 석탄]!';
          }
        } else if (enemy.bossPattern === 'nebula_castor') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.3;
            if (enemy.element === 'fire') {
              hero.statuses = addOrRefreshStatus(hero.statuses, 'burn', 2);
              hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            } else {
              hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
              hero.statuses = addOrRefreshStatus(hero.statuses, 'blind_black', 2);
            }
            skillLabel = `♊ 성운 쌍둥이 카스토르의 [쌍성 거울 · ${ELEMENTS[enemy.element].label} 교차광]!`;
          } else {
            skillLabel = `♊ 카스토르의 [${ELEMENTS[enemy.element].emoji} 성운 잔상탄]!`;
          }
        } else if (enemy.bossPattern === 'ark_tiamat') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.32;
            const barrier = Math.round(enemy.maxHp * 0.14);
            enemy.shield = Math.max(enemy.shield, barrier);
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            floatingTexts = [
              ...floatingTexts,
              nextFloating('enemy', `태초 용린 +${formatCombatNumber(barrier)}`, 'status'),
            ];
            skillLabel = '🐉 태초룡 티아마트의 [태초 방주 해일룡파]!';
          } else {
            skillLabel = '❄️ 티아마트의 [심연 용린 빙탄]!';
          }
        } else if (enemy.bossPattern === 'dawn_lumiere') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.36;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'shock', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            skillLabel = `🌅 창세신 루미에르의 [영원한 새벽 · ${ELEMENTS[enemy.element].label} 창세파]!`;
          } else {
            skillLabel = `🌅 루미에르의 [${ELEMENTS[enemy.element].emoji} 여명 성광탄]!`;
          }
        } else if (enemy.bossPattern === 'manannan_ferry') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.24;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'blind_black', 2);
            skillLabel = '🛶 나룻배지기 마난난의 [안개 노 젓기 빙류파]!';
          } else {
            skillLabel = '❄️ 마난난의 [은빛 노 물보라]!';
          }
        } else if (enemy.bossPattern === 'oberon_spore') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.24;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'poison', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'atk_down_red', 2);
            skillLabel = '🌿 포자군주 오베론의 [발광 균사 수면 안개]!';
          } else {
            skillLabel = '🍄 오베론의 [요정 포자탄]!';
          }
        } else if (enemy.bossPattern === 'duchess_mab') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.25;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            skillLabel = '☕ 공작부인 매브의 [설탕 폭풍 찻잔 회전]!';
          } else {
            skillLabel = `🫖 매브의 [${ELEMENTS[enemy.element].emoji} 요정 찻잔 마탄]!`;
          }
        } else if (enemy.bossPattern === 'ogma_chronicler') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.31;
            if (enemy.element === 'lightning') {
              hero.statuses = addOrRefreshStatus(hero.statuses, 'shock', 2);
              hero.statuses = addOrRefreshStatus(hero.statuses, 'blind_black', 2);
            } else {
              hero.statuses = addOrRefreshStatus(hero.statuses, 'poison', 2);
              hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            }
            skillLabel = `📜 기록관 오그마의 [황금 단풍 룬 · ${ELEMENTS[enemy.element].label} 서사]!`;
          } else {
            skillLabel = `📜 오그마의 [${ELEMENTS[enemy.element].emoji} 단풍 깃펜탄]!`;
          }
        } else if (enemy.bossPattern === 'cernunnos_root') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.33;
            const barrier = Math.round(enemy.maxHp * 0.14);
            enemy.shield = Math.max(enemy.shield, barrier);
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'poison', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            floatingTexts = [
              ...floatingTexts,
              nextFloating('enemy', `세계수 뿌리 +${formatCombatNumber(barrier)}`, 'status'),
            ];
            skillLabel = '🦌 수호신 케르눈노스의 [고목 뿔 세계수 파동]!';
          } else {
            skillLabel = '🌿 케르눈노스의 [뿌리 룬 가시탄]!';
          }
        } else if (enemy.bossPattern === 'queen_titania') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.38;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'shock', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            skillLabel = `👑 사계절 여왕 티타니아의 [사계절 윤무 · ${ELEMENTS[enemy.element].label} 왕권파]!`;
          } else {
            skillLabel = `👑 티타니아의 [${ELEMENTS[enemy.element].emoji} 요정 왕관 성광탄]!`;
          }
        } else if (enemy.bossPattern === 'windmill_baron') {
          if (enemy.turnCount % 3 === 0) {
            const barrier = Math.round(enemy.maxHp * 0.11);
            enemy.shield = Math.max(enemy.shield, barrier);
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            floatingTexts = [
              ...floatingTexts,
              nextFloating('enemy', `호박 결계 +${formatCombatNumber(barrier)}`, 'status'),
            ];
            atkMod *= 0.94;
            skillLabel = '🌾 풍차 남작의 [풍차의 호박 결계파]!';
          } else {
            skillLabel = '🌿 풍차 남작의 [회전 덩굴 채찍]!';
          }
        } else if (enemy.bossPattern === 'aqueduct_hydradrake') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.22;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            skillLabel = '💧 수로 히드라드레이크의 [수정 빙류 브레스]!';
          } else {
            skillLabel = '❄️ 히드라드레이크의 [지하 수압 냉탄]!';
          }
        } else if (enemy.bossPattern === 'marsh_alchemist') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.18;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'poison', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'atk_down_red', 2);
            skillLabel = '⚗️ 늪지 연금술사의 [자수정 맹독 안개]!';
          } else {
            skillLabel = '🌿 연금술사의 [부식 시약 투척]!';
          }
        } else if (enemy.bossPattern === 'warden_cerberus') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.24;
            hero.statuses = addOrRefreshStatus(hero.statuses, 'burn', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'shock', 2);
            skillLabel = '🔥 파수견 케르베로스의 [삼두 잔불 물기]!';
          } else {
            skillLabel = '🔥 케르베로스의 [화뢰 송곳니]!';
          }
        } else if (enemy.bossPattern === 'mirror_archmage') {
          if (enemy.turnCount % 3 === 0) {
            const nextEl = enemy.element === 'ice' ? 'lightning' : 'ice';
            enemy.element = nextEl;
            enemy.elementShiftCount = (enemy.elementShiftCount ?? 0) + 1;
            const barrier = Math.round(enemy.maxHp * 0.13);
            enemy.shield = Math.max(enemy.shield, barrier);
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'blind_black', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
            floatingTexts = [
              ...floatingTexts,
              nextFloating('enemy', `🪞수경 반전(${ELEMENTS[nextEl].emoji})`, 'reaction'),
            ];
            atkMod *= 1.15;
            skillLabel = `🪞 아스텔의 [환영 수경 반전 · ${ELEMENTS[nextEl].label}]!`;
          } else {
            skillLabel = '🪞 아스텔의 [수경 프리즘 마탄]!';
          }
        } else if (enemy.bossPattern === 'marionette_queen') {
          if (enemy.turnCount % 3 === 0) {
            atkMod *= 1.24;
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'haste', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
            hero.statuses = addOrRefreshStatus(hero.statuses, 'atk_down_red', 2);
            floatingTexts = [
              ...floatingTexts,
              nextFloating('enemy', '⚡태엽 가속!', 'status'),
            ];
            skillLabel = '🧵 코펠리아의 [황금 태엽실 구속 왈츠]!';
          } else {
            skillLabel = '🌹 코펠리아의 [장미 태엽 론도]!';
          }
        } else if (
          enemy.bossPattern === 'scarecrow' &&
          enemy.turnCount % 3 === 0
        ) {
          atkMod *= 1.15;
          const debuff: StatusEffectId = enemy.element === 'lightning' ? 'shock' : 'burn';
          hero.statuses = addOrRefreshStatus(hero.statuses, debuff, 2);
          floatingTexts = [
            ...floatingTexts,
            nextFloating('hero', debuff === 'shock' ? '⚡감전' : '🔥화상', 'status'),
          ];
          skillLabel =
            enemy.element === 'lightning'
              ? '⚡ 과부하 허수아비 골렘의 [제논 코어 스파크 방전]!'
              : '🔥 허수아비 골렘의 [짚단 회오리 불꽃]!';
        } else if (
          enemy.bossPattern === 'owl' &&
          enemy.turnCount % 3 === 0
        ) {
          atkMod *= 1.18;
          hero.statuses = addOrRefreshStatus(hero.statuses, 'shock', 2);
          
          skillLabel = '🦉 고대 올빼미 수호상의 [별빛 심판의 뇌성 날개]!';
        } else if (
          enemy.bossPattern === 'frost_colossus' &&
          enemy.turnCount % 3 === 0
        ) {
          const barrier = Math.round(enemy.maxHp * 0.12);
          enemy.shield = Math.max(enemy.shield, barrier);
          enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 2);
          hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
          floatingTexts = [
            ...floatingTexts,
            nextFloating('enemy', `빙결 장벽 +${barrier}`, 'status'),
          ];
          atkMod *= 0.85;
          skillLabel = '❄️ 얼음 호수 결계 거수의 [서리 결계파]!';
        } else if (
          enemy.bossPattern === 'clockwork_warden' &&
          enemy.turnCount % 3 === 0
        ) {
          const barrier = Math.round(enemy.maxHp * 0.13);
          enemy.shield = Math.max(enemy.shield, barrier);
          enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 2);
          hero.statuses = addOrRefreshStatus(hero.statuses, 'atk_down_red', 2);
          floatingTexts = [
            ...floatingTexts,
            nextFloating('enemy', `황금 태엽장벽 +${barrier}`, 'status'),
          ];
          atkMod *= 0.9;
          skillLabel = '⚙️ 황금 태엽 수호기사의 [시침 결계 충격]!';
        } else if (enemy.bossPattern === 'masked_raven') {
          if (enemy.bossPhase === 2 && enemy.turnCount % 4 === 0) {
            enemy.chargeTurns = 2;
            restartedChargeThisTurn = true;
            enemy.isAstralCharge = false;
            enemy.shield = Math.max(enemy.shield, Math.round(enemy.maxHp * 0.1));
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 2);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '⚡과부하 재차징!', 'status')];
          } else if (enemy.turnCount % 3 === 0) {
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'haste', 2);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '⚡신속!', 'status')];
          }
          if (Math.random() < 0.35) {
            const debuff: StatusEffectId = Math.random() < 0.5 ? 'shock' : 'blind_black';
            hero.statuses = addOrRefreshStatus(hero.statuses, debuff, 2);
          }
          skillLabel = '⚡ 레이븐의 [고압 번개 연타]!';
        } else if (enemy.bossPattern === 'astra_dragon') {
          if (enemy.turnCount % 3 === 0) {
            enemy.statuses = addOrRefreshStatus(enemy.statuses, 'haste', 2);
            floatingTexts = [...floatingTexts, nextFloating('enemy', '✦성광 가속!', 'status')];
          }
          if (Math.random() < 0.32) {
            const elDebuff: StatusEffectId =
              enemy.element === 'fire'
                ? 'burn'
                : enemy.element === 'ice'
                  ? 'slow_yellow'
                  : enemy.element === 'earth'
                    ? 'poison'
                    : 'blind_black';
            hero.statuses = addOrRefreshStatus(hero.statuses, elDebuff, 2);
          }
          skillLabel = `🐉 아스트라의 [${ELEMENTS[enemy.element].emoji} 성좌 마력파]!`;
        }

        const isNightCrowScythe =
          enemy.bossPattern === 'night_crow' && (enemy.turnCount ?? 0) % 3 === 0;
        const isCrystalKingWall =
          enemy.bossPattern === 'crystal_king' && (enemy.turnCount ?? 0) % 3 === 0;
        const isCometDrakeBreath =
          enemy.bossPattern === 'comet_drake' && (enemy.turnCount ?? 0) % 3 === 0;
        const isChronoHoundRush =
          enemy.bossPattern === 'chrono_hound' && (enemy.turnCount ?? 0) % 3 === 0;
        const isCoralTurtleTide =
          enemy.bossPattern === 'coral_turtle' && (enemy.turnCount ?? 0) % 3 === 0;
        const isGrimoireStorm =
          enemy.bossPattern === 'grimoire_archon' && (enemy.turnCount ?? 0) % 3 === 0;
        const isMandragoraSpore =
          enemy.bossPattern === 'mandragora_queen' && (enemy.turnCount ?? 0) % 3 === 0;
        const isSolarLionRoar =
          enemy.bossPattern === 'solar_lion' && (enemy.turnCount ?? 0) % 3 === 0;
        const isWindmillBaronWave =
          enemy.bossPattern === 'windmill_baron' && (enemy.turnCount ?? 0) % 3 === 0;
        const isHydradrakeBreath =
          !isHydradrakeUnleash &&
          enemy.bossPattern === 'aqueduct_hydradrake' &&
          (enemy.turnCount ?? 0) % 3 === 0;
        const isMarshMist =
          !isMarshAlchemistUnleash &&
          enemy.bossPattern === 'marsh_alchemist' &&
          (enemy.turnCount ?? 0) % 3 === 0;
        const isCerberusBite =
          !isCerberusUnleash &&
          enemy.bossPattern === 'warden_cerberus' &&
          (enemy.turnCount ?? 0) % 3 === 0;
        const isRoseQueenSpin =
          !isRoseQueenUnleash &&
          enemy.bossPattern === 'rose_queen_alice' &&
          (enemy.turnCount ?? 0) % 3 === 0;
        const isZephyrosVolley =
          !isZephyrosUnleash &&
          enemy.bossPattern === 'zephyros_archon' &&
          (enemy.turnCount ?? 0) % 3 === 0;
        const isStarfallWave =
          !isStarfallUnleash &&
          enemy.bossPattern === 'starfall_celestia' &&
          (enemy.turnCount ?? 0) % 3 === 0;
        const isOrchardPomonaWall =
          enemy.bossPattern === 'orchard_pomona' && (enemy.turnCount ?? 0) % 3 === 0;
        const isStainedVitriusStorm =
          !isStainedVitriusUnleash &&
          enemy.bossPattern === 'stained_vitrius' &&
          (enemy.turnCount ?? 0) % 3 === 0;
        const isOrreryWall =
          !isOrreryUnleash &&
          enemy.bossPattern === 'orrery_archimedes' &&
          (enemy.turnCount ?? 0) % 3 === 0;
        const isAuroraVeil =
          !isAuroraUnleash &&
          enemy.bossPattern === 'aurora_borealis' &&
          (enemy.turnCount ?? 0) % 3 === 0;
        const isNautilusAnchor =
          !isNautilusUnleash &&
          enemy.bossPattern === 'admiral_nautilus' &&
          (enemy.turnCount ?? 0) % 3 === 0;
        const isPharosFlash =
          !isPharosUnleash &&
          enemy.bossPattern === 'pharos_keeper' &&
          (enemy.turnCount ?? 0) % 3 === 0;
        const isSirenAria =
          !isSirenUnleash &&
          enemy.bossPattern === 'siren_lorelei' &&
          (enemy.turnCount ?? 0) % 3 === 0;
        const isSphinxStorm =
          !isSphinxUnleash &&
          enemy.bossPattern === 'sphinx_aion' &&
          (enemy.turnCount ?? 0) % 3 === 0;
        const isManannanWave =
          !isManannanUnleash &&
          enemy.bossPattern === 'manannan_ferry' &&
          (enemy.turnCount ?? 0) % 3 === 0;
        const isOberonSpore =
          !isOberonUnleash &&
          enemy.bossPattern === 'oberon_spore' &&
          (enemy.turnCount ?? 0) % 3 === 0;
        const isDuchessMabTea =
          !isDuchessMabUnleash &&
          enemy.bossPattern === 'duchess_mab' &&
          (enemy.turnCount ?? 0) % 3 === 0;
        const isCh5Special =
          !isAstralUnleash && isCh5AstralBoss && (enemy.turnCount ?? 0) % 3 === 0;

        if (isNightCrowScythe) {
          atkMod *= 1.28;
          hero.statuses = addOrRefreshStatus(hero.statuses, 'blind_black', 2);
          hero.statuses = addOrRefreshStatus(hero.statuses, 'atk_down_red', 2);
          
          skillLabel = '💀 밤의 사신 크로우의 [사신의 낫 베기]!';
        } else if (enemy.bossPattern === 'night_crow') {
          if (Math.random() < 0.3) {
            hero.statuses = addOrRefreshStatus(hero.statuses, 'shock', 2);
          }
          skillLabel = '🦅 크로우의 [칠흑 깃털 뇌격]!';
        } else if (isCrystalKingWall) {
          const barrier = Math.round(enemy.maxHp * 0.11);
          enemy.shield = Math.max(enemy.shield, barrier);
          enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 2);
          hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
          floatingTexts = [
            ...floatingTexts,
            nextFloating('enemy', `수정 방벽 +${barrier}`, 'status'),
          ];
          atkMod *= 0.9;
          skillLabel = '💎 수정 슬라임 킹의 [수정 광선 방벽]!';
        } else if (isCometDrakeBreath) {
          atkMod *= 1.24;
          hero.statuses = addOrRefreshStatus(hero.statuses, 'burn', 2);
          
          skillLabel = '☄️ 성좌 혜성 비룡의 [성좌 혜성 브레스]!';
        } else if (isChronoHoundRush) {
          atkMod *= 1.22;
          enemy.statuses = addOrRefreshStatus(enemy.statuses, 'haste', 2);
          hero.statuses = addOrRefreshStatus(hero.statuses, 'shock', 2);
          floatingTexts = [
            ...floatingTexts,
            nextFloating('enemy', '⚡시침 가속!', 'status'),
          ];
          skillLabel = '⚙️ 시간 사냥개의 [시침 가속 돌진]!';
        } else if (isCoralTurtleTide) {
          const barrier = Math.round(enemy.maxHp * 0.12);
          enemy.shield = Math.max(enemy.shield, barrier);
          enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 2);
          hero.statuses = addOrRefreshStatus(hero.statuses, 'slow_yellow', 2);
          floatingTexts = [
            ...floatingTexts,
            nextFloating('enemy', `산호 방벽 +${barrier}`, 'status'),
          ];
          atkMod *= 0.94;
          skillLabel = '🐚 산호초 제왕 거북의 [산호 해류 방벽]!';
        } else if (isGrimoireStorm) {
          atkMod *= 1.2;
          hero.statuses = addOrRefreshStatus(hero.statuses, 'blind_black', 2);
          hero.statuses = addOrRefreshStatus(hero.statuses, 'shock', 2);
          
          skillLabel = '📖 금서고 마도서 군주의 [금서 룬 폭뢰]!';
        } else if (isMandragoraSpore) {
          const barrier = Math.round(enemy.maxHp * 0.1);
          enemy.shield = Math.max(enemy.shield, barrier);
          enemy.statuses = addOrRefreshStatus(enemy.statuses, 'shield', 2);
          hero.statuses = addOrRefreshStatus(hero.statuses, 'poison', 2);
          hero.statuses = addOrRefreshStatus(hero.statuses, 'atk_down_red', 2);
          floatingTexts = [
            ...floatingTexts,
            nextFloating('enemy', `가시 방벽 +${barrier}`, 'status'),
          ];
          atkMod *= 1.08;
          skillLabel = '🌹 만드라고라 여왕의 [달빛 가시 포자진]!';
        } else if (isSolarLionRoar) {
          atkMod *= 1.24;
          hero.statuses = addOrRefreshStatus(hero.statuses, 'burn', 2);
          hero.statuses = addOrRefreshStatus(hero.statuses, 'def_down_blue', 2);
          
          skillLabel = '☀️ 태양로 성수 레오니스의 [백양의 성염 포효]!';
        }

        const baseRawDmg = Math.max(
          4,
          Math.round((enemy.matk * atkMod - hero.def * 0.55) * heroShockMult)
        );
        const rawDmg =
          constel.damageReductionPct > 0
            ? Math.max(1, Math.round(baseRawDmg * Math.max(0, 1 - constel.damageReductionPct / 100)))
            : baseRawDmg;
        let remaining = rawDmg;

        let absorbedByShield = 0;
        if (hero.shield > 0) {
          const absorbed = Math.min(hero.shield, remaining);
          hero.shield -= absorbed;
          remaining -= absorbed;
          absorbedByShield = absorbed;
          if (hero.shield <= 0) {
            hero.statuses = removeStatus(hero.statuses, 'shield');
          }
        }
        const hpDamageDealt = clampNonNegFinite(remaining, 0);
        const shieldBlocked = absorbedByShield > 0;

        hero.hp = Math.max(0, hero.hp - remaining);
        heroAnim = 'hit';
        enemyAnim = 'cast';
        const isMidBossSpecial =
          isNightCrowScythe ||
          isCrystalKingWall ||
          isCometDrakeBreath ||
          isChronoHoundRush ||
          isCoralTurtleTide ||
          isGrimoireStorm ||
          isMandragoraSpore ||
          isSolarLionRoar ||
          isWindmillBaronWave ||
          isHydradrakeBreath ||
          isMarshMist ||
          isCerberusBite ||
          isRoseQueenSpin ||
          isZephyrosVolley ||
          isStarfallWave ||
          isOrchardPomonaWall ||
          isStainedVitriusStorm ||
          isOrreryWall ||
          isAuroraVeil ||
          isNautilusAnchor ||
          isPharosFlash ||
          isSirenAria ||
          isSphinxStorm ||
          isManannanWave ||
          isOberonSpore ||
          isDuchessMabTea ||
          isCh5Special;
        const bossSkillRank: BossSkillRank | undefined = enemy.isBoss
          ? isBigUnleash
            ? 'ultimate'
            : !restartedChargeThisTurn &&
                (enemy.turnCount ?? 0) > 0 &&
                (enemy.turnCount ?? 0) % 3 === 0
              ? 'signature'
              : 'normal'
          : undefined;
        let enemyVfxTier =
          isAstraUnleash || isAstralUnleash ? 3 : isRavenUnleash || isMidBossSpecial ? 2 : 1;
        if (bossSkillRank === 'ultimate') {
          enemyVfxTier = 3;
        } else if (bossSkillRank === 'signature') {
          enemyVfxTier = Math.max(2, enemyVfxTier);
        }
        let enemyCalloutName = isAstralUnleash
          ? enemy.bossPattern === 'founder_echo'
            ? '창세 12궁 성좌 대폭발'
            : enemy.bossPattern === 'eclipse_leviathan'
              ? '개기일식 초신성 브레스'
              : enemy.bossPattern === 'chronos_archivist'
                ? '영원 서고 시공간 붕괴'
                : enemy.bossPattern === 'glacier_wyrm'
                  ? '만년빙하 절대영도 대폭발'
                  : enemy.bossPattern === 'archduke_balor'
                    ? '지옥염 마갑 초신성 참격'
                    : enemy.bossPattern === 'demon_king_malleus'
                      ? '천년 칠흑 성식 종언의 심판검'
                      : enemy.bossPattern === 'magitek_colossus'
                        ? '성좌 주포 과출력 일제포격'
                        : enemy.bossPattern === 'eclipse_twins'
                          ? '쌍성 개기일식 종언연격'
                          : enemy.bossPattern === 'equinox_astraea'
                            ? '주야평분 황금 천칭 대심판'
                            : enemy.bossPattern === 'skywhale_okeanos'
                              ? '성운 해역 태고 창세곡'
                              : enemy.bossPattern === 'seraph_luminas'
                                ? '창세 에테리아 신성 천벌'
                                : enemy.bossPattern === 'treasury_mammon'
                                  ? '황금 탐욕 초월 대붕괴'
                                  : enemy.bossPattern === 'forge_vulcan'
                                    ? '별불꽃 신단조 대성염'
                                    : enemy.bossPattern === 'eternity_ouroboros'
                                      ? '영원 환상 우로보로스 종언파'
                                      : enemy.bossPattern === 'nebula_castor'
                                        ? '쌍성 성운 초신성 폭발'
                                        : enemy.bossPattern === 'ark_tiamat'
                                          ? '성좌 방주 태초 빙해폭발'
                                          : enemy.bossPattern === 'dawn_lumiere'
                                            ? '영원 여명 창세 심판'
                                            : enemy.bossPattern === 'ogma_chronicler'
                                              ? '가을 룬 서고 심판'
                                              : enemy.bossPattern === 'cernunnos_root'
                                                ? '세계수 태초 뿌리 대붕괴'
                                                : enemy.bossPattern === 'queen_titania'
                                                  ? '사계절 여왕 대관식'
                                                  : enemy.bossPattern === 'archbishop_malakai'
                                                    ? '마왕혈 개기일식 대붕괴'
                                                    : '성좌 대시련 초월 폭발'
          : isAstraUnleash
            ? '별빛 성좌 브레스'
            : isRavenUnleash
              ? '암흑 과부하 방출'
              : isHydradrakeUnleash
                ? '지하 빙류 대분출'
                : isMarshAlchemistUnleash
                  ? '맹독 안개 연쇄폭발'
                  : isCerberusUnleash
                    ? '삼두 화뢰 폭주연격'
                    : isRoseQueenUnleash
                      ? '장미 시계탑 정각 포격'
                      : isZephyrosUnleash
                        ? '폭풍 나침반 창공 뇌격'
                        : isStarfallUnleash
                          ? '은하 역류 성좌 해일'
                          : isStainedVitriusUnleash
                            ? '색유리 프리즘 성광포'
                            : isOrreryUnleash
                              ? '대천구 행성 직렬 포격'
                              : isAuroraUnleash
                                ? '극광 프리즘 영원설'
                                : isNautilusUnleash
                                  ? '시공 성좌선 주포 일제사격'
                                  : isPharosUnleash
                                    ? '은하 등대 성광포'
                                    : isSirenUnleash
                                      ? '심해 성운 대아리아'
                                      : isSphinxUnleash
                                        ? '무중력 시공간 대역전'
                                        : isManannanUnleash
                                          ? '은안개 대나룻 해일'
                                          : isOberonUnleash
                                            ? '달빛 환몽 포자 폭풍'
                                            : isDuchessMabUnleash
                                              ? '홍차 폭주 만찬회'
                                              : isCh5Special
                                                ? enemy.bossPattern === 'founder_echo'
                                                  ? '창세 성좌의 심판광'
                                                  : enemy.bossPattern === 'eclipse_leviathan'
                                                    ? '개기일식 코로나 숨결'
                                                    : enemy.bossPattern === 'glacier_wyrm'
                                                      ? '영구동토의 성좌 빙람'
                                                      : enemy.bossPattern === 'archduke_balor'
                                                        ? '홍련 지옥화 미늘창'
                                                        : enemy.bossPattern === 'demon_king_malleus'
                                                          ? '칠흑 성식 왕권 검기'
                                                          : enemy.bossPattern === 'magitek_colossus'
                                                            ? '성좌 주포 일제포격'
                                                            : enemy.bossPattern === 'eclipse_twins'
                                                              ? '쌍성 일식 협공참'
                                                              : enemy.bossPattern === 'equinox_astraea'
                                                                ? '황금 천칭 주야 심판'
                                                                : enemy.bossPattern === 'skywhale_okeanos'
                                                                  ? '성운 산호 오로라파'
                                                                  : enemy.bossPattern === 'seraph_luminas'
                                                                    ? '육익 창세 성광'
                                                                    : enemy.bossPattern === 'treasury_mammon'
                                                                      ? '황금 보물고 화염 폭우'
                                                                      : enemy.bossPattern === 'forge_vulcan'
                                                                        ? '미스릴 단조 화염 파동'
                                                                        : enemy.bossPattern === 'eternity_ouroboros'
                                                                          ? '창세 수평선 성좌 공명'
                                                                          : enemy.bossPattern === 'nebula_castor'
                                                                            ? '쌍성 거울 교차광'
                                                                            : enemy.bossPattern === 'ark_tiamat'
                                                                              ? '태초 방주 해일룡파'
                                                                              : enemy.bossPattern === 'dawn_lumiere'
                                                                                ? '영원한 새벽 창세파'
                                                                                : enemy.bossPattern === 'ogma_chronicler'
                                                                                  ? '황금 단풍 룬 서사'
                                                                                  : enemy.bossPattern === 'cernunnos_root'
                                                                                    ? '고목 뿔 세계수 파동'
                                                                                    : enemy.bossPattern === 'queen_titania'
                                                                                      ? '사계절 윤무 왕권파'
                                                                                      : enemy.bossPattern === 'archbishop_malakai'
                                                                                        ? '일식회 대주교의 흑뢰 심판'
                                                                                        : '역행의 모래시계'
                                                : isNightCrowScythe
                                                  ? '사신의 낫 베기'
                                                  : isCrystalKingWall
                                                    ? '수정 광선 방벽'
                                                    : isCometDrakeBreath
                                                      ? '성좌 혜성 브레스'
                                                      : isChronoHoundRush
                                                        ? '시침 가속 돌진'
                                                        : isCoralTurtleTide
                                                          ? '산호 해류 방벽'
                                                          : isGrimoireStorm
                                                            ? '금서 룬 폭뢰'
                                                            : isMandragoraSpore
                                                              ? '달빛 가시 포자진'
                                                              : isSolarLionRoar
                                                                ? '백양의 성염 포효'
                                                                : isWindmillBaronWave
                                                                  ? '풍차의 호박 결계파'
                                                                  : isHydradrakeBreath
                                                                    ? '수정 빙류 브레스'
                                                                    : isMarshMist
                                                                      ? '자수정 맹독 안개'
                                                                      : isCerberusBite
                                                                        ? '삼두 잔불 물기'
                                                                        : isRoseQueenSpin
                                                                          ? '하트 트럼프 회전난무'
                                                                          : isZephyrosVolley
                                                                            ? '창공 회오리 함대포'
                                                                            : isStarfallWave
                                                                              ? '은하 폭포 수룡격'
                                                                              : isOrchardPomonaWall
                                                                                ? '황금 꿀사과 방벽'
                                                                                : isStainedVitriusStorm
                                                                                  ? '성가대 프리즘 뇌명'
                                                                                  : isOrreryWall
                                                                                    ? '태엽 천구 공전 방벽'
                                                                                    : isAuroraVeil
                                                                                      ? '북극성 오로라 장막'
                                                                                      : isNautilusAnchor
                                                                                        ? '침몰 성좌선 닻 뇌격'
                                                                                        : isPharosFlash
                                                                                          ? '뇌광 등대섬광'
                                                                                          : isSirenAria
                                                                                            ? '산호 해류 자장가'
                                                                                            : isSphinxStorm
                                                                                              ? '역중력 모래폭풍'
                                                                                              : isManannanWave
                                                                                                ? '안개 노 젓기 빙류파'
                                                                                                : isOberonSpore
                                                                                                  ? '발광 균사 수면 안개'
                                                                                                  : isDuchessMabTea
                                                                                                    ? '설탕 폭풍 찻잔 회전'
                                                                                                    : undefined;
        if (enemy.isBoss && bossSkillRank && bossSkillRank !== 'normal' && !enemyCalloutName) {
          enemyCalloutName = getBossSignatureVisualSpec(enemy.monsterId, bossSkillRank).title;
        }
        const enemyAttackVfx = makeVfx(
          enemy.element,
          'enemy',
          'hero',
          'enemy_bolt',
          isBigUnleash ? 3 : isMidBossSpecial ? 2 : 1,
          enemyCalloutName,
          enemyVfxTier,
          {
            ...(enemy.isBoss && bossSkillRank
              ? {
                  bossMonsterId: enemy.monsterId,
                  bossPattern: enemy.bossPattern,
                  bossSkillRank,
                  isAstralBarrierUnleash: wasAstralUnleash,
                }
              : {}),
            shieldBlocked,
            hpDamageDealt,
          }
        );
        enemyActiveVfx = enemyAttackVfx;
        if (!allySpawnedVfxThisTick) {
          activeVfx = enemyAttackVfx;
        }
        floatingTexts = [
          ...floatingTexts,
          nextFloating(
            'hero',
            remaining === 0 ? '방어!' : `-${formatCombatNumber(remaining)}`,
            remaining === 0 ? 'status' : 'damage'
          ),
        ];
        lastActionText =
          remaining === 0
            ? `🛡️ ${enemy.name}의 공격을 보호막으로 완벽히 막아냈습니다!`
            : `✨ ${skillLabel} ${formatCombatNumber(remaining)} 피해`;

        // v6.1 Nurse Clara's Once-Per-Battle Emergency Elixir (HP <= 32% while alive -> instant heal + 1 debuff cleanse!)
        if (
          hero.hp > 0 &&
          hero.hp <= Math.round(hero.maxHp * 0.32) &&
          !hero.infirmaryElixirUsed
        ) {
          hero.infirmaryElixirUsed = true;
          const healPct = getInfirmaryElixirHealPct(save);
          const elixirHeal = Math.max(18, Math.round(hero.maxHp * healPct));
          hero.hp = Math.min(hero.maxHp, hero.hp + elixirHeal);
          const negIdx = hero.statuses.findIndex((s) => NEGATIVE_HERO_DEBUFFS.has(s.id));
          if (negIdx >= 0) {
            hero.statuses = hero.statuses.filter((_, i) => i !== negIdx);
          }
          floatingTexts = [
            ...floatingTexts,
            nextFloating('hero', `💖 비약 +${formatCombatNumber(elixirHeal)}`, 'heal'),
          ];
          lastActionText = `💖 클라라 선생님의 [응급 비약] 발동! HP +${formatCombatNumber(elixirHeal)} 회복 & 상태이상 정화!`;
        }

        // After Raven, Astra, or Ch.5 Abyss Boss unleashes charged blast, recoil exposes a defensive opening
        if (isBigUnleash && hero.hp > 0) {
          enemy.statuses = addOrRefreshStatus(enemy.statuses, 'def_down_blue', 2);
          floatingTexts = [...floatingTexts, nextFloating('enemy', '🔵마력 반동!', 'status')];
          lastActionText = isAstralUnleash
            ? '🌟 초월 결계 폭발을 버텨냈습니다! 보스에게 방어 약화 틈이 열렸습니다!'
            : isAstraUnleash
              ? '✦ 별빛 성좌 브레스를 견뎌냈습니다! 아스트라의 결계에 방어 약화 틈이 열렸습니다!'
              : '⚡ 암흑 과부하를 버텨냈습니다! 레이븐에게 마력 반동(방어 약화)이 발생했습니다!';
        }

        if (hero.hp <= 0) {
          return {
            battle: sanitizeBattleNumbers({
              ...prev,
              hero,
              pet,
              subPet,
              enemy,
              spellCooldowns: cooldowns,
              originGauge,
              originLockoutMs,
              strikerCooldownTurns,
              lastActionText:
                prev.mode === 'exam'
                  ? '시험에 아쉽게 실패했습니다. 속성 세팅과 수업을 보강해 다시 도전해 보세요!'
                  : prev.mode === 'mock'
                    ? '모의전 종료! 속성·카드·스트라이커 조합을 보강해 다시 도전해 보세요!'
                    : prev.mode === 'tower'
                      ? `⏳ 무한 시계탑 ${prev.towerFloor ?? 1}층 도전 종료! 기록이 저장되었습니다.`
                      : prev.mode === 'boss_rush'
                        ? `⚔️ 보스 러시 Wave ${prev.bossRushWave ?? 1} 도전 종료!`
                        : '잠시 휴식하며 체력을 회복합니다...',
              activeVfx,
              strikerActiveVfx,
              enemyActiveVfx,
              heroAnim: 'hit',
              enemyAnim,
              petAnim,
              subPetAnim,
              floatingTexts: capFloaters(floatingTexts),
              waveTransitionMs: 800,
            }),
            outcome: 'defeat',
            ...exportBreakdown(),
          };
        }
      }
    }
  }

  return {
    battle: sanitizeBattleNumbers({
      ...prev,
      hero,
      pet,
      subPet,
      enemy,
      spellCooldowns: cooldowns,
      originGauge,
      originLockoutMs,
      strikerCooldownTurns,
      lastActionText,
      activeVfx,
      strikerActiveVfx,
      enemyActiveVfx,
      heroAnim,
      enemyAnim,
      petAnim,
      subPetAnim,
      floatingTexts: capFloaters(floatingTexts),
    }),
    outcome: 'ongoing',
    ...exportBreakdown(),
  };
}

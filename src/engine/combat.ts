import { ELEMENTS, getElementMultiplier, STATUS_META } from '../data/elements';
import { MONSTER_MAP, ZONE_MAP } from '../data/monsters';
import { PET_MAP } from '../data/pets';
import { SPELL_MAP } from '../data/spells';
import { STORY_MAP } from '../data/stories';
import type {
  ActiveStatus,
  BattleState,
  BattleVfx,
  ElementType,
  FloatingText,
  PlayerSaveState,
  SpellData,
  StatusEffectId,
} from '../types/game';
import { computeHeroStats } from './progression';

let floatingIdCounter = 1;
let vfxIdCounter = 1;

function nextFloating(
  target: FloatingText['target'],
  text: string,
  kind: FloatingText['kind']
): FloatingText {
  floatingIdCounter += 1;
  return { id: floatingIdCounter, target, text, kind, createdAt: Date.now() };
}

function hasStatus(list: ActiveStatus[], id: StatusEffectId): boolean {
  return list.some((s) => s.id === id && s.turns > 0);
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

function tickStatusesOnTurnStart(
  list: ActiveStatus[],
  maxHp: number
): { nextList: ActiveStatus[]; dotDamage: number; frozen: boolean } {
  let dotDamage = 0;
  let frozen = false;
  const nextList: ActiveStatus[] = [];

  for (const st of list) {
    if (st.id === 'burn') dotDamage += Math.max(4, Math.round(maxHp * 0.06));
    if (st.id === 'poison') dotDamage += Math.max(5, Math.round(maxHp * 0.07));
    if (st.id === 'freeze') frozen = true;
    if (st.turns - 1 > 0) {
      nextList.push({ ...st, turns: st.turns - 1 });
    }
  }
  return { nextList, dotDamage, frozen };
}

export function pickRandomZoneMonsterId(zoneId: string, prevId?: string): string {
  const zone = ZONE_MAP[zoneId] ?? ZONE_MAP.hill_trail;
  const pool = zone.monsterIds;
  if (pool.length <= 1) return pool[0];
  const candidates = pool.filter((id) => id !== prevId);
  const pickFrom = candidates.length > 0 && Math.random() < 0.7 ? candidates : pool;
  return pickFrom[Math.floor(Math.random() * pickFrom.length)];
}

export function createBattleState(
  save: PlayerSaveState,
  mode: 'farm' | 'exam',
  examEpisodeId?: string,
  prevMonsterId?: string
): BattleState {
  const stats = computeHeroStats(save);
  let monsterId: string;
  let zoneId = save.currentZoneId;

  if (mode === 'exam' && examEpisodeId) {
    const ep = STORY_MAP[examEpisodeId];
    monsterId = ep?.examBossId ?? 'boss_scarecrow_golem';
    const mon = MONSTER_MAP[monsterId];
    if (mon) zoneId = mon.zoneId;
  } else {
    monsterId = pickRandomZoneMonsterId(zoneId, prevMonsterId);
  }

  const mon = MONSTER_MAP[monsterId] ?? MONSTER_MAP.mon_leaf_sprite;
  const petData = save.activePetId ? PET_MAP[save.activePetId] : null;
  const heroEl: ElementType = save.starterElement ?? 'fire';

  return {
    mode,
    examEpisodeId,
    zoneId,
    hero: {
      name: save.playerName,
      element: heroEl,
      sprite: `./assets/hero/hero_grade1_${heroEl}.webp`,
      hp: stats.maxHp,
      maxHp: stats.maxHp,
      mp: stats.maxMp,
      maxMp: stats.maxMp,
      matk: stats.matk,
      def: stats.def,
      spd: stats.spd,
      atb: 30,
      shield: 0,
      statuses: [],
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
    enemy: {
      monsterId: mon.id,
      isBoss: Boolean(mon.isBoss),
      name: mon.name,
      element: mon.element,
      sprite: mon.sprite,
      hp: mon.baseHp,
      maxHp: mon.baseHp,
      mp: 0,
      maxMp: 0,
      matk: mon.baseAtk,
      def: mon.baseDef,
      spd: mon.baseSpd,
      atb: 10,
      shield: 0,
      statuses: [],
    },
    spellCooldowns: {},
    lastActionText: mon.isBoss
      ? `🎓 시험 보스 [${mon.name}] 등장! (${ELEMENTS[mon.element].emoji}${ELEMENTS[mon.element].label})`
      : `${mon.name} 구름과 조우했습니다!`,
    activeVfx: null,
    heroAnim: 'idle',
    enemyAnim: 'idle',
    petAnim: 'idle',
    floatingTexts: [],
    waveTransitionMs: 0,
  };
}

function chooseAutoSpell(
  save: PlayerSaveState,
  battle: BattleState
): SpellData | null {
  const readySpells = save.equippedSpells
    .map((id) => SPELL_MAP[id])
    .filter(
      (s): s is SpellData =>
        Boolean(s) &&
        (battle.spellCooldowns[s.id] ?? 0) <= 0 &&
        battle.hero.mp >= s.mpCost
    );

  if (readySpells.length === 0) return null;

  const hpRatio = battle.hero.hp / Math.max(1, battle.hero.maxHp);
  const healThreshold =
    save.autoDeckMode === 'defensive'
      ? 0.72
      : save.autoDeckMode === 'balanced'
        ? 0.54
        : 0.32;

  // 1. Heal / Shield priority when low HP
  if (hpRatio <= healThreshold) {
    const heal = readySpells.find((s) => s.kind === 'heal');
    if (heal) return heal;
    if (battle.hero.shield <= 0) {
      const shield = readySpells.find((s) => s.kind === 'shield');
      if (shield) return shield;
    }
  }

  // 2. Haste buff when not active
  if (!hasStatus(battle.hero.statuses, 'haste')) {
    const buff = readySpells.find((s) => s.kind === 'buff');
    if (buff) return buff;
  }

  // 3. Attack spells scored by elemental advantage + power
  const attacks = readySpells.filter((s) => s.kind === 'single' || s.kind === 'aoe');
  if (attacks.length > 0) {
    let best = attacks[0];
    let bestScore = -1;
    for (const sp of attacks) {
      const { mult } = getElementMultiplier(sp.element, battle.enemy.element);
      const lvMult = 1 + ((save.spellLevels[sp.id] ?? 1) - 1) * 0.25;
      const score = sp.basePower * mult * lvMult;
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
  spellTier = 1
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
    createdAt: Date.now(),
  };
}

export interface BattleStepResult {
  battle: BattleState;
  outcome: 'ongoing' | 'victory' | 'defeat';
  defeatedMonsterId?: string;
}

export function stepBattle(
  prev: BattleState,
  save: PlayerSaveState,
  dtMs: number
): BattleStepResult {
  const now = Date.now();
  const speedDt = dtMs * save.battleSpeed;

  // Keep recent floating texts (1.1s) and painted VFX + cast pose (0.78s)
  let floatingTexts = prev.floatingTexts.filter((f) => now - f.createdAt < 1100);
  let activeVfx =
    prev.activeVfx && now - prev.activeVfx.createdAt < 780 ? prev.activeVfx : null;

  // Brief wave transition pause after enemy defeat
  if (prev.waveTransitionMs > 0) {
    const left = Math.max(0, prev.waveTransitionMs - speedDt);
    return {
      battle: {
        ...prev,
        floatingTexts,
        activeVfx,
        waveTransitionMs: left,
        heroAnim: 'idle',
        petAnim: 'idle',
      },
      outcome: 'ongoing',
    };
  }

  const stats = computeHeroStats(save);
  const hero = {
    ...prev.hero,
    maxHp: stats.maxHp,
    maxMp: stats.maxMp,
    matk: stats.matk,
    def: stats.def,
    spd: stats.spd,
    hp: Math.min(prev.hero.hp, stats.maxHp),
    mp: Math.min(prev.hero.mp, stats.maxMp),
    statuses: [...prev.hero.statuses],
  };
  const enemy = { ...prev.enemy, statuses: [...prev.enemy.statuses] };
  const pet = prev.pet ? { ...prev.pet } : null;
  const cooldowns = { ...prev.spellCooldowns };

  let lastActionText = prev.lastActionText;
  let heroAnim: BattleState['heroAnim'] = 'idle';
  let enemyAnim: BattleState['enemyAnim'] = 'idle';
  let petAnim: BattleState['petAnim'] = 'idle';

  // Advance ATB gauges
  const heroSpdMod =
    (hasStatus(hero.statuses, 'haste') ? 1.25 : 1) *
    (hasStatus(hero.statuses, 'slow_yellow') ? 0.75 : 1);
  const enemySpdMod = hasStatus(enemy.statuses, 'slow_yellow') ? 0.72 : 1;

  hero.atb = Math.min(100, hero.atb + (hero.spd * heroSpdMod * speedDt) / 520);
  if (pet) {
    pet.atb = Math.min(100, pet.atb + (17 * speedDt) / 520);
  }
  enemy.atb = Math.min(100, enemy.atb + (enemy.spd * enemySpdMod * speedDt) / 560);

  // 1) HERO TURN
  if (hero.atb >= 100) {
    hero.atb = 0;
    for (const k of Object.keys(cooldowns)) {
      if (cooldowns[k] > 0) cooldowns[k] -= 1;
    }
    hero.mp = Math.min(hero.maxMp, hero.mp + 5);

    const { nextList, dotDamage, frozen } = tickStatusesOnTurnStart(
      hero.statuses,
      hero.maxHp
    );
    hero.statuses = nextList;
    if (dotDamage > 0) {
      hero.hp = Math.max(1, hero.hp - dotDamage);
      floatingTexts = [...floatingTexts, nextFloating('hero', `-${dotDamage}`, 'damage')];
    }

    if (frozen) {
      lastActionText = '❄️ 빙결 상태로 행동이 잠시 멈췄습니다!';
      floatingTexts = [...floatingTexts, nextFloating('hero', '빙결!', 'status')];
    } else {
      const chosen = chooseAutoSpell(save, { ...prev, hero, enemy, spellCooldowns: cooldowns });
      heroAnim = 'cast';

      if (chosen) {
        hero.mp = Math.max(0, hero.mp - chosen.mpCost);
        if (chosen.cooldownTurns > 0) {
          cooldowns[chosen.id] = chosen.cooldownTurns;
        }
        const spellLv = save.spellLevels[chosen.id] ?? 1;
        const lvMult = spellLv >= 3 ? 1.72 : spellLv === 2 ? 1.32 : 1.0;
        const elemPct = 1 + (stats.elementBonusPct[chosen.element] ?? 0) / 100;

        if (chosen.kind === 'heal') {
          const healAmt = Math.round(hero.matk * chosen.basePower * lvMult * elemPct);
          hero.hp = Math.min(hero.maxHp, hero.hp + healAmt);
          activeVfx = makeVfx(chosen.element, 'hero', 'hero', 'heal_aura', spellLv, chosen.name);
          lastActionText = `🌿 [${chosen.name} Lv.${spellLv}] HP +${healAmt} 회복!`;
          floatingTexts = [...floatingTexts, nextFloating('hero', `+${healAmt}`, 'heal')];
        } else if (chosen.kind === 'shield') {
          const shieldAmt = Math.round(hero.matk * chosen.basePower * lvMult * elemPct);
          hero.shield = Math.max(hero.shield, shieldAmt);
          hero.statuses = addOrRefreshStatus(hero.statuses, 'shield', 3);
          activeVfx = makeVfx(chosen.element, 'hero', 'hero', 'shield_aura', spellLv, chosen.name);
          lastActionText = `🛡️ [${chosen.name} Lv.${spellLv}] 보호막 ${shieldAmt} 전개!`;
          floatingTexts = [...floatingTexts, nextFloating('hero', `보호막 +${shieldAmt}`, 'heal')];
        } else if (chosen.kind === 'buff') {
          hero.statuses = addOrRefreshStatus(hero.statuses, 'haste', 4);
          activeVfx = makeVfx(chosen.element, 'hero', 'hero', 'buff_aura', spellLv, chosen.name);
          lastActionText = `⚡ [${chosen.name} Lv.${spellLv}] 행동 속도 25% 가속!`;
          floatingTexts = [...floatingTexts, nextFloating('hero', '신속 UP!', 'status')];
        } else {
          const { mult, relation } = getElementMultiplier(chosen.element, enemy.element);
          const enemyDef = hasStatus(enemy.statuses, 'def_down_blue')
            ? enemy.def * 0.75
            : enemy.def;
          const shockMult = hasStatus(enemy.statuses, 'shock') ? 1.18 : 1.0;
          const isCrit = Math.random() < 0.14;
          const critMult = isCrit ? 1.42 : 1.0;
          const raw =
            hero.matk * chosen.basePower * lvMult * elemPct * mult * shockMult * critMult;
          const dmg = Math.max(6, Math.round(raw - enemyDef * 0.48));

          enemy.hp = Math.max(0, enemy.hp - dmg);
          enemyAnim = enemy.hp <= 0 ? 'defeated' : 'hit';
          activeVfx = makeVfx(
            chosen.element,
            'hero',
            'enemy',
            elementAttackVfxStyle(chosen.element),
            spellLv,
            chosen.name
          );

          const tag =
            relation === 'advantage'
              ? ' 상성유리!'
              : relation === 'disadvantage'
                ? ' 상성불리'
                : '';
          lastActionText = `${ELEMENTS[chosen.element].emoji} [${chosen.name} Lv.${spellLv}] ${dmg} 피해!${tag}`;
          floatingTexts = [
            ...floatingTexts,
            nextFloating(
              'enemy',
              isCrit ? `치명 ${dmg}!` : relation === 'advantage' ? `${dmg} 유리!` : `${dmg}`,
              isCrit
                ? 'crit'
                : relation === 'advantage'
                  ? 'advantage'
                  : relation === 'disadvantage'
                    ? 'disadvantage'
                    : 'damage'
            ),
          ];

          if (chosen.statusEffect && enemy.hp > 0) {
            const chanceBonus = relation === 'advantage' ? 0.15 : 0;
            if (Math.random() < chosen.statusEffect.chance + chanceBonus) {
              enemy.statuses = addOrRefreshStatus(
                enemy.statuses,
                chosen.statusEffect.id,
                chosen.statusEffect.turns
              );
              const meta = STATUS_META[chosen.statusEffect.id];
              floatingTexts = [
                ...floatingTexts,
                nextFloating('enemy', `${meta.badge}${meta.label}`, 'status'),
              ];
            }
          }
        }
      } else {
        const { mult, relation } = getElementMultiplier(hero.element, enemy.element);
        const dmg = Math.max(5, Math.round(hero.matk * 0.95 * mult - enemy.def * 0.45));
        enemy.hp = Math.max(0, enemy.hp - dmg);
        enemyAnim = enemy.hp <= 0 ? 'defeated' : 'hit';
        activeVfx = makeVfx(
          hero.element,
          'hero',
          'enemy',
          elementAttackVfxStyle(hero.element)
        );
        lastActionText = `✨ 지팡이 마탄! ${dmg} 피해`;
        floatingTexts = [
          ...floatingTexts,
          nextFloating(
            'enemy',
            `${dmg}`,
            relation === 'advantage' ? 'advantage' : 'damage'
          ),
        ];
      }
    }

    if (enemy.hp <= 0) {
      return {
        battle: {
          ...prev,
          hero,
          pet,
          enemy,
          spellCooldowns: cooldowns,
          lastActionText: `🎉 ${enemy.name} 처치 완료!`,
          activeVfx,
          heroAnim,
          enemyAnim: 'defeated',
          petAnim,
          floatingTexts,
          waveTransitionMs: 650,
        },
        outcome: 'victory',
        defeatedMonsterId: enemy.monsterId,
      };
    }
  }

  // 2) PET TURN
  if (pet && pet.atb >= 100 && enemy.hp > 0) {
    pet.atb = 0;
    const petData = PET_MAP[pet.id];
    const petLv = save.ownedPets[pet.id]?.level ?? 1;
    if (petData) {
      petAnim = 'cast';
      const petScale = 1 + (petLv - 1) * 0.14;
      const { mult } = getElementMultiplier(petData.element, enemy.element);

      if (petData.skillKind === 'heal') {
        const healAmt = Math.round(hero.matk * petData.skillPower * petScale * 0.85);
        hero.hp = Math.min(hero.maxHp, hero.hp + healAmt);
        activeVfx = makeVfx(petData.element, 'pet', 'hero', 'heal_aura');
        floatingTexts = [...floatingTexts, nextFloating('hero', `🐾+${healAmt}`, 'heal')];
        lastActionText = `🐾 ${petData.name}의 [${petData.skillName}] HP +${healAmt}!`;
      } else if (petData.skillKind === 'shield') {
        const shAmt = Math.round(hero.matk * petData.skillPower * petScale * 0.85);
        hero.shield = Math.max(hero.shield, shAmt);
        hero.statuses = addOrRefreshStatus(hero.statuses, 'shield', 2);
        activeVfx = makeVfx(petData.element, 'pet', 'hero', 'shield_aura');
        floatingTexts = [...floatingTexts, nextFloating('hero', `🐾보호막+${shAmt}`, 'heal')];
        lastActionText = `🐾 ${petData.name}의 [${petData.skillName}] 보호막 전개!`;
      } else {
        const dmg = Math.max(
          5,
          Math.round(hero.matk * petData.skillPower * petScale * mult - enemy.def * 0.35)
        );
        enemy.hp = Math.max(0, enemy.hp - dmg);
        enemyAnim = enemy.hp <= 0 ? 'defeated' : 'hit';
        activeVfx = makeVfx(petData.element, 'pet', 'enemy', 'pet_orb');
        floatingTexts = [...floatingTexts, nextFloating('enemy', `🐾${dmg}`, 'damage')];
        lastActionText = `🐾 ${petData.name}의 [${petData.skillName}] ${dmg} 피해!`;
        if (petData.skillKind === 'haste') {
          hero.statuses = addOrRefreshStatus(hero.statuses, 'haste', 2);
        }
      }

      if (petData.statusEffect && enemy.hp > 0 && Math.random() < petData.statusEffect.chance) {
        enemy.statuses = addOrRefreshStatus(
          enemy.statuses,
          petData.statusEffect.id,
          petData.statusEffect.turns
        );
        const meta = STATUS_META[petData.statusEffect.id];
        floatingTexts = [
          ...floatingTexts,
          nextFloating('enemy', `${meta.badge}${meta.label}`, 'status'),
        ];
      }

      if (enemy.hp <= 0) {
        return {
          battle: {
            ...prev,
            hero,
            pet,
            enemy,
            spellCooldowns: cooldowns,
            lastActionText: `🎉 ${petData.name}의 마무리! ${enemy.name} 처치!`,
            activeVfx,
            heroAnim,
            enemyAnim: 'defeated',
            petAnim,
            floatingTexts,
            waveTransitionMs: 650,
          },
          outcome: 'victory',
          defeatedMonsterId: enemy.monsterId,
        };
      }
    }
  }

  // 3) ENEMY TURN
  if (enemy.atb >= 100 && enemy.hp > 0) {
    enemy.atb = 0;
    const { nextList, dotDamage, frozen } = tickStatusesOnTurnStart(
      enemy.statuses,
      enemy.maxHp
    );
    enemy.statuses = nextList;

    if (dotDamage > 0) {
      enemy.hp = Math.max(0, enemy.hp - dotDamage);
      floatingTexts = [...floatingTexts, nextFloating('enemy', `-${dotDamage}`, 'status')];
      if (enemy.hp <= 0) {
        return {
          battle: {
            ...prev,
            hero,
            pet,
            enemy,
            spellCooldowns: cooldowns,
            lastActionText: `🔥 지속 피해로 ${enemy.name} 처치!`,
            activeVfx,
            heroAnim,
            enemyAnim: 'defeated',
            petAnim,
            floatingTexts,
            waveTransitionMs: 650,
          },
          outcome: 'victory',
          defeatedMonsterId: enemy.monsterId,
        };
      }
    }

    if (frozen) {
      lastActionText = `❄️ ${enemy.name}은(는) 빙결되어 움직이지 못했습니다!`;
      floatingTexts = [...floatingTexts, nextFloating('enemy', '빙결!', 'status')];
    } else {
      const atkMod = hasStatus(enemy.statuses, 'atk_down_red') ? 0.8 : 1.0;
      const rawDmg = Math.max(4, Math.round(enemy.matk * atkMod - hero.def * 0.55));
      let remaining = rawDmg;

      if (hero.shield > 0) {
        const absorbed = Math.min(hero.shield, remaining);
        hero.shield -= absorbed;
        remaining -= absorbed;
        if (hero.shield <= 0) {
          hero.statuses = hero.statuses.filter((s) => s.id !== 'shield');
        }
      }

      hero.hp = Math.max(0, hero.hp - remaining);
      heroAnim = 'hit';
      enemyAnim = 'cast';
      activeVfx = makeVfx(enemy.element, 'enemy', 'hero', 'enemy_bolt');
      floatingTexts = [
        ...floatingTexts,
        nextFloating(
          'hero',
          remaining === 0 ? '방어!' : `-${remaining}`,
          remaining === 0 ? 'status' : 'damage'
        ),
      ];
      lastActionText =
        remaining === 0
          ? `🛡️ ${enemy.name}의 공격을 보호막으로 완벽히 막아냈습니다!`
          : `✨ ${enemy.name}의 원소 공격! ${remaining} 피해`;

      if (hero.hp <= 0) {
        return {
          battle: {
            ...prev,
            hero,
            pet,
            enemy,
            spellCooldowns: cooldowns,
            lastActionText:
              prev.mode === 'exam'
                ? '시험에 아쉽게 실패했습니다. 속성 세팅과 수업을 보강해 다시 도전해 보세요!'
                : '잠시 휴식하며 체력을 회복합니다...',
            activeVfx,
            heroAnim: 'hit',
            enemyAnim,
            petAnim,
            floatingTexts,
            waveTransitionMs: 800,
          },
          outcome: 'defeat',
        };
      }
    }
  }

  return {
    battle: {
      ...prev,
      hero,
      pet,
      enemy,
      spellCooldowns: cooldowns,
      lastActionText,
      activeVfx,
      heroAnim,
      enemyAnim,
      petAnim,
      floatingTexts,
    },
    outcome: 'ongoing',
  };
}

#!/usr/bin/env node
/**
 * Lumia Magic Academy v7.0 Grand Symphony Edition
 * End-to-End Playthrough Simulator (Lv.1 -> ep_6_6 Grand Homecoming, ALL 4 starter elements, ZERO cheats)
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');

const REQUIRED_DATA_FILES = [
  'elements.ts',
  'monsters.ts',
  'gear.ts',
  'spells.ts',
  'pets.ts',
  'passives.ts',
  'teachers.ts',
  'classmates.ts',
  'relics.ts',
  'furnace.ts',
  'engravings.ts',
  'titles.ts',
  'quests.ts',
  'stories.ts',
];

const OPTIONAL_V7_DATA_FILES = ['monsterCards.ts', 'bossRush.ts'];

const LATE_ASTRAL_PATTERNS = new Set([
  'chronos_archivist',
  'eclipse_leviathan',
  'founder_echo',
  'glacier_wyrm',
  'archduke_balor',
  'demon_king_malleus',
  'magitek_colossus',
  'eclipse_twins',
  'equinox_astraea',
  'skywhale_okeanos',
  'seraph_luminas',
  'treasury_mammon',
  'aurora_borealis',
  'admiral_nautilus',
  'forge_vulcan',
  'eternity_ouroboros',
  'nebula_castor',
  'ark_tiamat',
  'dawn_lumiere',
  'ogma_chronicler',
  'cernunnos_root',
  'queen_titania',
]);

const STARTER_SPELL_BY_ELEMENT = {
  fire: 'fire_ball',
  ice: 'ice_shard',
  earth: 'earth_boulder',
  lightning: 'lightning_bolt',
};

const SEED_BY_ELEMENT = {
  fire: 0x13572468,
  ice: 0x24681357,
  earth: 0x369cf012,
  lightning: 0x9e3779b9,
};

function createRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function compileEngine() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lumia-sim-v7-'));
  const entryTs = path.join(tmpDir, 'entry.ts');
  const outMjs = path.join(tmpDir, 'bundle.mjs');

  const lines = [];
  for (const file of REQUIRED_DATA_FILES) {
    lines.push(`export * from ${JSON.stringify(path.join(ROOT, 'src/data', file))};`);
  }
  for (const file of OPTIONAL_V7_DATA_FILES) {
    const full = path.join(ROOT, 'src/data', file);
    if (fs.existsSync(full)) {
      lines.push(`export * from ${JSON.stringify(full)};`);
    }
  }
  // Namespace pacing.ts so it never collides with duplicate re-exports in progression.ts
  lines.push(`export * as pacing from ${JSON.stringify(path.join(ROOT, 'src/engine/pacing.ts'))};`);
  lines.push(`export * from ${JSON.stringify(path.join(ROOT, 'src/engine/storage.ts'))};`);
  lines.push(`export * from ${JSON.stringify(path.join(ROOT, 'src/engine/progression.ts'))};`);
  lines.push(`export * from ${JSON.stringify(path.join(ROOT, 'src/engine/combat.ts'))};`);

  fs.writeFileSync(entryTs, `${lines.join('\n')}\n`, 'utf8');

  const rolldownBin = path.join(ROOT, 'node_modules/.bin/rolldown');
  try {
    execFileSync(rolldownBin, [entryTs, '--format', 'esm', '--file', outMjs], {
      cwd: ROOT,
      stdio: 'pipe',
    });
  } catch (err) {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    throw err;
  }

  return {
    tmpDir,
    load: () => import(pathToFileURL(outMjs).href),
  };
}

function makeTracker(save) {
  return {
    virtualSec: 0,
    totalGoldEarned: save.gold,
    totalCreditsEarned: save.credits,
    totalScrollsEarned: save.materials.item_scroll ?? 0,
    retries: 0,
    towerClears: 0,
    milestones: {
      g1Min: null,
      g2Min: null,
      g3Min: null,
      ch6Min: null,
      ch7Min: null,
      ch8Min: null,
    },
  };
}

function getVirtualDate(baseEpochMs, virtualSec) {
  return new Date(baseEpochMs + Math.floor(virtualSec * 1000));
}

function addGold(save, tracker, amount) {
  const amt = Math.max(0, Math.round(amount));
  if (amt <= 0) return save;
  tracker.totalGoldEarned += amt;
  return { ...save, gold: save.gold + amt };
}

function addCredits(save, tracker, amount) {
  const amt = Math.max(0, Math.round(amount));
  if (amt <= 0) return save;
  tracker.totalCreditsEarned += amt;
  return { ...save, credits: save.credits + amt };
}

function addMaterial(save, tracker, matId, qty) {
  const amt = Math.max(0, Math.round(qty));
  if (!matId || amt <= 0) return save;
  if (matId === 'item_scroll') {
    tracker.totalScrollsEarned += amt;
  }
  return {
    ...save,
    materials: {
      ...save.materials,
      [matId]: (save.materials[matId] ?? 0) + amt,
    },
  };
}

function ensureV7Fields(save) {
  return {
    ...save,
    ownedMonsterCards: save.ownedMonsterCards ?? {},
    equippedMonsterCards: save.equippedMonsterCards ?? {
      weapon: null,
      armor: null,
      accessory: null,
    },
    activeStrikerClassmateId:
      save.activeStrikerClassmateId === undefined ? null : save.activeStrikerClassmateId,
    bossRushBestWave: save.bossRushBestWave ?? 0,
    bossRushClaimedMilestones: save.bossRushClaimedMilestones ?? [],
    unlockedConstellationNodes: save.unlockedConstellationNodes ?? [],
    activeCampusBuffs: save.activeCampusBuffs ?? {},
    seenCampusEventCount: save.seenCampusEventCount ?? 0,
    petExpeditions: save.petExpeditions ?? [null, null, null],
    unlockedTrophyIds: save.unlockedTrophyIds ?? [],
  };
}

function getCardHelpers(eng) {
  const cards = Array.isArray(eng.MONSTER_CARDS) ? eng.MONSTER_CARDS : null;
  const cardMap =
    eng.MONSTER_CARD_MAP ??
    (cards ? Object.fromEntries(cards.map((c) => [c.monsterId, c])) : null);
  const getStarTier =
    typeof eng.getMonsterCardStarTier === 'function'
      ? eng.getMonsterCardStarTier
      : (count) => (count >= 10 ? 3 : count >= 3 ? 2 : count >= 1 ? 1 : 0);
  return { cards, cardMap, getStarTier };
}

function maybeDropMonsterCard(eng, save, mon, rng) {
  const { cardMap } = getCardHelpers(eng);
  if (!cardMap || !mon) return save;
  const card = cardMap[mon.id];
  if (!card) return save;
  const dropRate =
    typeof eng.getMonsterCardDropChance === 'function'
      ? eng.getMonsterCardDropChance(card)
      : card.rarity === 'boss'
        ? 0.25
        : card.rarity === 'elite'
          ? 0.04
          : 0.015;
  if (rng() >= dropRate) return save;
  return {
    ...save,
    ownedMonsterCards: {
      ...(save.ownedMonsterCards ?? {}),
      [mon.id]: ((save.ownedMonsterCards ?? {})[mon.id] ?? 0) + 1,
    },
  };
}

function shouldCastManualOrigin(battle, save) {
  if (save.grade < 4 && !save.completedStories.includes('ep_3_5')) return false;
  if (battle.originSequence || (battle.originGauge ?? 0) < 100) return false;
  if (battle.enemy.hp <= 0 || battle.hero.hp <= 0) return false;
  const pattern = battle.enemy.bossPattern ?? '';
  return (
    Boolean(battle.enemy.isAstralCharge) ||
    battle.enemy.hp <= battle.enemy.maxHp * 0.35 ||
    !LATE_ASTRAL_PATTERNS.has(pattern)
  );
}

function runRealBattle(eng, save, mode, options = {}) {
  const {
    examEpisodeId,
    towerFloor,
    prevMonsterId,
    carryOver,
    maxTicks = 12000,
    allowManualOrigin = true,
  } = options;
  const stats = eng.computeHeroStats(save);
  const simSave = { ...save, battleSpeed: 1 };
  let battle = eng.createBattleState(
    simSave,
    mode,
    examEpisodeId,
    prevMonsterId,
    carryOver,
    towerFloor
  );
  let elapsedSec = 0;
  let outcome = 'ongoing';

  for (let tick = 0; tick < maxTicks; tick += 1) {
    if (allowManualOrigin && shouldCastManualOrigin(battle, simSave)) {
      const originRes = eng.castManualOriginSpell(battle, simSave, stats);
      battle = originRes.battle;
      if (originRes.outcome !== 'ongoing') {
        outcome = originRes.outcome;
        break;
      }
    }
    const res = eng.stepBattle(battle, simSave, 50, stats);
    battle = res.battle;
    elapsedSec += 0.05;
    if (res.outcome !== 'ongoing') {
      outcome = res.outcome;
      break;
    }
  }

  if (outcome === 'ongoing') {
    outcome = 'timeout';
  }
  return { battle, outcome, elapsedSec };
}

function advanceLessonTime(eng, save, tracker, deltaSec, targetLessonLv) {
  if (deltaSec <= 0) return save;
  const maxLessonLv = eng.getMaxLessonLevel(save.grade);
  const lessonLevels = { ...save.lessonLevels };
  const progressByEl = { ...save.lessonProgressByElement };
  const teacherAffinity = { ...save.teacherAffinity };

  const chooseElement = () => {
    const starter = save.starterElement ?? 'fire';
    if (
      targetLessonLv &&
      Math.max(
        lessonLevels.fire ?? 0,
        lessonLevels.ice ?? 0,
        lessonLevels.earth ?? 0,
        lessonLevels.lightning ?? 0
      ) < targetLessonLv
    ) {
      if ((lessonLevels[starter] ?? 0) < maxLessonLv) {
        return starter;
      }
    }
    const underCap = eng.ELEMENT_ORDER.filter((el) => (lessonLevels[el] ?? 0) < maxLessonLv);
    if (underCap.length > 0) {
      underCap.sort((a, b) => (lessonLevels[a] ?? 0) - (lessonLevels[b] ?? 0));
      return underCap[0];
    }
    return starter;
  };

  let remainingSec = deltaSec;
  let lessonsDone = 0;
  let selfStudiesDone = 0;
  let activeEl = chooseElement();

  while (remainingSec > 0.001) {
    activeEl = chooseElement();
    const curLv = lessonLevels[activeEl] ?? 0;
    let prog = progressByEl[activeEl] ?? 0;

    if (curLv < maxLessonLv) {
      const mult = eng.getLessonCatchUpMultiplier(lessonLevels, activeEl);
      const needed = eng.getLessonDurationSec(activeEl, curLv);
      const realNeeded = Math.max(0.01, (needed - prog) / mult);
      if (remainingSec >= realNeeded) {
        remainingSec -= realNeeded;
        progressByEl[activeEl] = 0;
        lessonLevels[activeEl] = curLv + 1;
        teacherAffinity[activeEl] = Math.min(100, (teacherAffinity[activeEl] ?? 0) + 6);
        lessonsDone += 1;
      } else {
        progressByEl[activeEl] = prog + remainingSec * mult;
        remainingSec = 0;
      }
    } else {
      const selfDur = eng.getSelfStudyDurationSec(save.grade);
      const needed = Math.max(0.01, selfDur - prog);
      if (remainingSec >= needed) {
        remainingSec -= needed;
        progressByEl[activeEl] = 0;
        teacherAffinity[activeEl] = Math.min(100, (teacherAffinity[activeEl] ?? 0) + 3);
        selfStudiesDone += 1;
      } else {
        progressByEl[activeEl] = prog + remainingSec;
        remainingSec = 0;
      }
    }
  }

  let next = {
    ...save,
    lessonLevels,
    lessonProgressByElement: progressByEl,
    activeLesson: {
      element: activeEl,
      progressSec: Math.floor(progressByEl[activeEl] ?? 0),
    },
    teacherAffinity,
    dailyStats: {
      ...save.dailyStats,
      lessons: save.dailyStats.lessons + lessonsDone + selfStudiesDone,
    },
  };

  const rawCredits = lessonsDone * 15 + selfStudiesDone * 12;
  if (rawCredits > 0) {
    next = addCredits(next, tracker, eng.applyHomeroomCreditBonus(next, rawCredits));
  }
  if (selfStudiesDone > 0) {
    next = addGold(next, tracker, selfStudiesDone * 80 * next.grade);
  }
  return next;
}

function applySingleKillRewards(eng, save, tracker, mon, zoneId, rng, isExamWin = false) {
  const zoneGrade = eng.ZONE_MAP[zoneId]?.grade ?? 1;
  const droppedMat = rng() < mon.dropChance;
  const droppedTreat = rng() < 0.16;
  const droppedScroll = zoneGrade >= 2 && rng() < (zoneGrade >= 4 ? 0.16 : 0.08);
  const droppedRelicDust = zoneGrade >= 3 && rng() < (zoneGrade >= 4 ? 0.12 : 0.07);

  const lvRes = eng.applyExpAndLevelUp(save, mon.expReward);
  const maxPetLv = eng.getMaxPetLevel(save.grade);
  const nextOwnedPets = { ...save.ownedPets };
  const nextPetAffinity = { ...save.petAffinity };
  const mainId = save.activePetIds[0] ?? save.activePetId;
  const subId = save.grade >= 2 ? save.activePetIds[1] : null;

  if (mainId && nextOwnedPets[mainId]) {
    const r = eng.applyPetExp(
      nextOwnedPets[mainId],
      Math.max(2, Math.round(mon.expReward * 0.25)),
      maxPetLv
    );
    nextOwnedPets[mainId] = { level: r.level, exp: r.exp };
    if (isExamWin || droppedTreat) {
      nextPetAffinity[mainId] = Math.min(100, (nextPetAffinity[mainId] ?? 0) + (isExamWin ? 4 : 1));
    }
  }
  if (subId && subId !== mainId && nextOwnedPets[subId]) {
    const r = eng.applyPetExp(
      nextOwnedPets[subId],
      Math.max(1, Math.round(mon.expReward * 0.15)),
      maxPetLv
    );
    nextOwnedPets[subId] = { level: r.level, exp: r.exp };
    if (isExamWin || droppedTreat) {
      nextPetAffinity[subId] = Math.min(100, (nextPetAffinity[subId] ?? 0) + (isExamWin ? 3 : 1));
    }
  }

  let next = {
    ...save,
    level: lvRes.level,
    exp: lvRes.exp,
    starlightMasteryLv: lvRes.starlightMasteryLv,
    ownedPets: nextOwnedPets,
    petAffinity: nextPetAffinity,
    monsterKills: {
      ...save.monsterKills,
      [mon.id]: (save.monsterKills[mon.id] ?? 0) + 1,
    },
    zoneKills: {
      ...save.zoneKills,
      [zoneId]: (save.zoneKills[zoneId] ?? 0) + 1,
    },
    dailyStats: {
      ...save.dailyStats,
      kills: save.dailyStats.kills + 1,
    },
  };
  next = addGold(next, tracker, mon.goldReward);
  if (droppedMat) next = addMaterial(next, tracker, mon.dropMaterialId, 1);
  if (droppedTreat) next = addMaterial(next, tracker, 'item_pet_treat', 1);
  if (droppedScroll) next = addMaterial(next, tracker, 'item_scroll', 1);
  if (droppedRelicDust || isExamWin) next = addMaterial(next, tracker, 'mat_relic_dust', 1);
  next = maybeDropMonsterCard(eng, next, mon, rng);
  return next;
}

function claimQuestsAndOptionalStories(eng, save, tracker, baseEpochMs) {
  let next = eng.ensureDailyReset(save, getVirtualDate(baseEpochMs, tracker.virtualSec));

  // Two passes so daily_all_clear triggers immediately once the first 3 are claimed
  for (let pass = 0; pass < 2; pass += 1) {
    for (const q of eng.DAILY_QUESTS) {
      if (next.dailyClaimedIds.includes(q.id)) continue;
      if (q.getProgress(next) < q.target) continue;
      const rew = q.getReward(next.grade);
      next = {
        ...next,
        dailyClaimedIds: [...next.dailyClaimedIds, q.id],
      };
      if (rew.gold) next = addGold(next, tracker, rew.gold);
      if (rew.credits) next = addCredits(next, tracker, rew.credits);
      if (rew.materialId && rew.materialQty) {
        next = addMaterial(next, tracker, rew.materialId, rew.materialQty);
      }
    }
  }

  for (const ach of eng.ACHIEVEMENTS) {
    if (next.claimedAchievementIds.includes(ach.id)) continue;
    if (ach.getProgress(next) < ach.target) continue;
    next = {
      ...next,
      claimedAchievementIds: [...next.claimedAchievementIds, ach.id],
    };
    if (ach.reward.gold) next = addGold(next, tracker, ach.reward.gold);
    if (ach.reward.credits) next = addCredits(next, tracker, ach.reward.credits);
    if (ach.reward.materialId && ach.reward.materialQty) {
      next = addMaterial(next, tracker, ach.reward.materialId, ach.reward.materialQty);
    }
  }

  // Equip highest-impact unlocked honor title
  const unlockedTitles = eng.HONOR_TITLES.filter((t) =>
    next.claimedAchievementIds.includes(t.achievementId)
  );
  if (unlockedTitles.length > 0) {
    unlockedTitles.sort((a, b) => {
      const score = (t) =>
        (t.matkPct ?? 0) * 18 +
        (t.allElemPct ?? 0) * 14 +
        (t.bossDmgPct ?? 0) * 12 +
        (t.originDmgPct ?? 0) * 10 +
        (t.critRatePct ?? 0) * 16 +
        (t.critDmgPct ?? 0) * 6 +
        (t.matkFlat ?? 0) +
        (t.hpFlat ?? 0) * 0.1;
      return score(b) - score(a);
    });
    next = { ...next, equippedTitleId: unlockedTitles[0].id };
  }

  // Complete any unlocked Bond Stories & Chronicle Stories
  const optionalIds = [...eng.BOND_STORY_IDS, ...eng.CHRONICLE_STORY_IDS];
  for (const sid of optionalIds) {
    if (next.completedStories.includes(sid)) continue;
    const st = eng.STORY_MAP[sid];
    if (!st) continue;
    const avail = eng.getStoryAvailability(next, st);
    if (!avail.unlocked || avail.completed) continue;
    next = {
      ...next,
      completedStories: [...next.completedStories, st.id],
    };
    next = addGold(next, tracker, st.storyRewardGold ?? 60);
    if (st.storyRewardCredits) next = addCredits(next, tracker, st.storyRewardCredits);
    if (st.storyRewardMaterials) {
      for (const [mId, qty] of Object.entries(st.storyRewardMaterials)) {
        next = addMaterial(next, tracker, mId, qty);
      }
    }
  }

  return next;
}

function getShopItem(eng, save, materialId) {
  const list = [...eng.CAMPUS_SHOP_ITEMS, ...(eng.GRADUATE_ROYAL_SHOP_ITEMS ?? [])];
  return list.find((item) => item.materialId === materialId && item.minGrade <= save.grade) ?? null;
}

function tryAcquireMaterial(eng, save, matId, neededQty, goldReserve = 0) {
  const have = save.materials[matId] ?? 0;
  if (have >= neededQty) return save;
  let next = save;
  let deficit = neededQty - have;

  // Prefer alchemy when free of extra gold strain
  const recipes = eng.ALCHEMY_RECIPES.filter(
    (r) => r.outputMaterialId === matId && r.minGrade <= next.grade
  );
  for (const recipe of recipes) {
    while (deficit > 0 && next.gold - recipe.goldCost >= goldReserve) {
      const check = eng.canTransmuteAlchemy(next, recipe.id, 1);
      if (!check.ok) break;
      const mats = { ...next.materials };
      for (const ing of recipe.inputs) {
        mats[ing.materialId] = Math.max(0, (mats[ing.materialId] ?? 0) - ing.qty);
      }
      mats[recipe.outputMaterialId] = (mats[recipe.outputMaterialId] ?? 0) + recipe.outputQty;
      next = {
        ...next,
        gold: next.gold - recipe.goldCost,
        materials: mats,
      };
      deficit -= recipe.outputQty;
    }
  }

  if (deficit <= 0) return next;
  const shop = getShopItem(eng, next, matId);
  if (shop) {
    const cost = shop.unitGold * deficit;
    if (next.gold - cost >= goldReserve) {
      next = {
        ...next,
        gold: next.gold - cost,
        materials: {
          ...next.materials,
          [matId]: (next.materials[matId] ?? 0) + deficit,
        },
      };
    }
  }
  return next;
}

function scoreGearForHero(item, preferredEl) {
  return (
    (item.grade ?? 1) * 1000 +
    item.matk * 4 +
    (item.allElementPct ?? 0) * 12 +
    (item.elementBonus === preferredEl ? (item.elementPct ?? 0) * 7 : (item.elementPct ?? 0) * 1.5) +
    item.hp * 0.25 +
    item.def * 2.5 +
    item.spd * 6
  );
}

function buyAndEquipBestGear(eng, save, preferredEl) {
  let next = save;
  const slots = ['staff', 'robe', 'hat', 'boots', 'accessory'];
  const slotPriority = ['staff', 'robe', 'accessory', 'hat', 'boots'];

  for (const slot of slotPriority) {
    const candidates = eng.GEAR_ITEMS.filter(
      (g) =>
        g.slot === slot &&
        (g.grade ?? 1) <= next.grade &&
        g.costGold > 0 &&
        (!g.requiresStoryId || next.completedStories.includes(g.requiresStoryId))
    ).sort((a, b) => scoreGearForHero(b, preferredEl) - scoreGearForHero(a, preferredEl));

    const best = candidates[0];
    if (!best || next.ownedGearIds.includes(best.id)) continue;

    let draft = next;
    if (best.costMaterialId && best.costMaterialQty) {
      draft = tryAcquireMaterial(eng, draft, best.costMaterialId, best.costMaterialQty, best.costGold);
    }
    const haveMat =
      !best.costMaterialId ||
      (draft.materials[best.costMaterialId] ?? 0) >= (best.costMaterialQty ?? 0);
    if (draft.gold >= best.costGold && haveMat) {
      const mats = { ...draft.materials };
      if (best.costMaterialId && best.costMaterialQty) {
        mats[best.costMaterialId] = Math.max(0, (mats[best.costMaterialId] ?? 0) - best.costMaterialQty);
      }
      next = {
        ...draft,
        gold: draft.gold - best.costGold,
        materials: mats,
        ownedGearIds: [...draft.ownedGearIds, best.id],
      };
    }
  }

  // Equip highest-scoring owned gear per slot
  const equippedGear = { ...next.equippedGear };
  for (const slot of slots) {
    const owned = next.ownedGearIds
      .map((id) => eng.GEAR_MAP[id])
      .filter((g) => g && g.slot === slot)
      .sort((a, b) => scoreGearForHero(b, preferredEl) - scoreGearForHero(a, preferredEl));
    if (owned[0]) {
      equippedGear[slot] = owned[0].id;
    }
  }
  return { ...next, equippedGear };
}

function enhanceEquippedGear(eng, save, scrollReserve) {
  let next = save;
  const maxEnh = eng.getMaxGearEnhanceLevel(next.grade);
  const slotOrder = ['staff', 'robe', 'accessory', 'hat', 'boots'];

  let enhancedAny = true;
  while (enhancedAny) {
    enhancedAny = false;
    for (const slot of slotOrder) {
      const gearId = next.equippedGear[slot];
      const item = gearId ? eng.GEAR_MAP[gearId] : null;
      if (!item) continue;
      const curLv = next.gearEnhancements[gearId] ?? 0;
      if (curLv >= maxEnh) continue;
      const cost = eng.getDiscountedGearEnhanceCost(next, item, curLv);
      if (next.gold < cost.gold) continue;
      const haveMat = next.materials[cost.materialId] ?? 0;
      const minMat = cost.materialId === 'item_scroll' ? scrollReserve + cost.materialQty : cost.materialQty;
      if (haveMat < minMat) continue;

      next = {
        ...next,
        gold: next.gold - cost.gold,
        materials: {
          ...next.materials,
          [cost.materialId]: Math.max(0, haveMat - cost.materialQty),
        },
        gearEnhancements: {
          ...next.gearEnhancements,
          [gearId]: curLv + 1,
        },
        dailyStats: {
          ...next.dailyStats,
          enhancesOrFeeds: next.dailyStats.enhancesOrFeeds + 1,
        },
      };
      enhancedAny = true;
    }
  }
  return next;
}

function equipBestMonsterCards(eng, save) {
  const { cardMap, getStarTier } = getCardHelpers(eng);
  if (!cardMap || !save.ownedMonsterCards) return save;

  const bestBySlot = { weapon: null, armor: null, accessory: null };
  const bestScore = { weapon: -1, armor: -1, accessory: -1 };
  const rarityWeight = { boss: 3, elite: 2, normal: 1 };

  for (const [monId, count] of Object.entries(save.ownedMonsterCards)) {
    const card = cardMap[monId];
    if (!card) continue;
    const tier = getStarTier(count);
    if (tier <= 0) continue;
    const val = Array.isArray(card.tierValues) ? card.tierValues[tier - 1] ?? tier : tier;
    const elemBoost = !card.element || card.element === save.starterElement ? 1.2 : 0.85;
    const score = (rarityWeight[card.rarity] ?? 1) * 100 + tier * 35 + val * elemBoost;
    if (score > bestScore[card.slot]) {
      bestScore[card.slot] = score;
      bestBySlot[card.slot] = monId;
    }
  }

  return {
    ...save,
    equippedMonsterCards: bestBySlot,
  };
}

function managePets(eng, save, tracker) {
  let next = save;
  const maxPetLv = eng.getMaxPetLevel(next.grade);

  // Recruit regular academy pets (grade <= current grade, excluding awakensFromPetId & recruitStoryId)
  for (const pet of eng.PETS) {
    if (pet.awakensFromPetId || pet.recruitStoryId || pet.grade > next.grade || next.ownedPets[pet.id]) continue;
    const reqLesson = pet.recruitLessonLv ?? 2;
    const reqGold = pet.recruitGold ?? 220;
    const free = (next.lessonLevels[pet.element] ?? 0) >= reqLesson;
    if (!free && next.gold < reqGold * 2) continue;
    const nextMain = next.activePetIds[0] ?? next.activePetId ?? pet.id;
    const nextSub =
      next.grade >= 2 && nextMain !== pet.id && !next.activePetIds[1]
        ? pet.id
        : next.activePetIds[1];
    next = {
      ...next,
      gold: free ? next.gold : next.gold - reqGold,
      ownedPets: { ...next.ownedPets, [pet.id]: { level: 1, exp: 0 } },
      petAffinity: { ...next.petAffinity, [pet.id]: Math.max(10, next.petAffinity?.[pet.id] ?? 0) },
      activePetId: nextMain,
      activePetIds: [nextMain, nextSub],
    };
  }

  // Recruit Ch.7 Aetheria (ep_7_1) and Ch.8 Star-Sea (ep_8_1) Grade 4 mythic pets when unlocked & affordable
  if (
    (next.completedStories.includes('ep_7_1') || next.completedStories.includes('ep_8_1')) &&
    typeof eng.canRecruitPet === 'function'
  ) {
    for (const pet of eng.PETS) {
      if (!pet.recruitStoryId || next.ownedPets[pet.id]) continue;
      if (!eng.canRecruitPet(next, pet.id).ok) continue;
      const goldCost = pet.recruitGold ?? 0;
      const nextMats = { ...next.materials };
      if (pet.recruitMaterials) {
        for (const [mId, qty] of Object.entries(pet.recruitMaterials)) {
          nextMats[mId] = Math.max(0, (nextMats[mId] ?? 0) - qty);
        }
      }
      const nextMain = next.activePetIds[0] ?? next.activePetId ?? pet.id;
      const nextSub =
        next.grade >= 2 && nextMain !== pet.id && !next.activePetIds[1]
          ? pet.id
          : next.activePetIds[1];
      next = {
        ...next,
        gold: next.gold - goldCost,
        materials: nextMats,
        ownedPets: { ...next.ownedPets, [pet.id]: { level: 50, exp: 0 } },
        petAffinity: { ...next.petAffinity, [pet.id]: Math.max(60, next.petAffinity?.[pet.id] ?? 0) },
        activePetId: nextMain,
        activePetIds: [nextMain, nextSub],
      };
    }
  }

  // Awaken Grade 4 Constellation pets when eligible
  if (next.grade >= 4 || next.completedStories.includes('ep_3_5')) {
    for (const pet of eng.PETS) {
      if (!pet.awakensFromPetId || next.ownedPets[pet.id]) continue;
      const check = eng.canAwakenPet(next, pet.id);
      if (!check.ok || !pet.awakeningCost) continue;
      const c = pet.awakeningCost;
      const srcId = pet.awakensFromPetId;
      let mainPet = next.activePetIds[0] ?? next.activePetId;
      let subPet = next.grade >= 2 ? next.activePetIds[1] : null;
      if (mainPet === srcId) mainPet = pet.id;
      else if (subPet === srcId) subPet = pet.id;
      next = {
        ...next,
        gold: next.gold - c.gold,
        materials: {
          ...next.materials,
          mat_star_crystal: (next.materials.mat_star_crystal ?? 0) - c.starCrystals,
          mat_clock_gear: (next.materials.mat_clock_gear ?? 0) - c.clockGears,
          item_scroll: (next.materials.item_scroll ?? 0) - c.scrolls,
        },
        ownedPets: { ...next.ownedPets, [pet.id]: { level: 50, exp: 0 } },
        petAffinity: { ...next.petAffinity, [pet.id]: 100 },
        activePetId: mainPet,
        activePetIds: [mainPet, subPet],
        dailyStats: { ...next.dailyStats, enhancesOrFeeds: next.dailyStats.enhancesOrFeeds + 1 },
      };
    }
  }

  // Feed treats to active pets first, then G3 awakening candidates + post-grad G2 mascots (via computeBulkPetFeed)
  const feedPriority = [
    next.activePetIds[0],
    next.grade >= 2 ? next.activePetIds[1] : null,
    ...eng.PETS.filter((p) => p.grade === 3 && next.ownedPets[p.id]).map((p) => p.id),
    ...(next.grade >= 4
      ? ['pet_fire_phoenix_chick', 'pet_ice_seal_pup'].filter((id) => next.ownedPets[id])
      : []),
    ...Object.keys(next.ownedPets),
  ].filter((id, idx, arr) => id && next.ownedPets[id] && arr.indexOf(id) === idx);

  for (const petId of feedPriority) {
    const have = next.materials.item_pet_treat ?? 0;
    if (have <= 0) break;
    if (typeof eng.computeBulkPetFeed === 'function') {
      const plan = eng.computeBulkPetFeed(next, petId, 10);
      if (plan.count <= 0) continue;
      next = {
        ...next,
        materials: { ...next.materials, item_pet_treat: have - plan.count },
        ownedPets: { ...next.ownedPets, [petId]: { level: plan.level, exp: plan.exp } },
        petAffinity: { ...next.petAffinity, [petId]: plan.affinity },
        dailyStats: { ...next.dailyStats, enhancesOrFeeds: next.dailyStats.enhancesOrFeeds + plan.count },
      };
    } else {
      const owned = next.ownedPets[petId];
      const prevAff = next.petAffinity?.[petId] ?? 0;
      if (owned.level >= maxPetLv && prevAff >= 100) continue;
      const qty = Math.min(have, 10);
      const { level, exp } = eng.applyPetExp(owned, qty * 30, maxPetLv);
      const nextAff = Math.min(100, prevAff + qty * 5);
      next = {
        ...next,
        materials: { ...next.materials, item_pet_treat: have - qty },
        ownedPets: { ...next.ownedPets, [petId]: { level, exp } },
        petAffinity: { ...next.petAffinity, [petId]: nextAff },
        dailyStats: { ...next.dailyStats, enhancesOrFeeds: next.dailyStats.enhancesOrFeeds + qty },
      };
    }
  }

  void tracker;
  return next;
}

function decodeReadyScrolls(eng, save, preferredEl) {
  let next = save;
  const candidates = eng.SPELLS.filter((s) => s.requiresScrollDecode && !next.decodedScrollIds.includes(s.id))
    .sort((a, b) => {
      const tierDiff = (b.tier ?? 1) - (a.tier ?? 1);
      if (tierDiff !== 0) return tierDiff;
      return (b.element === preferredEl ? 1 : 0) - (a.element === preferredEl ? 1 : 0);
    });

  for (const sp of candidates) {
    const req = sp.requiresScrollDecode;
    const reqGrade = (sp.tier ?? 2) >= 4 ? 3 : (sp.tier ?? 2);
    if (next.grade < reqGrade) continue;
    if (sp.requiresHeroLv && next.level < sp.requiresHeroLv) continue;
    if ((next.lessonLevels[sp.element] ?? 0) < sp.unlockLessonLv) continue;

    let draft = next;
    if ((draft.materials[req.costMaterialId] ?? 0) < req.costMaterialQty) {
      draft = tryAcquireMaterial(eng, draft, req.costMaterialId, req.costMaterialQty, req.costGold);
    }
    const check = eng.canDecodeScroll(draft, sp.id);
    if (!check.ok) continue;

    const mats = { ...draft.materials };
    mats.item_scroll = Math.max(0, (mats.item_scroll ?? 0) - req.costScrolls);
    mats[req.costMaterialId] = Math.max(0, (mats[req.costMaterialId] ?? 0) - req.costMaterialQty);
    next = {
      ...draft,
      gold: draft.gold - req.costGold,
      materials: mats,
      decodedScrollIds: [...draft.decodedScrollIds, sp.id],
      spellLevels: { ...draft.spellLevels, [sp.id]: Math.max(1, draft.spellLevels[sp.id] ?? 1) },
    };
  }
  return next;
}

function countPendingDecodes(eng, save) {
  let need = 0;
  for (const sp of eng.SPELLS) {
    if (!sp.requiresScrollDecode || save.decodedScrollIds.includes(sp.id)) continue;
    const reqGrade = (sp.tier ?? 2) >= 4 ? 3 : (sp.tier ?? 2);
    if (save.grade >= reqGrade && (save.lessonLevels[sp.element] ?? 0) >= sp.unlockLessonLv) {
      need += sp.requiresScrollDecode.costScrolls;
    }
  }
  return need;
}

function applyDeckAndUpgradeSkills(eng, save, upcomingBossId, scrollReserve) {
  let next = save;
  const rec = eng.buildRecommendedDeck(next, upcomingBossId ? { overrideBossId: upcomingBossId } : undefined);
  const nextOrigin =
    next.grade >= 4 || next.completedStories.includes('ep_3_5')
      ? rec.equippedOriginSpell ?? eng.ORIGIN_SPELL_BY_ELEMENT[next.starterElement ?? 'fire']
      : next.equippedOriginSpell;
  next = {
    ...next,
    equippedSpells: rec.equippedSpells,
    equippedOriginSpell: nextOrigin,
    slotConditions: rec.slotConditions,
    activePetId: rec.activePetIds[0] ?? next.activePetId,
    activePetIds: rec.activePetIds,
    equippedGear:
      rec.staffId && next.ownedGearIds.includes(rec.staffId)
        ? { ...next.equippedGear, staff: rec.staffId }
        : next.equippedGear,
  };

  // Upgrade equipped spells & Origin (preserving scrolls needed for pending decodes)
  const spellTargets = [
    ...next.equippedSpells,
    next.equippedOriginSpell,
  ].filter((id, idx, arr) => id && arr.indexOf(id) === idx && eng.isSpellUnlocked(next, id));

  for (const spId of spellTargets) {
    const safeScrolls = Math.max(0, (next.materials.item_scroll ?? 0) - scrollReserve);
    const plan = eng.computeBulkSpellUpgrade(
      { ...next, materials: { ...next.materials, item_scroll: safeScrolls } },
      spId,
      5
    );
    if (plan.steps <= 0) continue;
    next = {
      ...next,
      credits: next.credits - plan.totalCredits,
      gold: next.gold - plan.totalGold,
      materials: {
        ...next.materials,
        item_scroll: Math.max(0, (next.materials.item_scroll ?? 0) - plan.totalScrolls),
      },
      spellLevels: { ...next.spellLevels, [spId]: plan.nextLv },
    };
  }

  // Upgrade unlocked passives evenly
  const unlockedPassives = eng.PASSIVE_SKILLS.filter((p) => eng.getPassiveGradeCap(p, next.grade) > 0)
    .sort((a, b) => (next.passiveLevels[a.id] ?? 0) - (next.passiveLevels[b.id] ?? 0));
  for (const ps of unlockedPassives) {
    const safeScrolls = Math.max(0, (next.materials.item_scroll ?? 0) - scrollReserve);
    const plan = eng.computeBulkPassiveUpgrade(
      { ...next, materials: { ...next.materials, item_scroll: safeScrolls } },
      ps.id,
      3
    );
    if (plan.steps <= 0) continue;
    next = {
      ...next,
      credits: next.credits - plan.totalCredits,
      gold: next.gold - plan.totalGold,
      materials: {
        ...next.materials,
        item_scroll: Math.max(0, (next.materials.item_scroll ?? 0) - plan.totalScrolls),
      },
      passiveLevels: { ...next.passiveLevels, [ps.id]: plan.nextLv },
    };
  }

  return next;
}

function studyClassmatesAndEquipStriker(eng, save, counterEl) {
  let next = save;
  const bondMap = { ...(next.classmateBondLevels ?? { leon: 0, yuna: 0, toby: 0, fina: 0 }) };
  const sortedIds = [...eng.ALL_CLASSMATE_IDS].sort((a, b) => (bondMap[a] ?? 0) - (bondMap[b] ?? 0));

  for (const cid of sortedIds) {
    const check = eng.canStudyWithClassmate({ ...next, classmateBondLevels: bondMap }, cid);
    if (!check.ok) continue;
    const cost = eng.getClassmateStudyCost(bondMap[cid] ?? 0);
    bondMap[cid] = (bondMap[cid] ?? 0) + 1;
    next = {
      ...next,
      credits: next.credits - cost.credits,
      gold: next.gold - cost.gold,
      materials: {
        ...next.materials,
        item_pet_treat: Math.max(0, (next.materials.item_pet_treat ?? 0) - cost.treats),
      },
      classmateBondLevels: { ...bondMap },
    };
  }

  const unlocked = eng.ALL_CLASSMATE_IDS.filter((cid) => (next.classmateBondLevels?.[cid] ?? 0) >= 1);
  if (unlocked.length > 0) {
    unlocked.sort((a, b) => {
      const ca = eng.CLASSMATES[a];
      const cb = eng.CLASSMATES[b];
      const lvDiff = (next.classmateBondLevels?.[b] ?? 0) - (next.classmateBondLevels?.[a] ?? 0);
      if (lvDiff !== 0) return lvDiff;
      const aMatch = ca.element === counterEl ? 2 : ca.element === next.starterElement ? 1 : 0;
      const bMatch = cb.element === counterEl ? 2 : cb.element === next.starterElement ? 1 : 0;
      return bMatch - aMatch;
    });
    next = { ...next, activeStrikerClassmateId: unlocked[0] };
  }
  return next;
}

function upgradeRelicsAndAlchemy(eng, save) {
  let next = save;
  // Convert surplus mats into relic dust / treats if abundant
  const treatHave = next.materials.item_pet_treat ?? 0;
  if (treatHave < 4 && (next.materials.mat_herb ?? 0) >= 12 && (next.materials.mat_crystal ?? 0) >= 9) {
    const c = eng.canTransmuteAlchemy(next, 'alc_herb_crystal_to_treat', 1);
    if (c.ok) {
      const r = eng.ALCHEMY_RECIPE_MAP.alc_herb_crystal_to_treat;
      const mats = { ...next.materials };
      for (const ing of r.inputs) mats[ing.materialId] -= ing.qty;
      mats[r.outputMaterialId] = (mats[r.outputMaterialId] ?? 0) + r.outputQty;
      next = { ...next, gold: next.gold - r.goldCost, materials: mats };
    }
  }

  // Upgrade Founding Relics evenly
  const relics = [...eng.FOUNDING_RELICS].sort(
    (a, b) => (next.foundingRelicLevels?.[a.id] ?? 0) - (next.foundingRelicLevels?.[b.id] ?? 0)
  );
  for (const rel of relics) {
    if (!eng.canUpgradeFoundingRelic(next, rel.id).ok) continue;
    const curLv = next.foundingRelicLevels?.[rel.id] ?? 0;
    const cost = eng.getFoundingRelicUpgradeCost(rel.id, curLv);
    next = {
      ...next,
      gold: next.gold - cost.gold,
      materials: {
        ...next.materials,
        mat_relic_dust: Math.max(0, (next.materials.mat_relic_dust ?? 0) - cost.dustQty),
        [cost.catalystId]: Math.max(0, (next.materials[cost.catalystId] ?? 0) - cost.catalystQty),
      },
      foundingRelicLevels: {
        ...(next.foundingRelicLevels ?? {}),
        [rel.id]: curLv + 1,
      },
    };
  }
  return next;
}

function runGraduateSystems(eng, save, tracker, rng, maxTowerSteps = 10) {
  if (save.grade < 4 && !save.completedStories.includes('ep_3_5')) return save;
  let next = save;

  // 1) Infinite Clocktower climb (up to maxTowerSteps floors per pause)
  let floor = next.infiniteTowerBestFloor + 1;
  let carry = undefined;
  let prevMonId = undefined;
  for (let i = 0; i < maxTowerSteps; i += 1) {
    const res = runRealBattle(eng, next, 'tower', {
      towerFloor: floor,
      prevMonsterId: prevMonId,
      carryOver: carry,
      maxTicks: 9000,
      allowManualOrigin: true,
    });
    tracker.virtualSec += res.elapsedSec;
    if (res.outcome !== 'victory') break;

    const cfg = eng.getTowerFloorConfig(floor);
    const first10F = floor > next.infiniteTowerBestFloor && floor % 10 === 0;
    const creditsGain = eng.applyHomeroomCreditBonus(next, cfg.rewardCredits);
    const lvRes = eng.applyExpAndLevelUp(next, cfg.rewardExp);

    const maxPetLv = eng.getMaxPetLevel(next.grade);
    const ownedPets = { ...next.ownedPets };
    const petAffinity = { ...next.petAffinity };
    const mainId = next.activePetIds[0] ?? next.activePetId;
    const subId = next.grade >= 2 ? next.activePetIds[1] : null;
    if (mainId && ownedPets[mainId]) {
      const r = eng.applyPetExp(ownedPets[mainId], Math.max(4, Math.round(cfg.rewardExp * 0.25)), maxPetLv);
      ownedPets[mainId] = { level: r.level, exp: r.exp };
      petAffinity[mainId] = Math.min(100, (petAffinity[mainId] ?? 0) + (cfg.isMilestoneBoss ? 4 : 1));
    }
    if (subId && subId !== mainId && ownedPets[subId]) {
      const r = eng.applyPetExp(ownedPets[subId], Math.max(2, Math.round(cfg.rewardExp * 0.15)), maxPetLv);
      ownedPets[subId] = { level: r.level, exp: r.exp };
      petAffinity[subId] = Math.min(100, (petAffinity[subId] ?? 0) + (cfg.isMilestoneBoss ? 3 : 1));
    }

    next = {
      ...next,
      level: lvRes.level,
      exp: lvRes.exp,
      starlightMasteryLv: lvRes.starlightMasteryLv,
      infiniteTowerBestFloor: Math.max(next.infiniteTowerBestFloor, floor),
      ownedPets,
      petAffinity,
      monsterKills: {
        ...next.monsterKills,
        [cfg.monsterId]: (next.monsterKills[cfg.monsterId] ?? 0) + 1,
      },
      dailyStats: { ...next.dailyStats, kills: next.dailyStats.kills + 1 },
    };
    next = addGold(next, tracker, cfg.rewardGold);
    next = addCredits(next, tracker, creditsGain);
    if (cfg.rewardMaterialId) {
      next = addMaterial(next, tracker, cfg.rewardMaterialId, cfg.isMilestoneBoss ? 2 : 1);
    }
    if ((cfg.rewardScrolls ?? 0) > 0) {
      next = addMaterial(next, tracker, 'item_scroll', cfg.rewardScrolls);
    }
    if (cfg.isMilestoneBoss) {
      next = addMaterial(next, tracker, 'mat_relic_dust', 1);
    }
    if (first10F) {
      next = addMaterial(next, tracker, 'item_scroll', 2);
      next = addMaterial(next, tracker, 'mat_star_crystal', 3);
      next = addMaterial(next, tracker, 'mat_clock_gear', 3);
      next = addMaterial(next, tracker, 'mat_relic_dust', 2);
    }

    tracker.towerClears += 1;
    prevMonId = res.battle.enemy.monsterId;
    carry = {
      hp: res.battle.hero.hp,
      mp: res.battle.hero.mp,
      spellCooldowns: res.battle.spellCooldowns,
      originGauge: res.battle.originGauge,
      originLockoutMs: res.battle.originLockoutMs,
    };
    floor += 1;
  }

  // 2) Arcane Research (evenly across 4 elements)
  const researchEls = [...eng.ELEMENT_ORDER].sort(
    (a, b) => (next.arcaneResearchLevels[a] ?? 0) - (next.arcaneResearchLevels[b] ?? 0)
  );
  for (const el of researchEls) {
    const curLv = next.arcaneResearchLevels[el] ?? 0;
    const cost = eng.getArcaneResearchCost(curLv);
    if (
      next.credits >= cost.credits &&
      next.gold >= cost.gold &&
      (next.materials.item_scroll ?? 0) >= cost.scrolls
    ) {
      next = {
        ...next,
        credits: next.credits - cost.credits,
        gold: next.gold - cost.gold,
        materials: {
          ...next.materials,
          item_scroll: (next.materials.item_scroll ?? 0) - cost.scrolls,
        },
        arcaneResearchLevels: {
          ...next.arcaneResearchLevels,
          [el]: curLv + 1,
        },
      };
    }
  }

  // 3) Clocktower Starlight Relic & Pet Feast
  const relicCost = eng.getRelicUpgradeCost(next.relicLevel ?? 0);
  if (
    next.gold >= relicCost.gold &&
    (next.materials.mat_star_crystal ?? 0) >= relicCost.starCrystals &&
    (next.materials.mat_clock_gear ?? 0) >= relicCost.clockGears
  ) {
    next = {
      ...next,
      gold: next.gold - relicCost.gold,
      materials: {
        ...next.materials,
        mat_star_crystal: (next.materials.mat_star_crystal ?? 0) - relicCost.starCrystals,
        mat_clock_gear: (next.materials.mat_clock_gear ?? 0) - relicCost.clockGears,
      },
      relicLevel: (next.relicLevel ?? 0) + 1,
    };
  }

  const feastCost = eng.getPetFeastCost(next.petFeastLevel ?? 0);
  if (next.gold >= feastCost.gold && (next.materials.item_pet_treat ?? 0) >= feastCost.treats) {
    next = {
      ...next,
      gold: next.gold - feastCost.gold,
      materials: {
        ...next.materials,
        item_pet_treat: (next.materials.item_pet_treat ?? 0) - feastCost.treats,
      },
      petFeastLevel: (next.petFeastLevel ?? 0) + 1,
    };
  }

  // 4) Teacher Special Seminars
  for (const tid of eng.ALL_TEACHER_IDS) {
    if (!eng.canAttendTeacherSeminar(next, tid).ok) continue;
    const curLv = next.teacherSeminarLevels?.[tid] ?? 0;
    const cost = eng.getTeacherSeminarCost(tid, curLv);
    next = {
      ...next,
      credits: next.credits - cost.credits,
      gold: next.gold - cost.gold,
      materials: {
        ...next.materials,
        [cost.materialId]: Math.max(0, (next.materials[cost.materialId] ?? 0) - cost.materialQty),
      },
      teacherSeminarLevels: {
        ...(next.teacherSeminarLevels ?? {}),
        [tid]: curLv + 1,
      },
    };
  }

  // 5) Golden Astral Mana Furnace (once mythic gear is owned or rich)
  const ownedMythicCount = eng.GEAR_ITEMS.filter(
    (g) => g.grade === 4 && next.ownedGearIds.includes(g.id)
  ).length;
  if (ownedMythicCount >= 3 || next.gold > 300000) {
    const tracks = [...eng.ALL_GOLD_FURNACE_IDS].sort(
      (a, b) => (next.goldFurnaceLevels?.[a] ?? 0) - (next.goldFurnaceLevels?.[b] ?? 0)
    );
    for (const trackId of tracks) {
      const plan = eng.computeBulkGoldFurnaceUpgrade(next, trackId, 3);
      if (plan.steps <= 0) continue;
      next = {
        ...next,
        gold: next.gold - plan.totalGold,
        goldFurnaceLevels: {
          ...(next.goldFurnaceLevels ?? {}),
          [trackId]: plan.nextLv,
        },
      };
    }
  }

  // 6) 3-line Starlight Engravings on mythic gear when rich
  for (const g of eng.GEAR_ITEMS) {
    if (g.grade !== 4 || !eng.isGearEngravable(next, g)) continue;
    const existing = next.gearEngravings?.[g.id];
    if (!existing) {
      const cost = eng.getGearEngravingCost(4, 0);
      if (
        next.gold >= cost.gold + 40000 &&
        (next.materials.mat_star_crystal ?? 0) >= cost.starCrystals &&
        (next.materials.mat_clock_gear ?? 0) >= cost.clockGears
      ) {
        const rolled = eng.rollGearEngravings(4, undefined, [], rng);
        next = {
          ...next,
          gold: next.gold - cost.gold,
          materials: {
            ...next.materials,
            mat_star_crystal: (next.materials.mat_star_crystal ?? 0) - cost.starCrystals,
            mat_clock_gear: (next.materials.mat_clock_gear ?? 0) - cost.clockGears,
          },
          gearEngravings: { ...(next.gearEngravings ?? {}), [g.id]: rolled },
        };
      }
    } else if (next.gold >= 600000 && !existing.some((l) => l.tier === 'SS')) {
      const pure = eng.getDiscountedPureGoldEngravingCost(next, 4, 0);
      if (next.gold >= pure.gold + 250000) {
        const rolled = eng.rollGearEngravings(4, existing, [], rng);
        next = {
          ...next,
          gold: next.gold - pure.gold,
          gearEngravings: { ...(next.gearEngravings ?? {}), [g.id]: rolled },
        };
      }
    }
  }

  return next;
}

function optimizeHero(eng, save, tracker, baseEpochMs, rng, upcomingBossId, allowTower = false) {
  let next = claimQuestsAndOptionalStories(eng, save, tracker, baseEpochMs);
  const bossEl = upcomingBossId ? eng.MONSTER_MAP[upcomingBossId]?.element : null;
  const counterEl = bossEl ? eng.ELEMENTS[bossEl].weakTo : next.starterElement ?? 'fire';
  const preferredEl = next.starterElement ?? counterEl;

  next = managePets(eng, next, tracker);
  next = buyAndEquipBestGear(eng, next, preferredEl);
  next = decodeReadyScrolls(eng, next, counterEl);
  const scrollReserve = countPendingDecodes(eng, next);
  next = enhanceEquippedGear(eng, next, scrollReserve);
  next = applyDeckAndUpgradeSkills(eng, next, upcomingBossId, scrollReserve);
  next = studyClassmatesAndEquipStriker(eng, next, counterEl);
  next = equipBestMonsterCards(eng, next);
  next = upgradeRelicsAndAlchemy(eng, next);
  // v8.0 Constellation Tree (spend surplus credits after keeping spell-upgrade reserve)
  if (typeof eng.computeSchoolBulkConstellationUnlock === 'function') {
    const creditReserve = next.grade >= 4 ? 120 : next.grade === 3 ? 200 : 120;
    if (next.credits > creditReserve) {
      const plan = eng.computeSchoolBulkConstellationUnlock(
        { ...next, credits: next.credits - creditReserve },
        preferredEl
      );
      if (plan.nodeIds.length > 0 && next.gold >= plan.totalGold && next.credits >= plan.totalCredits) {
        next = {
          ...next,
          credits: next.credits - plan.totalCredits,
          gold: next.gold - plan.totalGold,
          unlockedConstellationNodes: [
            ...new Set([...(next.unlockedConstellationNodes ?? []), ...plan.nodeIds]),
          ],
        };
      }
    }
  }
  // v8.0 Dormitory Trophy Cabinet auto-claim
  if (typeof eng.getEligibleTrophyIds === 'function') {
    const eligible = eng.getEligibleTrophyIds(next);
    if (eligible.length > (next.unlockedTrophyIds ?? []).length) {
      next = {
        ...next,
        unlockedTrophyIds: [...new Set([...(next.unlockedTrophyIds ?? []), ...eligible])],
      };
    }
  }
  if (allowTower) {
    next = runGraduateSystems(eng, next, tracker, rng, 10);
    next = claimQuestsAndOptionalStories(eng, next, tracker, baseEpochMs);
    next = buyAndEquipBestGear(eng, next, preferredEl);
    next = applyDeckAndUpgradeSkills(eng, next, upcomingBossId, countPendingDecodes(eng, next));
  }
  return next;
}

function pickBestSurvivableZone(eng, save) {
  const unlocked = eng.ZONES.filter((z) => eng.isZoneUnlocked(save, z.id)).sort(
    (a, b) => b.order - a.order
  );
  for (const z of unlocked) {
    const candidate = { ...save, currentZoneId: z.id };
    const test = runRealBattle(eng, candidate, 'farm', {
      maxTicks: 4000,
      allowManualOrigin: false,
    });
    if (test.outcome === 'victory') {
      return { zone: z, sampleBattle: test };
    }
  }
  return null;
}

function runFarmSlice(eng, save, tracker, rng, upcomingEp) {
  const pick = pickBestSurvivableZone(eng, save);
  if (!pick) {
    return { ok: false, reason: 'Hero cannot survive any unlocked farm zone (even hill_trail)' };
  }
  const { zone, sampleBattle } = pick;
  const baseBatch = save.grade >= 4 ? 20 : save.grade === 3 ? 12 : save.grade === 2 ? 8 : 5;
  let batchSize = baseBatch;

  const lvReady = !upcomingEp?.requiresHeroLv || save.level >= upcomingEp.requiresHeroLv;
  const maxLsnLv = Math.max(
    save.lessonLevels.fire ?? 0,
    save.lessonLevels.ice ?? 0,
    save.lessonLevels.earth ?? 0,
    save.lessonLevels.lightning ?? 0
  );
  const lsnReady = !upcomingEp?.requiresMaxLessonLv || maxLsnLv >= upcomingEp.requiresMaxLessonLv;
  const killsReady =
    !upcomingEp?.requiresZoneKills ||
    eng.getEffectiveZoneKills(save, upcomingEp.requiresZoneKills.zoneId) >=
      upcomingEp.requiresZoneKills.count;

  if (upcomingEp?.requiresZoneKills) {
    const have = eng.getEffectiveZoneKills(save, upcomingEp.requiresZoneKills.zoneId);
    const need = upcomingEp.requiresZoneKills.count - have;
    if (need > 0 && lvReady && lsnReady) {
      batchSize = Math.max(1, Math.min(baseBatch, need));
    }
  }

  const avgFightSec = Math.max(0.5, sampleBattle.elapsedSec);
  if (upcomingEp?.requiresMaxLessonLv && !lsnReady && lvReady && killsReady) {
    const starter = save.starterElement ?? 'fire';
    const curLv = save.lessonLevels[starter] ?? 0;
    const prog = save.lessonProgressByElement?.[starter] ?? 0;
    const mult = eng.getLessonCatchUpMultiplier(save.lessonLevels, starter);
    const neededSec = Math.max(1, (eng.getLessonDurationSec(starter, curLv) - prog) / mult);
    const chunkSec = Math.min(neededSec + 0.5, 600);
    batchSize = Math.max(baseBatch, Math.min(120, Math.ceil(chunkSec / avgFightSec)));
  }

  let next = { ...save, currentZoneId: zone.id };
  const sampleMon = eng.MONSTER_MAP[sampleBattle.battle.enemy.monsterId];
  if (sampleMon) {
    next = applySingleKillRewards(eng, next, tracker, sampleMon, zone.id, rng, false);
  }
  const pool = zone.monsterIds.map((id) => eng.MONSTER_MAP[id]).filter(Boolean);
  for (let i = 1; i < batchSize; i += 1) {
    const mon = pool[Math.floor(rng() * pool.length)] ?? sampleMon;
    if (mon) {
      next = applySingleKillRewards(eng, next, tracker, mon, zone.id, rng, false);
    }
  }

  const sliceSec =
    upcomingEp?.requiresMaxLessonLv && !lsnReady && lvReady && killsReady
      ? Math.min(
          600,
          Math.max(
            avgFightSec * batchSize,
            (() => {
              const starter = save.starterElement ?? 'fire';
              const curLv = save.lessonLevels[starter] ?? 0;
              const prog = save.lessonProgressByElement?.[starter] ?? 0;
              const mult = eng.getLessonCatchUpMultiplier(save.lessonLevels, starter);
              return Math.max(0, (eng.getLessonDurationSec(starter, curLv) - prog) / mult) + 0.1;
            })()
          )
        )
      : avgFightSec * batchSize;
  tracker.virtualSec += sliceSec;
  next = advanceLessonTime(eng, next, tracker, sliceSec, upcomingEp?.requiresMaxLessonLv);

  return { ok: true, save: next, zoneId: zone.id, kills: batchSize, sliceSec };
}

function simulateElement(eng, starterEl) {
  const rng = createRng(SEED_BY_ELEMENT[starterEl]);
  const origRand = Math.random;
  Math.random = rng;
  const baseEpochMs = Date.UTC(2026, 0, 1, 0, 0, 0);

  try {
    let save = ensureV7Fields(eng.createInitialSave());
    save = eng.ensureDailyReset(save, getVirtualDate(baseEpochMs, 0));
    const tracker = makeTracker(save);
    const mainStories = eng.STORIES.filter((s) => !s.isSideStory);
    const maxSlicesPerEp = 250;

    for (const ep of mainStories) {
      if (save.completedStories.includes(ep.id)) continue;

      if (ep.id === 'ep_0_1') {
        save = { ...save, completedStories: [...save.completedStories, ep.id] };
        save = addGold(save, tracker, ep.storyRewardGold ?? 60);
        continue;
      }

      if (ep.id === 'ep_0_2') {
        const starterPet = eng.STARTER_PET_BY_ELEMENT[starterEl] ?? `pet_${starterEl}_01`;
        const starterSpell = STARTER_SPELL_BY_ELEMENT[starterEl];
        const otherSpells = Object.values(STARTER_SPELL_BY_ELEMENT).filter((id) => id !== starterSpell);
        save = {
          ...save,
          starterElement: starterEl,
          ownedPets: { ...save.ownedPets, [starterPet]: { level: 1, exp: 0 } },
          petAffinity: { ...save.petAffinity, [starterPet]: 10 },
          activePetId: starterPet,
          activePetIds: [starterPet, null],
          activeLesson: { element: starterEl, progressSec: 0 },
          spellLevels: { ...save.spellLevels, [starterSpell]: Math.max(1, save.spellLevels[starterSpell] ?? 1) },
          equippedSpells: [starterSpell, ...otherSpells].slice(0, 4),
          completedStories: [...save.completedStories, ep.id],
        };
        save = addGold(save, tracker, ep.storyRewardGold ?? 60);
        continue;
      }

      let slicesUsed = 0;
      let cleared = false;

      while (slicesUsed < maxSlicesPerEp) {
        const avail = eng.getStoryAvailability(save, ep);
        if (!avail.unlocked) {
          save = optimizeHero(
            eng,
            save,
            tracker,
            baseEpochMs,
            rng,
            ep.examBossId,
            save.grade >= 4 && slicesUsed % 4 === 0
          );
          const farmRes = runFarmSlice(eng, save, tracker, rng, ep);
          if (!farmRes.ok) {
            return {
              element: starterEl,
              ok: false,
              tracker,
              save,
              error: `[${ep.id}] ${farmRes.reason} (Lv.${save.level}, zone=${save.currentZoneId})`,
            };
          }
          save = farmRes.save;
          slicesUsed += 1;
          continue;
        }

        // Story is unlocked!
        save = optimizeHero(eng, save, tracker, baseEpochMs, rng, ep.examBossId, false);

        if (!ep.examBossId) {
          save = {
            ...save,
            completedStories: [...save.completedStories, ep.id],
            currentZoneId: ep.unlocksZoneId ?? save.currentZoneId,
          };
          save = addGold(save, tracker, ep.storyRewardGold ?? 60);
          if (ep.storyRewardCredits) save = addCredits(save, tracker, ep.storyRewardCredits);
          if (ep.storyRewardMaterials) {
            for (const [mId, qty] of Object.entries(ep.storyRewardMaterials)) {
              save = addMaterial(save, tracker, mId, qty);
            }
          }
          if (ep.unlocksPetId && !save.ownedPets[ep.unlocksPetId]) {
            save = {
              ...save,
              ownedPets: { ...save.ownedPets, [ep.unlocksPetId]: { level: 1, exp: 0 } },
            };
          }
          if (ep.id === 'ep_6_6') {
            tracker.milestones.ch6Min = tracker.virtualSec / 60;
          }
          cleared = true;
          break;
        }

        // Exam boss fight (100% real tick-by-tick simulation)
        const examRes = runRealBattle(eng, save, 'exam', {
          examEpisodeId: ep.id,
          maxTicks: 14000,
          allowManualOrigin: true,
        });
        tracker.virtualSec += examRes.elapsedSec;

        if (examRes.outcome === 'victory') {
          const bossMon = eng.MONSTER_MAP[examRes.battle.enemy.monsterId];
          if (bossMon) {
            save = applySingleKillRewards(eng, save, tracker, bossMon, examRes.battle.zoneId, rng, true);
          }
          if (ep.storyRewardMaterials) {
            for (const [mId, qty] of Object.entries(ep.storyRewardMaterials)) {
              save = addMaterial(save, tracker, mId, qty);
            }
          }
          const bonusExp = ep.examRewardExp ?? 0;
          const bonusGold = ep.examRewardGold ?? 0;
          const afterBonus = eng.applyExpAndLevelUp(save, bonusExp);

          const promotedG2 = ep.id === 'ep_1_5' && save.grade < 2;
          const promotedG3 = ep.id === 'ep_2_4' && save.grade < 3;
          const graduatedG4 = ep.id === 'ep_3_5' && save.grade < 4;
          const nextGrade = graduatedG4 ? 4 : promotedG3 ? 3 : promotedG2 ? 2 : save.grade;
          const nextSkinGrade = graduatedG4 ? 4 : promotedG3 ? 3 : promotedG2 ? 2 : save.skinGrade;
          const nextOrigin =
            nextGrade >= 4
              ? save.equippedOriginSpell ?? eng.ORIGIN_SPELL_BY_ELEMENT[starterEl]
              : save.equippedOriginSpell;

          save = {
            ...save,
            level: afterBonus.level,
            exp: afterBonus.exp,
            starlightMasteryLv: afterBonus.starlightMasteryLv,
            grade: nextGrade,
            skinGrade: nextSkinGrade,
            equippedOriginSpell: nextOrigin,
            completedStories: [...save.completedStories, ep.id],
            currentZoneId: ep.unlocksZoneId ?? save.currentZoneId,
            teacherAffinity: {
              ...save.teacherAffinity,
              homeroom: Math.min(100, (save.teacherAffinity.homeroom ?? 0) + 10),
              headmaster: Math.min(100, (save.teacherAffinity.headmaster ?? 0) + 12),
            },
          };
          save = addGold(save, tracker, bonusGold);

          if (ep.id === 'ep_1_5') tracker.milestones.g1Min = tracker.virtualSec / 60;
          if (ep.id === 'ep_2_4') tracker.milestones.g2Min = tracker.virtualSec / 60;
          if (ep.id === 'ep_3_5') tracker.milestones.g3Min = tracker.virtualSec / 60;
          if (ep.id === 'ep_7_7') tracker.milestones.ch7Min = tracker.virtualSec / 60;
          if (ep.id === 'ep_8_6') tracker.milestones.ch8Min = tracker.virtualSec / 60;
          if (ep.id === 'ep_9_6') tracker.milestones.ch9Min = tracker.virtualSec / 60;

          if (graduatedG4) {
            save = optimizeHero(eng, save, tracker, baseEpochMs, rng, undefined, true);
          }
          cleared = true;
          break;
        }

        // Defeated: retry after farming & upgrading
        tracker.retries += 1;
        const retriesSlices = save.grade >= 4 ? 3 : 2;
        for (let r = 0; r < retriesSlices && slicesUsed < maxSlicesPerEp; r += 1) {
          save = optimizeHero(eng, save, tracker, baseEpochMs, rng, ep.examBossId, save.grade >= 4 && r === 0);
          const farmRes = runFarmSlice(eng, save, tracker, rng, ep);
          if (!farmRes.ok) {
            return {
              element: starterEl,
              ok: false,
              tracker,
              save,
              error: `[${ep.id}] ${farmRes.reason}`,
            };
          }
          save = farmRes.save;
          slicesUsed += 1;
        }
      }

      if (!cleared) {
        const avail = eng.getStoryAvailability(save, ep);
        const st = eng.computeHeroStats(save);
        return {
          element: starterEl,
          ok: false,
          tracker,
          save,
          error: `[${ep.id}] Deadlock after ${maxSlicesPerEp} slices | reason=${avail.reason ?? 'boss_defeat'} | Lv.${save.level} G${save.grade} zone=${save.currentZoneId} pwr=${st.powerScore} gold=${save.gold} credits=${save.credits} tower=${save.infiniteTowerBestFloor}F`,
        };
      }
    }

    const ownsStarSea = save.ownedGearIds.some((id) => eng.GEAR_MAP[id]?.setId === 'set_g4_starsea');
    const ownsTirNaNog = save.ownedGearIds.some((id) => eng.GEAR_MAP[id]?.setId === 'set_g4_tirnanog');
    if (!save.completedStories.includes('ep_8_6') || !ownsStarSea || !save.completedStories.includes('ep_9_6') || !ownsTirNaNog) {
      return {
        element: starterEl,
        ok: false,
        tracker,
        save,
        error: `Missing v14.0 finale requirement: ep_8_6=${save.completedStories.includes('ep_8_6')}, ownsStarSea=${ownsStarSea}, ep_9_6=${save.completedStories.includes('ep_9_6')}, ownsTirNaNog=${ownsTirNaNog}`,
      };
    }

    return { element: starterEl, ok: true, tracker, save };
  } finally {
    Math.random = origRand;
  }
}

function fmtMin(val) {
  return typeof val === 'number' ? val.toFixed(1) : '-';
}

function fmtNum(val) {
  return Math.round(val).toLocaleString('en-US');
}

function printSummary(results) {
  const headers = [
    'Element',
    'G1 min',
    'G2 min',
    'G3 min',
    'Ch.6 min',
    'Ch.7 min',
    'Ch.8 min',
    'Ch.9 min',
    'Total Gold',
    'Total Credits',
    'Scrolls',
    'Final Lv',
    'Retries',
    'Status',
  ];
  const rows = results.map((r) => {
    const lvLabel =
      r.save.starlightMasteryLv > 0
        ? `${r.save.level}+M${r.save.starlightMasteryLv}`
        : `${r.save.level}`;
    return [
      r.element,
      fmtMin(r.tracker.milestones.g1Min),
      fmtMin(r.tracker.milestones.g2Min),
      fmtMin(r.tracker.milestones.g3Min),
      fmtMin(r.tracker.milestones.ch6Min),
      fmtMin(r.tracker.milestones.ch7Min),
      fmtMin(r.tracker.milestones.ch8Min),
      fmtMin(r.tracker.milestones.ch9Min),
      fmtNum(r.tracker.totalGoldEarned),
      fmtNum(r.tracker.totalCreditsEarned),
      fmtNum(r.tracker.totalScrollsEarned),
      lvLabel,
      String(r.tracker.retries),
      r.ok ? 'OK' : 'STUCK',
    ];
  });

  const widths = headers.map((h, i) => Math.max(h.length, ...rows.map((row) => row[i].length)));
  const fmtRow = (row) => row.map((cell, i) => cell.padStart(widths[i])).join(' | ');
  const sep = widths.map((w) => '-'.repeat(w)).join('-+-');

  console.log('\n=== Lumia Magic Academy v14.0 Full Playthrough Simulation Summary ===');
  console.log(fmtRow(headers));
  console.log(sep);
  for (const row of rows) {
    console.log(fmtRow(row));
  }
  console.log('');
}

async function main() {
  const compiled = compileEngine();
  try {
    const eng = await compiled.load();
    const elements = ['fire', 'ice', 'earth', 'lightning'];
    const results = [];
    for (const el of elements) {
      console.log(`Simulating starter element: ${el}...`);
      const res = simulateElement(eng, el);
      results.push(res);
      if (!res.ok) {
        console.error(`  [FAIL] ${el}: ${res.error}`);
      } else {
        console.log(
          `  [OK] ${el}: cleared ep_9_6 in ${fmtMin(res.tracker.milestones.ch9Min)} min (Ch.8 ${fmtMin(res.tracker.milestones.ch8Min)} min, Lv.${res.save.level}, tower ${res.save.infiniteTowerBestFloor}F, retries=${res.tracker.retries})`
        );
      }
    }

    printSummary(results);

    const failed = results.filter((r) => !r.ok);
    if (failed.length > 0) {
      console.error('Playthrough simulation failed for:', failed.map((f) => `${f.element}: ${f.error}`).join(' ; '));
      process.exitCode = 1;
    }
  } finally {
    fs.rmSync(compiled.tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

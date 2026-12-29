#!/usr/bin/env node
/**
 * Lumia Magic Academy v15.2
 * 1-Hour (72,000-Tick @ 20Hz) Combat Soak, Zero-Auto-Origin & Memory Leak Test Harness
 *
 * Compiles the real TypeScript engine via rolldown into a temp ESM bundle and executes:
 *  - Phase A (36,000 ticks): pure auto-combat across farm, exam, tower & boss_rush with
 *    Tier-5 Origin unlocked and originGauge kept at 100 whenever ready -> asserts 0 auto-Origin casts.
 *  - Phase B (36,000 ticks): mixed combat with periodic manual castManualOriginSpell,
 *    wave transitions, boss_rush retreats, zone switches, striker cycling (leon/yuna/toby/fina),
 *    dual pets, elemental reactions, status effects & LUMIA3 encode/decode round-trips.
 *
 * Asserts:
 *  - 0 automatic Tier-5 Origin casts in Phase A
 *  - 0 NaN / Infinity / negative values on HP, MP, ATK(MATK), DEF, gold, exp, originGauge
 *  - floatingTexts.length <= 40 on every tick
 *  - hero.statuses.length <= 16 and enemy.statuses.length <= 16 on every tick
 *  - V8 retained heap growth < 32 MiB after warmup
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const PHASE_A_TICKS = 36_000;
const PHASE_B_TICKS = 36_000;
const TOTAL_TICKS = PHASE_A_TICKS + PHASE_B_TICKS; // 72,000 ticks (1h @ 20Hz 50ms ticks)
const DT_MS = 100; // 2x speed simulation step
const WARMUP_TICKS = 2_000;

const MAX_FLOATING_TEXTS_BOUND = 40;
const MAX_STATUSES_BOUND = 16;
const MAX_HEAP_DELTA_MIB = 32;

const ELEMENTS = ['fire', 'ice', 'earth', 'lightning'];
const MODES = ['farm', 'exam', 'tower', 'boss_rush'];
const STRIKERS = ['leon', 'yuna', 'toby', 'fina'];
const BASE_NOW_MS = Date.UTC(2026, 11, 29, 9, 0, 0);

function createMulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function compileEngine() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lumia-soak-'));
  const entryTs = path.join(tmpDir, 'entry.ts');
  const outMjs = path.join(tmpDir, 'bundle.mjs');

  const dataDir = path.join(ROOT, 'src/data');
  const dataFiles = fs
    .readdirSync(dataDir)
    .filter((file) => file.endsWith('.ts'))
    .sort();

  const lines = [];
  for (const file of dataFiles) {
    lines.push(`export * from ${JSON.stringify(path.join(dataDir, file))};`);
  }
  lines.push(`export * as pacing from ${JSON.stringify(path.join(ROOT, 'src/engine/pacing.ts'))};`);
  lines.push(`export * from ${JSON.stringify(path.join(ROOT, 'src/engine/storage.ts'))};`);
  lines.push(`export * from ${JSON.stringify(path.join(ROOT, 'src/engine/progression.ts'))};`);
  lines.push(`export * from ${JSON.stringify(path.join(ROOT, 'src/engine/combat.ts'))};`);
  lines.push(`export * from ${JSON.stringify(path.join(ROOT, 'src/engine/saveVault.ts'))};`);

  const bossVfxPath = path.join(ROOT, 'src/engine/bossVfxChoreography.ts');
  if (fs.existsSync(bossVfxPath)) {
    lines.push(`export * as bossVfx from ${JSON.stringify(bossVfxPath)};`);
  }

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

function createTracker() {
  const counts = {};
  const samples = [];
  let total = 0;

  return {
    record(category, detail) {
      total += 1;
      counts[category] = (counts[category] ?? 0) + 1;
      if (samples.length < 25) {
        samples.push(`[${category}] ${detail}`);
      }
    },
    get total() {
      return total;
    },
    get counts() {
      return counts;
    },
    get samples() {
      return samples;
    },
  };
}

function buildEndgameSave(eng, element, strikerId, zoneId, battleSpeed = 2) {
  const base = eng.createInitialSave();
  const originSpell = eng.ORIGIN_SPELL_BY_ELEMENT?.[element] ?? null;

  // Pick 4 distinct elements so elemental reactions fire frequently throughout the soak
  const mixedDeck = ['fire', 'ice', 'earth', 'lightning']
    .map((el) => {
      const candidates = eng.SPELLS.filter((s) => s.element === el && !s.isOrigin).sort(
        (a, b) => (b.tier ?? 1) - (a.tier ?? 1)
      );
      return candidates[0]?.id;
    })
    .filter(Boolean);

  const allSpellIds = eng.SPELLS.map((s) => s.id);
  const spellLevels = Object.fromEntries(allSpellIds.map((id) => [id, 25]));
  const decodedScrollIds = allSpellIds.filter((id) => eng.SPELL_MAP[id]?.requiresScrollDecode);
  const allStoryIds = eng.STORIES.map((s) => s.id);

  const petIds = eng.PETS.filter((p) => (p.grade ?? 1) <= 4).map((p) => p.id);
  const ownedPets = Object.fromEntries(petIds.map((id) => [id, { level: 50, exp: 0 }]));
  const petAffinity = Object.fromEntries(petIds.map((id) => [id, 100]));

  const equippedGear = { ...base.equippedGear };
  for (const slot of ['staff', 'robe', 'hat', 'boots', 'accessory']) {
    const candidates = eng.GEAR_ITEMS.filter((g) => g.slot === slot).sort(
      (a, b) => (b.grade ?? 1) - (a.grade ?? 1)
    );
    if (candidates[0]) equippedGear[slot] = candidates[0].id;
  }
  const ownedGearIds = Object.values(equippedGear).filter(Boolean);
  const gearEnhancements = Object.fromEntries(ownedGearIds.map((id) => [id, 10]));

  const teacherAffinity = {
    homeroom: 100,
    fire: 100,
    ice: 100,
    earth: 100,
    lightning: 100,
    headmaster: 100,
    librarian: 100,
    infirmary: 100,
    workshop: 100,
    bestiary: 100,
    tactics: 100,
  };
  const teacherSeminarLevels = Object.fromEntries(
    Object.keys(teacherAffinity).map((k) => [k, 5])
  );

  const classmateBondLevels = { leon: 5, yuna: 5, toby: 5, fina: 5 };
  const activePetIds = [petIds[0] ?? null, petIds[1] ?? null];

  const draft = {
    ...base,
    starterElement: element,
    grade: 4,
    skinGrade: 4,
    level: 85,
    exp: 0,
    starlightMasteryLv: 5,
    gold: 250_000,
    credits: 25_000,
    battleSpeed,
    currentZoneId: zoneId,
    infiniteTowerBestFloor: 60,
    bossRushBestWave: 15,
    completedStories: allStoryIds,
    decodedScrollIds,
    lessonLevels: { fire: 30, ice: 30, earth: 30, lightning: 30 },
    spellLevels,
    equippedSpells: mixedDeck.length >= 4 ? mixedDeck.slice(0, 4) : base.equippedSpells,
    equippedOriginSpell: originSpell,
    ownedGearIds,
    equippedGear,
    gearEnhancements,
    ownedPets,
    petAffinity,
    activePetId: activePetIds[0],
    activePetIds,
    teacherAffinity,
    teacherSeminarLevels,
    classmateBondLevels,
    activeStrikerClassmateId: strikerId,
    lastSavedAt: BASE_NOW_MS,
    createdAt: BASE_NOW_MS - 7 * 24 * 3600 * 1000,
  };

  return eng.migrateSave(draft);
}

function checkFiniteNonNeg(val, field, label, tracker) {
  if (typeof val !== 'number' || !Number.isFinite(val)) {
    tracker.record('non_finite', `${label}.${field}=${String(val)}`);
    return false;
  }
  if (val < 0) {
    tracker.record('negative_value', `${label}.${field}=${val}`);
    return false;
  }
  return true;
}

function assertTickInvariants(battle, save, stats, label, tracker) {
  if (!battle || !battle.hero || !battle.enemy) {
    tracker.record('invalid_battle', `${label}: missing hero/enemy`);
    return;
  }

  checkFiniteNonNeg(battle.hero.hp, 'hero.hp', label, tracker);
  checkFiniteNonNeg(battle.hero.maxHp, 'hero.maxHp', label, tracker);
  checkFiniteNonNeg(battle.hero.mp, 'hero.mp', label, tracker);
  checkFiniteNonNeg(battle.hero.maxMp, 'hero.maxMp', label, tracker);
  checkFiniteNonNeg(battle.hero.matk, 'hero.matk', label, tracker);
  checkFiniteNonNeg(battle.hero.def, 'hero.def', label, tracker);
  checkFiniteNonNeg(battle.enemy.hp, 'enemy.hp', label, tracker);
  checkFiniteNonNeg(battle.enemy.maxHp, 'enemy.maxHp', label, tracker);
  checkFiniteNonNeg(battle.enemy.matk, 'enemy.matk', label, tracker);
  checkFiniteNonNeg(battle.enemy.def, 'enemy.def', label, tracker);
  checkFiniteNonNeg(battle.originGauge, 'originGauge', label, tracker);

  checkFiniteNonNeg(stats.maxHp, 'stats.maxHp', label, tracker);
  checkFiniteNonNeg(stats.maxMp, 'stats.maxMp', label, tracker);
  checkFiniteNonNeg(stats.matk, 'stats.matk', label, tracker);
  checkFiniteNonNeg(stats.def, 'stats.def', label, tracker);
  checkFiniteNonNeg(save.gold, 'save.gold', label, tracker);
  checkFiniteNonNeg(save.exp, 'save.exp', label, tracker);

  if (!Array.isArray(battle.floatingTexts)) {
    tracker.record('invalid_floaters', `${label}: floatingTexts not array`);
  } else if (battle.floatingTexts.length > MAX_FLOATING_TEXTS_BOUND) {
    tracker.record(
      'floating_texts_overflow',
      `${label}: floatingTexts.length=${battle.floatingTexts.length} > ${MAX_FLOATING_TEXTS_BOUND}`
    );
  }

  const heroStatuses = battle.hero.statuses;
  if (!Array.isArray(heroStatuses)) {
    tracker.record('invalid_hero_statuses', `${label}: hero.statuses not array`);
  } else if (heroStatuses.length > MAX_STATUSES_BOUND) {
    tracker.record(
      'hero_statuses_overflow',
      `${label}: hero.statuses.length=${heroStatuses.length} > ${MAX_STATUSES_BOUND}`
    );
  }

  const enemyStatuses = battle.enemy.statuses;
  if (!Array.isArray(enemyStatuses)) {
    tracker.record('invalid_enemy_statuses', `${label}: enemy.statuses not array`);
  } else if (enemyStatuses.length > MAX_STATUSES_BOUND) {
    tracker.record(
      'enemy_statuses_overflow',
      `${label}: enemy.statuses.length=${enemyStatuses.length} > ${MAX_STATUSES_BOUND}`
    );
  }
}

function verifyLumia3RoundTrip(eng, save, label, tracker) {
  const code = eng.encodeSaveCode(save);
  if (typeof code !== 'string' || !code.startsWith('LUMIA3:')) {
    tracker.record('lumia3_prefix', `${label}: expected LUMIA3: prefix`);
    return null;
  }
  const decoded = eng.decodeSaveCode(code);
  if (!decoded) {
    tracker.record('lumia3_decode_null', `${label}: decodeSaveCode returned null`);
    return null;
  }
  const decodedStats = eng.computeHeroStats(decoded);
  checkFiniteNonNeg(decoded.gold, 'decoded.gold', label, tracker);
  checkFiniteNonNeg(decoded.exp, 'decoded.exp', label, tracker);
  checkFiniteNonNeg(decodedStats.matk, 'decodedStats.matk', label, tracker);
  checkFiniteNonNeg(decodedStats.def, 'decodedStats.def', label, tracker);
  checkFiniteNonNeg(decodedStats.maxHp, 'decodedStats.maxHp', label, tracker);
  checkFiniteNonNeg(decodedStats.maxMp, 'decodedStats.maxMp', label, tracker);
  if (decoded.activePetIds.filter(Boolean).length < 2) {
    tracker.record('lumia3_dual_pets_lost', `${label}: expected 2 active pets after round-trip`);
  }
  if (decoded.activeStrikerClassmateId !== save.activeStrikerClassmateId) {
    tracker.record(
      'lumia3_striker_mismatch',
      `${label}: ${String(decoded.activeStrikerClassmateId)} !== ${String(save.activeStrikerClassmateId)}`
    );
  }
  return decoded;
}

function spawnBattle(eng, save, mode, examEpisodeIds, towerFloor, bossRushWave) {
  const examId =
    mode === 'exam' && examEpisodeIds.length > 0
      ? examEpisodeIds[Math.floor(Math.random() * examEpisodeIds.length)]
      : undefined;
  return eng.createBattleState(
    save,
    mode,
    examId,
    undefined,
    undefined,
    mode === 'tower' ? towerFloor : undefined,
    mode === 'boss_rush' ? bossRushWave : undefined
  );
}

async function main() {
  const tStart = Date.now();
  const rng = createMulberry32(0x1520cafe);
  const tracker = createTracker();
  const compiled = compileEngine();

  let phaseATicks = 0;
  let phaseBTicks = 0;
  let autoOriginCasts = 0;
  let manualOriginCasts = 0;
  let waveTransitions = 0;
  let bossRushRetreats = 0;
  let zoneSwitches = 0;
  let strikerCycles = 0;
  let roundTrips = 0;
  let reactionsSeen = 0;
  let statusTicksSeen = 0;
  let maxFloatingTexts = 0;
  let maxStatuses = 0;
  let baselineHeapBytes = 0;
  let endHeapBytes = 0;
  let heapDeltaMiB = 0;

  try {
    const eng = await compiled.load();
    const zoneIds = Object.keys(eng.ZONE_MAP ?? {});
    if (zoneIds.length === 0) {
      throw new Error('ZONE_MAP is empty');
    }
    const examEpisodeIds = eng.STORIES.filter((s) => Boolean(s.examBossId)).map((s) => s.id);

    let modeIdx = 0;
    let zoneIdx = Math.max(0, zoneIds.length - 1);
    let strikerIdx = 0;
    let elemIdx = 0;
    let towerFloor = 25;
    let bossRushWave = 1;

    let save = buildEndgameSave(eng, ELEMENTS[elemIdx], STRIKERS[strikerIdx], zoneIds[zoneIdx], 2);
    let stats = eng.computeHeroStats(save);
    let currentMode = MODES[modeIdx];
    let battle = spawnBattle(eng, save, currentMode, examEpisodeIds, towerFloor, bossRushWave);

    // Phase A: 36,000 pure-auto ticks with Tier-5 Origin unlocked & gauge kept full at 100
    for (let t = 0; t < PHASE_A_TICKS; t += 1) {
      const label = `phaseA_t${t}`;

      // Keep originGauge full whenever ready so any auto-Origin regression triggers immediately
      if ((battle.originGauge ?? 0) < 100) {
        battle = { ...battle, originGauge: 100 };
      }

      if (t > 0 && t % 600 === 0) {
        modeIdx = (modeIdx + 1) % MODES.length;
        strikerIdx = (strikerIdx + 1) % STRIKERS.length;
        zoneIdx = (zoneIdx + 1) % zoneIds.length;
        elemIdx = (elemIdx + 1) % ELEMENTS.length;
        currentMode = MODES[modeIdx];
        zoneSwitches += 1;
        strikerCycles += 1;
        save = buildEndgameSave(eng, ELEMENTS[elemIdx], STRIKERS[strikerIdx], zoneIds[zoneIdx], 2);
        stats = eng.computeHeroStats(save);
        battle = spawnBattle(eng, save, currentMode, examEpisodeIds, towerFloor, bossRushWave);
        battle = { ...battle, originGauge: 100 };
      }

      if (t > 0 && t % 3_000 === 0) {
        verifyLumia3RoundTrip(eng, save, `${label}.rt`, tracker);
        roundTrips += 1;
      }

      const res = eng.stepBattle(battle, save, DT_MS, stats);
      battle = res.battle;
      phaseATicks += 1;

      if (battle.floatingTexts.length > maxFloatingTexts) {
        maxFloatingTexts = battle.floatingTexts.length;
      }
      const stCount = Math.max(battle.hero.statuses.length, battle.enemy.statuses.length);
      if (stCount > maxStatuses) maxStatuses = stCount;
      if (battle.enemy.statuses.length > 0 || battle.hero.statuses.length > 0) statusTicksSeen += 1;
      if (battle.floatingTexts.some((f) => f.kind === 'reaction')) reactionsSeen += 1;

      if (
        battle.originSequence ||
        battle.activeVfx?.spellTier === 5 ||
        battle.activeVfx?.isOriginFinisher
      ) {
        autoOriginCasts += 1;
        tracker.record('auto_origin_cast', `${label}: auto Origin cast in mode=${currentMode}`);
      }

      assertTickInvariants(battle, save, stats, label, tracker);

      if (res.outcome !== 'ongoing') {
        waveTransitions += 1;
        if (currentMode === 'tower') {
          towerFloor = towerFloor >= 60 ? 1 : towerFloor + 1;
        } else if (currentMode === 'boss_rush') {
          const maxWave = eng.BOSS_RUSH_MAX_WAVE ?? 36;
          bossRushWave = bossRushWave >= maxWave ? 1 : bossRushWave + 1;
        }
        battle = spawnBattle(eng, save, currentMode, examEpisodeIds, towerFloor, bossRushWave);
        battle = { ...battle, originGauge: 100 };
      }

      // Take warmup GC snapshot once caches/JIT settle
      if (t === WARMUP_TICKS - 1) {
        global.gc?.();
        baselineHeapBytes = process.memoryUsage().heapUsed;
      }
    }

    // Phase B: 36,000 mixed ticks with manual Origin, boss rush retreats, zone switches & round-trips
    for (let t = 0; t < PHASE_B_TICKS; t += 1) {
      const label = `phaseB_t${t}`;

      // Periodic manual Tier-5 Origin trigger when gauge is charged
      if (t % 250 === 50) {
        battle = { ...battle, originGauge: 100 };
        const originRes = eng.castManualOriginSpell(battle, save, stats);
        battle = originRes.battle;
        if (originRes.battle.originSequence) {
          manualOriginCasts += 1;
        }
        assertTickInvariants(battle, save, stats, `${label}.origin`, tracker);
      }

      // Periodic boss rush retreat back to farm
      if (currentMode === 'boss_rush' && t > 0 && t % 450 === 0) {
        bossRushRetreats += 1;
        currentMode = 'farm';
        battle = spawnBattle(eng, save, currentMode, examEpisodeIds, towerFloor, bossRushWave);
        assertTickInvariants(battle, save, stats, `${label}.retreat`, tracker);
      }

      // Periodic zone switch + striker cycling + mode cycling
      if (t > 0 && t % 500 === 0) {
        modeIdx = (modeIdx + 1) % MODES.length;
        strikerIdx = (strikerIdx + 1) % STRIKERS.length;
        zoneIdx = (zoneIdx + 1) % zoneIds.length;
        elemIdx = (elemIdx + 1) % ELEMENTS.length;
        currentMode = MODES[modeIdx];
        zoneSwitches += 1;
        strikerCycles += 1;
        save = {
          ...save,
          starterElement: ELEMENTS[elemIdx],
          currentZoneId: zoneIds[zoneIdx],
          activeStrikerClassmateId: STRIKERS[strikerIdx],
          equippedOriginSpell:
            eng.ORIGIN_SPELL_BY_ELEMENT?.[ELEMENTS[elemIdx]] ?? save.equippedOriginSpell,
          gold: save.gold + 150,
          exp: save.exp + 250,
        };
        stats = eng.computeHeroStats(save);
        battle = spawnBattle(eng, save, currentMode, examEpisodeIds, towerFloor, bossRushWave);
        assertTickInvariants(battle, save, stats, `${label}.switch`, tracker);
      }

      // Periodic LUMIA3 save export/import round-trip
      if (t > 0 && t % 2_000 === 0) {
        const decoded = verifyLumia3RoundTrip(eng, save, `${label}.rt`, tracker);
        roundTrips += 1;
        if (decoded) {
          save = decoded;
          stats = eng.computeHeroStats(save);
        }
      }

      // Occasionally ensure active striker fires smoothly during soak
      if (rng() < 0.002) {
        battle = {
          ...battle,
          activeStrikerId: save.activeStrikerClassmateId,
          strikerCooldownTurns: 0,
        };
      }

      const res = eng.stepBattle(battle, save, DT_MS, stats);
      battle = res.battle;
      phaseBTicks += 1;

      if (battle.floatingTexts.length > maxFloatingTexts) {
        maxFloatingTexts = battle.floatingTexts.length;
      }
      const stCount = Math.max(battle.hero.statuses.length, battle.enemy.statuses.length);
      if (stCount > maxStatuses) maxStatuses = stCount;
      if (battle.enemy.statuses.length > 0 || battle.hero.statuses.length > 0) statusTicksSeen += 1;
      if (battle.floatingTexts.some((f) => f.kind === 'reaction')) reactionsSeen += 1;

      assertTickInvariants(battle, save, stats, label, tracker);

      if (res.outcome !== 'ongoing') {
        waveTransitions += 1;
        const goldDelta = res.outcome === 'victory' ? 45 : 0;
        const expDelta = res.outcome === 'victory' ? 60 : 0;
        if (goldDelta > 0 || expDelta > 0) {
          const lvRes = eng.applyExpAndLevelUp(save, expDelta);
          save = {
            ...save,
            gold: Math.min(999_999_999, save.gold + goldDelta),
            level: lvRes.level,
            exp: lvRes.exp,
            starlightMasteryLv: lvRes.starlightMasteryLv,
          };
          stats = eng.computeHeroStats(save);
        }
        if (currentMode === 'tower') {
          towerFloor = towerFloor >= 60 ? 1 : towerFloor + 1;
        } else if (currentMode === 'boss_rush') {
          const maxWave = eng.BOSS_RUSH_MAX_WAVE ?? 36;
          bossRushWave = bossRushWave >= maxWave ? 1 : bossRushWave + 1;
        }
        battle = spawnBattle(eng, save, currentMode, examEpisodeIds, towerFloor, bossRushWave);
      }
    }

    global.gc?.();
    endHeapBytes = process.memoryUsage().heapUsed;
    heapDeltaMiB = (endHeapBytes - baselineHeapBytes) / (1024 * 1024);

    if (heapDeltaMiB >= MAX_HEAP_DELTA_MIB) {
      tracker.record(
        'heap_growth_exceeded',
        `heapDelta=${heapDeltaMiB.toFixed(2)} MiB >= ${MAX_HEAP_DELTA_MIB} MiB`
      );
    }

    const totalTicksRun = phaseATicks + phaseBTicks;
    const elapsedSec = ((Date.now() - tStart) / 1000).toFixed(2);
    console.log('=== Lumia Magic Academy v15.2 1-Hour Combat Soak ===');
    console.log(
      `Ticks: ${totalTicksRun.toLocaleString()} (Phase A=${phaseATicks.toLocaleString()}, Phase B=${phaseBTicks.toLocaleString()}) | Elapsed=${elapsedSec}s | GC=${typeof global.gc === 'function' ? 'exposed' : 'auto'}`
    );
    console.log(
      `Events: manualOrigin=${manualOriginCasts}, waves=${waveTransitions}, bossRushRetreats=${bossRushRetreats}, zoneSwitches=${zoneSwitches}, strikerCycles=${strikerCycles}, lumia3RoundTrips=${roundTrips}`
    );
    console.log(
      `Combat Bounds: maxFloatingTexts=${maxFloatingTexts}/${MAX_FLOATING_TEXTS_BOUND}, maxStatuses=${maxStatuses}/${MAX_STATUSES_BOUND}, reactionTicks=${reactionsSeen}, statusTicks=${statusTicksSeen}`
    );
    console.log(
      `Heap: baseline=${(baselineHeapBytes / (1024 * 1024)).toFixed(2)} MiB, end=${(endHeapBytes / (1024 * 1024)).toFixed(2)} MiB, delta=${heapDeltaMiB.toFixed(2)} MiB (limit < ${MAX_HEAP_DELTA_MIB} MiB)`
    );

    if (totalTicksRun !== TOTAL_TICKS || tracker.total > 0 || autoOriginCasts > 0) {
      console.error('\nSOAK TEST v15.2 FAIL:');
      console.error(`  Violations: ${tracker.total}, autoOriginCasts: ${autoOriginCasts}`);
      for (const [cat, cnt] of Object.entries(tracker.counts)) {
        console.error(`  - ${cat}: ${cnt}`);
      }
      for (const s of tracker.samples) {
        console.error(`  ${s}`);
      }
      process.exitCode = 1;
    } else {
      console.log(
        `SOAK TEST v15.2 PASS: 72,000 ticks, 0 auto-Origin, 0 NaN/Infinity, heapDelta=${heapDeltaMiB.toFixed(2)} MiB`
      );
    }
  } finally {
    fs.rmSync(compiled.tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('Fatal soak test error:', err);
  process.exitCode = 1;
});

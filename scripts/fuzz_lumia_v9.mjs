#!/usr/bin/env node
/**
 * Lumia Magic Academy v9.0
 * Adversarial Save, Clock-Skew, Mode-Switch & Simultaneous-Death Fuzz Suite
 *
 * Compiles the real TypeScript engine via rolldown into a temporary ESM bundle and runs:
 *  1) 3,000 adversarial save & clock-skew fuzz operations across decodeSaveCode, migrateSave,
 *     computeHeroStats, calculateOfflineRewards, getActiveCampusBuffModifiers,
 *     normalizePetExpeditions, resolveExpeditionReward, and saveVault round-trips.
 *  2) 12,000 rapid combat fuzz ticks:
 *     - 5,500 pure-auto ticks verifying ZERO auto-Origin casts
 *     - 6,500 chaos mode-switch / mid-Origin / mid-charge / striker / Nurse Clara /
 *       simultaneous lethal DoT & attack ticks with adversarial dtMs values.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const SEED = 0x51a7c9e3;
const BASE_NOW_MS = Date.UTC(2026, 11, 26, 12, 0, 0);
const DAY_MS = 24 * 3600 * 1000;
const MAX_OFFLINE_SEC = 12 * 3600;
const MAX_FLOATING_TEXTS = 32;

const SAVE_FUZZ_OPS = 3000;
const PURE_AUTO_TICKS = 5500;
const CHAOS_COMBAT_TICKS = 6500;

const ELEMENTS = ['fire', 'ice', 'earth', 'lightning'];
const BATTLE_MODES = ['farm', 'exam', 'mock', 'tower', 'boss_rush'];
const DT_SAMPLES = [0, 16, 50, 100, Number.NaN, -50, 5000];
const ADVERSARIAL_NUMS = [
  Number.NaN,
  Number.POSITIVE_INFINITY,
  Number.NEGATIVE_INFINITY,
  -1,
  -999999,
  -0.5,
  0,
  1e15,
  '999',
  'not-a-number',
  null,
  undefined,
  {},
  [],
];
const BAD_IDS = [
  'nonexistent_id_999',
  'fake_spell_xyz',
  '',
  '   ',
  '__proto__',
  'constructor',
  'toString',
  'hasOwnProperty',
];

function createMulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

function compileEngine() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lumia-fuzz-v9-'));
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
  // Namespace pacing.ts so it never collides with duplicate re-exports in progression.ts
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
    hasBossVfx: fs.existsSync(bossVfxPath),
    load: () => import(pathToFileURL(outMjs).href),
  };
}

function createViolationTracker() {
  const counts = {};
  const samples = [];
  let total = 0;

  return {
    record(category, message) {
      total += 1;
      counts[category] = (counts[category] ?? 0) + 1;
      if (samples.length < 20) {
        samples.push(`[${category}] ${message}`);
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

function checkNumericTree(value, label, tracker, { nonNegative = true, depth = 0, seen = new Set() } = {}) {
  if (depth > 8 || value === null || value === undefined) return;
  const t = typeof value;
  if (t === 'number') {
    if (!Number.isFinite(value)) {
      tracker.record('non_finite_number', `${label}=${String(value)}`);
    } else if (nonNegative && value < 0) {
      tracker.record('negative_number', `${label}=${value}`);
    }
    return;
  }
  if (t !== 'object') return;
  if (seen.has(value)) return;
  seen.add(value);

  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      checkNumericTree(value[i], `${label}[${i}]`, tracker, { nonNegative, depth: depth + 1, seen });
    }
    return;
  }

  for (const [k, v] of Object.entries(value)) {
    checkNumericTree(v, `${label}.${k}`, tracker, { nonNegative, depth: depth + 1, seen });
  }
}

function buildHighGradeSave(eng, element, nowMs) {
  const base = eng.createInitialSave();
  const originSpell = eng.ORIGIN_SPELL_BY_ELEMENT?.[element] ?? null;
  const elemSpells = eng.SPELLS.filter((s) => s.element === element && !s.isOrigin);
  const equippedSpells = elemSpells.slice(0, 4).map((s) => s.id);
  const allSpellIds = eng.SPELLS.map((s) => s.id);
  const spellLevels = Object.fromEntries(allSpellIds.map((id) => [id, 25]));
  const decodedScrollIds = allSpellIds.filter((id) => eng.SPELL_MAP[id]?.requiresScrollDecode);
  const allStoryIds = eng.STORIES.map((s) => s.id);

  const petIds = eng.PETS.filter((p) => p.grade <= 4).map((p) => p.id);
  const ownedPets = Object.fromEntries(petIds.map((id) => [id, { level: 50, exp: 0 }]));
  const petAffinity = Object.fromEntries(petIds.map((id) => [id, 100]));

  const classmateIds = eng.ALL_CLASSMATE_IDS ?? Object.keys(eng.CLASSMATES ?? {});
  const classmateBondLevels = Object.fromEntries(classmateIds.map((id) => [id, 5]));
  const activeStriker = classmateIds[0] ?? null;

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
  const teacherSeminarLevels = {
    homeroom: 5,
    fire: 5,
    ice: 5,
    earth: 5,
    lightning: 5,
    headmaster: 5,
    librarian: 5,
    infirmary: 5,
    workshop: 5,
    bestiary: 5,
    tactics: 5,
  };

  const zoneIds = Object.keys(eng.ZONE_MAP ?? {});
  const draft = {
    ...base,
    starterElement: element,
    grade: 4,
    skinGrade: 4,
    level: 85,
    exp: 0,
    starlightMasteryLv: 5,
    gold: 500000,
    credits: 50000,
    battleSpeed: 1,
    currentZoneId: zoneIds[zoneIds.length - 1] ?? base.currentZoneId,
    infiniteTowerBestFloor: 60,
    bossRushBestWave: 15,
    completedStories: allStoryIds,
    decodedScrollIds,
    lessonLevels: { fire: 30, ice: 30, earth: 30, lightning: 30 },
    spellLevels,
    equippedSpells: equippedSpells.length > 0 ? equippedSpells : base.equippedSpells,
    equippedOriginSpell: originSpell,
    ownedGearIds,
    equippedGear,
    gearEnhancements,
    ownedPets,
    petAffinity,
    activePetId: petIds[0] ?? null,
    activePetIds: [petIds[0] ?? null, petIds[1] ?? null],
    teacherAffinity,
    teacherSeminarLevels,
    classmateBondLevels,
    activeStrikerClassmateId: activeStriker,
    lastSavedAt: nowMs,
    createdAt: nowMs - 7 * DAY_MS,
  };

  return eng.migrateSave(draft);
}

function safeEncodeString(raw) {
  const bytes = new TextEncoder().encode(raw);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function buildAdversarialSaveCode(rng, validCode) {
  const prefixes = ['LUMIA1:', 'LUMIA2:', 'LUMIA3:', '', 'LUMIA9:'];
  const prefix = pick(rng, prefixes);
  const kind = Math.floor(rng() * 10);

  switch (kind) {
    case 0:
      return pick(rng, ['', '   ', '{', '}', 'null', '[]', 'true', '42', '"hello"', '{"level":1']);
    case 1:
      return `${prefix}!!!not_base64@@@===`;
    case 2:
      return `${prefix}${safeEncodeString('{broken json')}`;
    case 3:
      return `${prefix}${safeEncodeString(pick(rng, ['null', '[]', '123', '"str"', 'true', '{}']))}`;
    case 4: {
      const cutLen = Math.floor(rng() * Math.max(1, validCode.length - 1));
      return validCode.slice(0, cutLen);
    }
    case 5: {
      // Corrupt random characters inside a valid encoded save string
      const chars = validCode.split('');
      const flips = 1 + Math.floor(rng() * 5);
      for (let i = 0; i < flips; i += 1) {
        const idx = Math.floor(rng() * chars.length);
        chars[idx] = pick(rng, ['!', '?', '=', 'Z', '0', '/', '+']);
      }
      return chars.join('');
    }
    case 6: {
      // Valid base64 of malformed UTF-8 bytes
      return `${prefix}${btoa('\xff\xfe\xfd\x80\xc0\xaf')}`;
    }
    case 7:
      return `${prefix}${safeEncodeString(JSON.stringify({ level: -5, gold: -100, credits: -50, grade: 99 }))}`;
    case 8:
      return `${prefix}${safeEncodeString(JSON.stringify({ level: 'NaN', gold: null, petExpeditions: 'bad' }))}`;
    default:
      return `${prefix}${safeEncodeString(JSON.stringify({ level: 10, gold: 500, activeCampusBuffs: { fake: 9e18 }, lastSavedAt: -1 }))}`;
  }
}

function buildAdversarialSavePayload(rng, eng, baseSave) {
  const roll = rng();
  if (roll < 0.08) {
    return pick(rng, [null, undefined, 0, -1, Number.NaN, 'corrupt', true, [], [1, 2, 3], { foo: 'bar' }]);
  }

  const petIds = eng.PETS.map((p) => p.id);
  const routeIds = eng.EXPEDITION_ROUTES.map((r) => r.id);
  const badNum = () => pick(rng, ADVERSARIAL_NUMS);
  const badId = () => pick(rng, BAD_IDS);
  const realPet = () => pick(rng, petIds);

  const dupPet = rng() < 0.5 ? realPet() : badId();
  const payload = structuredClone(baseSave);

  // Numeric & currency corruption
  if (rng() < 0.7) payload.level = badNum();
  if (rng() < 0.7) payload.grade = badNum();
  if (rng() < 0.7) payload.skinGrade = badNum();
  if (rng() < 0.7) payload.gold = badNum();
  if (rng() < 0.7) payload.credits = badNum();
  if (rng() < 0.7) payload.exp = badNum();
  if (rng() < 0.7) payload.starlightMasteryLv = badNum();
  if (rng() < 0.6) payload.battleSpeed = badNum();
  if (rng() < 0.6) payload.relicLevel = badNum();
  if (rng() < 0.6) payload.petFeastLevel = badNum();
  if (rng() < 0.6) payload.infiniteTowerBestFloor = badNum();
  if (rng() < 0.6) payload.bossRushBestWave = badNum();
  if (rng() < 0.6) payload.seenCampusEventCount = badNum();

  // Clock-skew timestamps (+365d future, -30d rollback, NaN, Infinity, negative)
  if (rng() < 0.75) {
    payload.lastSavedAt = pick(rng, [
      BASE_NOW_MS + 365 * DAY_MS,
      BASE_NOW_MS - 365 * DAY_MS,
      BASE_NOW_MS + 30 * DAY_MS,
      BASE_NOW_MS - 30 * DAY_MS,
      0,
      -30 * DAY_MS,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
      'invalid-ts',
    ]);
  }
  if (rng() < 0.5) {
    payload.createdAt = pick(rng, [BASE_NOW_MS + 365 * DAY_MS, -1000, Number.NaN, Number.POSITIVE_INFINITY]);
  }

  // Ensure ep_0_2 appears in ~50% of cases so offline rewards exercise full paths
  if (rng() < 0.5) {
    payload.completedStories = ['ep_0_2', badId()];
  } else if (rng() < 0.3) {
    payload.completedStories = pick(rng, [null, 'ep_0_2', [123, null, badId()]]);
  }

  // Nonexistent IDs across collections
  if (rng() < 0.65) payload.currentZoneId = badId();
  if (rng() < 0.65) payload.equippedTitleId = badId();
  if (rng() < 0.65) payload.equippedOriginSpell = badId();
  if (rng() < 0.65) payload.activeStrikerClassmateId = badId();
  if (rng() < 0.65) payload.equippedSpells = [badId(), badId(), 'fire_ball', null, 123];
  if (rng() < 0.65) payload.spellLevels = { fire_ball: badNum(), [badId()]: badNum() };
  if (rng() < 0.65) payload.passiveLevels = { [badId()]: badNum(), mana_flow: badNum() };
  if (rng() < 0.65) payload.ownedGearIds = [badId(), 'staff_apprentice', null, 42];
  if (rng() < 0.65) {
    payload.equippedGear = {
      staff: badId(),
      robe: badId(),
      hat: badId(),
      boots: badId(),
      accessory: badId(),
    };
  }
  if (rng() < 0.65) payload.gearEnhancements = { staff_apprentice: badNum(), [badId()]: badNum() };
  if (rng() < 0.65) {
    payload.materials = { mat_herb: badNum(), item_scroll: badNum(), [badId()]: badNum() };
  }
  if (rng() < 0.65) {
    payload.lessonLevels = { fire: badNum(), ice: badNum(), earth: badNum(), lightning: badNum(), [badId()]: badNum() };
    payload.lessonProgressByElement = { fire: badNum(), ice: badNum(), earth: badNum(), lightning: badNum() };
  }
  if (rng() < 0.65) {
    payload.ownedMonsterCards = { [badId()]: badNum(), slime_leaf: badNum() };
    payload.equippedMonsterCards = { weapon: badId(), armor: badId(), accessory: badId() };
  }
  if (rng() < 0.65) payload.unlockedConstellationNodes = [badId(), badId(), null, 77];
  if (rng() < 0.65) payload.unlockedTrophyIds = [badId(), badId(), {}, undefined];

  // Duplicate active pets & corrupted pet records
  if (rng() < 0.75) {
    payload.activePetId = dupPet;
    payload.activePetIds = pick(rng, [
      [dupPet, dupPet],
      [realPet(), realPet()],
      [badId(), badId(), realPet()],
      'not-an-array',
      null,
      [],
    ]);
    payload.ownedPets = {
      [realPet()]: { level: badNum(), exp: badNum() },
      [dupPet]: pick(rng, [null, 'bad', { level: -10, exp: Number.NaN }, { level: Number.POSITIVE_INFINITY, exp: -5 }]),
      [badId()]: { level: 5, exp: 10 },
    };
    payload.petAffinity = { [realPet()]: badNum(), [badId()]: badNum() };
  }

  // Malformed petExpeditions arrays
  if (rng() < 0.8) {
    payload.petExpeditions = pick(rng, [
      null,
      'invalid',
      {},
      [],
      [null],
      [
        {
          slotIndex: 0,
          routeId: badId(),
          petIds: [realPet(), realPet()],
          startedAt: badNum(),
          durationMs: badNum(),
        },
        {
          slotIndex: 1,
          routeId: pick(rng, routeIds),
          petIds: [badId(), dupPet],
          startedAt: BASE_NOW_MS + 365 * DAY_MS,
          durationMs: -5000,
        },
        {
          slotIndex: 2,
          routeId: pick(rng, routeIds),
          petIds: [realPet()],
          startedAt: BASE_NOW_MS - 30 * DAY_MS,
          durationMs: Number.POSITIVE_INFINITY,
        },
        { slotIndex: 99, routeId: badId(), petIds: 'oops', startedAt: 1, durationMs: 1 },
      ],
      [42, 'bad', true, { routeId: null }],
    ]);
  }

  // Expired / future / NaN / Infinity / unknown activeCampusBuffs
  if (rng() < 0.8) {
    const buffIds = (eng.CAMPUS_BUFF_LIST ?? []).map((b) => b.id);
    const buffObj = {};
    for (const id of buffIds) {
      if (rng() < 0.5) {
        buffObj[id] = pick(rng, [
          BASE_NOW_MS - 30 * DAY_MS,
          BASE_NOW_MS + 365 * DAY_MS,
          0,
          -1000,
          Number.NaN,
          Number.POSITIVE_INFINITY,
          Number.NEGATIVE_INFINITY,
          'soon',
        ]);
      }
    }
    buffObj[badId()] = BASE_NOW_MS + 365 * DAY_MS;
    payload.activeCampusBuffs = rng() < 0.15 ? pick(rng, [null, [], 'bad', 123]) : buffObj;
  }

  if (rng() < 0.35) {
    payload.dailyStats = pick(rng, [null, { kills: badNum(), lessons: badNum(), enhancesOrFeeds: badNum() }]);
  }
  if (rng() < 0.35) {
    payload.teacherAffinity = { homeroom: badNum(), fire: badNum(), [badId()]: badNum() };
    payload.teacherSeminarLevels = { homeroom: badNum(), infirmary: badNum(), [badId()]: badNum() };
    payload.classmateBondLevels = { leon: badNum(), yuna: badNum(), [badId()]: badNum() };
    payload.goldFurnaceLevels = { solar: badNum(), aegis: badNum(), chrono: badNum(), [badId()]: badNum() };
    payload.foundingRelicLevels = { [badId()]: badNum() };
    payload.arcaneResearchLevels = { fire: badNum(), ice: badNum(), earth: badNum(), lightning: badNum() };
    payload.monsterKills = { slime_leaf: badNum(), [badId()]: badNum() };
    payload.zoneKills = { hill_trail: badNum(), [badId()]: badNum() };
  }

  return payload;
}

function checkMigratedSave(migrated, label, tracker) {
  if (!migrated || typeof migrated !== 'object' || Array.isArray(migrated)) {
    tracker.record('invalid_migrated_save', `${label}: migratedSave did not return an object`);
    return;
  }
  checkNumericTree(migrated, `${label}.migrated`, tracker, { nonNegative: true });

  if (typeof migrated.level !== 'number' || !Number.isFinite(migrated.level) || migrated.level < 1) {
    tracker.record('invalid_level', `${label}: level=${String(migrated.level)}`);
  }
  if (typeof migrated.grade !== 'number' || !Number.isFinite(migrated.grade) || migrated.grade < 1) {
    tracker.record('invalid_grade', `${label}: grade=${String(migrated.grade)}`);
  }
  if (typeof migrated.gold !== 'number' || !Number.isFinite(migrated.gold) || migrated.gold < 0) {
    tracker.record('invalid_gold', `${label}: gold=${String(migrated.gold)}`);
  }
  if (typeof migrated.credits !== 'number' || !Number.isFinite(migrated.credits) || migrated.credits < 0) {
    tracker.record('invalid_credits', `${label}: credits=${String(migrated.credits)}`);
  }
  if (typeof migrated.exp !== 'number' || !Number.isFinite(migrated.exp) || migrated.exp < 0) {
    tracker.record('invalid_exp', `${label}: exp=${String(migrated.exp)}`);
  }
}

function checkBattleInvariants(battle, label, tracker) {
  if (!battle || !battle.hero || !battle.enemy) {
    tracker.record('invalid_battle_state', `${label}: missing hero/enemy`);
    return;
  }
  const fields = [
    ['hero.hp', battle.hero.hp],
    ['hero.maxHp', battle.hero.maxHp],
    ['hero.mp', battle.hero.mp],
    ['hero.maxMp', battle.hero.maxMp],
    ['hero.atb', battle.hero.atb],
    ['hero.shield', battle.hero.shield],
    ['enemy.hp', battle.enemy.hp],
    ['enemy.maxHp', battle.enemy.maxHp],
    ['enemy.atb', battle.enemy.atb],
    ['enemy.shield', battle.enemy.shield],
    ['originGauge', battle.originGauge],
  ];
  for (const [fieldName, value] of fields) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      tracker.record('battle_non_finite', `${label}.${fieldName}=${String(value)}`);
    } else if (value < 0) {
      tracker.record('battle_negative', `${label}.${fieldName}=${value}`);
    }
  }
  if (!Array.isArray(battle.floatingTexts)) {
    tracker.record('battle_invalid_floaters', `${label}: floatingTexts is not an array`);
  } else if (battle.floatingTexts.length > MAX_FLOATING_TEXTS) {
    tracker.record(
      'floating_texts_overflow',
      `${label}: floatingTexts.length=${battle.floatingTexts.length} > ${MAX_FLOATING_TEXTS}`
    );
  }
}

function runSaveAndClockSkewFuzz(eng, rng, tracker) {
  const baseSave = buildHighGradeSave(eng, 'fire', BASE_NOW_MS);
  const validCode = eng.encodeSaveCode(baseSave);
  const routeIds = eng.EXPEDITION_ROUTES.map((r) => r.id);
  const petIds = eng.PETS.map((p) => p.id);

  let decodeOps = 0;
  let migrateOps = 0;
  let statsOps = 0;
  let offlineOps = 0;
  let buffOps = 0;
  let expNormOps = 0;
  let expRewardOps = 0;
  let vaultOps = 0;

  // Explicit clock-skew contract assertions
  const rollbackSave = {
    ...baseSave,
    completedStories: Array.from(new Set([...baseSave.completedStories, 'ep_0_2'])),
    lastSavedAt: BASE_NOW_MS + 30 * DAY_MS,
  };
  try {
    const res = eng.calculateOfflineRewards(rollbackSave, BASE_NOW_MS);
    offlineOps += 1;
    if (res !== null) {
      tracker.record(
        'offline_rollback_not_null',
        `expected null for -30d clock rollback, got elapsedSec=${res?.summary?.elapsedSec}`
      );
    }
  } catch (err) {
    tracker.record('throw_offline_rollback', String(err?.stack ?? err));
  }

  const futureSave = {
    ...baseSave,
    completedStories: Array.from(new Set([...baseSave.completedStories, 'ep_0_2'])),
    lastSavedAt: BASE_NOW_MS - 365 * DAY_MS,
  };
  try {
    const res = eng.calculateOfflineRewards(futureSave, BASE_NOW_MS);
    offlineOps += 1;
    if (!res) {
      tracker.record('offline_cap_missing', 'expected capped rewards for +365d elapsed time, got null');
    } else {
      if (!Number.isFinite(res.summary.elapsedSec) || res.summary.elapsedSec > MAX_OFFLINE_SEC) {
        tracker.record(
          'offline_elapsed_uncapped',
          `elapsedSec=${res.summary.elapsedSec} > ${MAX_OFFLINE_SEC}`
        );
      }
      checkNumericTree(res.summary, 'offline_future.summary', tracker, { nonNegative: true });
      checkNumericTree(res.nextSave, 'offline_future.nextSave', tracker, { nonNegative: true });
    }
  } catch (err) {
    tracker.record('throw_offline_future', String(err?.stack ?? err));
  }

  // SaveVault round-trip check
  try {
    eng.clearVaultSnapshots();
    const snaps = eng.createVaultSnapshot(baseSave, 'fuzz_backup', 12345);
    const listed = eng.listVaultSnapshots();
    const restored = eng.restoreVaultSnapshot(0);
    const badRestore = eng.restoreVaultSnapshot(-1);
    eng.clearVaultSnapshots();
    vaultOps += 1;
    if (snaps.length !== 1 || listed.length !== 1 || !restored || badRestore !== null) {
      tracker.record('vault_roundtrip_failed', 'unexpected saveVault snapshot/restore result');
    } else {
      checkMigratedSave(restored, 'vault.restored', tracker);
    }
  } catch (err) {
    tracker.record('throw_save_vault', String(err?.stack ?? err));
  }

  const skewNowChoices = [
    BASE_NOW_MS,
    BASE_NOW_MS + 365 * DAY_MS,
    BASE_NOW_MS - 30 * DAY_MS,
    0,
    -1000,
    Number.NaN,
    Number.POSITIVE_INFINITY,
  ];

  // Main 3,000 adversarial fuzz ops
  for (let i = 0; i < SAVE_FUZZ_OPS; i += 1) {
    const label = `save_op_${i}`;
    const rawCode = buildAdversarialSaveCode(rng, validCode);
    let decoded = null;
    try {
      decoded = eng.decodeSaveCode(rawCode);
      decodeOps += 1;
      if (decoded !== null) {
        checkMigratedSave(decoded, `${label}.decode`, tracker);
      }
    } catch (err) {
      tracker.record('throw_decode', `${label}: ${String(err?.message ?? err)}`);
    }

    const rawPayload = buildAdversarialSavePayload(rng, eng, baseSave);
    let migrated = null;
    try {
      migrated = eng.migrateSave(rawPayload);
      migrateOps += 1;
      checkMigratedSave(migrated, label, tracker);
    } catch (err) {
      tracker.record('throw_migrate', `${label}: ${String(err?.message ?? err)}`);
    }

    const targetSave = migrated ?? baseSave;
    const skewedNow = pick(rng, skewNowChoices);

    try {
      const stats = eng.computeHeroStats(targetSave);
      statsOps += 1;
      checkNumericTree(stats, `${label}.stats`, tracker, { nonNegative: true });
    } catch (err) {
      tracker.record('throw_stats', `${label}: ${String(err?.message ?? err)}`);
    }

    try {
      const offline = eng.calculateOfflineRewards(targetSave, skewedNow);
      offlineOps += 1;
      if (offline !== null) {
        if (
          typeof offline.summary?.elapsedSec !== 'number' ||
          !Number.isFinite(offline.summary.elapsedSec) ||
          offline.summary.elapsedSec > MAX_OFFLINE_SEC ||
          offline.summary.elapsedSec < 0
        ) {
          tracker.record(
            'offline_elapsed_invalid',
            `${label}: elapsedSec=${String(offline.summary?.elapsedSec)}`
          );
        }
        checkNumericTree(offline.summary, `${label}.offline.summary`, tracker, { nonNegative: true });
        checkNumericTree(offline.nextSave, `${label}.offline.nextSave`, tracker, { nonNegative: true });
      }
    } catch (err) {
      tracker.record('throw_offline', `${label}: ${String(err?.message ?? err)}`);
    }

    try {
      const rawBuffInput = rawPayload && typeof rawPayload === 'object' ? rawPayload.activeCampusBuffs : rawPayload;
      const buffA = eng.getActiveCampusBuffModifiers(rawBuffInput, skewedNow);
      const buffB = eng.getActiveCampusBuffModifiers(targetSave.activeCampusBuffs, skewedNow);
      buffOps += 1;
      checkNumericTree(buffA, `${label}.buffRaw`, tracker, { nonNegative: true });
      checkNumericTree(buffB, `${label}.buffMigrated`, tracker, { nonNegative: true });
    } catch (err) {
      tracker.record('throw_campus_buffs', `${label}: ${String(err?.message ?? err)}`);
    }

    try {
      const rawExpInput = rawPayload && typeof rawPayload === 'object' ? rawPayload.petExpeditions : rawPayload;
      const normA = eng.normalizePetExpeditions(rawExpInput);
      const normB = eng.normalizePetExpeditions(targetSave.petExpeditions);
      expNormOps += 1;
      if (!Array.isArray(normA) || normA.length !== 3 || !Array.isArray(normB) || normB.length !== 3) {
        tracker.record('expedition_norm_length', `${label}: normA=${normA?.length}, normB=${normB?.length}`);
      }
      checkNumericTree(normA, `${label}.expNormRaw`, tracker, { nonNegative: true });
      checkNumericTree(normB, `${label}.expNormMigrated`, tracker, { nonNegative: true });
    } catch (err) {
      tracker.record('throw_exp_norm', `${label}: ${String(err?.message ?? err)}`);
    }

    try {
      const slot = {
        slotIndex: Math.floor(rng() * 3),
        routeId: rng() < 0.4 ? pick(rng, BAD_IDS) : pick(rng, routeIds),
        petIds: rng() < 0.35 ? [] : [pick(rng, [...petIds, ...BAD_IDS]), pick(rng, [...petIds, ...BAD_IDS])],
        startedAt: pick(rng, [BASE_NOW_MS - 3600 * 1000, BASE_NOW_MS + 365 * DAY_MS, -1, Number.NaN]),
        durationMs: pick(rng, [1800 * 1000, 0, -5000, Number.NaN, Number.POSITIVE_INFINITY]),
      };
      const rew = eng.resolveExpeditionReward(targetSave, slot, rng);
      expRewardOps += 1;
      checkNumericTree(rew, `${label}.expReward`, tracker, { nonNegative: true });
      if (!Array.isArray(rew?.cardMonsterIds)) {
        tracker.record('exp_reward_invalid_cards', `${label}: cardMonsterIds not array`);
      }
    } catch (err) {
      tracker.record('throw_exp_reward', `${label}: ${String(err?.message ?? err)}`);
    }
  }

  return {
    totalOps: SAVE_FUZZ_OPS,
    decodeOps,
    migrateOps,
    statsOps,
    offlineOps,
    buffOps,
    expNormOps,
    expRewardOps,
    vaultOps,
  };
}

function createRandomBattle(eng, rng, savesByElement, examEpisodeIds) {
  const element = pick(rng, ELEMENTS);
  const baseSave = savesByElement[element];
  const speed = pick(rng, [1, 2, 3]);
  const save = { ...baseSave, battleSpeed: speed };
  const stats = eng.computeHeroStats(save);
  const mode = pick(rng, BATTLE_MODES);
  const examId =
    (mode === 'exam' || mode === 'mock') && examEpisodeIds.length > 0
      ? pick(rng, examEpisodeIds)
      : undefined;
  const towerFloor = mode === 'tower' ? 1 + Math.floor(rng() * 60) : undefined;
  const bossRushWave =
    mode === 'boss_rush' ? 1 + Math.floor(rng() * (eng.BOSS_RUSH_MAX_WAVE ?? 36)) : undefined;

  const battle = eng.createBattleState(save, mode, examId, undefined, undefined, towerFloor, bossRushWave);
  return { save, stats, battle, mode };
}

function runCombatFuzz(eng, rng, tracker) {
  const savesByElement = Object.fromEntries(
    ELEMENTS.map((el) => [el, buildHighGradeSave(eng, el, BASE_NOW_MS)])
  );
  const examEpisodeIds = eng.STORIES.filter((s) => Boolean(s.examBossId)).map((s) => s.id);
  const astralExamIds = eng.STORIES.filter((s) =>
    ['ep_6_cult_gate', 'ep_5_5', 'ep_4_5'].includes(s.id) || s.examBossId === 'boss_astra_dragon'
  ).map((s) => s.id);

  // Sub-phase A: Pure-Auto Zero-Origin Segment (5,500 ticks)
  let autoTicks = 0;
  let autoOriginCasts = 0;
  let ctx = createRandomBattle(eng, rng, savesByElement, examEpisodeIds);
  // Start gauge at 100 immediately so auto-Origin would fire right away if any bug existed
  ctx.battle = { ...ctx.battle, originGauge: 100 };

  for (let t = 0; t < PURE_AUTO_TICKS; t += 1) {
    const label = `auto_tick_${t}`;
    const dtMs = pick(rng, DT_SAMPLES);

    if (t > 0 && t % 220 === 0) {
      ctx = createRandomBattle(eng, rng, savesByElement, examEpisodeIds);
      ctx.battle = { ...ctx.battle, originGauge: 100 };
    }

    try {
      const res = eng.stepBattle(ctx.battle, ctx.save, dtMs, ctx.stats);
      ctx.battle = res.battle;
      autoTicks += 1;
      checkBattleInvariants(ctx.battle, label, tracker);

      if (ctx.battle.originSequence || ctx.battle.activeVfx?.spellTier === 5 || ctx.battle.activeVfx?.isOriginFinisher) {
        autoOriginCasts += 1;
        tracker.record('auto_origin_cast', `${label}: auto Origin triggered in mode=${ctx.mode}`);
      }

      if (res.outcome !== 'ongoing') {
        ctx = createRandomBattle(eng, rng, savesByElement, examEpisodeIds);
        ctx.battle = { ...ctx.battle, originGauge: 100 };
      }
    } catch (err) {
      tracker.record('throw_auto_combat', `${label}: ${String(err?.message ?? err)}`);
      ctx = createRandomBattle(eng, rng, savesByElement, examEpisodeIds);
    }
  }

  // Sub-phase B: Chaos Mode-Switch, Manual Origin & Simultaneous-Death Segment (6,500 ticks)
  let chaosTicks = 0;
  let manualOriginCalls = 0;
  let modeSwitches = 0;
  let simultaneousDeathInjections = 0;
  let claraProbes = 0;
  let strikerProbes = 0;
  let chargeProbes = 0;
  const classmateIds = eng.ALL_CLASSMATE_IDS ?? Object.keys(eng.CLASSMATES ?? {});

  ctx = createRandomBattle(eng, rng, savesByElement, examEpisodeIds);

  for (let t = 0; t < CHAOS_COMBAT_TICKS; t += 1) {
    const label = `chaos_tick_${t}`;
    const eventRoll = rng();

    // Inject edge scenarios prior to stepping or switching
    if (eventRoll < 0.045) {
      // Mid-boss 2-turn charge / Astral barrier charge probe
      chargeProbes += 1;
      ctx.battle = {
        ...ctx.battle,
        enemy: {
          ...ctx.battle.enemy,
          isBoss: true,
          chargeTurns: pick(rng, [1, 2]),
          isAstralCharge: rng() < 0.5,
          atb: 98,
        },
      };
    } else if (eventRoll < 0.09) {
      // 3rd-turn classmate striker tick probe
      strikerProbes += 1;
      const strikerId = pick(rng, classmateIds);
      ctx.save = { ...ctx.save, activeStrikerClassmateId: strikerId };
      ctx.battle = {
        ...ctx.battle,
        activeStrikerId: strikerId,
        strikerCooldownTurns: 1,
        hero: { ...ctx.battle.hero, atb: 99, mp: ctx.battle.hero.maxMp },
      };
    } else if (eventRoll < 0.135) {
      // Nurse Clara emergency elixir probe (HP <= 32% while alive)
      claraProbes += 1;
      ctx.battle = {
        ...ctx.battle,
        hero: {
          ...ctx.battle.hero,
          hp: Math.max(1, Math.floor(ctx.battle.hero.maxHp * 0.3)),
          shield: 0,
          infirmaryElixirUsed: false,
          statuses: [
            { id: 'burn', turns: 2, value: Math.max(5, Math.floor(ctx.battle.hero.maxHp * 0.08)) },
            { id: 'def_down_blue', turns: 2 },
          ],
        },
        enemy: { ...ctx.battle.enemy, atb: 99 },
      };
    } else if (eventRoll < 0.185) {
      // Simultaneous lethal DoT / attack tick probe
      simultaneousDeathInjections += 1;
      ctx.battle = {
        ...ctx.battle,
        hero: {
          ...ctx.battle.hero,
          hp: 1,
          shield: 0,
          atb: 99,
          infirmaryElixirUsed: true,
          statuses: [
            { id: 'burn', turns: 3, value: 999999 },
            { id: 'poison', turns: 3, value: 999999 },
          ],
        },
        enemy: {
          ...ctx.battle.enemy,
          hp: 1,
          shield: 0,
          atb: 99,
          statuses: [
            { id: 'burn', turns: 3, value: 999999 },
            { id: 'poison', turns: 3, value: 999999 },
            { id: 'shock', turns: 3, value: 999999 },
          ],
        },
      };
    }

    // Manual Origin trigger (including mid-charge, mid-time-stop duplicate taps, near-death, etc.)
    if (rng() < 0.07) {
      if (rng() < 0.65) {
        ctx.battle = { ...ctx.battle, originGauge: 100 };
      }
      try {
        const originRes = eng.castManualOriginSpell(ctx.battle, ctx.save, ctx.stats);
        manualOriginCalls += 1;
        ctx.battle = originRes.battle;
        checkBattleInvariants(ctx.battle, `${label}.origin`, tracker);
      } catch (err) {
        tracker.record('throw_manual_origin', `${label}: ${String(err?.message ?? err)}`);
      }
    }

    // Abrupt mode switch (explicitly allowed mid-Origin 1.9s time-stop, mid-charge, etc.)
    if (rng() < 0.06 || (ctx.battle.originSequence && rng() < 0.18)) {
      modeSwitches += 1;
      try {
        const pool = rng() < 0.25 && astralExamIds.length > 0 ? astralExamIds : examEpisodeIds;
        ctx = createRandomBattle(eng, rng, savesByElement, pool);
        checkBattleInvariants(ctx.battle, `${label}.switch`, tracker);
      } catch (err) {
        tracker.record('throw_mode_switch', `${label}: ${String(err?.message ?? err)}`);
      }
      continue;
    }

    const dtMs = pick(rng, DT_SAMPLES);
    try {
      const res = eng.stepBattle(ctx.battle, ctx.save, dtMs, ctx.stats);
      ctx.battle = res.battle;
      chaosTicks += 1;
      checkBattleInvariants(ctx.battle, label, tracker);

      if (res.outcome !== 'ongoing' && rng() < 0.8) {
        modeSwitches += 1;
        ctx = createRandomBattle(eng, rng, savesByElement, examEpisodeIds);
        checkBattleInvariants(ctx.battle, `${label}.post_end_switch`, tracker);
      }
    } catch (err) {
      tracker.record('throw_chaos_combat', `${label}: ${String(err?.message ?? err)}`);
      ctx = createRandomBattle(eng, rng, savesByElement, examEpisodeIds);
    }
  }

  return {
    autoTicks,
    autoOriginCasts,
    chaosTicks,
    totalTicks: autoTicks + chaosTicks,
    manualOriginCalls,
    modeSwitches,
    simultaneousDeathInjections,
    claraProbes,
    strikerProbes,
    chargeProbes,
  };
}

function printSummary(saveRes, combatRes, hasBossVfx, tracker) {
  console.log('=== Lumia Magic Academy v9.0 Fuzz Suite ===');
  console.log(`Seed: 0x${SEED.toString(16)} | BossVFX bundle: ${hasBossVfx ? 'loaded' : 'absent (optional)'}`);
  console.log('');
  console.log('┌────────────────────────────────────────┬──────────┐');
  console.log('│ Metric                                 │ Value    │');
  console.log('├────────────────────────────────────────┼──────────┤');
  const rows = [
    ['Save & Clock-Skew Fuzz Ops', saveRes.totalOps],
    ['  decodeSaveCode calls', saveRes.decodeOps],
    ['  migrateSave calls', saveRes.migrateOps],
    ['  computeHeroStats calls', saveRes.statsOps],
    ['  calculateOfflineRewards calls', saveRes.offlineOps],
    ['  getActiveCampusBuffModifiers calls', saveRes.buffOps],
    ['  normalizePetExpeditions calls', saveRes.expNormOps],
    ['  resolveExpeditionReward calls', saveRes.expRewardOps],
    ['  saveVault round-trips', saveRes.vaultOps],
    ['Combat Fuzz Total Ticks', combatRes.totalTicks],
    ['  Pure-Auto ticks (0 Origin allowed)', combatRes.autoTicks],
    ['  Auto-Origin casts detected', combatRes.autoOriginCasts],
    ['  Chaos ticks (mode/dt/DoT/Origin)', combatRes.chaosTicks],
    ['  Manual Origin calls', combatRes.manualOriginCalls],
    ['  Abrupt mode switches', combatRes.modeSwitches],
    ['  Boss charge probes', combatRes.chargeProbes],
    ['  Classmate striker probes', combatRes.strikerProbes],
    ['  Nurse Clara elixir probes', combatRes.claraProbes],
    ['  Simultaneous lethal DoT probes', combatRes.simultaneousDeathInjections],
    ['TOTAL VIOLATIONS', tracker.total],
  ];
  for (const [k, v] of rows) {
    console.log(`│ ${k.padEnd(38)} │ ${String(v).padStart(8)} │`);
  }
  console.log('└────────────────────────────────────────┴──────────┘');

  if (tracker.total > 0) {
    console.log('\nViolation breakdown:');
    for (const [cat, cnt] of Object.entries(tracker.counts).sort((a, b) => b[1] - a[1])) {
      console.log(`  - ${cat}: ${cnt}`);
    }
    console.log('\nFirst violations:');
    for (const s of tracker.samples) {
      console.log(`  ${s}`);
    }
  } else {
    console.log('\nPASS: Zero throws, zero NaN/Infinity, zero negative stats/currencies, zero auto-Origin casts.');
  }
}

async function main() {
  const rng = createMulberry32(SEED);
  const tracker = createViolationTracker();
  const compiled = compileEngine();
  try {
    const eng = await compiled.load();
    const saveRes = runSaveAndClockSkewFuzz(eng, rng, tracker);
    const combatRes = runCombatFuzz(eng, rng, tracker);
    printSummary(saveRes, combatRes, compiled.hasBossVfx, tracker);
    if (tracker.total > 0) {
      process.exitCode = 1;
    }
  } finally {
    fs.rmSync(compiled.tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('Fatal fuzz harness error:', err);
  process.exitCode = 1;
});

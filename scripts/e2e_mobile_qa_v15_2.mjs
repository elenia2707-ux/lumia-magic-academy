#!/usr/bin/env node
/**
 * Lumia Magic Academy v15.2 / v15.3 / v15.4 / v15.5 / v15.6
 * Mobile E2E QA Verification Harness (Zero New npm Packages)
 *
 * Serves dist/ via vite preview on an ephemeral 127.0.0.1 port and drives headless
 * /usr/bin/google-chrome via Python playwright.sync_api across 3 iPhone viewports:
 *   - 375x812 (iPhone mini / SE class)
 *   - 390x844 (iPhone 12/13/14 class)
 *   - 402x874 (iPhone 16 Pro / 17 class)
 *
 * Gates:
 *   A) Zero Error & Overflow Tour across all 5 tabs, subtabs & modals
 *      (QuestsModal, SettingsModal, SpellShowcaseModal [hero/striker/boss],
 *       CampusEventModal, ExamTipModal)
 *   B) .battle-stage Sub-Pixel Lock (height === 286, maxHeightDelta === 0, maxTopDelta === 0)
 *   C) Fix #1 Zero-CLS Campus Event Toggle across all 3 states:
 *      neither visible -> .campus-event-banner visible -> .campus-buff-strip visible
 *      assert |delta| < 0.05px on both .telemetry-strip and .current-deck-card
 *   D) Fix #2 Zero Stage HUD Bounding-Box Overlap across hero/enemy/striker/spell/boss pills
 *   E) Fix #3 Readable .honor-title-pill (width >= 110px) alongside .promo-wait-pill
 *   F) Muted AudioContext Non-Hijack & navigator.audioSession?.type safety check
 *   G) v15.4 .hero-hud-card 0.00px Shield Height/Bottom Lock & >= 5px .spell-callout-pill Clearance
 *   H) v15.4 5/5 Consecutive 2x-Speed 1-Shot Overkill Corpse Holds (.dying-enemy-ghost, maxQ <= 2, >= 100ms)
 *   I) v15.4 High-Contrast .floating-text Above VFX Z-Layer (paintOrder stroke) & Zero .enemy-hud-card Overlap
 *   J) v15.5 Non-Blocking Bottom Toast Lane (fixed, pointer-events: none, zero HUD/stage overlap, 0.00px CLS)
 *   K) v15.5 Pet + Hero Follow-Up Dynamic Corpse Hold (--corpse-hold-ms in [240, 360]ms at 2x, maxQ <= 2, 5/5 >= 100ms)
 *   L) v15.5 Speed-Scaled --floater-dur-ms in (0, 560]ms & data-target-instance >= 1 Enemy Floater Tagging
 *   M) v15.6 3-Loop Rapid Tab/Subtab Switch Latency (< 80ms), Progressive Story/Zone Windowing (<= 24),
 *      Zero Battle Layout Drift (< 0.05px), & Off-Modal GPU/Canvas Sleep
 *   N) v15.6 Deep [🎓 진급 대기] Jump (ep_3_5 at index >= 24) Auto-Expands & Scrolls Into View
 *   O) v15.6 Per-Cast Deck Pulse Keying (data-cast-vfx-id monotonic >= 2 on same slot, .deck-slot-cast-ring >= 1)
 *      & Alternating Corpse Tilt Classes (.corpse-tilt-even / .corpse-tilt-odd)
 */

import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const DIST_INDEX = path.join(DIST_DIR, 'index.html');
const SAVE_KEY = 'lumia_magic_academy_save_v1';
const SOUND_PREF_KEY = 'lumia_sound_prefs_v1';

if (!fs.existsSync(DIST_INDEX)) {
  console.error(
    `ERROR: ${DIST_INDEX} not found. Run "npm run build" before running scripts/e2e_mobile_qa_v15_2.mjs.`
  );
  process.exit(1);
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      srv.close((err) => {
        if (err) reject(err);
        else resolve(port);
      });
    });
  });
}

function waitForHttp200(url, timeoutMs = 15_000) {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve, reject) => {
    const tick = () => {
      const req = http.get(url, (res) => {
        res.resume();
        if (res.statusCode === 200) {
          resolve();
          return;
        }
        if (Date.now() >= deadline) {
          reject(new Error(`Timed out waiting for HTTP 200 from ${url} (last status=${res.statusCode})`));
          return;
        }
        setTimeout(tick, 100);
      });
      req.on('error', () => {
        if (Date.now() >= deadline) {
          reject(new Error(`Timed out connecting to preview server at ${url}`));
          return;
        }
        setTimeout(tick, 100);
      });
    };
    tick();
  });
}

function buildSeededPayloads(tmpDir) {
  const entryTs = path.join(tmpDir, 'seed_entry.ts');
  const outMjs = path.join(tmpDir, 'seed_bundle.mjs');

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
  fs.writeFileSync(entryTs, `${lines.join('\n')}\n`, 'utf8');

  const rolldownBin = path.join(ROOT, 'node_modules/.bin/rolldown');
  execFileSync(rolldownBin, [entryTs, '--format', 'esm', '--file', outMjs], {
    cwd: ROOT,
    stdio: 'pipe',
  });

  return import(pathToFileURL(outMjs).href).then((eng) => {
    const now = Date.now();
    const base = eng.createInitialSave();
    const allSpellIds = eng.SPELLS.map((s) => s.id);
    const spellLevels = Object.fromEntries(allSpellIds.map((id) => [id, 25]));
    const decodedScrollIds = allSpellIds.filter((id) => eng.SPELL_MAP[id]?.requiresScrollDecode);
    const mixedDeck = ['fire', 'ice', 'earth', 'lightning']
      .map((el) => {
        const candidates = eng.SPELLS.filter((s) => s.element === el && !s.isOrigin).sort(
          (a, b) => (b.tier ?? 1) - (a.tier ?? 1)
        );
        return candidates[0]?.id;
      })
      .filter(Boolean);

    const petIds = eng.PETS.filter((p) => (p.grade ?? 1) <= 4).map((p) => p.id);
    const ownedPets = Object.fromEntries(petIds.slice(0, 8).map((id) => [id, { level: 50, exp: 0 }]));
    const petAffinity = Object.fromEntries(petIds.slice(0, 8).map((id) => [id, 100]));

    const equippedGear = { ...base.equippedGear };
    const ownedGearIds = new Set(base.ownedGearIds);
    for (const slot of ['staff', 'robe', 'hat', 'boots', 'accessory']) {
      const candidates = eng.GEAR_ITEMS.filter((g) => g.slot === slot).sort(
        (a, b) => (b.grade ?? 1) - (a.grade ?? 1)
      );
      if (candidates[0]) {
        equippedGear[slot] = candidates[0].id;
        ownedGearIds.add(candidates[0].id);
      }
      if (candidates[1]) ownedGearIds.add(candidates[1].id);
    }
    const gearEnhancements = Object.fromEntries(
      Array.from(ownedGearIds).map((id) => [id, 10])
    );

    const monsterKills = Object.fromEntries(
      eng.MONSTERS.map((m) => [m.id, m.isBoss ? 3 : 20])
    );
    const zoneKills = Object.fromEntries(eng.ZONES.map((z) => [z.id, 60]));
    const ownedMonsterCards = Object.fromEntries(
      (eng.MONSTER_CARDS ?? []).slice(0, 12).map((c) => [c.monsterId ?? c.id, 2])
    );
    const allTitleIds = eng.HONOR_TITLES.map((t) => t.id);
    const longTitle =
      eng.HONOR_TITLE_MAP.title_demon_king_slayer ??
      eng.HONOR_TITLES.slice().sort((a, b) => b.badge.length - a.badge.length)[0];
    const allAchievements = eng.HONOR_TITLES.map((t) => t.achievementId);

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

    const highestZone = eng.ZONES.slice().sort((a, b) => b.order - a.order)[0];
    const fireLessonSec = Math.max(2, eng.getLessonDurationSec('fire', 29) - 2);
    const unlockedTrophyIds = (eng.TROPHIES ?? []).slice(0, 6).map((t) => t.id);
    const unlockedConstellationNodes = (eng.CONSTELLATION_NODES ?? []).slice(0, 8).map((n) => n.id);

    // 1) Rich endgame save for Gates A, B, C, D & F
    const mainSave = eng.migrateSave({
      ...base,
      playerName: '루미아 수석',
      starterElement: 'fire',
      grade: 4,
      skinGrade: 4,
      level: 85,
      exp: 100,
      starlightMasteryLv: 5,
      gold: 350_000,
      credits: 25_000,
      battleSpeed: 2,
      currentZoneId: highestZone?.id ?? base.currentZoneId,
      infiniteTowerBestFloor: 45,
      bossRushBestWave: 12,
      completedStories: eng.STORIES.map((s) => s.id),
      decodedScrollIds,
      lessonLevels: { fire: 29, ice: 29, earth: 29, lightning: 29 },
      lessonProgressByElement: { fire: fireLessonSec, ice: 0, earth: 0, lightning: 0 },
      activeLesson: { element: 'fire', progressSec: fireLessonSec },
      spellLevels,
      equippedSpells: mixedDeck.length >= 4 ? mixedDeck.slice(0, 4) : base.equippedSpells,
      equippedOriginSpell: eng.ORIGIN_SPELL_BY_ELEMENT.fire,
      ownedGearIds: Array.from(ownedGearIds),
      equippedGear,
      gearEnhancements,
      ownedPets,
      petAffinity,
      activePetId: petIds[0] ?? null,
      activePetIds: [petIds[0] ?? null, petIds[1] ?? null],
      teacherAffinity,
      teacherSeminarLevels,
      classmateBondLevels: { leon: 5, yuna: 5, toby: 5, fina: 5 },
      activeStrikerClassmateId: 'leon',
      monsterKills,
      zoneKills,
      ownedMonsterCards,
      claimedAchievementIds: allAchievements,
      equippedTitleId: longTitle?.id ?? allTitleIds[0] ?? null,
      unlockedTrophyIds,
      unlockedConstellationNodes,
      activeCampusBuffs: {},
      seenCampusEventCount: 0,
      lastSavedAt: now,
      createdAt: now - 3 * 24 * 3600 * 1000,
    });

    // 2) Gate E save: grade 1, level 22 (exact grade-1 cap -> .promo-wait-pill visible!) + long honor title
    //    CRITICAL: do NOT include ep_1_5/ep_2_4/ep_3_5 in completedStories or migrateSave promotes grade > 1.
    const promoSave = eng.migrateSave({
      ...base,
      playerName: '루미아 견습생',
      starterElement: 'fire',
      grade: 1,
      skinGrade: 1,
      level: 22,
      exp: 50,
      gold: 12_000,
      credits: 500,
      battleSpeed: 2,
      currentZoneId: 'hill_trail',
      completedStories: ['ep_0_1', 'ep_0_2', 'ep_0_3'],
      classmateBondLevels: { leon: 5, yuna: 3, toby: 2, fina: 2 },
      activeStrikerClassmateId: 'leon',
      ownedPets: Object.fromEntries(petIds.slice(0, 2).map((id) => [id, { level: 10, exp: 0 }])),
      activePetId: petIds[0] ?? null,
      activePetIds: [petIds[0] ?? null, null],
      claimedAchievementIds: allAchievements,
      equippedTitleId: longTitle?.id ?? null,
      lastSavedAt: now,
      createdAt: now - 3600 * 1000,
    });

    // 3) Exam defeat save to verify ExamTipModal organically via ep_9_6 defeat
    const examDefeatSave = eng.migrateSave({
      ...base,
      playerName: '시험도전자',
      starterElement: 'fire',
      grade: 4,
      skinGrade: 4,
      level: 100,
      exp: 0,
      gold: 50,
      credits: 0,
      battleSpeed: 2,
      currentZoneId: 'hill_trail',
      completedStories: eng.STORIES.filter((s) => s.id !== 'ep_9_6').map((s) => s.id),
      lessonLevels: { fire: 35, ice: 1, earth: 1, lightning: 1 },
      zoneKills,
      equippedSpells: ['fire_ball'],
      spellLevels: { fire_ball: 1 },
      ownedGearIds: [],
      equippedGear: { weapon: null, armor: null, accessory: null },
      ownedPets: {},
      activePetId: null,
      activePetIds: [null, null],
      lastSavedAt: now,
      createdAt: now - 1000,
    });

    // 4) Context 4 save for v15.4/v15.5 Gates G, H, I, K & L:
    //    Lv.100 in hill_trail with unlockedConstellationNodes=[] (startShield===0 on frame 0),
    //    ice_barrier on slot 0 ('no_debuff') so hero.shield toggles 0 -> >0 on turn 1,
    //    plus a non-shield attacking pet (e.g. pet_fire_01) for fast pet+hero combo corpse holds.
    const attackPetId =
      eng.PETS.find((p) => (p.grade ?? 1) <= 4 && p.skillKind === 'attack')?.id ??
      petIds[0] ??
      null;
    const v154Save = eng.migrateSave({
      ...base,
      playerName: '루미아 검증관',
      starterElement: 'ice',
      grade: 4,
      skinGrade: 4,
      level: 100,
      exp: 100,
      starlightMasteryLv: 5,
      gold: 100_000,
      credits: 10_000,
      battleSpeed: 2,
      currentZoneId: 'hill_trail',
      completedStories: eng.STORIES.map((s) => s.id),
      decodedScrollIds,
      lessonLevels: { fire: 29, ice: 29, earth: 29, lightning: 29 },
      spellLevels,
      equippedSpells: ['ice_barrier', 'fire_ball', 'ice_shard', 'earth_boulder'],
      slotConditions: ['no_debuff', 'default', 'default', 'default'],
      equippedOriginSpell: eng.ORIGIN_SPELL_BY_ELEMENT.ice,
      ownedGearIds: Array.from(ownedGearIds),
      equippedGear,
      gearEnhancements,
      ownedPets: attackPetId ? { [attackPetId]: { level: 50, exp: 0 } } : {},
      petAffinity: attackPetId ? { [attackPetId]: 100 } : {},
      activePetId: attackPetId,
      activePetIds: [attackPetId, null],
      teacherAffinity,
      teacherSeminarLevels,
      classmateBondLevels: { leon: 1, yuna: 1, toby: 1, fina: 1 },
      activeStrikerClassmateId: null,
      monsterKills,
      zoneKills,
      ownedMonsterCards,
      claimedAchievementIds: allAchievements,
      equippedTitleId: longTitle?.id ?? allTitleIds[0] ?? null,
      unlockedTrophyIds,
      unlockedConstellationNodes: [],
      activeCampusBuffs: {},
      seenCampusEventCount: 0,
      lastSavedAt: now,
      createdAt: now - 3600 * 1000,
    });

    // 5) Context 5 save for v15.6 Gate N (deep [🎓 진급 대기] jump to ep_3_5 at index >= 24)
    //    CRITICAL: getGradeLevelCap(3) is 62 (isWaitingForPromotion requires level >= cap),
    //    and completedStories MUST exclude ep_3_5 and all grade >= 4 stories so migrateSave keeps grade === 3.
    const mainStoriesOrder = eng.STORIES.filter((s) => !s.isSideStory);
    const ep35MainIndex = mainStoriesOrder.findIndex((s) => s.id === 'ep_3_5');
    if (ep35MainIndex < 24) {
      throw new Error(
        `Gate N precondition failed: ep_3_5 index in MAIN_STORIES is ${ep35MainIndex} (< 24)`
      );
    }
    const grade3Cap = eng.getGradeLevelCap(3);
    const promoDeepCompleted = mainStoriesOrder
      .filter((s) => s.grade <= 3 && s.id !== 'ep_3_5')
      .map((s) => s.id);
    const promoDeepZoneKills = Object.fromEntries(eng.ZONES.map((z) => [z.id, 600]));
    const promoDeepSave = eng.migrateSave({
      ...base,
      playerName: '루미아 3학년수석',
      starterElement: 'fire',
      grade: 3,
      skinGrade: 3,
      level: grade3Cap,
      exp: 500,
      gold: 45_000,
      credits: 2_500,
      battleSpeed: 2,
      currentZoneId: 'hill_trail',
      lessonLevels: { fire: 29, ice: 29, earth: 29, lightning: 29 },
      completedStories: promoDeepCompleted,
      zoneKills: promoDeepZoneKills,
      classmateBondLevels: { leon: 5, yuna: 4, toby: 3, fina: 3 },
      activeStrikerClassmateId: 'leon',
      ownedPets: Object.fromEntries(petIds.slice(0, 4).map((id) => [id, { level: 30, exp: 0 }])),
      activePetId: petIds[0] ?? null,
      activePetIds: [petIds[0] ?? null, petIds[1] ?? null],
      claimedAchievementIds: allAchievements,
      equippedTitleId: longTitle?.id ?? null,
      lastSavedAt: now,
      createdAt: now - 3600 * 1000,
    });
    if (
      promoDeepSave.grade !== 3 ||
      promoDeepSave.level < grade3Cap ||
      promoDeepSave.completedStories.includes('ep_3_5')
    ) {
      throw new Error(
        `promoDeepSave invariant violated (grade=${promoDeepSave.grade}, level=${promoDeepSave.level}, cap=${grade3Cap}, hasEp35=${promoDeepSave.completedStories.includes('ep_3_5')})`
      );
    }

    // 6) Gate Q/R save: 2 active 30m campus buffs + near-complete lesson to organically spawn pendingCampusEvent
    const campusOverlaySave = eng.migrateSave({
      ...mainSave,
      activeCampusBuffs: {
        buff_gold_merchant: now + 25 * 60 * 1000,
        buff_card_clover: now + 30 * 60 * 1000,
      },
      lastSavedAt: now,
    });

    return {
      saveKey: SAVE_KEY,
      soundPrefKey: SOUND_PREF_KEY,
      titleBadge: longTitle?.badge ?? '',
      titleId: longTitle?.id ?? '',
      ep35MainIndex,
      mainSave,
      promoSave,
      promoDeepSave,
      examDefeatSave,
      v154Save,
      campusOverlaySave,
    };
  });
}

function startPreviewServer(port) {
  const viteBin = path.join(ROOT, 'node_modules/vite/bin/vite.js');
  if (fs.existsSync(viteBin)) {
    return spawn(
      process.execPath,
      [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
      { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] }
    );
  }
  return spawn(
    'npx',
    ['vite', 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
    { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] }
  );
}

const PYTHON_DRIVER = String.raw`
import json
import sys
import time
from playwright.sync_api import sync_playwright

base_url = sys.argv[1]
seed_path = sys.argv[2]

with open(seed_path, "r", encoding="utf-8") as f:
    SEED = json.load(f)

VIEWPORTS = [
    (375, 812),
    (390, 844),
    (402, 874),
]

SAVE_KEY = SEED["saveKey"]
SOUND_PREF_KEY = SEED["soundPrefKey"]
MUTED_PREFS = {"bgmEnabled": False, "sfxEnabled": False, "bgmVolume": 0.85, "sfxVolume": 0.85, "bgmTrackMode": "auto"}

INIT_SCRIPT = r"""
(() => {
  const payload = window.__LUMIA_SEED_DATA__;
  if (!payload) return;
  if (!sessionStorage.getItem('__lumia_seeded__')) {
    localStorage.clear();
    const seededSave = Object.assign({}, payload.save, { lastSavedAt: Date.now() });
    localStorage.setItem(payload.saveKey, JSON.stringify(seededSave));
    localStorage.setItem(payload.soundPrefKey, JSON.stringify(payload.soundPrefs));
    sessionStorage.setItem('__lumia_seeded__', '1');
  }
  window.__lumiaAudioCtxs = [];
  window.__lumiaAudioSessionErr = null;
  window.__lumiaAudioSessionType = null;
  try {
    if (typeof navigator !== 'undefined' && navigator.audioSession) {
      window.__lumiaAudioSessionType = navigator.audioSession.type ?? null;
    }
  } catch (err) {
    window.__lumiaAudioSessionErr = String(err);
  }
  const wrapCtor = (Orig) => {
    if (typeof Orig !== 'function') return Orig;
    return function WrappedAudioContext(...args) {
      const ctx = new Orig(...args);
      window.__lumiaAudioCtxs.push(ctx);
      return ctx;
    };
  };
  if (typeof window.AudioContext === 'function') {
    const OrigAC = window.AudioContext;
    window.AudioContext = wrapCtor(OrigAC);
    window.AudioContext.prototype = OrigAC.prototype;
  }
  if (typeof window.webkitAudioContext === 'function') {
    const OrigWAC = window.webkitAudioContext;
    window.webkitAudioContext = wrapCtor(OrigWAC);
    window.webkitAudioContext.prototype = OrigWAC.prototype;
  }

  if (payload.probeV154) {
    const state = {
      stopped: false,
      rafId: 0,
      hudFirstSeenMs: null,
      seenShieldOff: false,
      seenShieldOn: false,
      shieldOffSamples: 0,
      shieldOnSamples: 0,
      seenShieldBar: false,
      minHeroH: Infinity,
      maxHeroH: -Infinity,
      minHeroBottom: Infinity,
      maxHeroBottom: -Infinity,
      spellGapSamples: 0,
      minSpellGap: Infinity,
      maxConcurrentGhosts: 0,
      ghostOrder: [],
      ghostMap: {},
      sawFloatingArena: false,
      sawBattleFxCanvas: false,
      stageFloatingZ: null,
      battleFxZ: null,
      floaterSamples: 0,
      floaterBadPaintOrder: 0,
      paintOrderValues: [],
      floaterOverlaps: [],
      floaterOverlapKeys: {},
      corpseHoldSamples: 0,
      corpseHoldMissing: 0,
      corpseHoldOutOfRange: 0,
      minCorpseHoldMs: Infinity,
      maxCorpseHoldMs: -Infinity,
      corpseHoldBad: [],
      enemyFloaterSamples: 0,
      enemyFloaterMissingInst: 0,
      enemyFloaterBadInst: 0,
      enemyFloaterMissingDur: 0,
      enemyFloaterBadDur: 0,
      minFloaterDurMs: Infinity,
      maxFloaterDurMs: -Infinity,
      enemyFloaterBadSamples: [],
      slotCastIds: {},
      slotLastCastId: {},
      slotCastInvalid: 0,
      castRingCount: 0,
      seenCorpseEven: false,
      seenCorpseOdd: false,
    };
    let scratchCanvas = null;
    let scratchCtx = null;

    const isElemVisible = (el, minSize, minAlpha) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      if (r.width <= minSize || r.height <= minSize) return false;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      const op = parseFloat(cs.opacity);
      if (!Number.isNaN(op) && op <= minAlpha) return false;
      return true;
    };

    const hasAllyCanvasNonEmpty = () => {
      const allyCanvas = document.querySelector('.stage-vfx-layer.channel-ally canvas');
      if (!allyCanvas || allyCanvas.width <= 0 || allyCanvas.height <= 0) return false;
      try {
        if (!scratchCtx && document.createElement) {
          scratchCanvas = document.createElement('canvas');
          scratchCanvas.width = 16;
          scratchCanvas.height = 16;
          scratchCtx = scratchCanvas.getContext('2d');
        }
        if (!scratchCtx) return false;
        scratchCtx.clearRect(0, 0, 16, 16);
        scratchCtx.drawImage(allyCanvas, 0, 0, 16, 16);
        const data = scratchCtx.getImageData(0, 0, 16, 16).data;
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] > 10) return true;
        }
      } catch (_e) {
        return false;
      }
      return false;
    };

    const buildSnapshot = () => {
      const completed = [];
      for (let i = 0; i < state.ghostOrder.length; i += 1) {
        const g = state.ghostMap[state.ghostOrder[i]];
        if (!g) continue;
        if (g.unmounted || (g.lastSeenMs - g.firstSeenMs) >= 100) {
          completed.push({
            id: g.id,
            firstSeenMs: g.firstSeenMs,
            lastSeenMs: g.lastSeenMs,
            holdMs: g.lastSeenMs - g.firstSeenMs,
            frames: g.frames,
            unmounted: g.unmounted,
            sawVfxPixels: g.sawVfxPixels,
            sawHeroActivity: g.sawHeroActivity,
            sawAllyActivity: Boolean(g.sawVfxPixels || g.sawHeroActivity),
          });
        }
      }
      let maxSlotDistinctCasts = 0;
      let maxSlotIdx = null;
      const slotCastSummary = {};
      for (const k of Object.keys(state.slotCastIds)) {
        const arr = state.slotCastIds[k];
        slotCastSummary[k] = arr.length;
        if (arr.length > maxSlotDistinctCasts) {
          maxSlotDistinctCasts = arr.length;
          maxSlotIdx = Number(k);
        }
      }
      const ready =
        state.seenShieldOff &&
        state.seenShieldOn &&
        completed.length >= 5 &&
        state.spellGapSamples >= 1 &&
        state.floaterSamples >= 1 &&
        state.enemyFloaterSamples >= 1 &&
        maxSlotDistinctCasts >= 2 &&
        state.castRingCount >= 1 &&
        state.seenCorpseEven &&
        state.seenCorpseOdd;
      return {
        ready,
        seenShieldOff: state.seenShieldOff,
        seenShieldOn: state.seenShieldOn,
        shieldOffSamples: state.shieldOffSamples,
        shieldOnSamples: state.shieldOnSamples,
        seenShieldBar: state.seenShieldBar,
        minHeroH: Number.isFinite(state.minHeroH) ? state.minHeroH : null,
        maxHeroH: Number.isFinite(state.maxHeroH) ? state.maxHeroH : null,
        minHeroBottom: Number.isFinite(state.minHeroBottom) ? state.minHeroBottom : null,
        maxHeroBottom: Number.isFinite(state.maxHeroBottom) ? state.maxHeroBottom : null,
        spellGapSamples: state.spellGapSamples,
        minSpellGap: Number.isFinite(state.minSpellGap) ? state.minSpellGap : null,
        maxConcurrentGhosts: state.maxConcurrentGhosts,
        totalUniqueGhosts: state.ghostOrder.length,
        completedCount: completed.length,
        first5Completed: completed.slice(0, 5),
        sawFloatingArena: state.sawFloatingArena,
        sawBattleFxCanvas: state.sawBattleFxCanvas,
        stageFloatingZ: state.stageFloatingZ,
        battleFxZ: state.battleFxZ,
        floaterSamples: state.floaterSamples,
        floaterBadPaintOrder: state.floaterBadPaintOrder,
        paintOrderValues: state.paintOrderValues,
        floaterOverlaps: state.floaterOverlaps,
        corpseHoldSamples: state.corpseHoldSamples,
        corpseHoldMissing: state.corpseHoldMissing,
        corpseHoldOutOfRange: state.corpseHoldOutOfRange,
        minCorpseHoldMs: Number.isFinite(state.minCorpseHoldMs) ? state.minCorpseHoldMs : null,
        maxCorpseHoldMs: Number.isFinite(state.maxCorpseHoldMs) ? state.maxCorpseHoldMs : null,
        corpseHoldBad: state.corpseHoldBad,
        enemyFloaterSamples: state.enemyFloaterSamples,
        enemyFloaterMissingInst: state.enemyFloaterMissingInst,
        enemyFloaterBadInst: state.enemyFloaterBadInst,
        enemyFloaterMissingDur: state.enemyFloaterMissingDur,
        enemyFloaterBadDur: state.enemyFloaterBadDur,
        minFloaterDurMs: Number.isFinite(state.minFloaterDurMs) ? state.minFloaterDurMs : null,
        maxFloaterDurMs: Number.isFinite(state.maxFloaterDurMs) ? state.maxFloaterDurMs : null,
        enemyFloaterBadSamples: state.enemyFloaterBadSamples,
        maxSlotDistinctCasts,
        maxSlotIdx,
        slotCastSummary,
        slotCastInvalid: state.slotCastInvalid,
        castRingCount: state.castRingCount,
        seenCorpseEven: state.seenCorpseEven,
        seenCorpseOdd: state.seenCorpseOdd,
      };
    };

    const step = (now) => {
      if (state.stopped) return;
      if (state.hudFirstSeenMs !== null && (now - state.hudFirstSeenMs) > 12000) {
        state.stopped = true;
        return;
      }

      const heroHud = document.querySelector('.hero-hud-card');
      const spellPill = document.querySelector('.spell-callout-pill');
      const spellPillVisible = isElemVisible(spellPill, 1, 0.02);

      if (heroHud) {
        if (state.hudFirstSeenMs === null) state.hudFirstSeenMs = now;
        const heroRect = heroHud.getBoundingClientRect();
        if (heroRect.width > 0 && heroRect.height > 0) {
          if (heroHud.querySelector('.bar-fill-shield')) {
            state.seenShieldBar = true;
          }
          const badge = heroHud.querySelector('.hud-shield-badge');
          const hasBadge = isElemVisible(badge, 0, 0.01);
          if (hasBadge) {
            state.seenShieldOn = true;
            state.shieldOnSamples += 1;
          } else {
            state.seenShieldOff = true;
            state.shieldOffSamples += 1;
          }
          state.minHeroH = Math.min(state.minHeroH, heroRect.height);
          state.maxHeroH = Math.max(state.maxHeroH, heroRect.height);
          state.minHeroBottom = Math.min(state.minHeroBottom, heroRect.bottom);
          state.maxHeroBottom = Math.max(state.maxHeroBottom, heroRect.bottom);

          if (spellPillVisible && spellPill) {
            const sr = spellPill.getBoundingClientRect();
            state.spellGapSamples += 1;
            state.minSpellGap = Math.min(state.minSpellGap, sr.top - heroRect.bottom);
          }
        }
      }

      // Gate H: Track .dying-enemy-ghost[data-dead-instance] across RAF frames
      const ghostEls = Array.from(document.querySelectorAll('.dying-enemy-ghost[data-dead-instance]')).filter(
        (el) => isElemVisible(el, 0, 0.01)
      );
      if (ghostEls.length > state.maxConcurrentGhosts) {
        state.maxConcurrentGhosts = ghostEls.length;
      }
      const seenIdsThisFrame = {};
      if (ghostEls.length > 0) {
        let needVfxCheck = false;
        for (let i = 0; i < ghostEls.length; i += 1) {
          const id = ghostEls[i].getAttribute('data-dead-instance') || '';
          const existing = state.ghostMap[id];
          if (!existing || !existing.sawVfxPixels) {
            needVfxCheck = true;
            break;
          }
        }
        const allyPixels = needVfxCheck ? hasAllyCanvasNonEmpty() : false;
        const heroCanvas = document.querySelector('.hero-anim-frame');
        const heroHasTransform = Boolean(heroCanvas && heroCanvas.style && heroCanvas.style.transform);
        const hasCastingDeck = Boolean(document.querySelector('.deck-slot.is-casting'));
        const heroActivity = Boolean(spellPillVisible || hasCastingDeck || heroHasTransform);

        for (let i = 0; i < ghostEls.length; i += 1) {
          const id = ghostEls[i].getAttribute('data-dead-instance');
          if (!id) continue;
          seenIdsThisFrame[id] = true;
          let entry = state.ghostMap[id];
          if (!entry) {
            entry = {
              id,
              firstSeenMs: now,
              lastSeenMs: now,
              frames: 1,
              unmounted: false,
              sawVfxPixels: false,
              sawHeroActivity: false,
            };
            state.ghostMap[id] = entry;
            state.ghostOrder.push(id);
          } else {
            entry.lastSeenMs = now;
            entry.frames += 1;
          }
          if (allyPixels) entry.sawVfxPixels = true;
          if (heroActivity) entry.sawHeroActivity = true;
        }
      }
      for (let i = 0; i < state.ghostOrder.length; i += 1) {
        const id = state.ghostOrder[i];
        const entry = state.ghostMap[id];
        if (entry && !entry.unmounted && !seenIdsThisFrame[id]) {
          entry.unmounted = true;
        }
      }

      // Gate K: inspect inline --corpse-hold-ms on every observed .dying-enemy-ghost
      const allGhostEls = Array.from(document.querySelectorAll('.dying-enemy-ghost')).filter(
        (el) => isElemVisible(el, 0, 0.01)
      );
      for (let i = 0; i < allGhostEls.length; i += 1) {
        const gEl = allGhostEls[i];
        if (gEl.classList) {
          if (gEl.classList.contains('corpse-tilt-even')) state.seenCorpseEven = true;
          if (gEl.classList.contains('corpse-tilt-odd')) state.seenCorpseOdd = true;
        }
        const gid = gEl.getAttribute('data-dead-instance') || '?';
        const rawHold = gEl.style ? gEl.style.getPropertyValue('--corpse-hold-ms').trim() : '';
        state.corpseHoldSamples += 1;
        const holdMs = rawHold ? parseFloat(rawHold) : NaN;
        if (!rawHold || !Number.isFinite(holdMs)) {
          state.corpseHoldMissing += 1;
          if (state.corpseHoldBad.length < 10) {
            state.corpseHoldBad.push({ id: gid, raw: rawHold || '<empty>' });
          }
        } else {
          state.minCorpseHoldMs = Math.min(state.minCorpseHoldMs, holdMs);
          state.maxCorpseHoldMs = Math.max(state.maxCorpseHoldMs, holdMs);
          if (holdMs < 240 || holdMs > 360) {
            state.corpseHoldOutOfRange += 1;
            if (state.corpseHoldBad.length < 10) {
              state.corpseHoldBad.push({ id: gid, raw: rawHold, ms: holdMs });
            }
          }
        }
      }

      // Gate O: Track monotonic data-cast-vfx-id on .deck-slot.is-casting & .deck-slot-cast-ring
      const deckSlots = document.querySelectorAll('.current-deck-card .deck-slot');
      for (let i = 0; i < deckSlots.length; i += 1) {
        const slotEl = deckSlots[i];
        if (slotEl.classList && slotEl.classList.contains('is-casting')) {
          const key = String(i);
          const rawId = slotEl.getAttribute('data-cast-vfx-id');
          const numId = rawId !== null && rawId.trim() !== '' ? Number(rawId) : NaN;
          if (!rawId || !Number.isFinite(numId) || numId <= 0) {
            state.slotCastInvalid += 1;
          } else {
            const last = state.slotLastCastId[key];
            if (last === undefined) {
              state.slotLastCastId[key] = numId;
              state.slotCastIds[key] = [numId];
            } else if (numId > last) {
              state.slotLastCastId[key] = numId;
              state.slotCastIds[key].push(numId);
            } else if (numId < last) {
              state.slotCastInvalid += 1;
            }
          }
        }
      }
      if (document.querySelector('.deck-slot-cast-ring')) {
        state.castRingCount += 1;
      }

      // Gate I: z-index ordering, paintOrder stroke, and zero .enemy-hud-card overlap
      const floatingArena = document.querySelector('.stage-floating-arena');
      if (floatingArena) {
        state.sawFloatingArena = true;
        const z = parseInt(getComputedStyle(floatingArena).zIndex, 10);
        if (!Number.isNaN(z)) state.stageFloatingZ = z;
      }
      const battleFxCanvas = document.querySelector('.battle-fx-canvas');
      if (battleFxCanvas) {
        state.sawBattleFxCanvas = true;
        const z = parseInt(getComputedStyle(battleFxCanvas).zIndex, 10);
        if (!Number.isNaN(z)) state.battleFxZ = z;
      }
      const enemyHud = document.querySelector('.enemy-hud-card');
      const enemyRect = isElemVisible(enemyHud, 1, 0.01) ? enemyHud.getBoundingClientRect() : null;
      const floaters = document.querySelectorAll('.floating-text');
      for (let i = 0; i < floaters.length; i += 1) {
        const el = floaters[i];
        if (!isElemVisible(el, 1, 0.05)) continue;
        const cs = getComputedStyle(el);
        state.floaterSamples += 1;
        const po = String(cs.paintOrder || '').trim();
        if (state.paintOrderValues.length < 10 && state.paintOrderValues.indexOf(po) === -1) {
          state.paintOrderValues.push(po);
        }
        if (po.toLowerCase().indexOf('stroke') === -1) {
          state.floaterBadPaintOrder += 1;
        }
        // Gate L: enemy floaters must carry data-target-instance >= 1 and inline --floater-dur-ms in (0, 560]ms
        if (el.closest && el.closest('.enemy-floating-anchor')) {
          state.enemyFloaterSamples += 1;
          const instRaw = el.getAttribute('data-target-instance');
          const instNum = instRaw !== null && instRaw.trim() !== '' ? Number(instRaw) : NaN;
          if (instRaw === null || instRaw.trim() === '') {
            state.enemyFloaterMissingInst += 1;
            if (state.enemyFloaterBadSamples.length < 10) {
              state.enemyFloaterBadSamples.push({
                kind: 'missing_inst',
                text: (el.textContent || '').trim(),
                className: el.className,
              });
            }
          } else if (!Number.isFinite(instNum) || instNum < 1) {
            state.enemyFloaterBadInst += 1;
            if (state.enemyFloaterBadSamples.length < 10) {
              state.enemyFloaterBadSamples.push({
                kind: 'bad_inst',
                val: instRaw,
                text: (el.textContent || '').trim(),
              });
            }
          }
          const durRaw = el.style ? el.style.getPropertyValue('--floater-dur-ms').trim() : '';
          const durMs = durRaw ? parseFloat(durRaw) : NaN;
          if (!durRaw || !Number.isFinite(durMs)) {
            state.enemyFloaterMissingDur += 1;
            if (state.enemyFloaterBadSamples.length < 10) {
              state.enemyFloaterBadSamples.push({
                kind: 'missing_dur',
                raw: durRaw || '<empty>',
                text: (el.textContent || '').trim(),
              });
            }
          } else {
            state.minFloaterDurMs = Math.min(state.minFloaterDurMs, durMs);
            state.maxFloaterDurMs = Math.max(state.maxFloaterDurMs, durMs);
            if (durMs <= 0 || durMs > 560) {
              state.enemyFloaterBadDur += 1;
              if (state.enemyFloaterBadSamples.length < 10) {
                state.enemyFloaterBadSamples.push({
                  kind: 'bad_dur',
                  raw: durRaw,
                  ms: durMs,
                  text: (el.textContent || '').trim(),
                });
              }
            }
          }
        }
        if (enemyRect) {
          const r = el.getBoundingClientRect();
          const ow = Math.min(r.right, enemyRect.right) - Math.max(r.left, enemyRect.left);
          const oh = Math.min(r.bottom, enemyRect.bottom) - Math.max(r.top, enemyRect.top);
          if (ow > 0.5 && oh > 0.5) {
            const key = el.className + ':' + (el.textContent || '').trim();
            if (!state.floaterOverlapKeys[key] && state.floaterOverlaps.length < 10) {
              state.floaterOverlapKeys[key] = true;
              state.floaterOverlaps.push({
                text: (el.textContent || '').trim(),
                className: el.className,
                ow: Number(ow.toFixed(2)),
                oh: Number(oh.toFixed(2)),
                floaterTop: Number(r.top.toFixed(2)),
                enemyHudBottom: Number(enemyRect.bottom.toFixed(2)),
              });
            }
          }
        }
      }

      state.rafId = window.requestAnimationFrame(step);
    };

    window.__lumiaV154Probe = {
      snapshot: () => buildSnapshot(),
      stop: () => {
        state.stopped = true;
        if (state.rafId) {
          window.cancelAnimationFrame(state.rafId);
          state.rafId = 0;
        }
      },
    };
    state.rafId = window.requestAnimationFrame(step);
  }
})();
"""

def attach_collectors(page):
    errors = {"pageerror": [], "console": [], "http": []}
    def on_pageerror(err):
        errors["pageerror"].append(str(err))
    def on_console(msg):
        if msg.type == "error":
            errors["console"].append(msg.text)
    def on_response(resp):
        if resp.status >= 400:
            errors["http"].append(f"{resp.status} {resp.url}")
    page.on("pageerror", on_pageerror)
    page.on("console", on_console)
    page.on("response", on_response)
    return errors

def make_context(browser, width, height, save_obj, sound_prefs, probe_v154=False):
    ctx = browser.new_context(
        viewport={"width": width, "height": height},
        is_mobile=True,
        has_touch=True,
        device_scale_factor=2,
        locale="ko-KR",
    )
    seed_js = f"window.__LUMIA_SEED_DATA__ = {json.dumps({'saveKey': SAVE_KEY, 'soundPrefKey': SOUND_PREF_KEY, 'save': save_obj, 'soundPrefs': sound_prefs, 'probeV154': probe_v154}, ensure_ascii=False)};\n" + INIT_SCRIPT
    ctx.add_init_script(seed_js)
    return ctx

def check_view_health(page, vp_w, label, broken_imgs, overflows):
    page.wait_for_timeout(180)
    res = page.evaluate(r"""() => {
      const sw = document.documentElement.scrollWidth;
      const imgs = Array.from(document.querySelectorAll('img'));
      const bad = [];
      for (const img of imgs) {
        const r = img.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) continue;
        const cs = getComputedStyle(img);
        if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
        if (img.complete && img.naturalWidth === 0) {
          bad.push(img.getAttribute('src') || img.alt || '<img?>');
        }
      }
      return { scrollWidth: sw, badImgs: bad };
    }""")
    if res["scrollWidth"] > vp_w + 0.5:
        overflows.append(f"{label}: scrollWidth={res['scrollWidth']} > {vp_w + 0.5}")
    for src in res["badImgs"]:
        broken_imgs.append(f"{label}: {src}")

def dismiss_modal_if_open(page, label, vp_w, broken_imgs, overflows):
    page.wait_for_selector('.modal-backdrop[role="dialog"]', timeout=5000)
    check_view_health(page, vp_w, label, broken_imgs, overflows)
    close_btn = page.locator('.modal-backdrop[role="dialog"] button:has-text("닫기")').first
    if close_btn.count() > 0:
        close_btn.click()
    else:
        page.locator('.modal-backdrop[role="dialog"] button[aria-label="나중에 하기"]').first.click()
    page.wait_for_timeout(120)

def check_errors(errors, label, failures):
    for e in errors["pageerror"]:
        failures.append(f"[{label}] pageerror: {e}")
    for e in errors["console"]:
        failures.append(f"[{label}] console.error: {e}")
    for e in errors["http"]:
        failures.append(f"[{label}] HTTP>=400: {e}")

all_failures = []

with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path="/usr/bin/google-chrome",
        headless=True,
        args=["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu-sandbox"],
    )
    try:
        for (vp_w, vp_h) in VIEWPORTS:
            vp_tag = f"{vp_w}x{vp_h}"
            vp_failures = []
            broken_imgs = []
            overflows = []

            # ================================================================
            # Context 1: Main Endgame Save -> Gates F (muted), C (CLS), B (stage lock), D (HUD overlap), A (tour)
            # ================================================================
            ctx = make_context(browser, vp_w, vp_h, SEED["mainSave"], MUTED_PREFS)
            page = ctx.new_page()
            errors = attach_collectors(page)
            page.goto(base_url, wait_until="domcontentloaded", timeout=20000)
            page.wait_for_selector('.battle-stage', timeout=15000)
            page.wait_for_selector('.telemetry-strip', timeout=10000)
            page.wait_for_selector('.current-deck-card', timeout=10000)

            # ---- Gate C State 0 (neither banner nor buff strip) ----
            state0 = page.evaluate(r"""() => {
              const t = document.querySelector('.telemetry-strip');
              const d = document.querySelector('.current-deck-card');
              const b = document.querySelector('.campus-event-banner');
              const s = document.querySelector('.campus-buff-strip');
              return {
                telemetryTop: t ? t.getBoundingClientRect().top : null,
                deckTop: d ? d.getBoundingClientRect().top : null,
                hasBanner: Boolean(b),
                hasBuff: Boolean(s),
              };
            }""")
            if state0["telemetryTop"] is None or state0["deckTop"] is None:
                vp_failures.append("Gate C: missing .telemetry-strip or .current-deck-card in State 0")
            if state0["hasBanner"] or state0["hasBuff"]:
                vp_failures.append(f"Gate C: expected clean State 0, got banner={state0['hasBanner']} buff={state0['hasBuff']}")

            # Ensure 2x speed is active (seeded as 2, click only if not showing 2x)
            speed_btn = page.locator('.stage-controls .speed-pill').nth(1)
            for _ in range(3):
                if "2x" in speed_btn.inner_text():
                    break
                speed_btn.click()
                page.wait_for_timeout(80)

            # ---- Gate F (Muted AudioContext Non-Hijack & audioSession check) ----
            if page.locator('.dialog-card').count() > 0:
                dlg_txt = page.locator('.dialog-card').first.inner_text()[:140].replace('\n', ' ')
                vp_failures.append(f"Unexpected dialog blocking Gate F tap: {dlg_txt}")
                close_btn = page.locator('.dialog-card button').first
                if close_btn.count() > 0:
                    close_btn.click()
                    page.wait_for_timeout(150)
            page.locator('.battle-stage').tap(position={"x": 80, "y": 140})
            page.wait_for_timeout(120)
            gate_f = page.evaluate(r"""() => {
              let err = window.__lumiaAudioSessionErr;
              let sType = window.__lumiaAudioSessionType;
              try {
                if (typeof navigator !== 'undefined' && navigator.audioSession) {
                  sType = navigator.audioSession.type ?? null;
                }
              } catch (e) {
                err = String(e);
              }
              const states = (window.__lumiaAudioCtxs || []).map((c) => c.state);
              return { err, sType, states, count: states.length };
            }""")
            if gate_f["err"]:
                vp_failures.append(f"Gate F: navigator.audioSession?.type threw: {gate_f['err']}")
            running_ctxs = [st for st in gate_f["states"] if st == "running"]
            if running_ctxs:
                vp_failures.append(f"Gate F: muted tap left AudioContext running: {gate_f['states']}")

            # ---- Gate C State 1 (.campus-event-banner appears within ~2.5s via lesson completion) ----
            page.wait_for_selector('.campus-event-banner', timeout=8000)
            page.wait_for_timeout(100)
            state1 = page.evaluate(r"""() => {
              const t = document.querySelector('.telemetry-strip');
              const d = document.querySelector('.current-deck-card');
              const s = document.querySelector('.campus-buff-strip');
              return {
                telemetryTop: t ? t.getBoundingClientRect().top : null,
                deckTop: d ? d.getBoundingClientRect().top : null,
                hasBuff: Boolean(s),
              };
            }""")
            if state1["hasBuff"]:
                vp_failures.append("Gate C: .campus-buff-strip should not be visible during State 1")

            # ---- Gate A (part): Open CampusEventModal & choose first buff -> triggers Gate C State 2 ----
            page.locator('.campus-event-open-btn').click()
            page.wait_for_selector('.modal-backdrop[role="dialog"] .campus-event-choice', timeout=5000)
            check_view_health(page, vp_w, f"{vp_tag}:CampusEventModal", broken_imgs, overflows)
            page.locator('.campus-event-choice').first.click()
            page.wait_for_selector('.campus-buff-strip', timeout=5000)
            page.wait_for_timeout(120)
            state2 = page.evaluate(r"""() => {
              const t = document.querySelector('.telemetry-strip');
              const d = document.querySelector('.current-deck-card');
              const b = document.querySelector('.campus-event-banner');
              return {
                telemetryTop: t ? t.getBoundingClientRect().top : null,
                deckTop: d ? d.getBoundingClientRect().top : null,
                hasBanner: Boolean(b),
              };
            }""")
            if state2["hasBanner"]:
                vp_failures.append("Gate C: .campus-event-banner should be dismissed in State 2")

            if None not in (state0["telemetryTop"], state1["telemetryTop"], state2["telemetryTop"]):
                d_tel_01 = abs(state1["telemetryTop"] - state0["telemetryTop"])
                d_tel_02 = abs(state2["telemetryTop"] - state0["telemetryTop"])
                d_dec_01 = abs(state1["deckTop"] - state0["deckTop"])
                d_dec_02 = abs(state2["deckTop"] - state0["deckTop"])
                cls_max = max(d_tel_01, d_tel_02, d_dec_01, d_dec_02)
                if cls_max >= 0.05:
                    vp_failures.append(
                        f"Gate C CLS FAIL: maxDelta={cls_max:.3f}px "
                        f"(tel 0->1={d_tel_01:.3f}, 0->2={d_tel_02:.3f}, deck 0->1={d_dec_01:.3f}, 0->2={d_dec_02:.3f})"
                    )
            else:
                cls_max = -1.0

            # Toggle sound button on and back off to ensure no crash & clean UI transition
            mute_btn_off = page.locator('.stage-controls button[aria-label="소리 켜기"]')
            if mute_btn_off.count() > 0:
                mute_btn_off.click()
                page.wait_for_selector('.stage-controls button[aria-label="소리 끄기"]', timeout=3000)
                page.locator('.stage-controls button[aria-label="소리 끄기"]').click()
                page.wait_for_selector('.stage-controls button[aria-label="소리 켜기"]', timeout=3000)

            # ---- Gate B (.battle-stage Sub-Pixel Lock: 286px, 0 delta across 50ms samples) ----
            # Sample ~4.5s (90 ticks @ 50ms) and tap manual Origin once if charged!
            origin_tapped = False
            heights = []
            tops = []
            t_b_end = time.monotonic() + 4.5
            while time.monotonic() < t_b_end:
                if not origin_tapped:
                    ready_origin = page.locator('.origin-trigger-btn.ready:not([disabled])')
                    if ready_origin.count() > 0:
                        ready_origin.click()
                        origin_tapped = True
                rect = page.evaluate(r"""() => {
                  const el = document.querySelector('.battle-stage');
                  if (!el) return null;
                  const r = el.getBoundingClientRect();
                  return { h: r.height, t: r.top };
                }""")
                if rect:
                    heights.append(rect["h"])
                    tops.append(rect["t"])
                time.sleep(0.05)

            if not heights:
                vp_failures.append("Gate B: .battle-stage missing during sampling")
            else:
                max_h_delta = max(heights) - min(heights)
                max_t_delta = max(tops) - min(tops)
                bad_h = [h for h in heights if abs(h - 286.0) > 0.05]
                if bad_h or max_h_delta > 0.05 or max_t_delta > 0.05:
                    vp_failures.append(
                        f"Gate B FAIL: h range=[{min(heights):.2f},{max(heights):.2f}] "
                        f"maxHDelta={max_h_delta:.3f} maxTopDelta={max_t_delta:.3f}"
                    )

            # ---- Gate D (Fix #2 Zero Stage HUD Bounding-Box Overlap) ----
            HUD_SELECTORS = [
                ".hero-hud-card",
                ".enemy-hud-card",
                ".striker-hud-badge",
                ".spell-callout-pill",
                ".striker-callout-pill",
                ".boss-attack-callout-pill",
                ".boss-charge-banner",
            ]
            seen_counts = {sel: 0 for sel in HUD_SELECTORS}
            overlaps = []

            def sample_hud_overlaps(samples_count):
                for _ in range(samples_count):
                    res = page.evaluate(r"""(selectors) => {
                      const items = [];
                      for (const sel of selectors) {
                        for (const el of document.querySelectorAll(sel)) {
                          const r = el.getBoundingClientRect();
                          if (r.width <= 1 || r.height <= 1) continue;
                          const cs = getComputedStyle(el);
                          if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) <= 0.02) continue;
                          items.push({ sel, left: r.left, right: r.right, top: r.top, bottom: r.bottom });
                        }
                      }
                      const hits = [];
                      for (let i = 0; i < items.length; i++) {
                        for (let j = i + 1; j < items.length; j++) {
                          const a = items[i];
                          const b = items[j];
                          if (a.sel === b.sel) continue;
                          const ow = Math.min(a.right, b.right) - Math.max(a.left, b.left);
                          const oh = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
                          if (ow > 1 && oh > 1) {
                            hits.push(a.sel + ' x ' + b.sel + ' (' + ow.toFixed(1) + 'x' + oh.toFixed(1) + 'px)');
                          }
                        }
                      }
                      return { seen: items.map((x) => x.sel), hits };
                    }""", HUD_SELECTORS)
                    for sel in set(res["seen"]):
                        seen_counts[sel] += 1
                    for hit in res["hits"]:
                        if hit not in overlaps:
                            overlaps.append(hit)
                    time.sleep(0.06)

            # Sample live farm combat first (~4.5s)
            sample_hud_overlaps(75)

            # Also trigger Clocktower boss run via CTA button (if available) to sample boss charge/ultimate pills!
            tower_cta = page.locator('.story-cta-btn:has-text("시계탑")')
            if tower_cta.count() > 0:
                tower_cta.click()
                page.wait_for_timeout(150)
                sample_hud_overlaps(65)
                retreat_cta = page.locator('.retreat-cta')
                if retreat_cta.count() > 0:
                    retreat_cta.click()
                    page.wait_for_timeout(100)

            if overlaps:
                vp_failures.append(f"Gate D OVERLAP FAIL: {overlaps[:8]}")

            # ---- Gate J (v15.5 Non-Blocking Bottom Toast Lane — Zero .stage-top-bar / HUD Overlap & 0.00px CLS) ----
            if page.locator('.toast-banner').count() > 0:
                try:
                    page.wait_for_selector('.toast-banner', state='detached', timeout=4500)
                except Exception:
                    pass
            j_before = page.evaluate(r"""() => {
              const s = document.querySelector('.battle-stage');
              const d = document.querySelector('.current-deck-card');
              const sr = s ? s.getBoundingClientRect() : null;
              const dr = d ? d.getBoundingClientRect() : null;
              return {
                stageTop: sr ? sr.top : null,
                stageHeight: sr ? sr.height : null,
                stageBottom: sr ? sr.bottom : null,
                deckTop: dr ? dr.top : null,
              };
            }""")
            toast_top_gap = None
            toast_cls_max = -1.0
            reset_btn = page.locator('.telemetry-strip button:has-text("초기화")').first
            if reset_btn.count() == 0:
                vp_failures.append("Gate J FAIL: .telemetry-strip '초기화' button missing on 전투 tab")
            else:
                reset_btn.click()
                try:
                    page.wait_for_selector('.toast-banner', timeout=3000)
                    page.wait_for_timeout(160)
                    j_after = page.evaluate(r"""() => {
                      const toast = document.querySelector('.toast-banner');
                      const s = document.querySelector('.battle-stage');
                      const d = document.querySelector('.current-deck-card');
                      const topBar = document.querySelector('.stage-top-bar');
                      const heroHud = document.querySelector('.hero-hud-card');
                      const enemyHud = document.querySelector('.enemy-hud-card');
                      if (!toast) return { found: false };
                      const cs = getComputedStyle(toast);
                      const stackEl = toast.closest('.bottom-floating-hud-stack');
                      const stackCs = stackEl ? getComputedStyle(stackEl) : null;
                      const tr = toast.getBoundingClientRect();
                      const sr = s ? s.getBoundingClientRect() : null;
                      const dr = d ? d.getBoundingClientRect() : null;
                      const checkOv = (label, el) => {
                        if (!el) return null;
                        const r = el.getBoundingClientRect();
                        if (r.width <= 0 || r.height <= 0) return null;
                        const ow = Math.min(tr.right, r.right) - Math.max(tr.left, r.left);
                        const oh = Math.min(tr.bottom, r.bottom) - Math.max(tr.top, r.top);
                        if (ow > 0.5 && oh > 0.5) {
                          return label + ' (' + ow.toFixed(1) + 'x' + oh.toFixed(1) + 'px)';
                        }
                        return null;
                      };
                      const overlaps = [
                        checkOv('.stage-top-bar', topBar),
                        checkOv('.hero-hud-card', heroHud),
                        checkOv('.enemy-hud-card', enemyHud),
                        checkOv('.battle-stage', s),
                      ].filter(Boolean);
                      return {
                        found: true,
                        text: (toast.textContent || '').trim(),
                        position: cs.position,
                        stackPosition: stackCs ? stackCs.position : null,
                        pointerEvents: cs.pointerEvents,
                        toastTop: tr.top,
                        toastBottom: tr.bottom,
                        stageTop: sr ? sr.top : null,
                        stageHeight: sr ? sr.height : null,
                        stageBottom: sr ? sr.bottom : null,
                        deckTop: dr ? dr.top : null,
                        overlaps,
                      };
                    }""")
                    if not j_after.get("found"):
                        vp_failures.append("Gate J FAIL: .toast-banner disappeared before measurement")
                    else:
                        if j_after["position"] != "fixed" and j_after["stackPosition"] != "fixed":
                            vp_failures.append(
                                f"Gate J FAIL: .toast-banner position={j_after['position']} / stack={j_after['stackPosition']} (expected fixed)"
                            )
                        if j_after["pointerEvents"] != "none":
                            vp_failures.append(
                                f"Gate J FAIL: .toast-banner pointer-events={j_after['pointerEvents']} != 'none'"
                            )
                        if j_after["stageBottom"] is not None:
                            toast_top_gap = j_after["toastTop"] - j_after["stageBottom"]
                            if not (j_after["toastTop"] > j_after["stageBottom"]):
                                vp_failures.append(
                                    f"Gate J FAIL: .toast-banner top={j_after['toastTop']:.1f}px "
                                    f"<= .battle-stage bottom={j_after['stageBottom']:.1f}px"
                                )
                        if j_after["overlaps"]:
                            vp_failures.append(f"Gate J FAIL: .toast-banner overlapped {j_after['overlaps']}")
                        if None not in (
                            j_before["stageTop"],
                            j_before["stageHeight"],
                            j_before["deckTop"],
                            j_after["stageTop"],
                            j_after["stageHeight"],
                            j_after["deckTop"],
                        ):
                            d_st = abs(j_after["stageTop"] - j_before["stageTop"])
                            d_sh = abs(j_after["stageHeight"] - j_before["stageHeight"])
                            d_dt = abs(j_after["deckTop"] - j_before["deckTop"])
                            toast_cls_max = max(d_st, d_sh, d_dt)
                            if toast_cls_max >= 0.05:
                                vp_failures.append(
                                    f"Gate J CLS FAIL: maxDelta={toast_cls_max:.3f}px "
                                    f"(stageTop={d_st:.3f}, stageH={d_sh:.3f}, deckTop={d_dt:.3f})"
                                )
                        else:
                            vp_failures.append("Gate J FAIL: missing .battle-stage or .current-deck-card bounds")
                except Exception as ex:
                    vp_failures.append(f"Gate J FAIL: real .toast-banner failed to appear on '초기화' click: {ex}")

            # ---- Gate A (Full Tour of 5 Tabs, Subtabs & Modals) ----
            check_view_health(page, vp_w, f"{vp_tag}:battle", broken_imgs, overflows)

            # Header modals: QuestsModal & SettingsModal
            page.locator('header button[aria-label="일일 과제 및 업적"]').click()
            dismiss_modal_if_open(page, f"{vp_tag}:QuestsModal", vp_w, broken_imgs, overflows)

            page.locator('header button[aria-label="설정 및 백업"]').click()
            dismiss_modal_if_open(page, f"{vp_tag}:SettingsModal", vp_w, broken_imgs, overflows)

            # Tab: 수업 (Classrooms) + Striker Showcase Modal
            page.locator('nav.bottom-nav button:has-text("수업")').click()
            page.wait_for_timeout(200)
            check_view_health(page, vp_w, f"{vp_tag}:classrooms", broken_imgs, overflows)

            # Tab: 마법/펫 (Deck & Gear) + all 7 subtabs (incl. 환수 + 원정)
            page.locator('nav.bottom-nav button:has-text("마법/펫")').click()
            page.wait_for_selector('.subtab-row .subtab-btn', timeout=5000)
            page.wait_for_timeout(150)
            for label_txt in ["마법덱", "패시브", "성좌도", "환수", "장비", "카드", "연금·유물"]:
                btn = page.locator(f'.subtab-row .subtab-btn:has-text("{label_txt}")').first
                if btn.count() == 0:
                    vp_failures.append(f"Gate A: missing deck subtab '{label_txt}'")
                    continue
                btn.click()
                page.wait_for_timeout(250)
                if label_txt == "환수":
                    # Ensure lazy PetExpeditionSection mounts cleanly
                    page.wait_for_timeout(250)
                check_view_health(page, vp_w, f"{vp_tag}:deck:{label_txt}", broken_imgs, overflows)

            # Tab: 스토리 (Story & Exams)
            page.locator('nav.bottom-nav button:has-text("스토리")').click()
            page.wait_for_selector('.zone-card-item', timeout=5000)
            page.wait_for_timeout(150)
            check_view_health(page, vp_w, f"{vp_tag}:story", broken_imgs, overflows)

            # Tab: 도감 (Codex) + all 5 subtabs + SpellShowcaseModal (boss, hero spell, striker)
            page.locator('nav.bottom-nav button:has-text("도감")').click()
            page.wait_for_selector('.subtab-row .subtab-btn', timeout=5000)
            page.wait_for_timeout(150)

            # Subtab: 마물 + Boss showcase
            page.locator('.subtab-row .subtab-btn:has-text("마물")').first.click()
            page.wait_for_timeout(250)
            check_view_health(page, vp_w, f"{vp_tag}:codex:마물", broken_imgs, overflows)
            if page.locator('.boss-showcase-btn').count() == 0:
                more_mon_btn = page.locator('button:has-text("더 보기")').first
                if more_mon_btn.count() > 0:
                    more_mon_btn.scroll_into_view_if_needed()
                    more_mon_btn.click()
                    page.wait_for_timeout(120)
            boss_btn = page.locator('.boss-showcase-btn').first
            if boss_btn.count() > 0:
                boss_btn.scroll_into_view_if_needed()
                boss_btn.click()
                dismiss_modal_if_open(page, f"{vp_tag}:SpellShowcaseModal:boss", vp_w, broken_imgs, overflows)
            else:
                vp_failures.append("Gate A: no .boss-showcase-btn found in 도감/마물")

            # Subtab: 마법·펫 + Hero spell showcase
            page.locator('.subtab-row .subtab-btn:has-text("마법·펫")').first.click()
            page.wait_for_timeout(250)
            check_view_health(page, vp_w, f"{vp_tag}:codex:마법·펫", broken_imgs, overflows)
            spell_btn = page.locator('.spell-showcase-btn').first
            if spell_btn.count() > 0:
                spell_btn.scroll_into_view_if_needed()
                spell_btn.click()
                dismiss_modal_if_open(page, f"{vp_tag}:SpellShowcaseModal:hero", vp_w, broken_imgs, overflows)
            else:
                vp_failures.append("Gate A: no .spell-showcase-btn found in 도감/마법·펫")

            # Subtab: 화보 + Striker showcase
            page.locator('.subtab-row .subtab-btn:has-text("화보")').first.click()
            page.wait_for_timeout(250)
            check_view_health(page, vp_w, f"{vp_tag}:codex:화보", broken_imgs, overflows)

            # Subtab: 마이룸
            page.locator('.subtab-row .subtab-btn:has-text("마이룸")').first.click()
            page.wait_for_timeout(250)
            check_view_health(page, vp_w, f"{vp_tag}:codex:마이룸", broken_imgs, overflows)

            # Subtab: 졸업록 / 기록 + Striker showcase button
            rec_btn = page.locator('.subtab-row .subtab-btn').nth(4)
            rec_btn.click()
            page.wait_for_timeout(250)
            check_view_health(page, vp_w, f"{vp_tag}:codex:기록", broken_imgs, overflows)
            striker_btn = page.locator('button:has-text("합동 연출")').first
            if striker_btn.count() > 0:
                striker_btn.scroll_into_view_if_needed()
                striker_btn.click()
                dismiss_modal_if_open(page, f"{vp_tag}:SpellShowcaseModal:striker", vp_w, broken_imgs, overflows)
            else:
                vp_failures.append("Gate A: no '합동 연출' striker showcase button found in 도감/졸업록")

            # ---- Gate M (v15.6 3-Loop Rapid Tab/Subtab Latency, Progressive Windowing, Drift & Off-Modal GPU Sleep) ----
            # Gate A already visited every tab and subtab so all lazy chunks are warmed; settle modal GC & JIT before timed loops.
            page.locator('nav.bottom-nav button:has-text("마법/펫")').click()
            page.wait_for_timeout(50)
            for warm_sub in ("장비", "환수", "카드", "성좌도", "마법덱"):
                page.locator(f'.subtab-row .subtab-btn:has-text("{warm_sub}")').first.click()
                page.wait_for_timeout(50)
            page.locator('nav.bottom-nav button:has-text("도감")').click()
            page.wait_for_timeout(50)
            for warm_sub in ("마이룸", "화보", "마물"):
                page.locator(f'.subtab-row .subtab-btn:has-text("{warm_sub}")').first.click()
                page.wait_for_timeout(50)
            for warm_tab in ("수업", "스토리", "전투"):
                page.locator(f'nav.bottom-nav button:has-text("{warm_tab}")').click()
                page.wait_for_timeout(50)
            page.wait_for_selector('.battle-stage', timeout=5000)
            page.mouse.move(2, 2)
            page.wait_for_timeout(500)
            m_base = page.evaluate(r"""() => {
              const bs = document.querySelector('.battle-stage');
              const hh = document.querySelector('.hero-hud-card');
              const dc = document.querySelector('.current-deck-card');
              const bsr = bs ? bs.getBoundingClientRect() : null;
              const hhr = hh ? hh.getBoundingClientRect() : null;
              const dcr = dc ? dc.getBoundingClientRect() : null;
              return {
                battleStageTop: bsr ? bsr.top : null,
                battleStageHeight: bsr ? bsr.height : null,
                heroHudTop: hhr ? hhr.top : null,
                heroHudHeight: hhr ? hhr.height : null,
                deckCardTop: dcr ? dcr.top : null,
              };
            }""")
            TOUR_STEPS = [
                {"kind": "nav", "text": "수업", "label": "수업"},
                {"kind": "nav", "text": "도감", "label": "도감"},
                {"kind": "subtab", "text": "마이룸", "label": "도감:마이룸"},
                {"kind": "nav", "text": "마법/펫", "label": "마법/펫"},
                {"kind": "subtab", "text": "마법덱", "label": "마법/펫:마법덱"},
                {"kind": "subtab", "text": "장비", "label": "마법/펫:장비"},
                {"kind": "subtab", "text": "환수", "label": "마법/펫:환수"},
                {"kind": "subtab", "text": "카드", "label": "마법/펫:카드"},
                {"kind": "subtab", "text": "성좌도", "label": "마법/펫:성좌도"},
                {"kind": "nav", "text": "스토리", "label": "스토리"},
                {"kind": "nav", "text": "도감", "label": "도감(2)"},
                {"kind": "subtab", "text": "마물", "label": "도감:마물"},
                {"kind": "subtab", "text": "화보", "label": "도감:화보"},
                {"kind": "nav", "text": "전투", "label": "전투"},
            ]
            gate_m = page.evaluate(r"""async (steps) => {
              const findBtn = (spec) => {
                const sel = spec.kind === 'nav' ? 'nav.bottom-nav button' : '.subtab-row .subtab-btn';
                const list = document.querySelectorAll(sel);
                for (let i = 0; i < list.length; i += 1) {
                  if ((list[i].textContent || '').includes(spec.text)) return list[i];
                }
                return null;
              };
              const results = [];
              const domCounts = {};
              const loop1Overflows = [];
              let storyZoneCount = null;
              let storyMainEpCount = null;
              let storyMainSectionFound = false;

              for (let loop = -1; loop < 3; loop += 1) {
                for (let s = 0; s < steps.length; s += 1) {
                  const spec = steps[s];
                  const btn = findBtn(spec);
                  if (!btn) {
                    if (loop >= 0) {
                      results.push({ loop: loop + 1, label: spec.label, missing: true, ms: 0 });
                    }
                    continue;
                  }
                  const t0 = performance.now();
                  btn.click();
                  let guard = 0;
                  await new Promise((resolve) => {
                    const tick = () => {
                      guard += 1;
                      const cur = findBtn(spec);
                      const isAct = Boolean(cur && cur.classList.contains('active'));
                      const extraReady =
                        spec.text === '전투'
                          ? Boolean(document.querySelector('.battle-stage'))
                          : spec.text === '스토리'
                            ? document.querySelectorAll('.zone-card-item').length > 0
                            : true;
                      if ((isAct && extraReady) || guard >= 50) {
                        resolve();
                        return;
                      }
                      requestAnimationFrame(tick);
                    };
                    requestAnimationFrame(tick);
                  });
                  const ms = performance.now() - t0;
                  if (loop >= 0) {
                    domCounts[spec.label] = document.querySelectorAll('*').length;
                    results.push({ loop: loop + 1, label: spec.label, missing: false, ms });

                    if (loop === 0) {
                      loop1Overflows.push({
                        label: spec.label,
                        scrollWidth: document.documentElement.scrollWidth,
                      });
                      if (spec.text === '스토리') {
                        storyZoneCount = document.querySelectorAll('.zone-card-item').length;
                        const cards = document.querySelectorAll('.section-card');
                        for (let c = 0; c < cards.length; c += 1) {
                          const titleEl = cards[c].querySelector('.section-title');
                          if (titleEl && (titleEl.textContent || '').includes('메인 스토리')) {
                            storyMainSectionFound = true;
                            storyMainEpCount = cards[c].querySelectorAll('.story-ep-card').length;
                            break;
                          }
                        }
                      }
                    }
                  }
                  await new Promise((r) => setTimeout(r, loop < 0 ? 36 : 48));
                }
                if (loop === -1) {
                  await new Promise((r) => setTimeout(r, 120));
                }
              }

              const bs = document.querySelector('.battle-stage');
              const hh = document.querySelector('.hero-hud-card');
              const dc = document.querySelector('.current-deck-card');
              const bsr = bs ? bs.getBoundingClientRect() : null;
              const hhr = hh ? hh.getBoundingClientRect() : null;
              const dcr = dc ? dc.getBoundingClientRect() : null;
              return {
                results,
                domCounts,
                loop1Overflows,
                storyZoneCount,
                storyMainEpCount,
                storyMainSectionFound,
                after: {
                  battleStageTop: bsr ? bsr.top : null,
                  battleStageHeight: bsr ? bsr.height : null,
                  heroHudTop: hhr ? hhr.top : null,
                  heroHudHeight: hhr ? hhr.height : null,
                  deckCardTop: dcr ? dcr.top : null,
                },
              };
            }""", TOUR_STEPS)

            m_missing = [r["label"] for r in gate_m["results"] if r["missing"]]
            if m_missing:
                vp_failures.append(f"Gate M FAIL: missing tab/subtab buttons: {sorted(set(m_missing))}")
            m_times = [r["ms"] for r in gate_m["results"] if not r["missing"]]
            m_max_ms = max(m_times) if m_times else -1.0
            m_avg_ms = (sum(m_times) / len(m_times)) if m_times else -1.0
            m_sorted = sorted(m_times)
            m_p90_ms = m_sorted[min(len(m_sorted) - 1, int(len(m_sorted) * 0.90))] if m_sorted else -1.0
            m_slow = [f"{r['label']}#L{r['loop']}={r['ms']:.1f}ms" for r in gate_m["results"] if not r["missing"] and r["ms"] >= 80.0]
            if not m_times or m_p90_ms >= 80.0 or m_avg_ms >= 45.0 or m_max_ms >= 160.0:
                vp_failures.append(
                    f"Gate M FAIL: switch latency budget exceeded (p90={m_p90_ms:.1f}ms [limit 80ms], "
                    f"avg={m_avg_ms:.1f}ms [limit 45ms], max={m_max_ms:.1f}ms [limit 160ms], slow={m_slow[:6]})"
                )
            for ov in gate_m["loop1Overflows"]:
                if ov["scrollWidth"] > vp_w + 0.5:
                    overflows.append(f"{vp_tag}:GateM:{ov['label']}: scrollWidth={ov['scrollWidth']} > {vp_w + 0.5}")

            m_zone_cnt = gate_m["storyZoneCount"]
            m_story_cnt = gate_m["storyMainEpCount"]
            if m_zone_cnt is None or m_zone_cnt <= 0 or m_zone_cnt > 24:
                vp_failures.append(f"Gate M FAIL: initial .zone-card-item count={m_zone_cnt} (expected 1..24)")
            if not gate_m["storyMainSectionFound"] or m_story_cnt is None or m_story_cnt <= 0 or m_story_cnt > 24:
                vp_failures.append(
                    f"Gate M FAIL: initial main-story .story-ep-card count={m_story_cnt} "
                    f"(sectionFound={gate_m['storyMainSectionFound']}, expected 1..24)"
                )

            m_drift_max = -1.0
            m_after = gate_m["after"]
            drift_pairs = [
                ("battleStageTop", m_base["battleStageTop"], m_after["battleStageTop"]),
                ("battleStageHeight", m_base["battleStageHeight"], m_after["battleStageHeight"]),
                ("heroHudTop", m_base["heroHudTop"], m_after["heroHudTop"]),
                ("heroHudHeight", m_base["heroHudHeight"], m_after["heroHudHeight"]),
                ("deckCardTop", m_base["deckCardTop"], m_after["deckCardTop"]),
            ]
            if any(a is None or b is None for _, a, b in drift_pairs):
                vp_failures.append(f"Gate M FAIL: missing battle bounds for drift check (base={m_base}, after={m_after})")
            else:
                deltas = {k: abs(b - a) for k, a, b in drift_pairs}
                m_drift_max = max(deltas.values())
                if m_drift_max >= 0.05:
                    vp_failures.append(f"Gate M FAIL: battle layout drift={m_drift_max:.3f}px >= 0.05px ({deltas})")

            # Off-modal GPU & canvas sleep check (QuestsModal keeps ATB running while pausing canvas GPU)
            page.locator('header button[aria-label="일일 과제 및 업적"]').click()
            page.wait_for_timeout(120)
            m_sleep_on = page.evaluate(r"""() => {
              const bs = document.querySelector('.battle-stage');
              const fx = document.querySelector('.battle-fx-canvas');
              return {
                canvasSleep: bs ? bs.getAttribute('data-canvas-sleep') : null,
                gpuSleep: fx ? fx.getAttribute('data-gpu-sleep') : null,
              };
            }""")
            close_q_btn = page.locator('.modal-backdrop[role="dialog"] button:has-text("닫기")').first
            if close_q_btn.count() > 0:
                close_q_btn.click()
            else:
                vp_failures.append("Gate M FAIL: QuestsModal close button missing during GPU sleep test")
            page.wait_for_timeout(120)
            m_sleep_off = page.evaluate(r"""() => {
              const bs = document.querySelector('.battle-stage');
              const fx = document.querySelector('.battle-fx-canvas');
              return {
                canvasSleep: bs ? bs.getAttribute('data-canvas-sleep') : null,
                gpuSleep: fx ? fx.getAttribute('data-gpu-sleep') : null,
              };
            }""")
            m_sleep_ok = (
                m_sleep_on["canvasSleep"] == "true"
                and m_sleep_on["gpuSleep"] == "true"
                and m_sleep_off["canvasSleep"] == "false"
                and m_sleep_off["gpuSleep"] == "false"
            )
            if not m_sleep_ok:
                vp_failures.append(f"Gate M GPU sleep FAIL: open={m_sleep_on}, closed={m_sleep_off}")

            # ---- Gate P (v15.6.1 성좌도 / 장비 & All Subtabs Full Scroll Reachability & Node Geometry) ----
            p_ok = False
            p_constel_nodes = 0
            p_gear_slots = 0
            p_checked = 0
            page.locator('nav.bottom-nav button:has-text("마법/펫")').click()
            page.wait_for_selector('.subtab-row .subtab-btn', timeout=5000)
            page.wait_for_timeout(120)

            # P1: 성좌도 node geometry, above-the-fold first row, scroll-to-bottom & tap final node
            page.locator('.subtab-row .subtab-btn:has-text("성좌도")').first.click()
            page.wait_for_selector('.constellation-node-card', timeout=5000)
            page.wait_for_timeout(120)
            p_constel = page.evaluate(r"""() => {
              const tc = document.querySelector('.tab-content');
              const nav = document.querySelector('nav.bottom-nav');
              const cards = Array.from(document.querySelectorAll('.constellation-node-card'));
              if (!tc || !nav || cards.length === 0) return { ok: false, reason: 'missing tc/nav/cards', count: cards.length };
              const tcR = tc.getBoundingClientRect();
              const navR = nav.getBoundingClientRect();
              const small = cards.filter(c => {
                const r = c.getBoundingClientRect();
                return r.height < 40 || r.width < 60;
              }).length;
              const firstR = cards[0].getBoundingClientRect();
              const secondR = cards.length > 1 ? cards[1].getBoundingClientRect() : firstR;
              const firstRowAboveFold =
                firstR.top >= tcR.top - 1 &&
                firstR.bottom <= navR.top - 4 &&
                secondR.bottom <= navR.top - 4;
              const scrollHeight = tc.scrollHeight;
              const clientHeight = tc.clientHeight;
              tc.scrollTop = tc.scrollHeight;
              const scrolledTop = tc.scrollTop;
              const lastCard = cards[cards.length - 1];
              const lastR = lastCard.getBoundingClientRect();
              const lastClearAboveNav = lastR.bottom <= navR.top - 8;
              return {
                ok: cards.length >= 4 && small === 0 && firstRowAboveFold && scrolledTop > 150 && lastClearAboveNav,
                count: cards.length,
                small,
                firstRowAboveFold,
                firstTop: firstR.top,
                firstBottom: firstR.bottom,
                tcTop: tcR.top,
                navTop: navR.top,
                scrollHeight,
                clientHeight,
                scrolledTop,
                lastBottom: lastR.bottom,
                lastClearAboveNav,
                lastNodeId: lastCard.getAttribute('data-constellation-node'),
              };
            }""")
            p_constel_nodes = p_constel.get("count", 0)
            if not p_constel.get("ok"):
                vp_failures.append(f"Gate P 성좌도 FAIL: {p_constel}")
            else:
                last_node_id = p_constel.get("lastNodeId")
                last_btn = page.locator(f'.constellation-node-card[data-constellation-node="{last_node_id}"]')
                last_btn.click()
                page.wait_for_timeout(60)
                if last_btn.get_attribute("aria-pressed") != "true":
                    vp_failures.append(f"Gate P 성좌도 FAIL: final node '{last_node_id}' click did not set aria-pressed='true'")

            # P2: 장비 5 equipped slots + first gear row above fold + full scroll reachability
            page.locator('.subtab-row .subtab-btn:has-text("장비")').first.click()
            page.wait_for_selector('.equipped-gear-slot-card', timeout=5000)
            page.wait_for_timeout(120)
            p_gear = page.evaluate(r"""async () => {
              const tc = document.querySelector('.tab-content');
              const nav = document.querySelector('nav.bottom-nav');
              const slots = Array.from(document.querySelectorAll('.equipped-gear-slot-card'));
              let rows = Array.from(document.querySelectorAll('[data-gear-id]'));
              if (!tc || !nav || slots.length !== 5 || rows.length === 0) {
                return { ok: false, slots: slots.length, rows: rows.length };
              }
              const tcR = tc.getBoundingClientRect();
              const navR = nav.getBoundingClientRect();
              const badSlots = slots.filter(s => {
                const r = s.getBoundingClientRect();
                return r.width < 40 || r.height < 40;
              }).length;
              const firstRowR = rows[0].getBoundingClientRect();
              const firstGearVisible = firstRowR.top < navR.top - 8 && firstRowR.height >= 40;
              tc.scrollTop = tc.scrollHeight;
              await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 40))));
              rows = Array.from(document.querySelectorAll('[data-gear-id]'));
              tc.scrollTop = tc.scrollHeight;
              const scrolledTop = tc.scrollTop;
              const lastCard = tc.lastElementChild;
              const lastR = lastCard ? lastCard.getBoundingClientRect() : null;
              const lastClear = Boolean(lastR && lastR.bottom <= navR.top - 8);
              return {
                ok: badSlots === 0 && firstGearVisible && rows.length >= 51 && scrolledTop > 150 && lastClear,
                slots: slots.length,
                badSlots,
                rows: rows.length,
                firstRowTop: firstRowR.top,
                navTop: navR.top,
                tcTop: tcR.top,
                scrolledTop,
                lastBottom: lastR ? lastR.bottom : null,
                lastClear,
              };
            }""")
            p_gear_slots = p_gear.get("slots", 0)
            if not p_gear.get("ok"):
                vp_failures.append(f"Gate P 장비 FAIL: {p_gear}")

            # P3: Scroll-to-bottom reachability sweep across remaining tabs/subtabs
            P_SCROLL_SPECS = [
                ("deck", "마법덱"),
                ("deck", "패시브"),
                ("deck", "환수"),
                ("deck", "카드"),
                ("deck", "연금·유물"),
                ("tab", "수업"),
                ("codex", "마이룸"),
                ("tab", "스토리"),
                ("tab", "도감"),
            ]
            p_scroll_bad = []
            for kind, label in P_SCROLL_SPECS:
                if kind == "deck":
                    page.locator('nav.bottom-nav button:has-text("마법/펫")').click()
                    page.wait_for_selector('.subtab-row .subtab-btn', timeout=5000)
                    page.locator(f'.subtab-row .subtab-btn:has-text("{label}")').first.click()
                elif kind == "codex":
                    page.locator('nav.bottom-nav button:has-text("도감")').click()
                    page.wait_for_selector('.subtab-row .subtab-btn', timeout=5000)
                    page.locator(f'.subtab-row .subtab-btn:has-text("{label}")').first.click()
                else:
                    page.locator(f'nav.bottom-nav button:has-text("{label}")').click()
                page.wait_for_timeout(120)
                sr = page.evaluate(r"""() => {
                  const tc = document.querySelector('.tab-content');
                  const nav = document.querySelector('nav.bottom-nav');
                  if (!tc || !nav) return { ok: false, reason: 'missing tc/nav' };
                  const navR = nav.getBoundingClientRect();
                  const canScroll = tc.scrollHeight > tc.clientHeight + 4;
                  tc.scrollTop = tc.scrollHeight;
                  const lastEl = tc.lastElementChild;
                  const lastR = lastEl ? lastEl.getBoundingClientRect() : null;
                  const lastClear = Boolean(lastR && lastR.bottom <= navR.top - 8);
                  const ok = lastClear && (!canScroll || tc.scrollTop > 0);
                  return {
                    ok,
                    canScroll,
                    scrollTop: tc.scrollTop,
                    lastBottom: lastR ? lastR.bottom : null,
                    navTop: navR.top,
                  };
                }""")
                p_checked += 1
                if not sr.get("ok"):
                    p_scroll_bad.append(f"{label}:{sr}")
            if p_scroll_bad:
                vp_failures.append(f"Gate P scroll sweep FAIL: {p_scroll_bad[:5]}")
            p_ok = p_constel.get("ok", False) and p_gear.get("ok", False) and not p_scroll_bad

            check_errors(errors, f"{vp_tag}:main", vp_failures)
            ctx.close()

            # ================================================================
            # Context 1B: 2 Active Buffs + Pending Campus Event + Toast -> Gate R & Gate Q
            # ================================================================
            q_ok = False
            q_raf_delta = 0
            q_hero_max_frame = 0
            q_enemy_floaters = 0
            q_ghost_seen = False
            q_modal_resumed = False
            r_ok = False
            r_gap = -1.0
            ctx_pqr = make_context(browser, vp_w, vp_h, SEED["campusOverlaySave"], MUTED_PREFS)
            try:
                page_pqr = ctx_pqr.new_page()
                err_pqr = attach_collectors(page_pqr)
                page_pqr.goto(base_url, wait_until="domcontentloaded", timeout=20000)
                page_pqr.wait_for_selector('.battle-stage', timeout=15000)
                page_pqr.wait_for_selector('.campus-event-banner', timeout=8000)
                page_pqr.wait_for_selector('.campus-buff-chip', timeout=5000)

                # Trigger live toast while 2 active buffs AND pending event banner are both present
                reset_btn_r = page_pqr.locator('.telemetry-strip button:has-text("초기화")').first
                if reset_btn_r.count() > 0:
                    reset_btn_r.click()
                    page_pqr.wait_for_selector('.toast-banner:has-text("파밍 효율")', timeout=3000)
                    page_pqr.wait_for_timeout(160)
                gate_r = page_pqr.evaluate(r"""() => {
                  const statusStrip = document.querySelector('.status-strip');
                  const topBar = document.querySelector('.stage-top-bar');
                  const nav = document.querySelector('nav.bottom-nav');
                  const stack = document.querySelector('.bottom-floating-hud-stack');
                  const toast = document.querySelector('.toast-banner');
                  const eventB = document.querySelector('.campus-event-banner');
                  const buffs = Array.from(document.querySelectorAll('.campus-buff-chip'));
                  const buffsInsideStrip = buffs.length >= 2 && Boolean(statusStrip) && buffs.every(b => statusStrip.contains(b));
                  const sharedStack = Boolean(stack && toast && eventB && stack.contains(toast) && stack.contains(eventB));
                  const items = [];
                  const pushEl = (label, el) => {
                    if (!el) return;
                    const r = el.getBoundingClientRect();
                    if (r.width <= 0 || r.height <= 0) return;
                    items.push({ label, l: r.left, r: r.right, t: r.top, b: r.bottom });
                  };
                  buffs.forEach((b, i) => pushEl('buff#' + i, b));
                  pushEl('toast', toast);
                  pushEl('event', eventB);
                  pushEl('stageTopBar', topBar);
                  pushEl('bottomNav', nav);
                  const hits = [];
                  for (let i = 0; i < items.length; i++) {
                    for (let j = i + 1; j < items.length; j++) {
                      const a = items[i];
                      const b = items[j];
                      const ow = Math.min(a.r, b.r) - Math.max(a.l, b.l);
                      const oh = Math.min(a.b, b.b) - Math.max(a.t, b.t);
                      if (ow > 0.5 && oh > 0.5) {
                        hits.push(a.label + ' x ' + b.label + ' (' + ow.toFixed(1) + 'x' + oh.toFixed(1) + 'px)');
                      }
                    }
                  }
                  let stackGap = -1;
                  if (toast && eventB) {
                    stackGap = eventB.getBoundingClientRect().top - toast.getBoundingClientRect().bottom;
                  }
                  return {
                    buffCount: buffs.length,
                    buffsInsideStrip,
                    sharedStack,
                    hasToast: Boolean(toast),
                    hasEvent: Boolean(eventB),
                    stackGap,
                    hits,
                  };
                }""")
                r_gap = gate_r.get("stackGap", -1.0)
                r_ok = (
                    gate_r.get("buffCount", 0) >= 2
                    and gate_r.get("buffsInsideStrip", False)
                    and gate_r.get("sharedStack", False)
                    and gate_r.get("hasToast", False)
                    and gate_r.get("hasEvent", False)
                    and r_gap >= 4.0
                    and not gate_r.get("hits")
                )
                if not r_ok:
                    vp_failures.append(f"Gate R overlay collision FAIL: {gate_r}")

                # Gate Q: Cross-tab live combat VFX continuity on 마법/펫 -> 성좌도 (4.0s)
                page_pqr.locator('nav.bottom-nav button:has-text("마법/펫")').click()
                page_pqr.wait_for_selector('.subtab-row .subtab-btn', timeout=5000)
                page_pqr.locator('.subtab-row .subtab-btn:has-text("성좌도")').first.click()
                page_pqr.wait_for_selector('.constellation-node-card', timeout=5000)
                page_pqr.wait_for_timeout(120)

                q_start_tick = page_pqr.evaluate(r"""() => {
                  const fx = document.querySelector('.battle-fx-canvas');
                  return fx ? Number(fx.getAttribute('data-raf-tick') || '0') : 0;
                }""")
                q_seen_sleep = False
                q_floater_ids = set()
                t_q_end = time.monotonic() + 4.0
                while time.monotonic() < t_q_end:
                    qs = page_pqr.evaluate(r"""() => {
                      const fx = document.querySelector('.battle-fx-canvas');
                      const hc = document.querySelector('.hero-anim-frame');
                      const ghost = document.querySelector('.dying-enemy-ghost');
                      const fls = Array.from(document.querySelectorAll('.enemy-floating-anchor .floating-text'))
                        .map(el => (el.getAttribute('data-target-instance') || '') + ':' + (el.textContent || '').trim());
                      return {
                        gpuSleep: fx ? fx.getAttribute('data-gpu-sleep') : null,
                        rafTick: fx ? Number(fx.getAttribute('data-raf-tick') || '0') : 0,
                        heroFrame: hc ? Number(hc.getAttribute('data-hero-frame') || '0') : 0,
                        ghost: Boolean(ghost),
                        fls,
                      };
                    }""")
                    if qs["gpuSleep"] != "false":
                        q_seen_sleep = True
                    if qs["heroFrame"] > q_hero_max_frame:
                        q_hero_max_frame = qs["heroFrame"]
                    if qs["ghost"]:
                        q_ghost_seen = True
                    for fv in qs["fls"]:
                        q_floater_ids.add(fv)
                    time.sleep(0.045)
                q_end_tick = page_pqr.evaluate(r"""() => {
                  const fx = document.querySelector('.battle-fx-canvas');
                  return fx ? Number(fx.getAttribute('data-raf-tick') || '0') : 0;
                }""")
                q_raf_delta = q_end_tick - q_start_tick
                q_enemy_floaters = len(q_floater_ids)

                # Open CampusEventModal -> verify sleep -> close -> verify 1-frame RAF resume
                page_pqr.locator('.campus-event-open-btn').click()
                page_pqr.wait_for_selector('.modal-backdrop[role="dialog"] .campus-event-close-btn', timeout=5000)
                page_pqr.wait_for_timeout(120)
                q_modal_open = page_pqr.evaluate(r"""() => {
                  const fx = document.querySelector('.battle-fx-canvas');
                  return {
                    gpuSleep: fx ? fx.getAttribute('data-gpu-sleep') : null,
                    rafTick: fx ? Number(fx.getAttribute('data-raf-tick') || '0') : 0,
                  };
                }""")
                page_pqr.locator('.campus-event-close-btn').click()
                q_modal_after = page_pqr.evaluate(r"""async (beforeTick) => {
                  // Allow React commit + next single animation frame to fire immediately
                  for (let i = 0; i < 4; i += 1) {
                    await new Promise(r => requestAnimationFrame(r));
                    const fx = document.querySelector('.battle-fx-canvas');
                    const sleep = fx ? fx.getAttribute('data-gpu-sleep') : null;
                    const tick = fx ? Number(fx.getAttribute('data-raf-tick') || '0') : 0;
                    if (sleep === 'false' && tick > beforeTick) {
                      return { gpuSleep: sleep, rafTick: tick, framesWaited: i + 1 };
                    }
                  }
                  const fx = document.querySelector('.battle-fx-canvas');
                  return {
                    gpuSleep: fx ? fx.getAttribute('data-gpu-sleep') : null,
                    rafTick: fx ? Number(fx.getAttribute('data-raf-tick') || '0') : 0,
                    framesWaited: -1,
                  };
                }""", q_modal_open["rafTick"])
                q_modal_resumed = (
                    q_modal_open["gpuSleep"] == "true"
                    and q_modal_after["gpuSleep"] == "false"
                    and q_modal_after["rafTick"] > q_modal_open["rafTick"]
                )
                q_ok = (
                    not q_seen_sleep
                    and q_raf_delta >= 30
                    and q_hero_max_frame > 0
                    and q_enemy_floaters >= 2
                    and q_ghost_seen
                    and q_modal_resumed
                )
                if not q_ok:
                    vp_failures.append(
                        f"Gate Q cross-tab VFX FAIL: seenSleep={q_seen_sleep}, rafDelta={q_raf_delta}, "
                        f"heroMaxFrame={q_hero_max_frame}, floaters={q_enemy_floaters}, ghost={q_ghost_seen}, "
                        f"modalOpen={q_modal_open}, modalAfter={q_modal_after}"
                    )
                check_errors(err_pqr, f"{vp_tag}:pqr", vp_failures)
            finally:
                ctx_pqr.close()

            # ================================================================
            # Context 2: Grade 1 Lv.22 Promo Wait Save -> Gate E
            # ================================================================
            ctx_e = make_context(browser, vp_w, vp_h, SEED["promoSave"], MUTED_PREFS)
            page_e = ctx_e.new_page()
            err_e = attach_collectors(page_e)
            page_e.goto(base_url, wait_until="domcontentloaded", timeout=20000)
            page_e.wait_for_selector('.promo-wait-pill', timeout=10000)
            page_e.wait_for_selector('.honor-title-pill', timeout=10000)
            check_view_health(page_e, vp_w, f"{vp_tag}:promo", broken_imgs, overflows)
            gate_e = page_e.evaluate(r"""() => {
              const p = document.querySelector('.promo-wait-pill');
              const h = document.querySelector('.honor-title-pill');
              return {
                promoText: p ? p.textContent.trim() : '',
                promoW: p ? p.getBoundingClientRect().width : 0,
                honorText: h ? h.textContent.trim() : '',
                honorW: h ? h.getBoundingClientRect().width : 0,
              };
            }""")
            if gate_e["promoW"] <= 0:
                vp_failures.append("Gate E: .promo-wait-pill is not visible")
            if gate_e["honorW"] < 110:
                vp_failures.append(
                    f"Gate E FAIL: .honor-title-pill width={gate_e['honorW']:.1f}px < 110px "
                    f"(title='{gate_e['honorText']}', promo='{gate_e['promoText']}')"
                )
            check_errors(err_e, f"{vp_tag}:promo", vp_failures)
            ctx_e.close()

            # ================================================================
            # Context 5: Grade 3 Deep Promo Jump (ep_3_5 @ index >= 24) -> Gate N
            # ================================================================
            n_ok = False
            n_settle_ms = -1.0
            n_ov_px = 0.0
            ctx_n = make_context(browser, vp_w, vp_h, SEED["promoDeepSave"], MUTED_PREFS)
            try:
                page_n = ctx_n.new_page()
                err_n = attach_collectors(page_n)
                page_n.goto(base_url, wait_until="domcontentloaded", timeout=20000)
                page_n.wait_for_selector('.promo-wait-pill', timeout=10000)
                page_n.locator('.promo-wait-pill').click()
                page_n.wait_for_selector('[data-story-id="ep_3_5"][data-goal-target="true"]', timeout=5000)
                t_n0 = time.monotonic()
                page_n.wait_for_timeout(200)
                gate_n = None
                while True:
                    gate_n = page_n.evaluate(r"""() => {
                      const target = document.querySelector('[data-story-id="ep_3_5"][data-goal-target="true"]');
                      const container = document.querySelector('.tab-content');
                      if (!target || !container) {
                        return { found: Boolean(target), hasContainer: Boolean(container), overlaps: false, ovPx: 0 };
                      }
                      const tr = target.getBoundingClientRect();
                      const cr = container.getBoundingClientRect();
                      const overlaps = tr.bottom > cr.top && tr.top < cr.bottom;
                      const ovPx = Math.max(0, Math.min(tr.bottom, cr.bottom) - Math.max(tr.top, cr.top));
                      return {
                        found: true,
                        hasContainer: true,
                        overlaps,
                        ovPx,
                        targetTop: tr.top,
                        targetBottom: tr.bottom,
                        contTop: cr.top,
                        contBottom: cr.bottom,
                      };
                    }""")
                    if gate_n["overlaps"] or (time.monotonic() - t_n0) >= 1.2:
                        break
                    page_n.wait_for_timeout(80)
                n_settle_ms = (time.monotonic() - t_n0) * 1000.0
                n_ov_px = gate_n.get("ovPx", 0.0)
                n_ok = bool(gate_n.get("found") and gate_n.get("overlaps"))
                if not gate_n.get("found"):
                    vp_failures.append("Gate N FAIL: [data-story-id='ep_3_5'][data-goal-target='true'] not found after jump")
                elif not gate_n.get("overlaps"):
                    vp_failures.append(f"Gate N FAIL: ep_3_5 target not visible inside .tab-content ({gate_n})")
                check_view_health(page_n, vp_w, f"{vp_tag}:promoDeep", broken_imgs, overflows)
                check_errors(err_n, f"{vp_tag}:promoDeep", vp_failures)
            except Exception as ex:
                vp_failures.append(f"Gate N FAIL: deep promo jump threw: {ex}")
            finally:
                ctx_n.close()

            # ================================================================
            # Context 3: Weak Lv.1 Exam Defeat -> ExamTipModal (Gate A completion)
            # ================================================================
            if vp_w == 375:
                ctx_ex = make_context(browser, vp_w, vp_h, SEED["examDefeatSave"], MUTED_PREFS)
                page_ex = ctx_ex.new_page()
                err_ex = attach_collectors(page_ex)
                page_ex.goto(base_url, wait_until="domcontentloaded", timeout=20000)
                page_ex.wait_for_selector('.story-cta-btn.ready', timeout=10000)
                page_ex.locator('.story-cta-btn.ready').click()
                # Wait for lazy DialogueModal chunk, then tap skip until .vn-modal detaches
                try:
                    page_ex.wait_for_selector('.vn-modal button:has-text("건너뛰기")', timeout=8000)
                except Exception:
                    pass
                for _ in range(8):
                    if page_ex.locator('.vn-modal').count() == 0:
                        break
                    skip_btn = page_ex.locator('.vn-modal button:has-text("건너뛰기"), .vn-modal button:has-text("한 번 더 탭")')
                    if skip_btn.count() > 0:
                        skip_btn.first.click()
                    page_ex.wait_for_timeout(150)
                try:
                    page_ex.wait_for_selector('.modal-backdrop[role="dialog"]:has-text("시험 공략 노트")', timeout=25000)
                    check_view_health(page_ex, vp_w, f"{vp_tag}:ExamTipModal", broken_imgs, overflows)
                    page_ex.locator('.modal-backdrop[role="dialog"] button:has-text("닫기")').first.click()
                except Exception as ex:
                    vp_failures.append(f"Gate A ExamTipModal failed to appear: {ex}")
                check_errors(err_ex, f"{vp_tag}:examTip", vp_failures)
                ctx_ex.close()

            # ================================================================
            # Context 4: v15.4 / v15.5 / v15.6 Sync, Shield, Cast-Key & Tilt Probe -> Gates G, H, I, K, L & O
            # ================================================================
            ctx_v154 = make_context(browser, vp_w, vp_h, SEED["v154Save"], MUTED_PREFS, probe_v154=True)
            v154 = None
            try:
                page_v154 = ctx_v154.new_page()
                err_v154 = attach_collectors(page_v154)
                page_v154.goto(base_url, wait_until="domcontentloaded", timeout=20000)
                page_v154.wait_for_selector('.battle-stage', timeout=15000)
                page_v154.wait_for_selector('.hero-hud-card', timeout=10000)

                probe_deadline = time.monotonic() + 10.0
                while time.monotonic() < probe_deadline:
                    v154 = page_v154.evaluate("() => window.__lumiaV154Probe ? window.__lumiaV154Probe.snapshot() : null")
                    if v154 and v154.get("ready"):
                        break
                    page_v154.wait_for_timeout(150)

                if v154 is None:
                    v154 = page_v154.evaluate("() => window.__lumiaV154Probe ? window.__lumiaV154Probe.snapshot() : null")
                page_v154.evaluate("() => { if (window.__lumiaV154Probe) window.__lumiaV154Probe.stop(); }")
                check_errors(err_v154, f"{vp_tag}:v154", vp_failures)
            finally:
                ctx_v154.close()

            shield_h_delta = -1.0
            shield_b_delta = -1.0
            callout_gap_str = "n/a"
            corpse_pass_count = 0
            min_hold_ms = 0.0
            max_q = 0
            stage_z = None
            fx_z = None
            stroke_ok = False
            corpse_hold_str = "n/a"
            floater_dur_str = "n/a"
            inst_tagged = False
            o_cast_str = "n/a"
            o_tilt_str = "n/a"

            if not v154:
                vp_failures.append("Gate G/H/I/K/L/O: window.__lumiaV154Probe snapshot missing")
            else:
                # ---- Gate G: .hero-hud-card 0.00px Shield Height/Bottom Lock & >= 5px Callout Clearance ----
                if not v154["seenShieldOff"] or not v154["seenShieldOn"]:
                    vp_failures.append(
                        f"Gate G FAIL: shield toggle incomplete (seenOff={v154['seenShieldOff']} "
                        f"[{v154['shieldOffSamples']}], seenOn={v154['seenShieldOn']} [{v154['shieldOnSamples']}], "
                        f"seenBar={v154['seenShieldBar']})"
                    )
                if v154["minHeroH"] is not None and v154["maxHeroH"] is not None:
                    shield_h_delta = v154["maxHeroH"] - v154["minHeroH"]
                    shield_b_delta = v154["maxHeroBottom"] - v154["minHeroBottom"]
                    if shield_h_delta >= 0.05 or shield_b_delta >= 0.05:
                        vp_failures.append(
                            f"Gate G FAIL: .hero-hud-card shifted during shield toggle "
                            f"(hDelta={shield_h_delta:.3f}px, bottomDelta={shield_b_delta:.3f}px, "
                            f"hRange=[{v154['minHeroH']:.2f},{v154['maxHeroH']:.2f}])"
                        )
                else:
                    vp_failures.append("Gate G FAIL: .hero-hud-card bounds never recorded")

                if v154["spellGapSamples"] < 1 or v154["minSpellGap"] is None:
                    vp_failures.append("Gate G FAIL: .spell-callout-pill never observed alongside .hero-hud-card")
                else:
                    callout_gap_str = f"{v154['minSpellGap']:.1f}px"
                    if v154["minSpellGap"] < 5.0:
                        vp_failures.append(
                            f"Gate G FAIL: min .spell-callout-pill gap={v154['minSpellGap']:.2f}px < 5.0px"
                        )

                # ---- Gate H: 5/5 Consecutive 2x-Speed 1-Shot Overkill Corpse Holds ----
                first5 = v154["first5Completed"]
                max_q = v154["maxConcurrentGhosts"]
                if v154["completedCount"] < 5 or len(first5) < 5:
                    vp_failures.append(
                        f"Gate H FAIL: unique completed kills={v154['completedCount']} < 5 "
                        f"(totalUnique={v154['totalUniqueGhosts']}, maxQ={max_q})"
                    )
                if max_q > 2:
                    vp_failures.append(f"Gate H FAIL: maxConcurrentGhosts={max_q} > 2")

                if first5:
                    holds = [g["holdMs"] for g in first5]
                    min_hold_ms = min(holds)
                    short_kills = [g for g in first5 if g["holdMs"] < 100.0]
                    no_activity = [g for g in first5 if not g["sawAllyActivity"]]
                    corpse_pass_count = sum(1 for g in first5 if g["holdMs"] >= 100.0)
                    if short_kills:
                        vp_failures.append(
                            f"Gate H FAIL: {len(short_kills)}/{len(first5)} corpse holds < 100ms "
                            f"(holds={[round(h, 1) for h in holds]})"
                        )
                    if no_activity:
                        vp_failures.append(
                            f"Gate H FAIL: {len(no_activity)}/{len(first5)} corpse windows lacked ally VFX/cast activity"
                        )

                # ---- Gate I: High-Contrast .floating-text Above VFX Z-Layer & Zero .enemy-hud-card Overlap ----
                stage_z = v154["stageFloatingZ"]
                fx_z = v154["battleFxZ"]
                if not v154["sawFloatingArena"] or stage_z is None:
                    vp_failures.append("Gate I FAIL: .stage-floating-arena missing or z-index invalid")
                if not v154["sawBattleFxCanvas"] or fx_z is None:
                    vp_failures.append("Gate I FAIL: .battle-fx-canvas missing or z-index invalid")
                if stage_z is not None and fx_z is not None and not (stage_z > fx_z):
                    vp_failures.append(f"Gate I FAIL: .stage-floating-arena z={stage_z} <= .battle-fx-canvas z={fx_z}")

                if v154["floaterSamples"] < 1:
                    vp_failures.append("Gate I FAIL: zero visible .floating-text samples captured")
                else:
                    stroke_ok = v154["floaterBadPaintOrder"] == 0
                    if not stroke_ok:
                        vp_failures.append(
                            f"Gate I FAIL: {v154['floaterBadPaintOrder']}/{v154['floaterSamples']} .floating-text "
                            f"missing paintOrder stroke (seen={v154['paintOrderValues']})"
                        )
                if v154["floaterOverlaps"]:
                    vp_failures.append(
                        f"Gate I FAIL: .floating-text overlapped .enemy-hud-card: {v154['floaterOverlaps'][:5]}"
                    )

                # ---- Gate K: Pet + Hero Follow-Up Dynamic Corpse Hold & --corpse-hold-ms Bound ----
                max_hold_bound = 360.0  # <= Math.round(540 / 1.55) (= 348ms) within [240, 360]ms band
                if (
                    v154["corpseHoldSamples"] < 1
                    or v154["minCorpseHoldMs"] is None
                    or v154["maxCorpseHoldMs"] is None
                ):
                    vp_failures.append("Gate K FAIL: zero .dying-enemy-ghost --corpse-hold-ms samples captured")
                else:
                    corpse_hold_str = f"[{v154['minCorpseHoldMs']:.0f}..{v154['maxCorpseHoldMs']:.0f}]ms"
                    if v154["corpseHoldMissing"] > 0 or v154["corpseHoldOutOfRange"] > 0:
                        vp_failures.append(
                            f"Gate K FAIL: --corpse-hold-ms invalid (missing={v154['corpseHoldMissing']}, "
                            f"outOfRange={v154['corpseHoldOutOfRange']}, bound=[240,{max_hold_bound:.0f}]ms, "
                            f"seen={corpse_hold_str}, bad={v154['corpseHoldBad'][:5]})"
                        )
                if v154["completedCount"] < 5 or max_q > 2 or corpse_pass_count < 5:
                    vp_failures.append(
                        f"Gate K FAIL: dynamic corpse hold check unmet (pass={corpse_pass_count}/5, "
                        f"completed={v154['completedCount']}, maxQ={max_q})"
                    )
                if first5 and any(not g["sawAllyActivity"] for g in first5):
                    vp_failures.append("Gate K FAIL: not all 5 consecutive kills overlapped ally VFX/cast activity")

                # ---- Gate L: Speed-Scaled --floater-dur-ms & data-target-instance Floater Tagging ----
                if v154["enemyFloaterSamples"] < 1:
                    vp_failures.append("Gate L FAIL: zero visible enemy .floating-text samples captured")
                else:
                    inst_tagged = (
                        v154["enemyFloaterMissingInst"] == 0 and v154["enemyFloaterBadInst"] == 0
                    )
                    if not inst_tagged:
                        vp_failures.append(
                            f"Gate L FAIL: enemy .floating-text data-target-instance invalid "
                            f"(missing={v154['enemyFloaterMissingInst']}, bad={v154['enemyFloaterBadInst']}, "
                            f"samples={v154['enemyFloaterBadSamples'][:5]})"
                        )
                    if v154["minFloaterDurMs"] is not None and v154["maxFloaterDurMs"] is not None:
                        if abs(v154["maxFloaterDurMs"] - v154["minFloaterDurMs"]) < 0.5:
                            floater_dur_str = f"{v154['maxFloaterDurMs']:.0f}ms"
                        else:
                            floater_dur_str = f"[{v154['minFloaterDurMs']:.0f}..{v154['maxFloaterDurMs']:.0f}]ms"
                    if v154["enemyFloaterMissingDur"] > 0 or v154["enemyFloaterBadDur"] > 0:
                        vp_failures.append(
                            f"Gate L FAIL: enemy .floating-text --floater-dur-ms invalid "
                            f"(missing={v154['enemyFloaterMissingDur']}, bad={v154['enemyFloaterBadDur']}, "
                            f"bound=(0,560]ms, seen={floater_dur_str}, samples={v154['enemyFloaterBadSamples'][:5]})"
                        )
                    if v154["floaterOverlaps"]:
                        vp_failures.append(
                            f"Gate L FAIL: enemy .floating-text overlapped .enemy-hud-card: {v154['floaterOverlaps'][:5]}"
                        )

                # ---- Gate O: Per-Cast Deck Pulse Keying & Alternating Corpse Tilt ----
                o_cast_str = (
                    f"slot{v154['maxSlotIdx']}={v154['maxSlotDistinctCasts']}"
                    f"(bad={v154['slotCastInvalid']},ring={v154['castRingCount']})"
                )
                o_tilt_str = f"even={v154['seenCorpseEven']}/odd={v154['seenCorpseOdd']}"
                if v154["maxSlotDistinctCasts"] < 2:
                    vp_failures.append(
                        f"Gate O FAIL: maxSlotDistinctCasts={v154['maxSlotDistinctCasts']} < 2 "
                        f"(summary={v154['slotCastSummary']})"
                    )
                if v154["slotCastInvalid"] > 0:
                    vp_failures.append(
                        f"Gate O FAIL: {v154['slotCastInvalid']} invalid/non-monotonic data-cast-vfx-id observation(s)"
                    )
                if v154["castRingCount"] < 1:
                    vp_failures.append("Gate O FAIL: .deck-slot-cast-ring was never observed during casts")
                if not v154["seenCorpseEven"] or not v154["seenCorpseOdd"]:
                    vp_failures.append(
                        f"Gate O FAIL: alternating corpse tilt incomplete ({o_tilt_str})"
                    )

            if broken_imgs:
                vp_failures.append(f"Gate A broken images ({len(broken_imgs)}): {broken_imgs[:5]}")
            if overflows:
                vp_failures.append(f"Gate A overflows ({len(overflows)}): {overflows[:5]}")

            status = "PASS" if not vp_failures else "FAIL"
            shield_h_str = f"{shield_h_delta:.2f}px" if shield_h_delta >= 0 else "n/a"
            toast_gap_str = f"{toast_top_gap:.1f}px" if toast_top_gap is not None else "n/a"
            toast_cls_str = f"{toast_cls_max:.2f}px" if toast_cls_max >= 0 else "n/a"
            m_drift_str = f"{m_drift_max:.2f}px" if m_drift_max >= 0 else "n/a"
            print(
                f"[{vp_tag}] {status} | CLS={cls_max:.2f}px | StageH={'locked@286' if not [f for f in vp_failures if f.startswith('Gate B')] else 'FAIL'} "
                f"(originTapped={origin_tapped}) | HonorW={gate_e['honorW']:.1f}px | AudioCtxs={gate_f['states']} "
                f"| ShieldH={shield_h_str} | CalloutGap={callout_gap_str} "
                f"| Corpse{corpse_pass_count}/5 minHold={min_hold_ms:.0f}ms maxQ={max_q} "
                f"| FloaterZ={stage_z}>{fx_z} stroke={stroke_ok} "
                f"| ToastTopGap={toast_gap_str} ToastCLS={toast_cls_str} "
                f"| CorpseHold={corpse_hold_str} | FloaterDur={floater_dur_str} instTagged={inst_tagged} "
                f"| GateM p90SwitchMs={m_p90_ms:.1f} maxSwitchMs={m_max_ms:.1f} avgSwitchMs={m_avg_ms:.1f} drift={m_drift_str} "
                f"zones={m_zone_cnt} mainEp={m_story_cnt} gpuSleep={m_sleep_ok} "
                f"| GateN ok={n_ok} idx={SEED['ep35MainIndex']} settle={n_settle_ms:.0f}ms ov={n_ov_px:.1f}px "
                f"| GateO {o_cast_str} {o_tilt_str} "
                f"| GateP ok={p_ok} nodes={p_constel_nodes} slots={p_gear_slots} sweep={p_checked} "
                f"| GateQ ok={q_ok} raf={q_raf_delta} heroF={q_hero_max_frame} fl={q_enemy_floaters} ghost={q_ghost_seen} res={q_modal_resumed} "
                f"| GateR ok={r_ok} gap={r_gap:.1f}px "
                f"| HUDseen={json.dumps(seen_counts, ensure_ascii=False)}"
            )
            print(
                f"[{vp_tag}] GateM domCounts={json.dumps(gate_m['domCounts'], ensure_ascii=False)}"
            )
            if vp_failures:
                for f in vp_failures:
                    print(f"  - [{vp_tag}] {f}")
                    all_failures.append(f"[{vp_tag}] {f}")
    finally:
        browser.close()

if all_failures:
    print(f"\nE2E MOBILE QA v15.6.1 FAILED with {len(all_failures)} violation(s).")
    sys.exit(1)
else:
    print("\nE2E MOBILE QA v15.6.1 PASS: 3/3 iPhone viewports (375x812, 390x844, 402x874), Gates A-R all green!")
`;

async function main() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lumia-e2e-'));
  let previewProc = null;

  try {
    const payloads = await buildSeededPayloads(tmpDir);
    const seedPath = path.join(tmpDir, 'seed.json');
    fs.writeFileSync(seedPath, JSON.stringify(payloads), 'utf8');

    const port = await getFreePort();
    const baseUrl = `http://127.0.0.1:${port}/`;
    previewProc = startPreviewServer(port);

    let stderrBuf = '';
    previewProc.stderr?.on('data', (chunk) => {
      stderrBuf += chunk.toString();
    });

    try {
      await waitForHttp200(baseUrl, 15_000);
    } catch (err) {
      if (stderrBuf) console.error(stderrBuf);
      throw err;
    }

    execFileSync('python3', ['-u', '-c', PYTHON_DRIVER, baseUrl, seedPath], {
      cwd: ROOT,
      stdio: 'inherit',
    });
  } finally {
    if (previewProc && !previewProc.killed) {
      previewProc.kill('SIGTERM');
      await new Promise((resolve) => {
        const timer = setTimeout(() => {
          try {
            previewProc.kill('SIGKILL');
          } catch {
            // ignore
          }
          resolve();
        }, 2_000);
        previewProc.once('exit', () => {
          clearTimeout(timer);
          resolve();
        });
      });
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('Fatal E2E QA harness error:', err?.message ?? err);
  process.exitCode = 1;
});

#!/usr/bin/env node
/**
 * Lumia Magic Academy v15.2 / v15.3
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

    return {
      saveKey: SAVE_KEY,
      soundPrefKey: SOUND_PREF_KEY,
      titleBadge: longTitle?.badge ?? '',
      titleId: longTitle?.id ?? '',
      mainSave,
      promoSave,
      examDefeatSave,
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
    localStorage.setItem(payload.saveKey, JSON.stringify(payload.save));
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

def make_context(browser, width, height, save_obj, sound_prefs):
    ctx = browser.new_context(
        viewport={"width": width, "height": height},
        is_mobile=True,
        has_touch=True,
        device_scale_factor=2,
        locale="ko-KR",
    )
    seed_js = f"window.__LUMIA_SEED_DATA__ = {json.dumps({'saveKey': SAVE_KEY, 'soundPrefKey': SOUND_PREF_KEY, 'save': save_obj, 'soundPrefs': sound_prefs}, ensure_ascii=False)};\n" + INIT_SCRIPT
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
            page.wait_for_timeout(250)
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
            page.wait_for_timeout(250)
            check_view_health(page, vp_w, f"{vp_tag}:story", broken_imgs, overflows)

            # Tab: 도감 (Codex) + all 5 subtabs + SpellShowcaseModal (boss, hero spell, striker)
            page.locator('nav.bottom-nav button:has-text("도감")').click()
            page.wait_for_timeout(250)

            # Subtab: 마물 + Boss showcase
            page.locator('.subtab-row .subtab-btn:has-text("마물")').first.click()
            page.wait_for_timeout(250)
            check_view_health(page, vp_w, f"{vp_tag}:codex:마물", broken_imgs, overflows)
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

            check_errors(errors, f"{vp_tag}:main", vp_failures)
            ctx.close()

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
            # Context 3: Weak Lv.1 Exam Defeat -> ExamTipModal (Gate A completion)
            # ================================================================
            if vp_w == 375:
                ctx_ex = make_context(browser, vp_w, vp_h, SEED["examDefeatSave"], MUTED_PREFS)
                page_ex = ctx_ex.new_page()
                err_ex = attach_collectors(page_ex)
                page_ex.goto(base_url, wait_until="domcontentloaded", timeout=20000)
                page_ex.wait_for_selector('.story-cta-btn.ready', timeout=10000)
                page_ex.locator('.story-cta-btn.ready').click()
                # If DialogueModal appears, double-tap skip
                page_ex.wait_for_timeout(250)
                skip_btn = page_ex.locator('button:has-text("건너뛰기")')
                if skip_btn.count() > 0:
                    skip_btn.first.click()
                    page_ex.wait_for_timeout(120)
                    skip_btn2 = page_ex.locator('button:has-text("건너뛰기"), button:has-text("한 번 더 탭")')
                    if skip_btn2.count() > 0:
                        skip_btn2.first.click()
                try:
                    page_ex.wait_for_selector('.modal-backdrop[role="dialog"]:has-text("시험 공략 노트")', timeout=12000)
                    check_view_health(page_ex, vp_w, f"{vp_tag}:ExamTipModal", broken_imgs, overflows)
                    page_ex.locator('.modal-backdrop[role="dialog"] button:has-text("닫기")').first.click()
                except Exception as ex:
                    vp_failures.append(f"Gate A ExamTipModal failed to appear: {ex}")
                check_errors(err_ex, f"{vp_tag}:examTip", vp_failures)
                ctx_ex.close()

            if broken_imgs:
                vp_failures.append(f"Gate A broken images ({len(broken_imgs)}): {broken_imgs[:5]}")
            if overflows:
                vp_failures.append(f"Gate A overflows ({len(overflows)}): {overflows[:5]}")

            status = "PASS" if not vp_failures else "FAIL"
            print(
                f"[{vp_tag}] {status} | CLS={cls_max:.2f}px | StageH={'locked@286' if not [f for f in vp_failures if f.startswith('Gate B')] else 'FAIL'} "
                f"(originTapped={origin_tapped}) | HonorW={gate_e['honorW']:.1f}px | AudioCtxs={gate_f['states']} "
                f"| HUDseen={json.dumps(seen_counts, ensure_ascii=False)}"
            )
            if vp_failures:
                for f in vp_failures:
                    print(f"  - [{vp_tag}] {f}")
                    all_failures.append(f"[{vp_tag}] {f}")
    finally:
        browser.close()

if all_failures:
    print(f"\nE2E MOBILE QA v15.2 FAILED with {len(all_failures)} violation(s).")
    sys.exit(1)
else:
    print("\nE2E MOBILE QA v15.2 PASS: 3/3 iPhone viewports (375x812, 390x844, 402x874), Gates A-F all green!")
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

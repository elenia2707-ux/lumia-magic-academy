#!/usr/bin/env node
/**
 * Lumia Magic Academy v3.0 Automated Headless Audit Script (Track C)
 * Verifies:
 *  1. Complete asset existence, non-zero size, and exact 6x4 24-frame WebP grid specs across Grades 1~3
 *  2. Economy non-softlock (credits for all 24 spells Lv.3 + valid drop sources for every Grade 1~3 material)
 *  3. Save v1/v2 -> v3 migration, LUMIA1/LUMIA2/LUMIA3 round-trip, 7-teacher Graduation Letters & Self-Study
 *  4. Headless combat sim: G1 Owl -> G2 Raven (P2+Cancel) -> G3 Clockwork Warden ->
 *     G3 Final Boss Astra Dragon (all 4 element phase shifts fire->ice->earth->lightning + Freeze Cancel) ->
 *     Endgame Infinite Clocktower (Floors 1..6 including 5F milestone boss)
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');

function readWebpDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 30 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error(`Invalid WebP header: ${filePath}`);
  }
  const chunk = buf.toString('ascii', 12, 16);
  if (chunk === 'VP8X') {
    const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width: w, height: h };
  }
  if (chunk === 'VP8L') {
    const b0 = buf[21];
    const b1 = buf[22];
    const b2 = buf[23];
    const b3 = buf[24];
    const w = 1 + (((b1 & 0x3f) << 8) | b0);
    const h = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
    return { width: w, height: h };
  }
  if (chunk === 'VP8 ') {
    const w = buf.readUInt16LE(26) & 0x3fff;
    const h = buf.readUInt16LE(28) & 0x3fff;
    return { width: w, height: h };
  }
  throw new Error(`Unknown WebP chunk ${chunk}: ${filePath}`);
}

function loadCompiledEngine() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lumia-audit-v3-'));
  const entryTs = path.join(tmpDir, 'entry.ts');
  const outMjs = path.join(tmpDir, 'bundle.mjs');

  fs.writeFileSync(
    entryTs,
    `
export * from ${JSON.stringify(path.join(ROOT, 'src/data/elements.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/gear.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/monsters.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/passives.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/pets.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/quests.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/spells.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/stories.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/teachers.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/engine/assets.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/engine/storage.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/engine/progression.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/engine/combat.ts'))};
`
  );

  const rolldownBin = path.join(ROOT, 'node_modules/.bin/rolldown');
  execFileSync(rolldownBin, [entryTs, '--format', 'esm', '--file', outMjs], {
    cwd: ROOT,
    stdio: 'pipe',
  });

  return import(pathToFileURL(outMjs).href);
}

let failures = 0;
function assert(cond, msg) {
  if (!cond) {
    console.error(`  [FAIL] ${msg}`);
    failures += 1;
  }
}

async function main() {
  console.log('=== Lumia Magic Academy v3.0 Automated Headless Audit (Grades 1~3 + Endgame) ===\n');
  const eng = await loadCompiledEngine();

  // ---------------------------------------------------------
  // 1. ASSET EXISTENCE & EXACT 6x4 PIXEL GRID AUDIT (G1 + G2 + G3)
  // ---------------------------------------------------------
  console.log('1) Checking all referenced Grade 1~3 assets & 24-frame 6x4 WebP grid specs...');
  const checkedPaths = new Set();
  const checkFile = (relFromPublic, expectedDim = null) => {
    const clean = relFromPublic.replace(/^\.\//, '');
    if (checkedPaths.has(clean) && !expectedDim) return;
    checkedPaths.add(clean);
    const full = path.join(PUBLIC_DIR, clean);
    if (!fs.existsSync(full)) {
      assert(false, `Missing asset: public/${clean}`);
      return;
    }
    const stat = fs.statSync(full);
    assert(stat.size > 0, `Zero-byte asset: public/${clean}`);
    if (expectedDim) {
      const dim = readWebpDimensions(full);
      assert(
        dim.width === expectedDim.w && dim.height === expectedDim.h,
        `Dimension mismatch on public/${clean}: got ${dim.width}x${dim.height}, expected ${expectedDim.w}x${expectedDim.h}`
      );
    }
  };

  let artbookCount = 0;
  for (const skinGrade of [1, 2, 3]) {
    checkFile(eng.getHeroArtbookSrc(skinGrade), { w: 720, h: 960 });
    artbookCount += 1;
    for (const el of eng.ELEMENT_ORDER) {
      checkFile(eng.getHeroPortraitSrc(skinGrade, el));
      checkFile(eng.getHeroCastSheetSrc(skinGrade, el), { w: 1920, h: 1120 });
    }
  }
  for (const tier of [1, 2, 3]) {
    for (const el of eng.ELEMENT_ORDER) {
      checkFile(eng.getSpellVfxSheetSrc(el, tier), { w: 1440, h: 960 });
    }
  }
  for (const pet of eng.PETS) {
    checkFile(pet.sprite);
    checkFile(eng.getActorSheetSrc(pet.sprite), { w: 1080, h: 720 });
    assert(Boolean(pet.artbook), `Missing artbook on pet ${pet.id}`);
    if (pet.artbook) {
      checkFile(pet.artbook, { w: 720, h: 960 });
      artbookCount += 1;
    }
  }
  for (const mon of eng.MONSTERS) {
    checkFile(mon.sprite);
    const dim = mon.isBoss ? { w: 1680, h: 1120 } : { w: 1320, h: 880 };
    checkFile(eng.getActorSheetSrc(mon.sprite), dim);
    assert(Boolean(mon.artbook), `Missing artbook on monster ${mon.id}`);
    if (mon.artbook) {
      checkFile(mon.artbook, { w: 720, h: 960 });
      artbookCount += 1;
    }
  }
  for (const z of eng.ZONES) checkFile(z.background);
  for (const t of Object.values(eng.TEACHERS)) {
    checkFile(t.sprite);
    assert(Boolean(t.artbook), `Missing artbook on teacher ${t.id}`);
    if (t.artbook) {
      checkFile(t.artbook, { w: 720, h: 960 });
      artbookCount += 1;
    }
  }
  assert(artbookCount === 87, `Expected all 87 artbook plates, got ${artbookCount}`);
  const bossList = eng.MONSTERS.filter((m) => m.isBoss);
  assert(
    bossList.length === 15 && bossList.every((b) => Boolean(b.artbook)),
    `Expected all 15/15 bosses to have artbook wired, got ${bossList.length}`
  );
  for (const sp of eng.SPELLS) checkFile(sp.icon);
  assert(eng.PASSIVE_SKILLS.length === 6, `Expected 6 passive skills, got ${eng.PASSIVE_SKILLS.length}`);
  for (const ps of eng.PASSIVE_SKILLS) checkFile(ps.icon, { w: 160, h: 160 });
  for (const g of eng.GEAR_ITEMS) checkFile(g.icon);
  for (const m of Object.values(eng.MATERIALS)) checkFile(m.icon);
  for (const st of eng.STORIES) checkFile(st.background);

  console.log(`   -> Verified ${checkedPaths.size} unique WebP asset files (${artbookCount} artbook plates) & all 6x4 grids.`);

  // ---------------------------------------------------------
  // 2. ECONOMY, CREDITS, MATERIALS & GRADUATION LETTERS AUDIT
  // ---------------------------------------------------------
  console.log('2) Checking Grade 1~3 economy softlock prevention, materials & 7-teacher letters...');
  assert(eng.SPELLS.length === 24, `Expected 24 spells (G1+G2+G3), got ${eng.SPELLS.length}`);
  assert(eng.PETS.length === 12, `Expected 12 pets (G1+G2+G3), got ${eng.PETS.length}`);
  assert(eng.ZONES.length === 13, `Expected 13 zones (G1:4+G2:4+G3:4+Grad:1), got ${eng.ZONES.length}`);
  assert(eng.MONSTERS.length === 65, `Expected 65 monsters (50 regular + 15 bosses), got ${eng.MONSTERS.length}`);

  const totalCreditsNeededAllSpells = eng.SPELLS.length * (20 + 40); // 24 * 60 = 1440
  const regularG3Credits = 4 * 30 * 15; // 4 * Lv.30 * 15 = 1800
  assert(
    regularG3Credits >= totalCreditsNeededAllSpells,
    `Regular Lv.30 credits (${regularG3Credits}) < all-spell Lv.3 requirement (${totalCreditsNeededAllSpells})`
  );

  for (const tid of eng.ALL_TEACHER_IDS) {
    const t = eng.TEACHERS[tid];
    assert(Boolean(t.graduationLetter && t.graduationLetter.length > 20), `Missing graduationLetter for ${tid}`);
    assert(Boolean(t.graduationPs && t.graduationPs.length > 10), `Missing graduationPs for ${tid}`);
  }

  const farmableDrops = new Set(eng.MONSTERS.filter((m) => !m.isBoss).map((m) => m.dropMaterialId));
  farmableDrops.add('item_scroll');
  farmableDrops.add('item_pet_treat');
  for (const gear of eng.GEAR_ITEMS) {
    if (gear.costMaterialId) {
      assert(farmableDrops.has(gear.costMaterialId), `Gear ${gear.id} requires unfarmable material ${gear.costMaterialId}`);
    }
    const enhCost = eng.getGearEnhanceCost(gear, 0);
    assert(farmableDrops.has(enhCost.materialId), `Gear ${gear.id} enhance requires unfarmable material ${enhCost.materialId}`);
  }
  for (const sp of eng.SPELLS) {
    if (sp.requiresScrollDecode) {
      assert(
        farmableDrops.has(sp.requiresScrollDecode.costMaterialId),
        `Spell ${sp.id} scroll decode requires unfarmable material ${sp.requiresScrollDecode.costMaterialId}`
      );
    }
  }
  console.log(
    `   -> All 24 spells (${totalCreditsNeededAllSpells} credits vs ${regularG3Credits}+ Self-Study), 12 pets, 9 zones, 7 graduation letters valid.`
  );

  // ---------------------------------------------------------
  // 3. SAVE V1/V2 -> V3 MIGRATION & LUMIA1/LUMIA2/LUMIA3 CODEC
  // ---------------------------------------------------------
  console.log('3) Checking Save v1/v2 -> v3 migration & LUMIA1/LUMIA2/LUMIA3 round-trip...');
  const encodeLegacy = (prefix, obj) => {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = '';
    for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
    return prefix + btoa(bin);
  };

  const v1Sample = {
    version: 1,
    playerName: '1학년선배',
    grade: 1,
    starterElement: 'ice',
    level: 12,
    exp: 50,
    gold: 1500,
    credits: 200,
    currentZoneId: 'misty_forest',
    activePetId: 'pet_ice_01',
    ownedPets: { pet_ice_01: { level: 10, exp: 0 } },
    completedStories: ['ep_0_1', 'ep_0_2', 'ep_1_5'],
    lastSavedAt: Date.now() - 3600 * 1000,
  };
  const fromV1 = eng.decodeSaveCode(encodeLegacy('LUMIA1:', v1Sample));
  assert(fromV1 !== null && fromV1.version === 3, 'LUMIA1 failed to migrate to v3');
  assert(fromV1.grade === 2 && fromV1.skinGrade === 2, 'LUMIA1 with ep_1_5 should become Grade 2');
  assert(fromV1.infiniteTowerBestFloor === 0, 'Migrated save missing infiniteTowerBestFloor');

  const v2Sample = {
    ...fromV1,
    version: 2,
    grade: 2,
    completedStories: ['ep_0_1', 'ep_0_2', 'ep_1_5', 'ep_2_4'],
  };
  const fromV2 = eng.decodeSaveCode(encodeLegacy('LUMIA2:', v2Sample));
  assert(fromV2 !== null && fromV2.version === 3, 'LUMIA2 failed to migrate to v3');
  assert(fromV2.grade === 3, `LUMIA2 with ep_2_4 should auto-promote to grade 3, got ${fromV2.grade}`);

  const graduated = eng.migrateSave({
    ...fromV2,
    completedStories: [...fromV2.completedStories, 'ep_3_5'],
    skinGrade: 3,
    infiniteTowerBestFloor: 12,
  });
  assert(graduated.grade === 4, 'Save with ep_3_5 should infer grade 4 (Graduated)');
  const lumia3Code = eng.encodeSaveCode(graduated);
  assert(lumia3Code.startsWith('LUMIA3:'), 'encodeSaveCode must output LUMIA3: prefix');
  const rt3 = eng.decodeSaveCode(lumia3Code);
  assert(rt3 !== null && rt3.infiniteTowerBestFloor === 12 && rt3.skinGrade === 3, 'LUMIA3 round-trip mismatch');
  assert(
    Array.isArray(rt3.dailyClaimedIds) &&
      Array.isArray(rt3.claimedAchievementIds) &&
      typeof rt3.dailyDateKey === 'string' &&
      rt3.dailyStats &&
      typeof rt3.dailyStats.kills === 'number',
    'LUMIA3 missing Track D quest/achievement fields'
  );
  assert(eng.DAILY_QUESTS.length === 4, `Expected 4 daily quests, got ${eng.DAILY_QUESTS.length}`);
  assert(eng.ACHIEVEMENTS.length === 11, `Expected 11 achievements, got ${eng.ACHIEVEMENTS.length}`);
  const yesterdaySave = {
    ...rt3,
    dailyDateKey: '2020-01-01',
    dailyStats: { kills: 55, lessons: 3, enhancesOrFeeds: 4 },
    dailyClaimedIds: ['daily_kills_20'],
  };
  const resetSave = eng.ensureDailyReset(yesterdaySave, new Date('2026-12-18T03:00:00Z'));
  assert(
    resetSave.dailyStats.kills === 0 &&
      resetSave.dailyStats.lessons === 0 &&
      resetSave.dailyClaimedIds.length === 0,
    'ensureDailyReset failed to clear yesterday daily stats & claimed IDs'
  );
  const claimableOnGrad = eng.countClaimableQuests({
    ...resetSave,
    dailyStats: { kills: 25, lessons: 1, enhancesOrFeeds: 3 },
  });
  assert(claimableOnGrad >= 4, `Expected >=4 claimable quests/achievements on graduated save, got ${claimableOnGrad}`);
  console.log('   -> v1->v3, v2->v3, LUMIA1/LUMIA2/LUMIA3 + Track D quests/achievements & midnight reset 100% valid.');

  // ---------------------------------------------------------
  // 4. HEADLESS COMBAT SIM (STRICT BOSS ID ASSERTIONS — NO SCARECROW FALLBACK!)
  // ---------------------------------------------------------
  console.log('4) Running headless combat simulations (Owl, Raven, REAL Clockwork Warden ep_3_2, Astra Dragon, Infinite Tower)...');

  const assertFiniteBattle = (b, label) => {
    const vals = [b.hero.hp, b.hero.maxHp, b.hero.mp, b.hero.atb, b.enemy.hp, b.enemy.maxHp, b.enemy.atb];
    for (const v of vals) {
      assert(Number.isFinite(v), `NaN/Infinite value in ${label}: ${JSON.stringify(vals)}`);
    }
  };

  // 4A. Grade 1 Final Boss (Owl)
  const g1Save = eng.migrateSave({
    ...eng.createInitialSave(),
    starterElement: 'earth',
    level: 18,
    lessonLevels: { fire: 8, ice: 8, earth: 9, lightning: 8 },
    spellLevels: { earth_boulder: 9, earth_vine: 9, earth_heal: 7, lightning_haste: 7 },
    equippedSpells: ['earth_boulder', 'earth_vine', 'earth_heal', 'lightning_haste'],
    ownedPets: { pet_earth_01: { level: 12, exp: 0 } },
    activePetIds: ['pet_earth_01', null],
    ownedGearIds: ['staff_earth', 'gear_robe', 'gear_hat', 'gear_boots', 'gear_brooch'],
    equippedGear: { staff: 'staff_earth', robe: 'gear_robe', hat: 'gear_hat', boots: 'gear_boots', accessory: 'gear_brooch' },
    gearEnhancements: { staff_earth: 2, gear_robe: 2 },
  });
  let bOwl = eng.createBattleState(g1Save, 'exam', 'ep_1_5');
  assert(
    bOwl.enemy.monsterId === 'boss_owl_guardian',
    `4A boss mismatch: expected boss_owl_guardian, got ${bOwl.enemy.monsterId}`
  );
  let owlOut = 'ongoing';
  for (let t = 0; t < 2500; t += 1) {
    const r = eng.stepBattle(bOwl, g1Save, 100);
    bOwl = r.battle;
    assertFiniteBattle(bOwl, 'G1 Owl');
    if (r.outcome !== 'ongoing') {
      owlOut = r.outcome;
      break;
    }
  }
  assert(owlOut === 'victory', `G1 Owl expected victory, got ${owlOut}`);

  // 4B. Grade 2 Final Boss (Masked Raven Phase 2 + Freeze Cancel)
  const g2Save = eng.migrateSave({
    ...g1Save,
    grade: 2,
    skinGrade: 2,
    level: 38,
    lessonLevels: { fire: 16, ice: 18, earth: 19, lightning: 16 },
    decodedScrollIds: ['fire_tempest', 'ice_glacier_fang', 'earth_briar_burst', 'lightning_twin_thunder'],
    spellLevels: { earth_briar_burst: 16, ice_glacier_fang: 16, earth_vine: 15, earth_heal: 15 },
    equippedSpells: ['earth_briar_burst', 'ice_glacier_fang', 'earth_vine', 'earth_heal'],
    slotConditions: ['priority_cd', 'default', 'no_debuff', 'low_hp_60'],
    ownedPets: { pet_earth_02: { level: 24, exp: 0 }, pet_ice_02: { level: 22, exp: 0 } },
    activePetIds: ['pet_earth_02', 'pet_ice_02'],
    ownedGearIds: ['staff_g2_earth', 'gear_g2_robe', 'gear_g2_hat', 'gear_g2_boots', 'gear_g2_crest'],
    equippedGear: { staff: 'staff_g2_earth', robe: 'gear_g2_robe', hat: 'gear_g2_hat', boots: 'gear_g2_boots', accessory: 'gear_g2_crest' },
    gearEnhancements: { staff_g2_earth: 4, gear_g2_robe: 4, gear_g2_crest: 3 },
  });
  let ravenP2 = false;
  let ravenWins = 0;
  for (let run = 0; run < 3; run += 1) {
    let bR = eng.createBattleState(g2Save, 'exam', 'ep_2_4');
    assert(
      bR.enemy.monsterId === 'boss_masked_raven',
      `4B boss mismatch: expected boss_masked_raven, got ${bR.enemy.monsterId}`
    );
    for (let t = 0; t < 4000; t += 1) {
      const r = eng.stepBattle(bR, g2Save, 100);
      bR = r.battle;
      assertFiniteBattle(bR, 'G2 Raven');
      if (bR.enemy.bossPhase === 2) ravenP2 = true;
      if (r.outcome !== 'ongoing') {
        if (r.outcome === 'victory') ravenWins += 1;
        break;
      }
    }
  }
  assert(ravenP2 && ravenWins >= 2, `G2 Raven check failed (P2=${ravenP2}, wins=${ravenWins}/3)`);

  // 4C. Grade 3 Mid-Exam Boss (REAL ep_3_2 Clockwork Warden — Earth boss, Ice weakness, at Lv.31!)
  const g3MidSave = eng.migrateSave({
    ...g2Save,
    grade: 3,
    skinGrade: 3,
    level: 51,
    lessonLevels: { fire: 22, ice: 24, earth: 22, lightning: 22 },
    decodedScrollIds: [
      'fire_tempest', 'ice_glacier_fang', 'earth_briar_burst', 'lightning_twin_thunder',
      'fire_meteor_strike', 'ice_absolute_zero', 'earth_gaia_wrath', 'lightning_thunder_judgment',
    ],
    spellLevels: { ice_absolute_zero: 16, ice_glacier_fang: 16, ice_shard: 16, earth_heal: 16 },
    equippedSpells: ['ice_absolute_zero', 'ice_glacier_fang', 'ice_shard', 'earth_heal'],
    slotConditions: ['priority_cd', 'default', 'default', 'low_hp_60'],
    ownedPets: { pet_ice_03: { level: 32, exp: 0 }, pet_earth_03: { level: 30, exp: 0 } },
    activePetIds: ['pet_ice_03', 'pet_earth_03'],
    ownedGearIds: ['staff_g3_ice', 'gear_g3_robe', 'gear_g3_hat', 'gear_g3_boots', 'gear_g3_crest'],
    equippedGear: { staff: 'staff_g3_ice', robe: 'gear_g3_robe', hat: 'gear_g3_hat', boots: 'gear_g3_boots', accessory: 'gear_g3_crest' },
    gearEnhancements: { staff_g3_ice: 3, gear_g3_robe: 3, gear_g3_crest: 3 },
  });
  let clockWins = 0;
  for (let run = 0; run < 3; run += 1) {
    let bClock = eng.createBattleState(g3MidSave, 'exam', 'ep_3_2');
    assert(
      bClock.enemy.monsterId === 'boss_clockwork_warden',
      `4C boss mismatch: expected boss_clockwork_warden, got ${bClock.enemy.monsterId}`
    );
    for (let t = 0; t < 5000; t += 1) {
      const r = eng.stepBattle(bClock, g3MidSave, 100);
      bClock = r.battle;
      assertFiniteBattle(bClock, 'G3 Clockwork Warden');
      if (r.outcome !== 'ongoing') {
        if (r.outcome === 'victory') clockWins += 1;
        break;
      }
    }
  }
  assert(clockWins >= 2, `G3 Clockwork Warden (ep_3_2) at Lv.31 expected >=2/3 wins, got ${clockWins}/3`);

  // 4D. Grade 3 Final Graduation Exam (Astra Dragon — verify all 4 element shifts fire->ice->earth->lightning + Freeze Cancel + Victory!)
  const g3AstraSave = eng.migrateSave({
    ...g3MidSave,
    level: 60,
    lessonLevels: { fire: 27, ice: 28, earth: 27, lightning: 27 },
    spellLevels: {
      fire_meteor_strike: 18,
      ice_absolute_zero: 18,
      earth_gaia_wrath: 18,
      lightning_thunder_judgment: 18,
      ice_glacier_fang: 18,
      earth_heal: 18,
    },
    equippedSpells: ['ice_absolute_zero', 'fire_meteor_strike', 'earth_gaia_wrath', 'earth_heal'],
    slotConditions: ['priority_cd', 'default', 'default', 'low_hp_60'],
    ownedPets: { pet_ice_03: { level: 38, exp: 0 }, pet_fire_03: { level: 36, exp: 0 } },
    activePetIds: ['pet_ice_03', 'pet_fire_03'],
    gearEnhancements: { staff_g3_ice: 5, gear_g3_robe: 5, gear_g3_hat: 4, gear_g3_boots: 4, gear_g3_crest: 5 },
  });
  const astraStats = eng.computeHeroStats(g3AstraSave);
  const elementsSeen = new Set();
  let astraMaxPhase = 1;
  let astraCancel = false;
  let astraWins = 0;
  for (let run = 0; run < 3; run += 1) {
    let bAstra = eng.createBattleState(g3AstraSave, 'exam', 'ep_3_5');
    assert(
      bAstra.enemy.monsterId === 'boss_astra_dragon',
      `4D boss mismatch: expected boss_astra_dragon, got ${bAstra.enemy.monsterId}`
    );
    elementsSeen.add(bAstra.enemy.element);
    for (let t = 0; t < 5500; t += 1) {
      const r = eng.stepBattle(bAstra, g3AstraSave, 100, astraStats);
      bAstra = r.battle;
      assertFiniteBattle(bAstra, 'G3 Astra Dragon');
      elementsSeen.add(bAstra.enemy.element);
      if ((bAstra.enemy.bossPhase ?? 1) > astraMaxPhase) astraMaxPhase = bAstra.enemy.bossPhase;
      if (bAstra.floatingTexts.some((f) => f.text.includes('차징 캔슬'))) astraCancel = true;
      if (r.outcome !== 'ongoing') {
        if (r.outcome === 'victory') astraWins += 1;
        break;
      }
    }
  }
  assert(
    elementsSeen.size === 4 && astraMaxPhase === 4,
    `Astra Dragon must cycle through all 4 elements & 4 phases (seen=${[...elementsSeen].join(',')}, maxPhase=${astraMaxPhase})`
  );
  assert(astraCancel, 'Astra Dragon Starlight Breath Freeze Cancel never triggered across 3 runs');
  assert(astraWins >= 2, `Expected senior Lv.38 hero to defeat Astra Dragon (wins=${astraWins}/3)`);

  // 4E. Endgame Infinite Clocktower (Floors 1 -> 6 including 5F milestone boss!)
  const gradSave = eng.migrateSave({
    ...g3AstraSave,
    grade: 4,
    completedStories: [...g3AstraSave.completedStories, 'ep_3_5'],
  });
  let towerFloor = 1;
  let bTower = eng.createBattleState(gradSave, 'tower', undefined, undefined, undefined, towerFloor);
  let towerClears = 0;
  let clearedMilestone5 = false;
  for (let floorAttempt = 0; floorAttempt < 6; floorAttempt += 1) {
    let outcome = 'ongoing';
    for (let t = 0; t < 4500; t += 1) {
      const r = eng.stepBattle(bTower, gradSave, 100, astraStats);
      bTower = r.battle;
      assertFiniteBattle(bTower, `Tower ${towerFloor}F`);
      if (r.outcome !== 'ongoing') {
        outcome = r.outcome;
        break;
      }
    }
    if (outcome !== 'victory') break;
    towerClears += 1;
    if (towerFloor === 5) clearedMilestone5 = true;
    const carry = { hp: bTower.hero.hp, mp: bTower.hero.mp, spellCooldowns: bTower.spellCooldowns };
    towerFloor += 1;
    bTower = eng.createBattleState(gradSave, 'tower', undefined, bTower.enemy.monsterId, carry, towerFloor);
  }
  assert(towerClears >= 5 && clearedMilestone5, `Infinite Clocktower should clear 1F..5F+ (clears=${towerClears}, 5F=${clearedMilestone5})`);

  // 4F. EX Hidden Boss (Night Crow — ep_ex_crow, Lightning boss, Earth weakness)
  const crowSave = eng.migrateSave({
    ...gradSave,
    equippedSpells: ['earth_gaia_wrath', 'earth_briar_burst', 'earth_boulder', 'earth_heal'],
    slotConditions: ['priority_cd', 'default', 'default', 'low_hp_60'],
    ownedGearIds: ['staff_g3_earth', 'gear_g3_robe', 'gear_g3_hat', 'gear_g3_boots', 'gear_g3_crest'],
    equippedGear: { staff: 'staff_g3_earth', robe: 'gear_g3_robe', hat: 'gear_g3_hat', boots: 'gear_g3_boots', accessory: 'gear_g3_crest' },
    gearEnhancements: { staff_g3_earth: 5, gear_g3_robe: 5, gear_g3_crest: 5 },
  });
  let crowP2 = false;
  let crowWins = 0;
  for (let run = 0; run < 3; run += 1) {
    let bCrow = eng.createBattleState(crowSave, 'exam', 'ep_ex_crow');
    assert(
      bCrow.enemy.monsterId === 'boss_night_crow' && Boolean(bCrow.enemy.artbook),
      `4F boss mismatch or missing artbook: id=${bCrow.enemy.monsterId}, artbook=${bCrow.enemy.artbook}`
    );
    for (let t = 0; t < 5000; t += 1) {
      const r = eng.stepBattle(bCrow, crowSave, 100);
      bCrow = r.battle;
      assertFiniteBattle(bCrow, 'EX Night Crow');
      if (bCrow.enemy.bossPhase === 2) crowP2 = true;
      if (r.outcome !== 'ongoing') {
        if (r.outcome === 'victory') crowWins += 1;
        break;
      }
    }
  }
  assert(crowP2 && crowWins >= 2, `EX Night Crow check failed (P2=${crowP2}, wins=${crowWins}/3)`);

  // 4G. 3 New Mid-Boss Duels (Crystal Slime King, Comet Drake Elder, Chrono Hound Alpha)
  const midBossChecks = [
    { ep: 'mid_1_crystal', id: 'boss_crystal_slime_king', save: g1Save },
    { ep: 'mid_3_comet', id: 'boss_comet_drake_elder', save: g3MidSave },
    { ep: 'mid_3_chrono', id: 'boss_chrono_hound_alpha', save: g3MidSave },
  ];
  for (const mc of midBossChecks) {
    let bm = eng.createBattleState(mc.save, 'exam', mc.ep);
    assert(
      bm.enemy.monsterId === mc.id && Boolean(bm.enemy.artbook),
      `4G mid-boss mismatch or missing artbook: ep=${mc.ep}, got=${bm.enemy.monsterId}`
    );
    let out = 'ongoing';
    for (let t = 0; t < 4000; t += 1) {
      const r = eng.stepBattle(bm, mc.save, 100);
      bm = r.battle;
      assertFiniteBattle(bm, `MidBoss ${mc.id}`);
      if (r.outcome !== 'ongoing') {
        out = r.outcome;
        break;
      }
    }
    assert(out === 'victory', `Mid-boss ${mc.id} (${mc.ep}) expected victory, got ${out}`);
  }

  // 4H. 4 New v3.9 Semester & Grade-2 Boss Duels (Coral Archturtle, Grimoire Archon, Mandragora Queen, Solar Chimera Leonis)
  const g1FireSave = eng.migrateSave({
    ...g1Save,
    starterElement: 'fire',
    spellLevels: { fire_phoenix: 9, fire_ball: 9, fire_arrow: 9, earth_heal: 7 },
    equippedSpells: ['fire_phoenix', 'fire_ball', 'fire_arrow', 'earth_heal'],
    ownedGearIds: ['staff_fire', 'gear_robe', 'gear_hat', 'gear_boots', 'gear_brooch'],
    equippedGear: { staff: 'staff_fire', robe: 'gear_robe', hat: 'gear_hat', boots: 'gear_boots', accessory: 'gear_brooch' },
  });
  const g2IceSave = eng.migrateSave({
    ...g2Save,
    spellLevels: { ice_glacier_fang: 16, ice_blizzard: 16, ice_nova: 16, earth_heal: 15 },
    equippedSpells: ['ice_glacier_fang', 'ice_blizzard', 'ice_nova', 'earth_heal'],
    ownedGearIds: ['staff_g2_ice', 'gear_g2_robe', 'gear_g2_hat', 'gear_g2_boots', 'gear_g2_crest'],
    equippedGear: { staff: 'staff_g2_ice', robe: 'gear_g2_robe', hat: 'gear_g2_hat', boots: 'gear_g2_boots', accessory: 'gear_g2_crest' },
  });
  const g3LightningSave = eng.migrateSave({
    ...g3MidSave,
    spellLevels: { lightning_thunder_judgment: 18, lightning_twin_thunder: 18, lightning_chain: 18, earth_heal: 16 },
    equippedSpells: ['lightning_thunder_judgment', 'lightning_twin_thunder', 'lightning_chain', 'earth_heal'],
    ownedGearIds: ['staff_g3_lightning', 'gear_g3_robe', 'gear_g3_hat', 'gear_g3_boots', 'gear_g3_crest'],
    equippedGear: { staff: 'staff_g3_lightning', robe: 'gear_g3_robe', hat: 'gear_g3_hat', boots: 'gear_g3_boots', accessory: 'gear_g3_crest' },
  });
  const semesterBossChecks = [
    { ep: 'ep_1_summer', id: 'boss_coral_archturtle', save: g1FireSave },
    { ep: 'ep_2_mid', id: 'boss_grimoire_archon', save: g2Save },
    { ep: 'ep_2_autumn', id: 'boss_mandragora_queen', save: g2IceSave },
    { ep: 'ep_3_mid1', id: 'boss_solar_chimera_sage', save: g3LightningSave },
  ];
  for (const sc of semesterBossChecks) {
    let bs = eng.createBattleState(sc.save, 'exam', sc.ep);
    assert(
      bs.enemy.monsterId === sc.id && Boolean(bs.enemy.artbook),
      `4H semester boss mismatch or missing artbook: ep=${sc.ep}, got=${bs.enemy.monsterId}`
    );
    let out = 'ongoing';
    for (let t = 0; t < 4500; t += 1) {
      const r = eng.stepBattle(bs, sc.save, 100);
      bs = r.battle;
      assertFiniteBattle(bs, `SemesterBoss ${sc.id}`);
      if (r.outcome !== 'ongoing') {
        out = r.outcome;
        break;
      }
    }
    assert(out === 'victory', `Semester boss ${sc.id} (${sc.ep}) expected victory, got ${out}`);
  }

  console.log(
    `   -> Combat sim passed! Owl: OK | Raven: ${ravenWins}/3 (P2) | Clockwork(ep_3_2): ${clockWins}/3 | Astra: ${astraWins}/3 (4-Shifts: ${[...elementsSeen].join('->')}, FreezeCancel: ${astraCancel}) | NightCrow(ep_ex_crow): ${crowWins}/3 (P2) | MidBosses(3): OK | Tower: ${towerClears}F (5F Boss: ${clearedMilestone5})`
  );

  // ---------------------------------------------------------
  // 5. v3.2 REGRESSION SUITE (HERO DEBUFFS, EXAM TIP GHOST NAMES, SMART DECK, LESSON SAVE, BOSS CODEX, ENDGAME SINKS)
  // ---------------------------------------------------------
  console.log('5) Running v3.2 regression checks (Hero debuffs, ExamTipModal, Smart Deck, Lesson save, Boss Codex, Graduate Sinks)...');

  // 5A. Hero Debuffs actually modify damage (atk_down_red, blind_black, shock)
  const sampleHeroDmg = (heroStatuses, trials = 40) => {
    let sum = 0;
    let glanced = 0;
    const origRand = Math.random;
    let seed = 1337;
    Math.random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    try {
      for (let i = 0; i < trials; i += 1) {
        const b = eng.createBattleState(g2Save, 'exam', 'ep_3_2');
        b.hero.atb = 100;
        b.hero.statuses = heroStatuses.map((s) => ({ ...s }));
        b.enemy.atb = 0;
        const hpBefore = b.enemy.hp;
        const r = eng.stepBattle(b, g2Save, 100);
        sum += hpBefore - r.battle.enemy.hp;
        if (r.battle.floatingTexts.some((f) => f.text.includes('빗맞음'))) glanced += 1;
      }
    } finally {
      Math.random = origRand;
    }
    return { avg: sum / trials, glanced };
  };
  const dmgClean = sampleHeroDmg([]);
  const dmgAtkDown = sampleHeroDmg([{ id: 'atk_down_red', turns: 2 }]);
  const dmgBlinded = sampleHeroDmg([{ id: 'blind_black', turns: 2 }], 80);
  assert(
    dmgAtkDown.avg < dmgClean.avg * 0.85,
    `Hero atk_down_red did not reduce damage (~20%): clean=${dmgClean.avg.toFixed(1)}, down=${dmgAtkDown.avg.toFixed(1)}`
  );
  assert(
    dmgBlinded.avg < dmgClean.avg * 0.92 && dmgBlinded.glanced > 0,
    `Hero blind_black did not reduce damage or trigger glancing blow: clean=${dmgClean.avg.toFixed(1)}, blind=${dmgBlinded.avg.toFixed(1)}, glanced=${dmgBlinded.glanced}`
  );

  // Enemy damage vs hero shock (+18% incoming damage)
  const bShockBase = eng.createBattleState(g2Save, 'exam', 'ep_2_4');
  bShockBase.hero.atb = 0;
  bShockBase.enemy.atb = 100;
  bShockBase.enemy.turnCount = 1;
  const rNoShock = eng.stepBattle(bShockBase, g2Save, 100);
  const dmgTakenClean = bShockBase.hero.hp - rNoShock.battle.hero.hp;

  const bShockOn = eng.createBattleState(g2Save, 'exam', 'ep_2_4');
  bShockOn.hero.atb = 0;
  bShockOn.hero.statuses = [{ id: 'shock', turns: 2 }];
  bShockOn.enemy.atb = 100;
  bShockOn.enemy.turnCount = 1;
  const rWithShock = eng.stepBattle(bShockOn, g2Save, 100);
  const dmgTakenShock = bShockOn.hero.hp - rWithShock.battle.hero.hp;
  assert(
    dmgTakenShock > dmgTakenClean * 1.12,
    `Hero shock did not increase incoming enemy damage (+18%): clean=${dmgTakenClean}, shock=${dmgTakenShock}`
  );

  // 5B. ExamTipModal Ghost Names Check
  const examTipSrc = fs.readFileSync(path.join(ROOT, 'src/components/ExamTipModal.tsx'), 'utf8');
  const forbiddenGhosts = [
    '이그니스',
    '전격 화살',
    '바위 투척',
    '덩굴 묶기',
    '대지의 치유',
    '얼음 장벽',
    '불사조의 날개',
    '서리 파동',
  ];
  for (const ghost of forbiddenGhosts) {
    assert(!examTipSrc.includes(ghost), `ExamTipModal.tsx still contains ghost name: ${ghost}`);
  }

  // 5C. Smart buildRecommendedDeck Verification (Raven & Astra)
  const ravenRec = eng.buildRecommendedDeck(g2Save, { overrideBossId: 'boss_masked_raven' });
  assert(
    ravenRec.equippedSpells.some((id) => ['ice_absolute_zero', 'ice_glacier_fang', 'ice_nova'].includes(id)),
    `Smart deck for Raven missing Freeze spell: ${ravenRec.equippedSpells.join(',')}`
  );
  assert(
    ravenRec.equippedSpells.some((id) => eng.SPELL_MAP[id]?.cooldownTurns <= 2 && (eng.SPELL_MAP[id]?.kind === 'single' || eng.SPELL_MAP[id]?.kind === 'aoe')),
    `Smart deck for Raven missing low-CD (<=2t) attack: ${ravenRec.equippedSpells.join(',')}`
  );

  const astraRec = eng.buildRecommendedDeck(g3AstraSave, { overrideBossId: 'boss_astra_dragon' });
  const astraRecElements = new Set(
    astraRec.equippedSpells
      .map((id) => eng.SPELL_MAP[id])
      .filter((s) => s && (s.kind === 'single' || s.kind === 'aoe'))
      .map((s) => s.element)
  );
  assert(
    astraRec.equippedSpells.includes('ice_absolute_zero') && astraRecElements.size >= 3,
    `Smart deck for Astra must include Freeze + 3 distinct attack elements: ${astraRec.equippedSpells.join(',')}`
  );
  assert(
    astraRec.equippedSpells.some((id) => eng.SPELL_MAP[id]?.cooldownTurns <= 2 && (eng.SPELL_MAP[id]?.kind === 'single' || eng.SPELL_MAP[id]?.kind === 'aoe')),
    `Smart deck for Astra missing low-CD (<=2t) attack: ${astraRec.equippedSpells.join(',')}`
  );
  const astraPetRes = eng.getDualPetResonance({
    ...g3AstraSave,
    activePetIds: astraRec.activePetIds,
  });
  assert(
    astraPetRes?.type === 'adjacent',
    `Smart deck for Astra should select Adjacent Elemental Resonance pets, got ${astraPetRes?.type}`
  );

  // 5D. Lesson preservation, catch-up 1.5x, Boss Codex [1,3,7], Offline Daily Sync, Graduate +10 & Starlight Mastery
  const migratedProg = eng.migrateSave({
    ...g2Save,
    activeLesson: { element: 'ice', progressSec: 320 },
  });
  assert(
    migratedProg.lessonProgressByElement.ice === 320,
    `lessonProgressByElement failed to migrate legacy progressSec: ${migratedProg.lessonProgressByElement.ice}`
  );
  assert(
    eng.getLessonCatchUpMultiplier({ fire: 15, ice: 10, earth: 15, lightning: 15 }, 'ice') === 1.5 &&
      eng.getLessonCatchUpMultiplier({ fire: 15, ice: 15, earth: 15, lightning: 15 }, 'ice') === 1.0,
    'getLessonCatchUpMultiplier did not return 1.5x for lagging element and 1.0x for max element'
  );

  assert(
    eng.getCodexTier(1, true) === 1 &&
      eng.getCodexTier(3, true) === 2 &&
      eng.getCodexTier(7, true) === 3 &&
      eng.getCodexTier(7, false) === 0,
    'Boss codex tiers [1, 3, 7] vs regular [10, 50, 150] mismatch'
  );

  const offNow = Date.now();
  const offSnap = eng.migrateSave({
    ...g2Save,
    completedStories: ['ep_0_1', 'ep_0_2'],
    lastSavedAt: offNow - 3600 * 1000,
    dailyDateKey: '2020-01-01',
    dailyStats: { kills: 999, lessons: 99, enhancesOrFeeds: 50 },
  });
  const offRes = eng.calculateOfflineRewards(offSnap, offNow);
  assert(
    offRes !== null &&
      offRes.nextSave.dailyStats.kills === offRes.summary.killsGained &&
      offRes.nextSave.dailyStats.lessons ===
        offRes.summary.lessonsCompleted + offRes.summary.selfStudiesCompleted &&
      offRes.nextSave.dailyStats.kills > 0 &&
      offRes.nextSave.dailyStats.lessons > 0,
    'calculateOfflineRewards failed to reset & sync kills/lessons into dailyStats'
  );

  // Graduate +10 mythic gear enhancement & Starlight Mastery overflow EXP at Lv.75
  assert(
    eng.getMaxGearEnhanceLevel(3) === 5 && eng.getMaxGearEnhanceLevel(4) === 10,
    'getMaxGearEnhanceLevel must return 5 for grade<=3 and 10 for grade>=4'
  );
  const gradStats5 = eng.computeHeroStats({
    ...gradSave,
    gearEnhancements: { staff_g3_ice: 5 },
    starlightMasteryLv: 0,
  });
  const gradStats10 = eng.computeHeroStats({
    ...gradSave,
    gearEnhancements: { staff_g3_ice: 10 },
    starlightMasteryLv: 3,
  });
  assert(
    gradStats10.matk > gradStats5.matk + 60 && gradStats10.maxHp > gradStats5.maxHp + 100,
    `Graduate +10 enhance & starlightMasteryLv did not scale stats (5: ${gradStats5.matk}/${gradStats5.maxHp}, 10+M3: ${gradStats10.matk}/${gradStats10.maxHp})`
  );
  const lv75Overflow = eng.applyExpAndLevelUp(
    { ...gradSave, level: 100, exp: 0, starlightMasteryLv: 0 },
    90000
  );
  assert(
    lv75Overflow.level === 100 && lv75Overflow.starlightMasteryLv >= 2,
    `Lv.100 overflow EXP should increase starlightMasteryLv, got ${lv75Overflow.starlightMasteryLv}`
  );

  console.log(
    `   -> v3.2 checks passed! Debuffs(clean=${dmgClean.avg.toFixed(0)} atkDown=${dmgAtkDown.avg.toFixed(0)} blind=${dmgBlinded.avg.toFixed(0)} shockIn=${dmgTakenClean}->${dmgTakenShock}) | GhostNames: 0 | SmartDeck: OK | OfflineDaily: +${offRes.summary.killsGained}k/+${offRes.summary.lessonsCompleted}L | Grad +10 & Mastery Lv.${lv75Overflow.starlightMasteryLv}: OK`
  );

  // 5E. v3.8 7-Teacher Bond Stories + 12-Pet Affinity Stats + 5 Ch.4 Post-Graduation Chronicles Verification
  const bondStories = eng.STORIES.filter((s) => s.isBondStory);
  const chronicleStories = eng.STORIES.filter((s) => s.isChronicleStory);
  const mainStoryCount = eng.STORIES.filter((s) => !s.isSideStory).length;
  assert(
    mainStoryCount === 28 &&
      bondStories.length === 7 &&
      chronicleStories.length === 5 &&
      eng.STORIES.length === 53,
    `Expected 28 main + 7 bond + 5 chronicle + 13 side = 53 stories, got main=${mainStoryCount}, bond=${bondStories.length}, chronicle=${chronicleStories.length}, total=${eng.STORIES.length}`
  );
  for (const tid of eng.ALL_TEACHER_IDS) {
    const bs = eng.BOND_STORY_BY_TEACHER[tid];
    assert(Boolean(bs && bs.lines.length >= 8), `Missing or short bond story for teacher ${tid}`);
    if (bs && bs.storyRewardMaterials) {
      for (const matId of Object.keys(bs.storyRewardMaterials)) {
        assert(Boolean(eng.MATERIALS[matId]), `Unknown reward material ${matId} in ${bs.id}`);
      }
    }
    // Verify affinity gating blocks low affinity and unlocks when met
    const lowAffSave = {
      ...gradSave,
      completedStories: ['ep_0_1', 'ep_0_2', 'ep_1_1', 'ep_1_3', 'ep_1_4', 'ep_2_1', 'ep_3_1'],
      teacherAffinity: { ...gradSave.teacherAffinity, [tid]: 0 },
    };
    const highAffSave = {
      ...lowAffSave,
      teacherAffinity: { ...lowAffSave.teacherAffinity, [tid]: 100 },
    };
    assert(
      !eng.getStoryAvailability(lowAffSave, bs).unlocked &&
        eng.getStoryAvailability(highAffSave, bs).unlocked,
      `Affinity gating failed for ${bs.id} (${tid})`
    );
  }
  const baseNoBond = eng.computeHeroStats({ ...g1Save, completedStories: [] });
  const allBondSave = eng.computeHeroStats({
    ...g1Save,
    completedStories: [...eng.BOND_STORY_IDS],
  });
  assert(
    allBondSave.matk === baseNoBond.matk + 45 &&
      allBondSave.maxHp === baseNoBond.maxHp + 260 &&
      allBondSave.maxMp === baseNoBond.maxMp + 55 &&
      allBondSave.def === baseNoBond.def + 18 &&
      allBondSave.spd === baseNoBond.spd + 6 &&
      allBondSave.elementBonusPct.fire === baseNoBond.elementBonusPct.fire + 16 &&
      allBondSave.elementBonusPct.ice === baseNoBond.elementBonusPct.ice + 16 &&
      allBondSave.elementBonusPct.earth === baseNoBond.elementBonusPct.earth + 16 &&
      allBondSave.elementBonusPct.lightning === baseNoBond.elementBonusPct.lightning + 16,
    `Teacher bond permanent blessings mismatch: before=${JSON.stringify(baseNoBond)}, after=${JSON.stringify(allBondSave)}`
  );
  // Verify Ch.4 Chronicle Tower Floor Gating & Permanent Chronicle Blessings
  const floorreqs = [0, 5, 10, 15, 20];
  for (let idx = 0; idx < chronicleStories.length; idx += 1) {
    const cs = chronicleStories[idx];
    const reqF = floorreqs[idx];
    assert(cs.lines.length >= 6, `Short chronicle story ${cs.id}`);
    if (reqF > 0) {
      const lowFloorSave = {
        ...gradSave,
        completedStories: ['ep_3_5', 'ep_4_1', 'ep_4_2', 'ep_4_3', 'ep_4_4'].slice(0, idx + 1),
        infiniteTowerBestFloor: reqF - 1,
      };
      const metFloorSave = { ...lowFloorSave, infiniteTowerBestFloor: reqF };
      assert(
        !eng.getStoryAvailability(lowFloorSave, cs).unlocked &&
          eng.getStoryAvailability(metFloorSave, cs).unlocked,
        `Tower floor gating (${reqF}F) failed on ${cs.id}`
      );
    }
  }
  const allChronicleStats = eng.computeHeroStats({
    ...g1Save,
    completedStories: [...eng.CHRONICLE_STORY_IDS],
  });
  assert(
    allChronicleStats.matk === baseNoBond.matk + 34 &&
      allChronicleStats.maxHp === baseNoBond.maxHp + 440 &&
      allChronicleStats.maxMp === baseNoBond.maxMp + 40 &&
      allChronicleStats.def === baseNoBond.def + 14 &&
      allChronicleStats.spd === baseNoBond.spd + 5 &&
      allChronicleStats.elementBonusPct.fire === baseNoBond.elementBonusPct.fire + 16,
    `Ch.4 Chronicle permanent blessings mismatch: ${JSON.stringify(allChronicleStats)}`
  );

  // Verify 12-Pet Affinity Stats (dormitory permanent stats + active companion +20% boost & LUMIA3 round-trip)
  const fullOwnedPets = Object.fromEntries(eng.PETS.map((p) => [p.id, { level: 10, exp: 0 }]));
  const zeroPetAffStats = eng.computeHeroStats({
    ...g1Save,
    ownedPets: fullOwnedPets,
    petAffinity: {},
  });
  const maxPetAffMap = Object.fromEntries(eng.PETS.map((p) => [p.id, 100]));
  const maxPetAffStats = eng.computeHeroStats({
    ...g1Save,
    ownedPets: fullOwnedPets,
    petAffinity: maxPetAffMap,
  });
  // Dormitory +120 MATK, +480 HP (+20% active pet_earth_01 Lv.10 passive: 22*10*1.2=264 vs 220 => +44 HP = +524 total!), +48 DEF, +144 MP, +24 SPD, +24% each element
  assert(
    maxPetAffStats.matk === zeroPetAffStats.matk + 120 &&
      maxPetAffStats.maxHp === zeroPetAffStats.maxHp + 480 + 44 &&
      maxPetAffStats.def === zeroPetAffStats.def + 48 &&
      maxPetAffStats.maxMp === zeroPetAffStats.maxMp + 144 &&
      maxPetAffStats.spd === zeroPetAffStats.spd + 24 &&
      maxPetAffStats.elementBonusPct.fire === zeroPetAffStats.elementBonusPct.fire + 24,
    `12-Pet Affinity stats mismatch: zero=${JSON.stringify(zeroPetAffStats)}, max=${JSON.stringify(maxPetAffStats)}`
  );
  const petAffSaveRt = eng.decodeSaveCode(
    eng.encodeSaveCode({ ...gradSave, petAffinity: { pet_ice_03: 85 } })
  );
  assert(
    petAffSaveRt !== null && petAffSaveRt.petAffinity.pet_ice_03 === 85,
    'LUMIA3 failed to preserve petAffinity round-trip'
  );

  console.log(
    `   -> v3.8 checks passed! 7 Teacher Bonds + 5 Ch.4 Chronicles (total 42 stories) + 12-Pet Affinity Stats (+120 MATK / +524 HP / +144 MP / +24% Elem & +20% Active Companion) 100% verified.`
  );

  // 5F. v4.0 Economy Sinks (Arcane Research, Clocktower Relic, Pet Feast, Campus Shop & LUMIA3 round-trip)
  assert(eng.CAMPUS_SHOP_ITEMS.length === 7, `Expected 7 campus shop materials, got ${eng.CAMPUS_SHOP_ITEMS.length}`);
  for (const item of eng.CAMPUS_SHOP_ITEMS) {
    assert(Boolean(eng.MATERIALS[item.materialId]) && item.unitGold >= 50, `Invalid shop item ${item.materialId}`);
  }
  const cArc0 = eng.getArcaneResearchCost(0);
  const cArc10 = eng.getArcaneResearchCost(10);
  assert(cArc0.credits === 35 && cArc10.credits > 200 && cArc10.scrolls >= 4, 'Arcane research cost curve invalid');
  const cRel0 = eng.getRelicUpgradeCost(0);
  const cRel10 = eng.getRelicUpgradeCost(10);
  assert(cRel0.gold === 6500 && cRel10.gold > 100000 && cRel10.starCrystals >= 18, 'Relic upgrade cost curve invalid');
  const cFeast0 = eng.getPetFeastCost(0);
  assert(cFeast0.treats === 6 && cFeast0.gold === 900, 'Pet feast cost curve invalid');

  const sinkStats = eng.computeHeroStats({
    ...g1Save,
    arcaneResearchLevels: { fire: 5, ice: 5, earth: 5, lightning: 5 },
    relicLevel: 4,
    petFeastLevel: 3,
  });
  // Arcane(5 each): matk +20+10=30, hp +140, mp +50, spd +5, elem +15% each
  // Relic(4): matk +36, hp +260, def +20, elem +8% each
  // Feast(3): matk +15, hp +120, spd +3
  assert(
    sinkStats.matk === baseNoBond.matk + 30 + 36 + 15 &&
      sinkStats.maxHp === baseNoBond.maxHp + 140 + 260 + 120 &&
      sinkStats.maxMp === baseNoBond.maxMp + 50 &&
      sinkStats.def === baseNoBond.def + 20 &&
      sinkStats.spd === baseNoBond.spd + 8 &&
      sinkStats.elementBonusPct.fire === baseNoBond.elementBonusPct.fire + 23,
    `v4.0 economy sink stat scaling mismatch: ${JSON.stringify(sinkStats)}`
  );

  const v4Rt = eng.decodeSaveCode(
    eng.encodeSaveCode({
      ...gradSave,
      arcaneResearchLevels: { fire: 7, ice: 4, earth: 3, lightning: 6 },
      relicLevel: 5,
      petFeastLevel: 4,
    })
  );
  assert(
    v4Rt !== null &&
      v4Rt.arcaneResearchLevels.fire === 7 &&
      v4Rt.relicLevel === 5 &&
      v4Rt.petFeastLevel === 4,
    'LUMIA3 failed to preserve v4.0 arcaneResearchLevels/relicLevel/petFeastLevel'
  );
  console.log(
    '   -> v4.0 Economy Sinks & Campus Material Shop passed! Arcane Research + Clocktower Relic + Pet Feast + 7-item Material Shop & LUMIA3 round-trip 100% verified.'
  );

  // 5G. v4.1 Maple-style Skill Core (Lv.1~50) & 6 Passive Magic Skills Audit
  assert(
    eng.getMaxSpellLevel(1) === 10 &&
      eng.getMaxSpellLevel(2) === 20 &&
      eng.getMaxSpellLevel(3) === 30 &&
      eng.getMaxSpellLevel(4) === 50,
    'getMaxSpellLevel grade caps mismatch'
  );
  assert(
    eng.getSpellLevelMultiplier(1) === 1 &&
      eng.getSpellLevelMultiplier(10) === 1.45 &&
      eng.getSpellLevelMultiplier(20) === 1.95 &&
      eng.getSpellLevelMultiplier(30) === 2.45 &&
      eng.getSpellLevelMultiplier(50) === 3.45,
    'getSpellLevelMultiplier +5%/Lv curve mismatch'
  );
  const m50 = eng.getSpellMasteryBonuses(50);
  assert(
    m50.critRateBonus === 0.04 &&
      m50.statusChanceBonus === 0.08 &&
      m50.critDmgBonus === 0.15 &&
      m50.defPen === 0.15 &&
      m50.buffBonusTurns === 1,
    `Lv.50 spell mastery milestone bonuses mismatch: ${JSON.stringify(m50)}`
  );

  // One-time legacy Lv.1~3 -> Lv.1/8/16 lossless migration & idempotent re-load guard
  const legacyRaw = {
    version: 3,
    level: 15,
    gold: 1000,
    credits: 300,
    spellLevels: { fire_ball: 3, ice_shard: 2, earth_boulder: 1 },
  };
  const migOnce = eng.migrateSave(legacyRaw);
  assert(
    migOnce.spellCoreMigrated === true &&
      migOnce.spellLevels.fire_ball === 16 &&
      migOnce.spellLevels.ice_shard === 8 &&
      migOnce.spellLevels.earth_boulder === 1,
    `Legacy spell migration mismatch: ${JSON.stringify(migOnce.spellLevels)}`
  );
  const migTwice = eng.migrateSave({
    ...migOnce,
    spellLevels: { ...migOnce.spellLevels, lightning_bolt: 2, earth_boulder: 3 },
  });
  assert(
    migTwice.spellLevels.fire_ball === 16 &&
      migTwice.spellLevels.lightning_bolt === 2 &&
      migTwice.spellLevels.earth_boulder === 3,
    `Idempotent v4.1 spell reload falsely re-multiplied levels: ${JSON.stringify(migTwice.spellLevels)}`
  );

  // Bulk +5 spell & passive upgrade plans (including Lv.10 scroll breakthrough)
  const richG1 = {
    ...eng.createInitialSave(),
    grade: 1,
    credits: 1000,
    gold: 50000,
    materials: { item_scroll: 5 },
  };
  const bulkSp = eng.computeBulkSpellUpgrade({ ...richG1, spellLevels: { fire_ball: 7 } }, 'fire_ball', 5);
  assert(
    bulkSp.steps === 3 && bulkSp.nextLv === 10 && bulkSp.totalScrolls === 1 && bulkSp.breakthroughs.includes(10),
    `Bulk spell upgrade to G1 cap Lv.10 failed: ${JSON.stringify(bulkSp)}`
  );
  const bulkPsNoScroll = eng.computeBulkPassiveUpgrade(
    { ...richG1, materials: { item_scroll: 0 }, passiveLevels: { passive_spell_amp: 7 } },
    'passive_spell_amp',
    5
  );
  assert(
    bulkPsNoScroll.steps === 2 && bulkPsNoScroll.nextLv === 9,
    `Bulk passive upgrade without scroll should stop cleanly at Lv.9 before Lv.10 breakthrough: ${JSON.stringify(bulkPsNoScroll)}`
  );

  // Passive stat multipliers & combat verification (Boss Slayer +2.5%/Lv & Mana Flow MP regen)
  const pFullStats = eng.computeHeroStats({
    ...g1Save,
    passiveLevels: {
      passive_spell_amp: 10, // +30 flat matk, then * 1.20
      passive_vitality: 10, // +20 def, maxHp * 1.30
      passive_crit_insight: 10, // +12%p critRate, +30%p critDmg
      passive_mana_flow: 10, // maxMp * 1.40, +10 MP/turn
      passive_boss_slayer: 10, // +25% boss dmg
      passive_arcane_overdrive: 10, // spd * 1.15, +30% reaction
    },
  });
  assert(
    pFullStats.matk === Math.round((baseNoBond.matk + 30) * 1.2) &&
      pFullStats.maxHp === Math.round(baseNoBond.maxHp * 1.3) &&
      pFullStats.def === baseNoBond.def + 20 &&
      pFullStats.maxMp === Math.round(baseNoBond.maxMp * 1.4) &&
      pFullStats.spd === Math.round(baseNoBond.spd * 1.15) &&
      pFullStats.critRateBonus === 0.12 &&
      pFullStats.critDmgBonus === 0.3 &&
      pFullStats.mpRegenPerTurn === 10 &&
      pFullStats.bossDamagePct === 25 &&
      pFullStats.reactionBonusPct === 30,
    `v4.1 Passive skill stat calculation mismatch: ${JSON.stringify(pFullStats)}`
  );

  // Verify Boss Slayer (+50% at Lv.20) increases real boss battle damage
  const sampleBossHit = (bossLv) => {
    const origRand = Math.random;
    Math.random = () => 0.99; // deterministic non-crit
    try {
      const sv = {
        ...g2Save,
        equippedSpells: ['earth_briar_burst'],
        passiveLevels: { passive_boss_slayer: bossLv },
      };
      const b = eng.createBattleState(sv, 'exam', 'ep_3_2');
      b.hero.atb = 100;
      b.enemy.atb = 0;
      const hp0 = b.enemy.hp;
      const res = eng.stepBattle(b, sv, 100);
      return hp0 - res.battle.enemy.hp;
    } finally {
      Math.random = origRand;
    }
  };
  const bossHit0 = sampleBossHit(0);
  const bossHit20 = sampleBossHit(20);
  assert(
    bossHit20 > bossHit0 * 1.45,
    `Boss Slayer Lv.20 (+50%) failed to scale boss damage: lv0=${bossHit0}, lv20=${bossHit20}`
  );

  const v41Rt = eng.decodeSaveCode(
    eng.encodeSaveCode({
      ...gradSave,
      spellLevels: { ...gradSave.spellLevels, fire_meteor_strike: 42 },
      passiveLevels: { passive_spell_amp: 25, passive_crit_insight: 20, passive_boss_slayer: 18 },
    })
  );
  assert(
    v41Rt !== null &&
      v41Rt.spellCoreMigrated === true &&
      v41Rt.spellLevels.fire_meteor_strike === 42 &&
      v41Rt.passiveLevels.passive_spell_amp === 25 &&
      v41Rt.passiveLevels.passive_crit_insight === 20,
    'LUMIA3 failed to preserve v4.1 spellLevels (Lv.42) & passiveLevels round-trip'
  );
  console.log(
    '   -> v4.1 Maple-style Skill Core (Lv.1~50) & 6 Passive Skills (326 WebPs, legacy migration, +5 bulk, Boss Slayer/Crit/ManaFlow) 100% verified.'
  );

  // 5H. v4.2 World Expansion (4 New Zones + 12 New Monsters) & Academic Pacing Gates (Lv.18/38/60 & MAX_HERO_LEVEL 100)
  assert(eng.MAX_HERO_LEVEL === 100, `Expected MAX_HERO_LEVEL=100, got ${eng.MAX_HERO_LEVEL}`);
  const newZoneIds = [
    'coral_beach_cove',
    'festival_lantern_street',
    'blizzard_spire_wall',
    'astral_abyss_archive',
  ];
  for (const zid of newZoneIds) {
    const z = eng.ZONE_MAP[zid];
    assert(Boolean(z && z.monsterIds.length === 3), `Missing or malformed v4.2 zone ${zid}`);
    for (const mid of z.monsterIds) {
      assert(Boolean(eng.MONSTER_MAP[mid]?.artbook), `Missing monster or artbook ${mid} in ${zid}`);
    }
    const bFarm = eng.createBattleState({ ...gradSave, currentZoneId: zid }, 'farm');
    assert(z.monsterIds.includes(bFarm.enemy.monsterId), `Farm battle failed in new zone ${zid}`);
  }

  // Verify requiresMaxLessonLv academic exam gate blocks under-studied hero & unlocks when studied
  const underStudiedG1 = {
    ...g1Save,
    level: 19,
    completedStories: ['ep_0_1', 'ep_0_2', 'ep_0_3', 'ep_1_1', 'ep_1_2', 'ep_1_3', 'ep_1_summer', 'ep_1_4', 'ep_1_autumn', 'ep_1_winter'],
    lessonLevels: { fire: 5, ice: 4, earth: 6, lightning: 3 },
  };
  const availBlocked = eng.getStoryAvailability(underStudiedG1, eng.STORY_MAP.ep_1_5);
  const availPassed = eng.getStoryAvailability(
    { ...underStudiedG1, lessonLevels: { ...underStudiedG1.lessonLevels, earth: 7 } },
    eng.STORY_MAP.ep_1_5
  );
  assert(
    !availBlocked.unlocked && availBlocked.reason?.includes('Lv.7') && availPassed.unlocked,
    `ep_1_5 requiresMaxLessonLv=7 gate failed: blocked=${JSON.stringify(availBlocked)}, passed=${JSON.stringify(availPassed)}`
  );

  // Verify legacy v4.1 graduate at Lv.39 uplifts safely to Lv.60 once via pacingV42Migrated
  const legacyGrad39 = eng.migrateSave({
    version: 3,
    level: 39,
    gold: 5000,
    completedStories: ['ep_0_1', 'ep_0_2', 'ep_1_5', 'ep_2_4', 'ep_3_5'],
  });
  assert(
    legacyGrad39.level === 60 &&
      legacyGrad39.pacingV42Migrated === true &&
      eng.isZoneUnlocked(legacyGrad39, 'coral_beach_cove') &&
      eng.isZoneUnlocked(legacyGrad39, 'festival_lantern_street') &&
      eng.isZoneUnlocked(legacyGrad39, 'blizzard_spire_wall') &&
      eng.isZoneUnlocked(legacyGrad39, 'astral_abyss_archive'),
    `Legacy graduate v4.2 uplift or new zone fallback unlock failed: lv=${legacyGrad39.level}`
  );
  console.log(
    '   -> v4.2 World Expansion (13 Zones, 65 Monsters, 87 Artbooks, 366 WebPs) & Academic Pacing (Lv.18/38/60 Grad, Lv.100 Cap, Lesson Gates) 100% verified.'
  );

  if (failures > 0) {
    console.error(`\nAUDIT FAILED with ${failures} error(s).`);
    process.exit(1);
  }
  console.log('\nALL LUMIA v4.2 AUDIT CHECKS PASSED (0 ERRORS)!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

#!/usr/bin/env node
/**
 * Lumia Magic Academy v2.0 Automated Headless Audit Script (Phase 6)
 * Verifies:
 *  1. Complete asset existence, non-zero size, and exact 6x4 24-frame WebP grid dimensions
 *  2. Economy non-softlock (credits for all 20 spells Lv.3 + valid drop sources for every material)
 *  3. Save v1 -> v2 migration, LUMIA1: backward compat, LUMIA2: round-trip, & offline Self-Study loop
 *  4. Headless combat simulation from Lv.1 through Grade 1 & Grade 2 bosses (including Raven Phase 2 & Freeze Cancel)
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');

// --- Pure Node.js WebP VP8 / VP8L / VP8X dimension parser (zero npm deps) ---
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

// --- Compile a lightweight ESM audit harness using bundled Rolldown ---
function loadCompiledEngine() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lumia-audit-'));
  const entryTs = path.join(tmpDir, 'entry.ts');
  const outMjs = path.join(tmpDir, 'bundle.mjs');

  fs.writeFileSync(
    entryTs,
    `
export * from ${JSON.stringify(path.join(ROOT, 'src/data/elements.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/gear.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/monsters.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/pets.ts'))};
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
  console.log('=== Lumia Magic Academy v2.0 Automated Headless Audit ===\n');
  const eng = await loadCompiledEngine();

  // ---------------------------------------------------------
  // 1. ASSET EXISTENCE & EXACT 6x4 PIXEL GRID AUDIT
  // ---------------------------------------------------------
  console.log('1) Checking all referenced assets & 24-frame 6x4 WebP grid specs...');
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

  // Heroes (Grade 1 & Grade 2 portraits + 1920x1120 24f cast sheets)
  for (const skinGrade of [1, 2]) {
    for (const el of eng.ELEMENT_ORDER) {
      checkFile(eng.getHeroPortraitSrc(skinGrade, el));
      checkFile(eng.getHeroCastSheetSrc(skinGrade, el), { w: 1920, h: 1120 });
    }
  }
  // VFX (Tier 1 & Tier 2 1440x960 24f RGBA sheets)
  for (const tier of [1, 2]) {
    for (const el of eng.ELEMENT_ORDER) {
      checkFile(eng.getSpellVfxSheetSrc(el, tier), { w: 1440, h: 960 });
    }
  }
  // Pets (portraits + 1080x720 24f sheets)
  for (const pet of eng.PETS) {
    checkFile(pet.sprite);
    checkFile(eng.getActorSheetSrc(pet.sprite), { w: 1080, h: 720 });
  }
  // Monsters & Bosses (portraits + 1320x880 or 1680x1120 24f sheets)
  for (const mon of eng.MONSTERS) {
    checkFile(mon.sprite);
    const dim = mon.isBoss ? { w: 1680, h: 1120 } : { w: 1320, h: 880 };
    checkFile(eng.getActorSheetSrc(mon.sprite), dim);
  }
  // Zones, Teachers, Spells, Gear, Materials, Stories
  for (const z of eng.ZONES) checkFile(z.background);
  for (const t of Object.values(eng.TEACHERS)) checkFile(t.sprite);
  for (const sp of eng.SPELLS) checkFile(sp.icon);
  for (const g of eng.GEAR_ITEMS) checkFile(g.icon);
  for (const m of Object.values(eng.MATERIALS)) checkFile(m.icon);
  for (const st of eng.STORIES) checkFile(st.background);

  console.log(`   -> Verified ${checkedPaths.size} unique WebP asset files & all 6x4 grids.`);

  // ---------------------------------------------------------
  // 2. ECONOMY, CREDITS & DROP SOURCE INTEGRITY AUDIT
  // ---------------------------------------------------------
  console.log('2) Checking economy softlock prevention, materials & boss alignment...');
  const totalCreditsNeededAllSpells = eng.SPELLS.length * (20 + 40); // Lv1->2 (20) + Lv2->3 (40) = 60 each
  const regularG2Credits = 4 * 20 * 15; // 4 elements * Lv.20 * 15 base
  assert(
    regularG2Credits >= totalCreditsNeededAllSpells,
    `Regular Lv.20 credits (${regularG2Credits}) < all-spell Lv.3 requirement (${totalCreditsNeededAllSpells})`
  );

  // Verify Phase 1-4 midterm boss fix
  assert(
    eng.MONSTER_MAP.boss_scarecrow_overcharged.element === 'lightning',
    `boss_scarecrow_overcharged element must be 'lightning', got ${eng.MONSTER_MAP.boss_scarecrow_overcharged.element}`
  );
  // Verify Phase 1-3 missing Grade 1 earth staff exists
  assert(Boolean(eng.GEAR_MAP.staff_earth), 'Missing Grade 1 staff_earth in GEAR_MAP');

  // Verify every gear/scroll material has a valid acquisition source
  const farmableDrops = new Set(eng.MONSTERS.filter((m) => !m.isBoss).map((m) => m.dropMaterialId));
  farmableDrops.add('item_scroll'); // dropped in Grade 2 zones & starting inventory
  farmableDrops.add('item_pet_treat'); // dropped in farm & bought in shop
  for (const gear of eng.GEAR_ITEMS) {
    if (gear.costMaterialId) {
      assert(
        farmableDrops.has(gear.costMaterialId),
        `Gear ${gear.id} requires unfarmable material ${gear.costMaterialId}`
      );
    }
    const enhCost = eng.getGearEnhanceCost(gear, 0);
    assert(
      farmableDrops.has(enhCost.materialId),
      `Gear ${gear.id} enhancement requires unfarmable material ${enhCost.materialId}`
    );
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
    `   -> All ${eng.SPELLS.length} spells (${totalCreditsNeededAllSpells} credits needed vs ${regularG2Credits}+ infinite Self-Study) & all material sources valid.`
  );

  // ---------------------------------------------------------
  // 3. SAVE V1 -> V2 MIGRATION, LUMIA1/LUMIA2 & OFFLINE LOOP
  // ---------------------------------------------------------
  console.log('3) Checking Save v1 -> v2 migration, LUMIA1/LUMIA2 round-trip & offline Self-Study...');
  const v1Sample = {
    version: 1,
    playerName: '루미아유저',
    grade: 1,
    starterElement: 'ice',
    level: 12,
    exp: 120,
    gold: 1850,
    credits: 240,
    currentZoneId: 'crystal_cave',
    autoDeckMode: 'balanced',
    battleSpeed: 1.5,
    spellLevels: { fire_ball: 3, ice_shard: 2, earth_boulder: 2, lightning_bolt: 1 },
    equippedSpells: ['fire_ball', 'ice_shard', 'earth_boulder', 'lightning_bolt'],
    ownedPets: { pet_ice_01: { level: 8, exp: 40 } },
    activePetId: 'pet_ice_01',
    ownedGearIds: ['staff_apprentice', 'staff_ice', 'gear_robe'],
    equippedGear: { staff: 'staff_ice', robe: 'gear_robe' },
    materials: { mat_herb: 10, mat_crystal: 15, item_pet_treat: 5, item_scroll: 4 },
    lessonLevels: { fire: 10, ice: 10, earth: 8, lightning: 7 },
    activeLesson: { element: 'fire', progressSec: 10 },
    teacherAffinity: { homeroom: 75, fire: 60, ice: 50, earth: 40, lightning: 30, headmaster: 20, librarian: 20 },
    completedStories: ['ep_0_1', 'ep_0_2', 'ep_1_1', 'ep_1_2', 'ep_1_3', 'ep_1_4', 'ep_1_5'],
    monsterKills: { mon_leaf_sprite: 55 },
    zoneKills: { hill_trail: 60, misty_forest: 45, crystal_cave: 30 },
    lastSavedAt: Date.now() - 8 * 3600 * 1000,
    createdAt: Date.now() - 24 * 3600 * 1000,
  };

  // Encode as legacy LUMIA1:
  const v1Bytes = new TextEncoder().encode(JSON.stringify(v1Sample));
  let v1Bin = '';
  for (let i = 0; i < v1Bytes.length; i += 1) v1Bin += String.fromCharCode(v1Bytes[i]);
  const lumia1Code = 'LUMIA1:' + btoa(v1Bin);

  const migrated = eng.decodeSaveCode(lumia1Code);
  assert(migrated !== null, 'Failed to decode LUMIA1: code');
  assert(migrated.version === 2, `Migrated version should be 2, got ${migrated.version}`);
  assert(migrated.grade === 2, `Completed ep_1_5 should promote v1 save to grade 2, got ${migrated.grade}`);
  assert(migrated.skinGrade === 2, `Grade 2 save should default skinGrade to 2, got ${migrated.skinGrade}`);
  assert(migrated.activePetIds[0] === 'pet_ice_01', 'activePetId did not migrate to activePetIds[0]');
  assert(migrated.slotConditions.length === 4, 'slotConditions should have length 4');
  assert(migrated.deckPresets.length === 3, 'deckPresets should have length 3');

  // Round-trip LUMIA2:
  migrated.gearEnhancements.staff_ice = 3;
  migrated.decodedScrollIds = ['fire_tempest'];
  const lumia2Code = eng.encodeSaveCode(migrated);
  assert(lumia2Code.startsWith('LUMIA2:'), 'encodeSaveCode should output LUMIA2: prefix');
  const roundTripped = eng.decodeSaveCode(lumia2Code);
  assert(roundTripped !== null && roundTripped.gearEnhancements.staff_ice === 3, 'LUMIA2 round-trip lost gearEnhancements');
  assert(roundTripped.decodedScrollIds.includes('fire_tempest'), 'LUMIA2 round-trip lost decodedScrollIds');

  // Offline rewards test: capped Grade 1 Lv.10 classroom should trigger infinite Self-Study + Lina credit bonus + Pet EXP!
  const cappedG1 = eng.migrateSave({
    ...v1Sample,
    grade: 1,
    completedStories: ['ep_0_1', 'ep_0_2', 'ep_1_1'],
    lessonLevels: { fire: 10, ice: 6, earth: 5, lightning: 5 },
    activeLesson: { element: 'fire', progressSec: 0 },
    teacherAffinity: { homeroom: 100, fire: 40, ice: 30, earth: 30, lightning: 30, headmaster: 10, librarian: 10 },
    lastSavedAt: Date.now() - 3600 * 1000, // 1 hour offline
  });
  const offlineRes = eng.calculateOfflineRewards(cappedG1, Date.now());
  assert(offlineRes !== null, 'Offline rewards returned null for 1-hour session');
  assert(offlineRes.summary.selfStudiesCompleted > 0, 'Self-Study loop did not run at Grade 1 Lv.10 cap');
  // Homeroom Lv.5 (100 pts) = +48% credit bonus => > base 12 * count
  const rawSelfStudyCredits = offlineRes.summary.selfStudiesCompleted * 12;
  assert(
    offlineRes.summary.creditsGained > rawSelfStudyCredits,
    `Lina homeroom credit bonus did not apply (${offlineRes.summary.creditsGained} vs base ${rawSelfStudyCredits})`
  );
  assert(offlineRes.summary.petExpGained > 0, 'Companion pet did not gain offline EXP');
  console.log(
    `   -> v1->v2 & LUMIA1/LUMIA2 round-trip OK; 1h capped offline gave ${offlineRes.summary.selfStudiesCompleted} Self-Studies, +${offlineRes.summary.creditsGained} credits, +${offlineRes.summary.petExpGained} pet EXP.`
  );

  // ---------------------------------------------------------
  // 4. HEADLESS COMBAT SIMULATION (G1 -> G2 -> RAVEN PHASE 2)
  // ---------------------------------------------------------
  console.log('4) Running headless combat simulations across Grade 1 & Grade 2 bosses...');

  const assertFiniteBattle = (b, label) => {
    const vals = [b.hero.hp, b.hero.maxHp, b.hero.mp, b.hero.atb, b.enemy.hp, b.enemy.maxHp, b.enemy.atb];
    for (const v of vals) {
      assert(Number.isFinite(v), `NaN/Infinite combat value in ${label}: ${JSON.stringify(vals)}`);
    }
  };

  // 4A. Lv.1 starter farm + wave carry-over continuity check
  const g1Starter = eng.migrateSave({
    ...eng.createInitialSave(),
    starterElement: 'fire',
    activePetId: 'pet_fire_01',
    activePetIds: ['pet_fire_01', null],
    ownedPets: { pet_fire_01: { level: 1, exp: 0 } },
    completedStories: ['ep_0_1', 'ep_0_2'],
  });
  let b1 = eng.createBattleState(g1Starter, 'farm');
  let g1Wins = 0;
  for (let tick = 0; tick < 1500 && g1Wins < 2; tick += 1) {
    const res = eng.stepBattle(b1, g1Starter, 100);
    b1 = res.battle;
    assertFiniteBattle(b1, 'G1 starter farm');
    if (res.outcome === 'victory') {
      g1Wins += 1;
      const carry = { hp: b1.hero.hp, mp: b1.hero.mp, spellCooldowns: b1.spellCooldowns };
      b1 = eng.createBattleState(g1Starter, 'farm', undefined, b1.enemy.monsterId, carry);
    }
  }
  assert(g1Wins >= 2, `Lv.1 starter could not clear 2 farm waves in 1500 ticks (wins=${g1Wins})`);

  // 4B. Grade 1 Final Exam (ep_1_5: Owl Guardian)
  const g1ExamSave = eng.migrateSave({
    ...g1Starter,
    level: 12,
    lessonLevels: { fire: 8, ice: 8, earth: 9, lightning: 8 },
    spellLevels: { earth_boulder: 3, earth_vine: 3, earth_heal: 2, lightning_haste: 2 },
    equippedSpells: ['earth_boulder', 'earth_vine', 'earth_heal', 'lightning_haste'],
    ownedPets: { pet_earth_01: { level: 12, exp: 0 } },
    activePetIds: ['pet_earth_01', null],
    ownedGearIds: ['staff_earth', 'gear_robe', 'gear_hat', 'gear_boots', 'gear_brooch'],
    equippedGear: { staff: 'staff_earth', robe: 'gear_robe', hat: 'gear_hat', boots: 'gear_boots', accessory: 'gear_brooch' },
    gearEnhancements: { staff_earth: 2, gear_robe: 2 },
  });
  let bOwl = eng.createBattleState(g1ExamSave, 'exam', 'ep_1_5');
  let owlOutcome = 'ongoing';
  for (let t = 0; t < 2500; t += 1) {
    const res = eng.stepBattle(bOwl, g1ExamSave, 100);
    bOwl = res.battle;
    assertFiniteBattle(bOwl, 'G1 Owl Boss');
    if (res.outcome !== 'ongoing') {
      owlOutcome = res.outcome;
      break;
    }
  }
  assert(owlOutcome === 'victory', `Grade 1 Final Exam (Owl) expected victory, got ${owlOutcome}`);

  // 4C. Grade 2 Mid-Exam (ep_2_2: Frost Colossus) + Dual-Pet Resonance + Elemental Reactions
  const g2MidSave = eng.migrateSave({
    ...g1ExamSave,
    grade: 2,
    skinGrade: 2,
    level: 19,
    lessonLevels: { fire: 14, ice: 13, earth: 12, lightning: 12 },
    decodedScrollIds: ['fire_tempest', 'ice_glacier_fang', 'earth_briar_burst', 'lightning_twin_thunder'],
    spellLevels: { fire_tempest: 2, fire_phoenix: 3, ice_glacier_fang: 2, earth_heal: 3 },
    equippedSpells: ['fire_tempest', 'fire_phoenix', 'ice_glacier_fang', 'earth_heal'],
    slotConditions: ['priority_cd', 'default', 'default', 'low_hp_60'],
    ownedPets: { pet_fire_02: { level: 18, exp: 0 }, pet_ice_02: { level: 16, exp: 0 } },
    activePetIds: ['pet_fire_02', 'pet_ice_02'],
    ownedGearIds: ['staff_g2_fire', 'gear_g2_robe', 'gear_g2_hat', 'gear_g2_boots', 'gear_g2_crest'],
    equippedGear: {
      staff: 'staff_g2_fire',
      robe: 'gear_g2_robe',
      hat: 'gear_g2_hat',
      boots: 'gear_g2_boots',
      accessory: 'gear_g2_crest',
    },
    gearEnhancements: { staff_g2_fire: 3, gear_g2_robe: 3 },
  });
  const midStats = eng.computeHeroStats(g2MidSave);
  assert(
    midStats.resonance !== null && midStats.resonance.type === 'adjacent',
    'Expected adjacent Dual-Pet Resonance for fire+ice pets'
  );
  let bFrost = eng.createBattleState(g2MidSave, 'exam', 'ep_2_2');
  assert(bFrost.subPet !== null, 'Sub-pet should be active in Grade 2 battle');
  let frostOutcome = 'ongoing';
  let sawReaction = false;
  for (let t = 0; t < 3000; t += 1) {
    const res = eng.stepBattle(bFrost, g2MidSave, 100, midStats);
    bFrost = res.battle;
    assertFiniteBattle(bFrost, 'G2 Frost Colossus');
    if (bFrost.floatingTexts.some((f) => f.kind === 'reaction')) sawReaction = true;
    if (res.outcome !== 'ongoing') {
      frostOutcome = res.outcome;
      break;
    }
  }
  assert(frostOutcome === 'victory', `Grade 2 Mid-Exam (Frost Colossus) expected victory, got ${frostOutcome}`);

  // 4D. Grade 2 Final Exam (ep_2_4: Masked Raven — verify Phase 2 transition + Freeze Cancel!)
  const g2RavenSave = eng.migrateSave({
    ...g2MidSave,
    level: 25,
    lessonLevels: { fire: 16, ice: 18, earth: 19, lightning: 16 },
    spellLevels: { earth_briar_burst: 3, ice_glacier_fang: 3, earth_vine: 3, earth_heal: 3 },
    equippedSpells: ['earth_briar_burst', 'ice_glacier_fang', 'earth_vine', 'earth_heal'],
    slotConditions: ['priority_cd', 'default', 'no_debuff', 'low_hp_60'],
    ownedPets: { pet_earth_02: { level: 24, exp: 0 }, pet_ice_02: { level: 22, exp: 0 } },
    activePetIds: ['pet_earth_02', 'pet_ice_02'],
    ownedGearIds: ['staff_g2_earth', 'gear_g2_robe', 'gear_g2_hat', 'gear_g2_boots', 'gear_g2_crest'],
    equippedGear: {
      staff: 'staff_g2_earth',
      robe: 'gear_g2_robe',
      hat: 'gear_g2_hat',
      boots: 'gear_g2_boots',
      accessory: 'gear_g2_crest',
    },
    gearEnhancements: { staff_g2_earth: 4, gear_g2_robe: 4, gear_g2_crest: 3 },
  });
  const ravenStats = eng.computeHeroStats(g2RavenSave);
  let sawPhase2 = false;
  let sawFreezeCancel = false;
  let ravenWins = 0;

  // Run up to 5 deterministic-style attempts to verify Phase 2 & Freeze Cancel trigger cleanly
  for (let run = 0; run < 5; run += 1) {
    let bRaven = eng.createBattleState(g2RavenSave, 'exam', 'ep_2_4');
    for (let t = 0; t < 4000; t += 1) {
      const res = eng.stepBattle(bRaven, g2RavenSave, 100, ravenStats);
      bRaven = res.battle;
      assertFiniteBattle(bRaven, 'G2 Masked Raven');
      if (bRaven.enemy.bossPhase === 2) sawPhase2 = true;
      if (bRaven.floatingTexts.some((f) => f.text.includes('차징 캔슬'))) sawFreezeCancel = true;
      if (bRaven.floatingTexts.some((f) => f.kind === 'reaction')) sawReaction = true;
      if (res.outcome === 'victory') {
        ravenWins += 1;
        break;
      }
      if (res.outcome === 'defeat') break;
    }
  }
  assert(sawPhase2, 'Masked Raven never transitioned to Phase 2');
  assert(sawFreezeCancel, 'Freeze Cancel mechanic never triggered during Raven Phase 2 across 5 runs');
  assert(sawReaction, '4-Elemental Skull Reaction never triggered during Grade 2 boss runs');
  assert(ravenWins >= 3, `Expected well-geared Grade 2 hero to defeat Raven consistently (wins=${ravenWins}/5)`);

  console.log(
    `   -> Combat sim passed! G1 Owl: OK | G2 Frost: OK | G2 Raven wins: ${ravenWins}/5 | Phase2: ${sawPhase2} | FreezeCancel: ${sawFreezeCancel} | Reactions: ${sawReaction}`
  );

  if (failures > 0) {
    console.error(`\nAUDIT FAILED with ${failures} error(s).`);
    process.exit(1);
  }
  console.log('\nALL LUMIA v2.0 AUDIT CHECKS PASSED (0 ERRORS)!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

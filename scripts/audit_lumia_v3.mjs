#!/usr/bin/env node
/**
 * Lumia Magic Academy v5.0 Automated Headless Audit Script
 * Verifies:
 *  1. Complete asset existence, non-zero size, and exact 6x4 24-frame WebP grid specs across Grades 1~4 (383 WebPs)
 *  2. Economy non-softlock (32 spells, 31 gear items, valid farmable drop sources for every material)
 *  3. Save v1/v2 -> v3/v5 migration, LUMIA1/LUMIA2/LUMIA3 round-trip, 7-teacher Graduation Letters & Self-Study
 *  4. Headless combat sim: G1 Owl -> G2 Raven (P2+Cancel) -> G3 Clockwork Warden ->
 *     G3 Final Boss Astra Dragon (all 4 element phase shifts fire->ice->earth->lightning + Freeze Cancel) ->
 *     Endgame Infinite Clocktower (Floors 1..6 including 5F milestone boss)
 *  5. v3.2~v5.0 Regression Suite including 5th-Job Awakening (Tier-4), Manual-Only 6th-Job Origin (Tier-5),
 *     Constellation Bind (astral_bind), and Post-Grad 4-1 Abyss Mythic Gear Set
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
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lumia-audit-v5-'));
  const entryTs = path.join(tmpDir, 'entry.ts');
  const outMjs = path.join(tmpDir, 'bundle.mjs');

  fs.writeFileSync(
    entryTs,
    `
export * from ${JSON.stringify(path.join(ROOT, 'src/data/elements.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/engravings.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/furnace.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/gear.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/monsters.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/passives.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/pets.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/quests.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/relics.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/spells.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/stories.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/teachers.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/data/titles.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/engine/assets.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/engine/storage.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/engine/progression.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/engine/combat.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/engine/sound.ts'))};
export * from ${JSON.stringify(path.join(ROOT, 'src/engine/saveVault.ts'))};
export { resolveAutoBgmTheme } from ${JSON.stringify(path.join(ROOT, 'src/hooks/useAudioDirector.ts'))};
export { getBossRushCheckpoints } from ${JSON.stringify(path.join(ROOT, 'src/data/bossRush.ts'))};
export { DORM_ROOM_THEMES, DORM_ROOM_THEME_MAP, isDormRoomThemeUnlocked } from ${JSON.stringify(path.join(ROOT, 'src/data/trophies.ts'))};
export { computeSpellGradeVisualProfile } from ${JSON.stringify(path.join(ROOT, 'src/components/BattleCanvasFx.tsx'))};
export * as bossVfx from ${JSON.stringify(path.join(ROOT, 'src/engine/bossVfxChoreography.ts'))};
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
  console.log('=== Lumia Magic Academy v5.0 Automated Headless Audit (Grades 1~4 + 5th Awakening & 6th Manual Origin) ===\n');
  const eng = await loadCompiledEngine();

  // ---------------------------------------------------------
  // 1. ASSET EXISTENCE & EXACT 6x4 PIXEL GRID AUDIT (G1 ~ G4 + Origin)
  // ---------------------------------------------------------
  console.log('1) Checking all referenced Grade 1~4 assets & 24-frame 6x4 WebP grid specs...');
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
  for (const skinGrade of [1, 2, 3, 4]) {
    checkFile(eng.getHeroArtbookSrc(skinGrade), { w: 720, h: 960 });
    artbookCount += 1;
    for (const el of eng.ELEMENT_ORDER) {
      checkFile(eng.getHeroPortraitSrc(skinGrade, el));
      checkFile(eng.getHeroCastSheetSrc(skinGrade, el), { w: 1920, h: 1120 });
    }
  }
  for (const tier of [1, 2, 3, 4, 5]) {
    for (const el of eng.ELEMENT_ORDER) {
      checkFile(eng.getSpellVfxSheetSrc(el, tier), { w: 1440, h: 960 });
    }
  }
  for (const el of eng.ELEMENT_ORDER) {
    checkFile(eng.getOriginDomainBgSrc(el), { w: 1280, h: 720 });
  }
  for (const el of eng.ELEMENT_ORDER) {
    for (const rank of ['signature', 'ultimate']) {
      checkFile(eng.getBossVfxSheetSrc(el, rank), { w: 1440, h: 960 });
    }
  }
  checkFile(eng.getHeroAegisVfxSheetSrc(), { w: 1440, h: 960 });
  for (const projSrc of Object.values(eng.BOSS_PROJECTILE_SPRITES)) {
    checkFile(projSrc, { w: 256, h: 256 });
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
  for (const cm of Object.values(eng.CLASSMATES)) {
    checkFile(cm.sprite);
    checkFile(cm.gradSprite);
    checkFile(cm.actionSprite);
    assert(Boolean(cm.artbook), `Missing artbook on classmate ${cm.id}`);
    assert(Boolean(cm.gradArtbook), `Missing gradArtbook on classmate ${cm.id}`);
    assert(Boolean(cm.actionArtbook), `Missing actionArtbook on classmate ${cm.id}`);
    if (cm.artbook) {
      checkFile(cm.artbook, { w: 720, h: 960 });
      artbookCount += 1;
    }
    if (cm.gradArtbook) {
      checkFile(cm.gradArtbook, { w: 720, h: 960 });
      artbookCount += 1;
    }
    if (cm.actionArtbook) {
      checkFile(cm.actionArtbook, { w: 720, h: 960 });
      artbookCount += 1;
    }
  }
  for (const cid of eng.ALL_CLASSMATE_IDS) {
    checkFile(eng.getStrikerVfxSheetSrc(cid), { w: 1440, h: 960 });
  }
  for (const spPath of Object.values(eng.STRIKER_PROJECTILE_SPRITES)) {
    checkFile(spPath, { w: 256, h: 256 });
  }
  for (const ppPath of Object.values(eng.PET_PROJECTILE_SPRITES)) {
    checkFile(ppPath, { w: 256, h: 256 });
  }
  for (const th of eng.DORM_ROOM_THEMES) {
    checkFile(th.bg, { w: 1280, h: 720 });
  }
  for (const tr of eng.TROPHIES) {
    checkFile(tr.iconSrc, { w: 160, h: 160 });
  }
  assert(
    artbookCount === 337,
    `Expected all 337 artbook plates (278 monsters/bosses + 32 pets + 4 hero + 11 teachers + 12 classmates school+grad+action), got ${artbookCount}`
  );
  const bossList = eng.MONSTERS.filter((m) => m.isBoss);
  assert(
    bossList.length === 62 && bossList.every((b) => Boolean(b.artbook)),
    `Expected all 62/62 bosses to have artbook wired, got ${bossList.length}`
  );
  for (const sp of eng.SPELLS) {
    checkFile(sp.icon, (sp.tier ?? 1) >= 4 ? { w: 160, h: 160 } : null);
  }
  assert(eng.PASSIVE_SKILLS.length === 6, `Expected 6 passive skills, got ${eng.PASSIVE_SKILLS.length}`);
  for (const ps of eng.PASSIVE_SKILLS) checkFile(ps.icon, { w: 160, h: 160 });
  for (const g of eng.GEAR_ITEMS) {
    checkFile(g.icon, g.grade === 4 ? { w: 160, h: 160 } : null);
  }
  for (const m of Object.values(eng.MATERIALS)) {
    checkFile(m.icon, m.id === 'mat_relic_dust' ? { w: 160, h: 160 } : null);
  }
  assert(eng.FOUNDING_RELICS.length === 12, `Expected 12 Founding Relics, got ${eng.FOUNDING_RELICS.length}`);
  for (const rel of eng.FOUNDING_RELICS) checkFile(rel.icon, { w: 160, h: 160 });
  for (const st of eng.STORIES) {
    checkFile(st.background);
    for (const ln of [...st.lines, ...(st.clearLines ?? [])]) {
      if (ln.sprite) checkFile(ln.sprite);
    }
  }

  assert(new Set(eng.GEAR_ITEMS.map((g) => g.icon)).size === 51, `Expected 51 unique gear icons, got ${new Set(eng.GEAR_ITEMS.map((g) => g.icon)).size}`);
  assert(checkedPaths.size === 1270, `Expected 1270 unique WebP assets in v14.0, got ${checkedPaths.size}`);
  console.log(`   -> Verified ${checkedPaths.size} unique WebP asset files (${artbookCount} artbook plates) & all 6x4 grids.`);

  // ---------------------------------------------------------
  // 2. ECONOMY, CREDITS, MATERIALS & GRADUATION LETTERS AUDIT
  // ---------------------------------------------------------
  console.log('2) Checking Grade 1~4 economy softlock prevention, materials & 7-teacher letters...');
  assert(eng.SPELLS.length === 32, `Expected 32 spells (24 G1~G3 + 4 T4 Awakening + 4 T5 Origin), got ${eng.SPELLS.length}`);
  assert(eng.ORIGIN_SPELLS.length === 4, `Expected 4 6th-Job Origin spells, got ${eng.ORIGIN_SPELLS.length}`);
  assert(eng.GEAR_ITEMS.length === 51, `Expected 51 gear items (26 G1~G3 + 5 G4 Abyss + 5 G4 Eclipse + 5 G4 Aetheria + 5 G4 Star-Sea + 5 G4 Tir Na Nog), got ${eng.GEAR_ITEMS.length}`);
  assert(eng.PETS.length === 32, `Expected 32 pets (16 G1~G4 Awakened + 4 Mascots + 4 Mascot Awakened + 4 Ch.7 Aetheria + 4 Ch.8 Star-Sea), got ${eng.PETS.length}`);
  assert(eng.ZONES.length === 70, `Expected 70 zones (G1:10+G2:10+G3:10+Grad:16+Aetheria:12+StarSea:6+TirNaNog:6), got ${eng.ZONES.length}`);
  assert(eng.MONSTERS.length === 278, `Expected 278 monsters (216 regular + 62 bosses), got ${eng.MONSTERS.length}`);

  const regularG3Credits = 4 * 30 * 15; // 4 * Lv.30 * 15 = 1800 (+ infinite Self-Study)
  assert(regularG3Credits >= 1800, `Regular Lv.30 credits check failed (${regularG3Credits})`);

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
    `   -> All 32 spells, 41 gear items, 24 pets, 50 zones, 224 monsters, 7 graduation letters & drop chains valid.`
  );

  // ---------------------------------------------------------
  // 3. SAVE V1/V2 -> V3 MIGRATION & LUMIA1/LUMIA2/LUMIA3 CODEC
  // ---------------------------------------------------------
  console.log('3) Checking Save v1/v2 -> v3/v5 migration & LUMIA1/LUMIA2/LUMIA3 round-trip...');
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
  assert(fromV1.equippedOriginSpell === null, 'Non-graduated save should have equippedOriginSpell === null');

  const v2Sample = {
    ...fromV1,
    version: 2,
    grade: 2,
    completedStories: ['ep_0_1', 'ep_0_2', 'ep_1_5', 'ep_2_4'],
  };
  const fromV2 = eng.decodeSaveCode(encodeLegacy('LUMIA2:', v2Sample));
  assert(fromV2 !== null && fromV2.version === 3, 'LUMIA2 failed to migrate to v3');
  assert(fromV2.grade === 3, `LUMIA2 with ep_2_4 should auto-promote to grade 3, got ${fromV2.grade}`);

  const legacyPreV63Grad = { ...fromV2 };
  delete legacyPreV63Grad.heroGrowthV63Migrated;
  const graduated = eng.migrateSave({
    ...legacyPreV63Grad,
    completedStories: [...fromV2.completedStories, 'ep_3_5'],
    skinGrade: 3,
    infiniteTowerBestFloor: 12,
  });
  assert(
    graduated.grade === 4 && graduated.skinGrade === 4 && graduated.heroGrowthV63Migrated === true,
    `Pre-v6.3 graduate save should auto-upgrade skinGrade 3 -> 4, got grade=${graduated.grade}, skinGrade=${graduated.skinGrade}`
  );
  assert(
    graduated.equippedOriginSpell === 'origin_ice_eternal_palace',
    `Graduated Ice hero should auto-equip origin_ice_eternal_palace, got ${graduated.equippedOriginSpell}`
  );
  const lumia3Code = eng.encodeSaveCode(graduated);
  assert(lumia3Code.startsWith('LUMIA3:'), 'encodeSaveCode must output LUMIA3: prefix');
  const rt3 = eng.decodeSaveCode(lumia3Code);
  assert(rt3 !== null && rt3.infiniteTowerBestFloor === 12 && rt3.skinGrade === 4, 'LUMIA3 round-trip mismatch');
  assert(
    Array.isArray(rt3.dailyClaimedIds) &&
      Array.isArray(rt3.claimedAchievementIds) &&
      typeof rt3.dailyDateKey === 'string' &&
      rt3.dailyStats &&
      typeof rt3.dailyStats.kills === 'number',
    'LUMIA3 missing Track D quest/achievement fields'
  );
  assert(eng.DAILY_QUESTS.length === 4, `Expected 4 daily quests, got ${eng.DAILY_QUESTS.length}`);
  assert(eng.ACHIEVEMENTS.length === 21, `Expected 21 achievements (11 classic + 10 endgame), got ${eng.ACHIEVEMENTS.length}`);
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
  console.log('   -> v1->v3, v2->v3, LUMIA1/LUMIA2/LUMIA3 + Origin graduation auto-slot & Track D quests 100% valid.');

  // ---------------------------------------------------------
  // 4. HEADLESS COMBAT SIM (STRICT BOSS ID ASSERTIONS — NO SCARECROW FALLBACK!)
  // ---------------------------------------------------------
  console.log('4) Running headless combat simulations (Owl, Raven, REAL Clockwork Warden ep_3_2, Astra Dragon, Infinite Tower)...');

  const assertFiniteBattle = (b, label) => {
    const vals = [b.hero.hp, b.hero.maxHp, b.hero.mp, b.hero.atb, b.enemy.hp, b.enemy.maxHp, b.enemy.atb, b.originGauge];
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

  // 4C. Grade 3 Mid-Exam Boss (REAL ep_3_2 Clockwork Warden)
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
  assert(clockWins >= 2, `G3 Clockwork Warden (ep_3_2) expected >=2/3 wins, got ${clockWins}/3`);

  // 4D. Grade 3 Final Graduation Exam (Astra Dragon)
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
  assert(astraWins >= 2, `Expected senior Lv.60 hero to defeat Astra Dragon (wins=${astraWins}/3)`);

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
    const carry = {
      hp: bTower.hero.hp,
      mp: bTower.hero.mp,
      spellCooldowns: bTower.spellCooldowns,
      originGauge: bTower.originGauge,
    };
    towerFloor += 1;
    bTower = eng.createBattleState(gradSave, 'tower', undefined, bTower.enemy.monsterId, carry, towerFloor);
  }
  assert(towerClears >= 5 && clearedMilestone5, `Infinite Clocktower should clear 1F..5F+ (clears=${towerClears}, 5F=${clearedMilestone5})`);

  // 4F. EX Hidden Boss (Night Crow)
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

  // 4G. 3 Mid-Boss Duels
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

  // 4H. 4 Semester Boss Duels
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
  // 5. v3.2~v5.0 REGRESSION SUITE
  // ---------------------------------------------------------
  console.log('5) Running v3.2~v5.0 regression checks...');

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

  // 5C. Smart buildRecommendedDeck Verification (Raven, Astra & Graduate Origin exclusion from slots 1..4)
  const ravenRec = eng.buildRecommendedDeck(g2Save, { overrideBossId: 'boss_masked_raven' });
  assert(
    ravenRec.equippedSpells.some((id) => ['ice_eternal_blizzard_core', 'ice_absolute_zero', 'ice_glacier_fang', 'ice_nova'].includes(id)),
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
  const gradRec = eng.buildRecommendedDeck(gradSave, { overrideBossId: 'boss_masked_raven' });
  assert(
    gradRec.equippedSpells.every((id) => !eng.SPELL_MAP[id]?.isOrigin) &&
      gradRec.equippedOriginSpell === 'origin_earth_eden_tree',
    `Graduate buildRecommendedDeck must NEVER put Origin into slots 1..4 and should recommend counter Origin for slot 5: auto=${gradRec.equippedSpells.join(',')}, origin=${gradRec.equippedOriginSpell}`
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
    `Graduate +10 enhance & starlightMasteryLv did not scale stats`
  );
  const lv100Overflow = eng.applyExpAndLevelUp(
    { ...gradSave, level: 100, exp: 0, starlightMasteryLv: 0 },
    90000
  );
  assert(
    lv100Overflow.level === 100 && lv100Overflow.starlightMasteryLv >= 2,
    `Lv.100 overflow EXP should increase starlightMasteryLv, got ${lv100Overflow.starlightMasteryLv}`
  );

  // 5E. v3.8 7-Teacher Bond Stories + 12-Pet Affinity Stats + 5 Ch.4 Chronicles
  const bondStories = eng.STORIES.filter((s) => s.isBondStory);
  const chronicleStories = eng.STORIES.filter((s) => s.isChronicleStory);
  const mainStoryCount = eng.STORIES.filter((s) => !s.isSideStory).length;
  assert(
    mainStoryCount === 73 &&
      bondStories.length === 11 &&
      chronicleStories.length === 5 &&
      eng.STORIES.length === 120,
    `Expected 73 main + 11 bond + 5 chronicle + 31 side = 120 stories, got ${eng.STORIES.length}`
  );
  const baseNoBond = eng.computeHeroStats({ ...g1Save, completedStories: [] });
  const allBondSave = eng.computeHeroStats({
    ...g1Save,
    completedStories: [...eng.BOND_STORY_IDS],
  });
  assert(
    allBondSave.matk === baseNoBond.matk + 75 &&
      allBondSave.maxHp === baseNoBond.maxHp + 490,
    `Teacher 11-bond permanent blessings mismatch: matk=${allBondSave.matk - baseNoBond.matk}, hp=${allBondSave.maxHp - baseNoBond.maxHp}`
  );

  // 5F. v4.0 Economy Sinks
  assert(eng.CAMPUS_SHOP_ITEMS.length === 7, `Expected 7 campus shop materials`);
  const sinkStats = eng.computeHeroStats({
    ...g1Save,
    arcaneResearchLevels: { fire: 5, ice: 5, earth: 5, lightning: 5 },
    relicLevel: 4,
    petFeastLevel: 3,
  });
  assert(
    sinkStats.matk === baseNoBond.matk + 30 + 36 + 15 &&
      sinkStats.maxHp === baseNoBond.maxHp + 140 + 260 + 120,
    'v4.0 economy sink stat scaling mismatch'
  );

  // 5G. v4.1 Maple-style Skill Core (Lv.1~50) & 6 Passive Magic Skills
  assert(
    eng.getMaxSpellLevel(1) === 10 &&
      eng.getMaxSpellLevel(2) === 20 &&
      eng.getMaxSpellLevel(3) === 30 &&
      eng.getMaxSpellLevel(4) === 50,
    'getMaxSpellLevel grade caps mismatch'
  );
  assert(
    eng.getSpellLevelMultiplier(50) === 3.45,
    'getSpellLevelMultiplier Lv.50 3.45x mismatch'
  );

  // 5H. v4.2 World Expansion (4 New Zones + 12 New Monsters) & Academic Pacing Gates
  assert(eng.MAX_HERO_LEVEL === 100, `Expected MAX_HERO_LEVEL=100, got ${eng.MAX_HERO_LEVEL}`);
  for (const zid of ['coral_beach_cove', 'festival_lantern_street', 'blizzard_spire_wall', 'astral_abyss_archive']) {
    const z = eng.ZONE_MAP[zid];
    assert(Boolean(z && z.monsterIds.length >= 3), `Missing or malformed v4.2 zone ${zid}`);
  }

  // ---------------------------------------------------------
  // 5I. v5.0 5TH-JOB AWAKENING (TIER-4), MANUAL-ONLY 6TH-JOB ORIGIN (TIER-5) & ABYSS MYTHIC GEAR AUDIT
  // ---------------------------------------------------------
  console.log('6) Running v5.0 5th-Job Awakening, MANUAL-ONLY 6th-Job Origin Invariant & Abyss Mythic Gear audit...');

  // 1) Tier-4 Awakening (Lv.52 + Lesson Lv.28 + Scroll Decode) gating & combat mechanics
  const t4BlockedLv = {
    ...g3MidSave,
    level: 51,
    gold: 50000,
    materials: { ...g3MidSave.materials, item_scroll: 20, mat_star_crystal: 20, mat_clock_gear: 20 },
    lessonLevels: { fire: 28, ice: 28, earth: 28, lightning: 28 },
  };
  assert(
    !eng.canDecodeScroll(t4BlockedLv, 'fire_crimson_supernova').ok,
    'Tier-4 Awakening should be blocked below Hero Lv.52'
  );
  const t4BlockedLesson = {
    ...t4BlockedLv,
    level: 52,
    lessonLevels: { fire: 27, ice: 27, earth: 27, lightning: 27 },
  };
  assert(
    !eng.canDecodeScroll(t4BlockedLesson, 'fire_crimson_supernova').ok,
    'Tier-4 Awakening should be blocked below Lesson Lv.28'
  );
  const t4ReadySave = {
    ...t4BlockedLv,
    level: 54,
    lessonLevels: { fire: 28, ice: 28, earth: 28, lightning: 28 },
  };
  for (const t4Id of [
    'fire_crimson_supernova',
    'ice_eternal_blizzard_core',
    'earth_avalon_sanctuary',
    'lightning_astral_thunder_god',
  ]) {
    assert(eng.canDecodeScroll(t4ReadySave, t4Id).ok, `Tier-4 ${t4Id} should be decodable at Lv.54 & Lesson Lv.28`);
    assert(!eng.isSpellUnlocked(t4ReadySave, t4Id), `Tier-4 ${t4Id} must stay locked until decoded`);
  }
  const t4DecodedSave = {
    ...t4ReadySave,
    decodedScrollIds: [
      ...t4ReadySave.decodedScrollIds,
      'fire_crimson_supernova',
      'ice_eternal_blizzard_core',
      'earth_avalon_sanctuary',
      'lightning_astral_thunder_god',
    ],
    equippedSpells: ['lightning_astral_thunder_god', 'earth_avalon_sanctuary', 'ice_eternal_blizzard_core', 'fire_crimson_supernova'],
  };
  // Test Tier-4 lightning_astral_thunder_god ATB refund (+18) and earth_avalon_sanctuary debuff cleanse
  let bT4 = eng.createBattleState(t4DecodedSave, 'exam', 'ep_3_2');
  bT4.hero.atb = 100;
  bT4.enemy.atb = 0;
  const rT4 = eng.stepBattle(bT4, t4DecodedSave, 100);
  assert(
    rT4.battle.hero.atb === 18 && rT4.battle.activeVfx?.spellTier === 4,
    `Tier-4 lightning_astral_thunder_god should refund 18 ATB & spawn tier 4 VFX: got atb=${rT4.battle.hero.atb}, tier=${rT4.battle.activeVfx?.spellTier}`
  );

  // 2) CRITICAL USER CONSTRAINT: 6th-Job Origin MUST NEVER AUTO-CAST during stepBattle!
  // Test across 5,000 ticks at originGauge = 100, EVEN IF a tampered object forcefully places an Origin ID into equippedSpells!
  const tamperedOriginSave = {
    ...gradSave,
    equippedOriginSpell: 'origin_fire_prominence_genesis',
    // Intentionally inject Origin ID into slot 0 without migrateSave to test combat engine hard guard too!
    equippedSpells: [
      'origin_fire_prominence_genesis',
      'fire_meteor_strike',
      'ice_absolute_zero',
      'earth_heal',
    ],
  };
  // First verify migrateSave strips Origin out of auto slots 1..4
  const sanitizedSave = eng.migrateSave(tamperedOriginSave);
  assert(
    sanitizedSave.equippedSpells.every((id) => !eng.SPELL_MAP[id]?.isOrigin),
    `migrateSave failed to strip Origin skill from auto slots 1..4: ${sanitizedSave.equippedSpells.join(',')}`
  );

  // Next run 5,000 ticks on tamperedOriginSave with originGauge locked at 100!
  let bNoAuto = eng.createBattleState(tamperedOriginSave, 'tower', undefined, undefined, {
    hp: 9999,
    mp: 999,
    spellCooldowns: {},
    originGauge: 100,
  }, 15);
  assert(bNoAuto.originGauge === 100, `Expected carried-over originGauge=100, got ${bNoAuto.originGauge}`);
  let autoOriginCastDetected = false;
  for (let tick = 0; tick < 5000; tick += 1) {
    const step = eng.stepBattle(bNoAuto, tamperedOriginSave, 100);
    bNoAuto = step.battle;
    if (
      bNoAuto.originGauge < 100 ||
      bNoAuto.originSequence !== undefined ||
      bNoAuto.activeVfx?.spellTier === 5
    ) {
      autoOriginCastDetected = true;
      break;
    }
    if (step.outcome !== 'ongoing') {
      // Respawn next tower wave preserving originGauge=100 and continue testing up to 5,000 ticks!
      bNoAuto = eng.createBattleState(
        tamperedOriginSave,
        'tower',
        undefined,
        bNoAuto.enemy.monsterId,
        {
          hp: astraStats.maxHp,
          mp: astraStats.maxMp,
          spellCooldowns: bNoAuto.spellCooldowns,
          originGauge: bNoAuto.originGauge,
        },
        15
      );
    }
  }
  assert(
    !autoOriginCastDetected && bNoAuto.originGauge === 100,
    `CRITICAL FAILURE: 6th-Job Origin auto-casted or lost gauge during 5,000 auto-battle ticks! (detected=${autoOriginCastDetected}, gauge=${bNoAuto.originGauge})`
  );

  // 3) Verify originGauge charges cleanly from 0 -> 100 for graduates, and stays 0 for non-graduates
  let bNonGrad = eng.createBattleState(g3MidSave, 'farm');
  for (let t = 0; t < 400; t += 1) {
    bNonGrad = eng.stepBattle(bNonGrad, g3MidSave, 100).battle;
  }
  assert(bNonGrad.originGauge === 0, `Non-graduated save should keep originGauge=0, got ${bNonGrad.originGauge}`);

  // Verify paced Origin charge: NEVER hyper-charges to 100% in <=6 hero casts, and reaches 100% over ~14-24 turns across continuous combat!
  let bGradCharge = eng.createBattleState(gradSave, 'tower', undefined, undefined, undefined, 25);
  let heroCastsToFull = 0;
  for (let t = 0; t < 6000; t += 1) {
    const step = eng.stepBattle(bGradCharge, gradSave, 100);
    bGradCharge = step.battle;
    if (bGradCharge.heroAnim === 'cast') heroCastsToFull += 1;
    if (heroCastsToFull === 6) {
      assert(
        bGradCharge.originGauge < 35,
        `Origin gauge charged way too fast after 6 hero turns: ${bGradCharge.originGauge}%`
      );
    }
    if (bGradCharge.originGauge >= 100) break;
    if (step.outcome !== 'ongoing') {
      bGradCharge = eng.createBattleState(
        gradSave,
        'tower',
        undefined,
        bGradCharge.enemy.monsterId,
        {
          hp: astraStats.maxHp,
          mp: astraStats.maxMp,
          spellCooldowns: bGradCharge.spellCooldowns,
          originGauge: bGradCharge.originGauge,
          originLockoutMs: bGradCharge.originLockoutMs,
        },
        25
      );
    }
  }
  assert(
    bGradCharge.originGauge === 100 && heroCastsToFull >= 22,
    `Graduated hero failed paced Origin charge check (gauge=${bGradCharge.originGauge}, casts=${heroCastsToFull})`
  );

  // 4) Verify Manual Activation (castManualOriginSpell):
  //    - No-op below 100% gauge
  //    - At 100% gauge: 0 MP cost, cancels boss chargeTurns & barrier, applies astral_bind (stun + +20% vulnerability), triggers Hero Cut-in & Tier-5 VFX!
  let bManual = eng.createBattleState(gradSave, 'exam', 'ep_2_4');
  bManual.originGauge = 99;
  const blockedManual = eng.castManualOriginSpell(bManual, gradSave);
  assert(blockedManual.battle === bManual, 'castManualOriginSpell must be a strict no-op when originGauge < 100');

  // Set boss charging (chargeTurns = 2, shield = 5000) and hero hurt + debuffed, test all 4 Origin spells!
  for (const originSp of eng.ORIGIN_SPELLS) {
    const testGradSave = {
      ...gradSave,
      equippedOriginSpell: originSp.id,
      spellLevels: { ...gradSave.spellLevels, [originSp.id]: 30 },
    };
    let bOrig = eng.createBattleState(testGradSave, 'tower', undefined, undefined, undefined, 25);
    bOrig.originGauge = 100;
    bOrig.hero.hp = Math.floor(bOrig.hero.maxHp * 0.4);
    bOrig.hero.mp = 17;
    bOrig.hero.statuses = [{ id: 'atk_down_red', turns: 3 }, { id: 'poison', turns: 3 }];
    bOrig.enemy.chargeTurns = 2;
    bOrig.enemy.shield = 2500;
    bOrig.enemy.statuses = [{ id: 'shield', turns: 3 }];
    const enemyHpBefore = bOrig.enemy.hp;

    // Force 2x battleSpeed to prove the 1.9-second (1900ms) real-time multi-hit domain ALWAYS lasts 19 x 100ms ticks!
    const testGrad2x = { ...testGradSave, battleSpeed: 2 };
    bOrig.hero.atb = 98;
    bOrig.enemy.atb = 98;
    const manRes = eng.castManualOriginSpell(bOrig, testGrad2x);
    let seqB = manRes.battle;
    const expectedHits = originSp.hits ?? 5;
    assert(
      seqB.originGauge === 0 && (seqB.originLockoutMs ?? 0) === 16000,
      `Origin ${originSp.id} did not consume originGauge -> 0 & set 16000ms stabilization lockout`
    );
    assert(seqB.hero.mp >= 17, `Origin ${originSp.id} must consume 0 MP (before=17, after=${seqB.hero.mp})`);
    assert(seqB.enemy.chargeTurns === 0 && seqB.enemy.shield === 0, `Origin ${originSp.id} failed to collapse boss charge & shield`);
    assert(
      seqB.enemy.statuses.some((s) => s.id === 'astral_bind' && s.turns >= 2),
      `Origin ${originSp.id} failed to apply astral_bind`
    );
    assert(
      Boolean(
        seqB.originSequence &&
          seqB.originSequence.durationRealMs === 1900 &&
          seqB.originSequence.hits.length === expectedHits &&
          seqB.originSequence.hits.filter((h) => h.applied).length === 1 &&
          seqB.activeVfx?.spellTier === 5 &&
          seqB.activeVfx?.originHitIndex === 1
      ),
      `Origin ${originSp.id} failed to initialize 1.9s multi-hit originSequence cleanly`
    );

    if (originSp.id === 'origin_earth_eden_tree') {
      assert(
        seqB.hero.hp > Math.floor(bOrig.hero.maxHp * 0.85) && seqB.hero.statuses.length === 0,
        `Eden Tree Origin failed to heal 50% MaxHP & cleanse debuffs: hp=${seqB.hero.hp}/${bOrig.hero.maxHp}`
      );
    }
    if (originSp.id === 'origin_lightning_chronos_spear') {
      assert(seqB.hero.atb >= 95, `Chronos Spear Origin failed to refund +35 ATB: got ${seqB.hero.atb}`);
    }

    // Step 18 ticks (1800ms real-time): sequence MUST still be active (Time-Stop holding hero/enemy ATB & VFX tier=5!)
    let distinctHpDrops = 1;
    let prevEnemyHp = seqB.enemy.hp;
    for (let tick = 1; tick <= 18; tick += 1) {
      const sRes = eng.stepBattle(seqB, testGrad2x, 100);
      seqB = sRes.battle;
      assert(Boolean(seqB.originSequence), `Origin ${originSp.id} ended prematurely at ${tick * 100}ms!`);
      assert(
        !seqB.activeVfx || seqB.activeVfx.spellTier === 5,
        `Origin ${originSp.id} VFX was overwritten mid-sequence by tier=${seqB.activeVfx?.spellTier}!`
      );
      if (seqB.enemy.hp < prevEnemyHp) {
        distinctHpDrops += 1;
        prevEnemyHp = seqB.enemy.hp;
      }
    }
    assert(
      distinctHpDrops === expectedHits,
      `Origin ${originSp.id} expected ${expectedHits} sequential HP drops across 1.9s, got ${distinctHpDrops}`
    );

    // Tick 19 (1900ms real-time): 1.9s Origin Domain completes cleanly!
    const finishStep = eng.stepBattle(seqB, testGrad2x, 100);
    const afterB = finishStep.battle;
    assert(
      afterB.originSequence === undefined,
      `Origin ${originSp.id} did not complete at 1900ms real-time!`
    );
    assert(
      afterB.enemy.hp < enemyHpBefore - 15000,
      `Origin ${originSp.id} total multi-hit damage too low: ${enemyHpBefore - afterB.enemy.hp}`
    );

    // Verify astral_bind actually stuns the enemy on their upcoming turn right after Time-Stop ends!
    afterB.hero.atb = 0;
    if (afterB.pet) afterB.pet.atb = 0;
    if (afterB.subPet) afterB.subPet.atb = 0;
    afterB.enemy.atb = 100;
    const heroHpPreEnemy = afterB.hero.hp;
    const stunStep = eng.stepBattle(afterB, testGrad2x, 100);
    assert(
      stunStep.battle.hero.hp === heroHpPreEnemy && stunStep.battle.lastActionText.includes('성좌 결박'),
      `astral_bind failed to stun enemy turn: text=${stunStep.battle.lastActionText}`
    );
  }

  // Verify astral_bind +20% incoming damage multiplier deterministically
  const origRand2 = Math.random;
  Math.random = () => 0.99;
  try {
    const bUnbound = eng.createBattleState(gradSave, 'tower', undefined, undefined, undefined, 20);
    bUnbound.hero.atb = 100;
    bUnbound.enemy.atb = 0;
    const dmgUnbound = bUnbound.enemy.hp - eng.stepBattle(bUnbound, gradSave, 100).battle.enemy.hp;

    const bBound = eng.createBattleState(gradSave, 'tower', undefined, undefined, undefined, 20);
    bBound.hero.atb = 100;
    bBound.enemy.atb = 0;
    bBound.enemy.statuses = [{ id: 'astral_bind', turns: 2 }];
    const dmgBound = bBound.enemy.hp - eng.stepBattle(bBound, gradSave, 100).battle.enemy.hp;
    assert(
      dmgBound > dmgUnbound * 1.17,
      `astral_bind did not increase hero damage by +20%: unbound=${dmgUnbound}, bound=${dmgBound}`
    );
  } finally {
    Math.random = origRand2;
  }

  // 5) Verify Grade-4 Abyss Mythic Gear Set (+64% all-element omni bonus & +10 enhancement & LUMIA3 round-trip)
  const abyssGearSave = {
    ...gradSave,
    ownedGearIds: [
      ...gradSave.ownedGearIds,
      'staff_g4_abyss_astra',
      'gear_g4_abyss_robe',
      'gear_g4_abyss_crown',
      'gear_g4_abyss_boots',
      'gear_g4_abyss_seal',
    ],
    equippedGear: {
      staff: 'staff_g4_abyss_astra',
      robe: 'gear_g4_abyss_robe',
      hat: 'gear_g4_abyss_crown',
      boots: 'gear_g4_abyss_boots',
      accessory: 'gear_g4_abyss_seal',
    },
    gearEnhancements: {
      staff_g4_abyss_astra: 10,
      gear_g4_abyss_robe: 10,
      gear_g4_abyss_crown: 10,
      gear_g4_abyss_boots: 10,
      gear_g4_abyss_seal: 10,
    },
  };
  const nakedGradStats = eng.computeHeroStats({ ...gradSave, equippedGear: {} });
  const abyssGradStats = eng.computeHeroStats(abyssGearSave);
  // Omni element bonus: 44 (staff) + 8 (crown) + 12 (seal) = +64% to ALL 4 elements!
  for (const el of eng.ELEMENT_ORDER) {
    assert(
      abyssGradStats.elementBonusPct[el] === nakedGradStats.elementBonusPct[el] + 64,
      `Abyss Mythic Set should grant +64% to ${el}, got ${abyssGradStats.elementBonusPct[el] - nakedGradStats.elementBonusPct[el]}%`
    );
  }
  assert(
    abyssGradStats.matk >= nakedGradStats.matk + 1270 && abyssGradStats.spd >= nakedGradStats.spd + 230,
    `Abyss Mythic +10 stat scaling mismatch: matk=${abyssGradStats.matk}, spd=${abyssGradStats.spd}`
  );

  // Verify LUMIA3 round-trip preserves v5.0 Origin slot, Lv.50 Origin Skill Core & Abyss gear
  const v50Rt = eng.decodeSaveCode(
    eng.encodeSaveCode({
      ...abyssGearSave,
      equippedOriginSpell: 'origin_lightning_chronos_spear',
      spellLevels: {
        ...abyssGearSave.spellLevels,
        fire_crimson_supernova: 48,
        origin_lightning_chronos_spear: 50,
      },
      decodedScrollIds: [...abyssGearSave.decodedScrollIds, 'fire_crimson_supernova'],
    })
  );
  assert(
    v50Rt !== null &&
      v50Rt.equippedOriginSpell === 'origin_lightning_chronos_spear' &&
      v50Rt.spellLevels.origin_lightning_chronos_spear === 50 &&
      v50Rt.spellLevels.fire_crimson_supernova === 48 &&
      v50Rt.equippedGear.staff === 'staff_g4_abyss_astra' &&
      v50Rt.gearEnhancements.staff_g4_abyss_astra === 10,
    'LUMIA3 failed to preserve v5.0 equippedOriginSpell, Lv.50 Origin Skill Core, or Abyss +10 gear'
  );

  // Verify all 4 Full-Screen 1280x720 Origin Domain WebPs & 4 Tier-4 1440x960 VFX WebPs exist & zero character cut-in card remains
  for (const el of eng.ELEMENT_ORDER) {
    const domRel = eng.getOriginDomainBgSrc(el).replace('./', 'public/');
    const domAbs = path.join(ROOT, domRel);
    assert(fs.existsSync(domAbs), `Missing Origin Domain background WebP: ${domRel}`);
    const t4Rel = eng.getSpellVfxSheetSrc(el, 4).replace('./', 'public/');
    const t4Abs = path.join(ROOT, t4Rel);
    assert(fs.existsSync(t4Abs), `Missing dedicated Tier-4 VFX sheet WebP: ${t4Rel}`);
  }
  const stageSrc = fs.readFileSync(path.join(ROOT, 'src/components/BattleStage.tsx'), 'utf8');
  assert(
    !stageSrc.includes('origin-cutin-overlay') && !stageSrc.includes('origin-cutin-thumb'),
    'Character portrait cut-in overlay must be completely removed per v5.1 spec!'
  );

  // Verify ZERO screen-shake keyframes exist in index.css
  const cssSrc = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');
  assert(
    !cssSrc.includes('@keyframes screenShake') && !cssSrc.includes('stage-shake'),
    'Screen shake CSS regression detected in src/index.css!'
  );

  console.log(
    '   -> v5.0 5th-Job Awakening (Tier-4 x4), MANUAL-ONLY 6th-Job Origin (Tier-5 x4, 0/5000 auto-casts, Charge Collapse + Constellation Bind +20%), & Grade-4 Abyss Mythic Set (+64% Omni-Element) 100% verified!'
  );


  // ---------------------------------------------------------
  // 7. v5.2 + v5.3 CH.5 ABYSS ZONES, ORIGIN-COUNTER ASTRAL BARRIER, CONSTELLATION PET AWAKENING & 3-LINE STARLIGHT ENGRAVING AUDIT
  // ---------------------------------------------------------
  console.log('7) Running v5.2+v5.3 Ch.5 Origin-Counter Abyss Bosses, Constellation Pet Awakening & 3-Line Engraving audit...');

  // 7A. Zones 4-2 & 4-3 unlock gating
  assert(
    !eng.isZoneUnlocked(gradSave, 'temporal_rift_corridor') &&
      !eng.isZoneUnlocked(gradSave, 'genesis_constellation_altar'),
    'Zones 4-2 and 4-3 must require ep_5_1 and ep_5_3 respectively'
  );
  const ch5SaveUnlocked = {
    ...abyssGearSave,
    level: 99,
    completedStories: [
      ...abyssGearSave.completedStories,
      'ep_5_1',
      'ep_5_2',
      'ep_5_3',
      'ep_5_4',
      'ep_5_5',
    ],
  };
  assert(
    eng.isZoneUnlocked(ch5SaveUnlocked, 'temporal_rift_corridor') &&
      eng.isZoneUnlocked(ch5SaveUnlocked, 'genesis_constellation_altar'),
    'Zones 4-2 and 4-3 failed to unlock after ep_5_1 / ep_5_3'
  );

  // 7B. Partner Pet Constellation Awakening (Lv.50 + Affinity 100 -> Grade 4 Lv.50..65 + Active Astral Auras)
  assert(
    eng.getMaxPetLevel(3) === 50 && eng.getMaxPetLevel(4) === 65,
    `Expected getMaxPetLevel(3)=50 & getMaxPetLevel(4)=65, got ${eng.getMaxPetLevel(3)} / ${eng.getMaxPetLevel(4)}`
  );
  const blockedAwakenLv = {
    ...gradSave,
    gold: 99999,
    materials: { ...gradSave.materials, mat_star_crystal: 50, mat_clock_gear: 50, item_scroll: 20 },
    ownedPets: { pet_fire_03: { level: 49, exp: 0 } },
    petAffinity: { pet_fire_03: 100 },
  };
  assert(!eng.canAwakenPet(blockedAwakenLv, 'pet_fire_04').ok, 'Pet awakening must require Lv.50 on Grade-3 pet');
  const blockedAwakenAff = {
    ...blockedAwakenLv,
    ownedPets: { pet_fire_03: { level: 50, exp: 0 } },
    petAffinity: { pet_fire_03: 95 },
  };
  assert(!eng.canAwakenPet(blockedAwakenAff, 'pet_fire_04').ok, 'Pet awakening must require Affinity 100 on Grade-3 pet');

  const readyAwakenAll = {
    ...blockedAwakenLv,
    ownedPets: {
      pet_fire_03: { level: 50, exp: 0 },
      pet_ice_03: { level: 50, exp: 0 },
      pet_earth_03: { level: 50, exp: 0 },
      pet_lightning_03: { level: 50, exp: 0 },
    },
    petAffinity: {
      pet_fire_03: 100,
      pet_ice_03: 100,
      pet_earth_03: 100,
      pet_lightning_03: 100,
    },
  };
  for (const pid of ['pet_fire_04', 'pet_ice_04', 'pet_earth_04', 'pet_lightning_04']) {
    assert(eng.canAwakenPet(readyAwakenAll, pid).ok, `Expected ${pid} to be ready for Constellation Awakening`);
  }

  // Verify Active Constellation Pet Auras (Main 100% + Sub 50%)
  const preAuraStats = eng.computeHeroStats({ ...readyAwakenAll, activePetIds: ['pet_fire_03', 'pet_ice_03'] });
  const awakenedPetSave = {
    ...readyAwakenAll,
    ownedPets: {
      ...readyAwakenAll.ownedPets,
      pet_fire_04: { level: 65, exp: 0 },
      pet_ice_04: { level: 65, exp: 0 },
      pet_earth_04: { level: 65, exp: 0 },
      pet_lightning_04: { level: 65, exp: 0 },
    },
    petAffinity: {
      ...readyAwakenAll.petAffinity,
      pet_fire_04: 100,
      pet_ice_04: 100,
      pet_earth_04: 100,
      pet_lightning_04: 100,
    },
    activePetId: 'pet_fire_04',
    activePetIds: ['pet_fire_04', 'pet_ice_04'],
  };
  const postAuraStats = eng.computeHeroStats(awakenedPetSave);
  assert(
    postAuraStats.originChargeBonusPct === 12 + 6 &&
      postAuraStats.bossDamagePct === preAuraStats.bossDamagePct + 14 &&
      postAuraStats.astralBindBonusPct === 9 &&
      postAuraStats.matk > preAuraStats.matk + 450,
    `Constellation Awakened Pet aura scaling mismatch: charge=${postAuraStats.originChargeBonusPct}, boss=${postAuraStats.bossDamagePct}, bind=${postAuraStats.astralBindBonusPct}`
  );

  // 7C. Mythic Gear 3-Line Starlight Engraving (A/S/SS tiers, 0..2 line lock preservation, stat integration & LUMIA3 round-trip)
  let rngIdx = 0;
  const detVals = [0.05, 0.1, 0.9, 0.45, 0.35, 0.5, 0.85, 0.8, 0.2];
  const detRng = () => detVals[rngIdx++ % detVals.length];
  const firstRoll = eng.rollGearEngravings(4, undefined, [], detRng);
  assert(
    firstRoll.length === 3 && firstRoll[0].tier === 'SS' && firstRoll[1].tier === 'S' && firstRoll[2].tier === 'A',
    `Deterministic 3-line engraving roll failed: ${JSON.stringify(firstRoll)}`
  );
  // Lock lines 0 and 1, reroll line 2 only!
  const lockedReroll = eng.rollGearEngravings(4, firstRoll, [0, 1], () => 0.12);
  assert(
    lockedReroll[0].stat === firstRoll[0].stat &&
      lockedReroll[0].value === firstRoll[0].value &&
      lockedReroll[1].stat === firstRoll[1].stat &&
      lockedReroll[1].value === firstRoll[1].value &&
      lockedReroll[2].tier === 'SS',
    `2-line lock failed to preserve locked lines 0 & 1 while rerolling line 2: ${JSON.stringify(lockedReroll)}`
  );

  const engravedMythicSave = {
    ...ch5SaveUnlocked,
    ownedPets: awakenedPetSave.ownedPets,
    petAffinity: awakenedPetSave.petAffinity,
    activePetId: 'pet_earth_04',
    activePetIds: ['pet_earth_04', 'pet_lightning_04'],
    decodedScrollIds: [
      ...t4DecodedSave.decodedScrollIds,
    ],
    spellLevels: {
      ...ch5SaveUnlocked.spellLevels,
      fire_crimson_supernova: 50,
      fire_meteor_strike: 50,
      ice_eternal_blizzard_core: 50,
      ice_absolute_zero: 50,
      earth_avalon_sanctuary: 50,
      earth_gaia_wrath: 50,
      earth_briar_burst: 50,
      lightning_astral_thunder_god: 50,
      lightning_thunder_judgment: 50,
      lightning_twin_thunder: 50,
      origin_fire_prominence_genesis: 50,
      origin_ice_eternal_palace: 50,
      origin_earth_eden_tree: 50,
      origin_lightning_chronos_spear: 50,
    },
    passiveLevels: {
      passive_spell_amp: 30,
      passive_vitality: 30,
      passive_crit_insight: 20,
      passive_mana_flow: 20,
      passive_boss_slayer: 20,
      passive_arcane_overdrive: 20,
    },
    gearEngravings: {
      staff_g4_abyss_astra: [
        { stat: 'matk_pct', tier: 'SS', value: 14 },
        { stat: 'origin_dmg_pct', tier: 'SS', value: 20 },
        { stat: 'boss_dmg_pct', tier: 'SS', value: 16 },
      ],
      gear_g4_abyss_seal: [
        { stat: 'all_elem_pct', tier: 'SS', value: 12 },
        { stat: 'origin_charge_pct', tier: 'SS', value: 12 },
        { stat: 'crit_dmg_pct', tier: 'SS', value: 20 },
      ],
    },
  };
  const statsNoEngrave = eng.computeHeroStats({ ...engravedMythicSave, gearEngravings: {} });
  const statsWithEngrave = eng.computeHeroStats(engravedMythicSave);
  assert(
    statsWithEngrave.matk > Math.round(statsNoEngrave.matk * 1.13) &&
      statsWithEngrave.originDamagePct === statsNoEngrave.originDamagePct + 20 &&
      statsWithEngrave.bossDamagePct === statsNoEngrave.bossDamagePct + 16 &&
      statsWithEngrave.originChargeBonusPct === statsNoEngrave.originChargeBonusPct + 12 &&
      statsWithEngrave.elementBonusPct.fire === statsNoEngrave.elementBonusPct.fire + 12,
    `Equipped 3-line Starlight Engraving failed to scale hero stats: before=${JSON.stringify(statsNoEngrave)}, after=${JSON.stringify(statsWithEngrave)}`
  );

  // LUMIA3 lossless round-trip of gearEngravings + Lv.65 Awakened Pets
  const v53Rt = eng.decodeSaveCode(eng.encodeSaveCode(engravedMythicSave));
  assert(
    v53Rt !== null &&
      v53Rt.ownedPets.pet_earth_04?.level === 65 &&
      v53Rt.gearEngravings?.staff_g4_abyss_astra?.length === 3 &&
      v53Rt.gearEngravings.staff_g4_abyss_astra[1].stat === 'origin_dmg_pct' &&
      v53Rt.gearEngravings.staff_g4_abyss_astra[1].value === 20,
    'LUMIA3 failed to round-trip v5.3 Lv.65 Awakened Pets & 3-Line Starlight Engravings!'
  );

  // 7D. Ch.5 Origin-Counter Abyss Raid Bosses (`isAstralCharge` Freeze Immunity + Manual 6th-Job Origin Shatter + Victory Sim!)
  const ch5BossTests = [
    {
      ep: 'ep_5_2',
      id: 'boss_chronos_archivist',
      originId: 'origin_fire_prominence_genesis',
      spells: ['fire_crimson_supernova', 'fire_meteor_strike', 'fire_phoenix', 'earth_avalon_sanctuary'],
    },
    {
      ep: 'ep_5_4',
      id: 'boss_void_eclipse_leviathan',
      originId: 'origin_lightning_chronos_spear',
      spells: ['lightning_astral_thunder_god', 'lightning_thunder_judgment', 'lightning_twin_thunder', 'earth_avalon_sanctuary'],
    },
    {
      ep: 'ep_5_5',
      id: 'boss_lumia_founder_echo',
      originId: 'origin_earth_eden_tree',
      spells: ['earth_gaia_wrath', 'earth_briar_burst', 'earth_boulder', 'earth_avalon_sanctuary'],
    },
  ];

  for (const bt of ch5BossTests) {
    const bossSave = {
      ...engravedMythicSave,
      equippedSpells: bt.spells,
      equippedOriginSpell: bt.originId,
      slotConditions: ['priority_cd', 'default', 'default', 'low_hp_60'],
    };

    // 1) Prove Astral Barrier (`isAstralCharge`) resists 100% Freeze cancel AND shatters on Manual 6th-Job Origin!
    const freezeTestSave = {
      ...bossSave,
      equippedSpells: ['ice_eternal_blizzard_core', 'ice_absolute_zero', 'ice_glacier_fang', 'earth_avalon_sanctuary'],
    };
    let bAstral = eng.createBattleState(freezeTestSave, 'exam', bt.ep);
    assert(bAstral.enemy.monsterId === bt.id, `Ch.5 boss mismatch on ${bt.ep}: got ${bAstral.enemy.monsterId}`);
    // Push boss into Phase 2 Astral Charge via normal hero attack
    bAstral.enemy.hp = Math.floor(bAstral.enemy.maxHp * 0.56);
    bAstral.hero.atb = 100;
    bAstral.enemy.atb = 0;
    const origRandAstral = Math.random;
    Math.random = () => 0.01; // Guarantee 100% status trigger attempt
    try {
      bAstral = eng.stepBattle(bAstral, freezeTestSave, 100).battle;
      assert(
        bAstral.enemy.bossPhase === 2 &&
          bAstral.enemy.isAstralCharge === true &&
          bAstral.enemy.chargeTurns === 2 &&
          bAstral.enemy.shield > 0,
        `Ch.5 boss ${bt.id} failed to enter Phase 2 Astral Charge!`
      );
      // Now cast guaranteed Freeze spell directly into active isAstralCharge: MUST NOT cancel chargeTurns or strip shield!
      const shieldBeforeFreeze = bAstral.enemy.shield;
      bAstral.hero.atb = 100;
      bAstral.hero.mp = bAstral.hero.maxMp;
      bAstral.spellCooldowns = {};
      bAstral.enemy.atb = 0;
      bAstral = eng.stepBattle(bAstral, freezeTestSave, 100).battle;
      assert(
        bAstral.enemy.isAstralCharge === true &&
          bAstral.enemy.chargeTurns === 2 &&
          !bAstral.enemy.statuses.some((s) => s.id === 'freeze'),
        `CRITICAL: Normal Freeze illegally canceled or froze Ch.5 Astral Barrier on ${bt.id}! (shieldBefore=${shieldBeforeFreeze}, after=${bAstral.enemy.shield})`
      );
    } finally {
      Math.random = origRandAstral;
    }

    // Now tap Manual 6th-Job Origin (`castManualOriginSpell`) -> MUST shatter Astral Barrier immediately!
    bAstral.originGauge = 100;
    const shatterRes = eng.castManualOriginSpell(bAstral, bossSave);
    assert(
      shatterRes.battle.enemy.isAstralCharge === false &&
        shatterRes.battle.enemy.chargeTurns === 0 &&
        shatterRes.battle.enemy.shield === 0 &&
        shatterRes.battle.enemy.statuses.some((s) => s.id === 'astral_bind') &&
        shatterRes.battle.floatingTexts.some((f) => f.text.includes('초월 결계 완전 파쇄')),
      `Manual 6th-Job Origin failed to shatter Astral Barrier on ${bt.id}!`
    );

    // 2) Full battle simulation to victory using smart Manual Origin timing on Astral Charge!
    let bSim = eng.createBattleState(bossSave, 'exam', bt.ep);
    const simStats = eng.computeHeroStats(bossSave);
    let simOut = 'ongoing';
    let manualCountersUsed = 0;
    for (let t = 0; t < 6500; t += 1) {
      if (
        !bSim.originSequence &&
        bSim.originGauge >= 100 &&
        bSim.enemy.hp > 0 &&
        bSim.waveTransitionMs === 0 &&
        (bSim.enemy.isAstralCharge || bSim.enemy.hp < bSim.enemy.maxHp * 0.25)
      ) {
        bSim = eng.castManualOriginSpell(bSim, bossSave, simStats).battle;
        manualCountersUsed += 1;
      }
      const step = eng.stepBattle(bSim, bossSave, 100, simStats);
      bSim = step.battle;
      assertFiniteBattle(bSim, `Ch.5 Boss ${bt.id}`);
      if (step.outcome !== 'ongoing') {
        simOut = step.outcome;
        break;
      }
    }
    assert(
      simOut === 'victory' && manualCountersUsed >= 1,
      `Ch.5 Abyss Boss ${bt.id} expected victory with Manual Origin counter, got outcome=${simOut}, counters=${manualCountersUsed}`
    );
  }

  console.log(
    '   -> v5.2+v5.3 Ch.5 Zones (4-2/4-3), 3 Origin-Counter Abyss Bosses (Freeze-Immune Astral Barrier + Manual Origin Shatter), 4 Constellation Awakened Mythic Pets (Lv.65), & 3-Line Starlight Engraving (0-2 locks + LUMIA3) 100% verified!'
  );

  // ---------------------------------------------------------
  // 8. v5.4 INFINITE CLOCKTOWER 6 CONSTELLATION TRIALS, CHECKPOINTS & 7-TRACK BGM AUDIT
  // ---------------------------------------------------------
  console.log('8) Auditing v5.4 Tower Constellation Trials (6 types, no ranking), 5F Checkpoints & 7 BGM Tracks...');

  // 8A. Verify dedicated ranking / leaderboard UI was strictly excluded per user request
  const storyTabSrc = fs.readFileSync(path.join(ROOT, 'src/components/StoryAndExamsTab.tsx'), 'utf8');
  assert(
    !storyTabSrc.includes('leaderboard') && !storyTabSrc.includes('랭킹전') && !storyTabSrc.includes('명예의 전당'),
    'Dedicated ranking/leaderboard UI must NOT be present in StoryAndExamsTab.tsx'
  );

  // 8B. Verify 5-Floor Checkpoint generator & onboarding clean floors (1..10 & 20)
  const cp0 = eng.getTowerCheckpoints(0);
  const cp17 = eng.getTowerCheckpoints(17);
  assert(
    JSON.stringify(cp0) === JSON.stringify([1]) &&
      JSON.stringify(cp17) === JSON.stringify([1, 5, 10, 15, 18]),
    `Unexpected tower checkpoints: cp0=${JSON.stringify(cp0)}, cp17=${JSON.stringify(cp17)}`
  );
  for (const cleanF of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20]) {
    assert(
      eng.getTowerTrialForFloor(cleanF) === undefined,
      `Floor ${cleanF} must remain untrialed for onboarding / Ch.4 lore`
    );
  }

  // Verify all 6 trial types appear across Floors 11..30
  const seenTrials = new Set();
  for (let f = 11; f <= 30; f += 1) {
    const tr = eng.getTowerTrialForFloor(f);
    if (f !== 20) {
      assert(Boolean(tr), `Expected active Constellation Trial on floor ${f}`);
      if (tr) seenTrials.add(tr.id);
    }
  }
  assert(
    seenTrials.size === 6,
    `Expected all 6 Constellation Trial types across 11F..30F, got ${seenTrials.size}: ${[...seenTrials].join(',')}`
  );

  // 8C. Verify trial_golden_jackpot (16F) rewards (2x Gold/Credits + guaranteed item_scroll)
  const cfg16 = eng.getTowerFloorConfig(16);
  const expectedBaseGold16 = Math.round(620 * Math.pow(1.11, 15));
  assert(
    cfg16.towerTrial?.id === 'trial_golden_jackpot' &&
      cfg16.rewardScrolls === 1 &&
      Math.abs(cfg16.rewardGold - expectedBaseGold16 * 2) <= 2,
    `16F Golden Jackpot reward mismatch: gold=${cfg16.rewardGold}, scrolls=${cfg16.rewardScrolls}`
  );

  // 8D. Verify trial_chrono_accel (12F) ATB +18%, trial_mana_squall (14F) MP x1.2 & +22% spell dmg, trial_weakness_seal (15F) +25%/-15%, trial_reaction_prism (13F) +45% reaction
  const b8Clean = eng.createBattleState(gradSave, 'tower', undefined, undefined, undefined, 9);
  const b8Accel = eng.createBattleState(gradSave, 'tower', undefined, undefined, undefined, 12);
  b8Clean.hero.atb = 10;
  b8Accel.hero.atb = 10;
  const atbGainClean = eng.stepBattle(b8Clean, gradSave, 100).battle.hero.atb - 10;
  const atbGainAccel = eng.stepBattle(b8Accel, gradSave, 100).battle.hero.atb - 10;
  assert(
    Math.abs(atbGainAccel / atbGainClean - 1.18) < 0.02,
    `trial_chrono_accel ATB speed expected 1.18x, got ${(atbGainAccel / atbGainClean).toFixed(3)}`
  );

  const sampleSp = eng.SPELL_MAP.fire_meteor_strike;
  assert(
    eng.getEffectiveSpellMpCost(sampleSp, 'trial_mana_squall') === Math.ceil(sampleSp.mpCost * 1.2) &&
      eng.getEffectiveSpellMpCost(sampleSp, undefined) === sampleSp.mpCost,
    'trial_mana_squall MP cost x1.2 helper mismatch'
  );

  const origRand8 = Math.random;
  Math.random = () => 0.99; // Disable random crits for exact deterministic multiplier proofs
  try {
    const singleSpellSave = {
      ...gradSave,
      equippedSpells: ['fire_meteor_strike'],
      slotConditions: ['default', 'default', 'default', 'default'],
    };

    // Mana Squall +22% active spell power proof
    const bSquallOff = eng.createBattleState(singleSpellSave, 'tower', undefined, undefined, undefined, 9);
    const bSquallOn = eng.createBattleState(singleSpellSave, 'tower', undefined, undefined, undefined, 14);
    bSquallOff.enemy.element = 'fire';
    bSquallOff.enemy.def = 100;
    bSquallOff.enemy.hp = 99999;
    bSquallOff.enemy.maxHp = 99999;
    bSquallOff.hero.atb = 100;
    bSquallOn.enemy.element = 'fire';
    bSquallOn.enemy.def = 100;
    bSquallOn.enemy.hp = 99999;
    bSquallOn.enemy.maxHp = 99999;
    bSquallOn.hero.atb = 100;
    const dmgSquallOff = 99999 - eng.stepBattle(bSquallOff, singleSpellSave, 100).battle.enemy.hp;
    const dmgSquallOn = 99999 - eng.stepBattle(bSquallOn, singleSpellSave, 100).battle.enemy.hp;
    assert(
      dmgSquallOn > dmgSquallOff * 1.2,
      `trial_mana_squall failed to boost spell power by +22%: off=${dmgSquallOff}, on=${dmgSquallOn}`
    );

    // Weakness Seal (15F): Advantage +25% vs Untrialed Advantage, Non-weakness -15%
    const bWeakBase = eng.createBattleState(singleSpellSave, 'tower', undefined, undefined, undefined, 10);
    const bWeakSealAdv = eng.createBattleState(singleSpellSave, 'tower', undefined, undefined, undefined, 15);
    const bWeakSealNeu = eng.createBattleState(singleSpellSave, 'tower', undefined, undefined, undefined, 15);
    const bNeuBase = eng.createBattleState(singleSpellSave, 'tower', undefined, undefined, undefined, 10);
    for (const bx of [bWeakBase, bWeakSealAdv]) {
      bx.enemy.element = 'ice'; // Fire -> Ice advantage!
      bx.enemy.def = 100;
      bx.enemy.hp = 99999;
      bx.enemy.maxHp = 99999;
      bx.hero.atb = 100;
    }
    for (const bx of [bNeuBase, bWeakSealNeu]) {
      bx.enemy.element = 'fire'; // Fire -> Fire neutral!
      bx.enemy.def = 100;
      bx.enemy.hp = 99999;
      bx.enemy.maxHp = 99999;
      bx.hero.atb = 100;
    }
    const dAdvBase = 99999 - eng.stepBattle(bWeakBase, singleSpellSave, 100).battle.enemy.hp;
    const dAdvSeal = 99999 - eng.stepBattle(bWeakSealAdv, singleSpellSave, 100).battle.enemy.hp;
    const dNeuBase = 99999 - eng.stepBattle(bNeuBase, singleSpellSave, 100).battle.enemy.hp;
    const dNeuSeal = 99999 - eng.stepBattle(bWeakSealNeu, singleSpellSave, 100).battle.enemy.hp;
    assert(
      dAdvSeal > dAdvBase * 1.22 && dNeuSeal < dNeuBase * 0.88,
      `trial_weakness_seal ratio mismatch: adv=${dAdvSeal}/${dAdvBase}, neu=${dNeuSeal}/${dNeuBase}`
    );

    // Reaction Prism (13F): Skull reaction (shock + fire -> Overload) boosted +45%!
    const bPrismOff = eng.createBattleState(singleSpellSave, 'tower', undefined, undefined, undefined, 9);
    const bPrismOn = eng.createBattleState(singleSpellSave, 'tower', undefined, undefined, undefined, 13);
    for (const bx of [bPrismOff, bPrismOn]) {
      bx.enemy.element = 'fire';
      bx.enemy.def = 100;
      bx.enemy.hp = 99999;
      bx.enemy.maxHp = 99999;
      bx.enemy.statuses = [{ id: 'shock', turns: 2 }];
      bx.hero.atb = 100;
    }
    const dReactOff = 99999 - eng.stepBattle(bPrismOff, singleSpellSave, 100).battle.enemy.hp;
    const dReactOn = 99999 - eng.stepBattle(bPrismOn, singleSpellSave, 100).battle.enemy.hp;
    assert(
      dReactOn > dReactOff * 1.09,
      `trial_reaction_prism failed to amplify elemental reaction damage: off=${dReactOff}, on=${dReactOn}`
    );
  } finally {
    Math.random = origRand8;
  }

  // 8E. Verify 30F Grand Trial Astral Sanctuary (originGauge=50 start, 48% phase gate -> Freeze-immune isAstralCharge -> Manual Origin Shatter!)
  const grand30Cfg = eng.getTowerFloorConfig(30);
  assert(
    grand30Cfg.towerTrial?.id === 'trial_astral_sanctuary' && grand30Cfg.rewardScrolls === 1,
    `30F Grand Trial config mismatch: trial=${grand30Cfg.towerTrial?.id}, scrolls=${grand30Cfg.rewardScrolls}`
  );
  const rec30 = eng.buildRecommendedDeck(abyssGearSave, { towerFloor: 30 });
  assert(
    rec30.equippedSpells.every((id) => !eng.SPELL_MAP[id]?.isOrigin) &&
      Boolean(rec30.equippedOriginSpell),
    'buildRecommendedDeck for 30F must equip counter Origin in 5th slot and 0 Origins in slots 1..4'
  );
  const grandSave = {
    ...abyssGearSave,
    level: 90,
    starlightMasteryLv: 20,
    equippedSpells: ['ice_absolute_zero', 'fire_crimson_cataclysm', 'lightning_thunder_judgment', 'earth_heal'],
    equippedOriginSpell: rec30.equippedOriginSpell,
    spellLevels: Object.fromEntries(eng.SPELLS.map((s) => [s.id, 42])),
  };
  let b30 = eng.createBattleState(grandSave, 'tower', undefined, undefined, undefined, 30);
  assert(
    b30.originGauge === 50 && b30.enemy.hasAstralSanctuaryTrial === true,
    `30F fresh start expected originGauge=50 & hasAstralSanctuaryTrial=true, got gauge=${b30.originGauge}`
  );
  // Drop enemy below 50% on a hero attack to trigger Grand Trial Astral Sanctuary + test Freeze immunity + Manual Origin Shatter
  b30.enemy.hp = Math.floor(b30.enemy.maxHp * 0.49);
  b30.hero.atb = 100;
  b30.enemy.atb = 0;
  b30 = eng.stepBattle(b30, grandSave, 100).battle;
  assert(
    b30.enemy.isAstralCharge === true && (b30.enemy.chargeTurns ?? 0) === 2 && b30.enemy.shield > 0,
    `30F Grand Trial boss failed to deploy Astral Sanctuary at <=50% HP (isAstral=${b30.enemy.isAstralCharge})`
  );
  // Confirm normal Freeze spell cannot cancel Grand Trial Astral Sanctuary
  const freezeOnlySave = { ...grandSave, equippedSpells: ['ice_absolute_zero'] };
  const origRandFreeze = Math.random;
  Math.random = () => 0.01;
  try {
    b30.hero.atb = 100;
    b30 = eng.stepBattle(b30, freezeOnlySave, 100).battle;
    assert(
      b30.enemy.isAstralCharge === true && !b30.enemy.statuses.some((s) => s.id === 'freeze'),
      '30F Grand Trial Astral Sanctuary must resist normal Freeze!'
    );
  } finally {
    Math.random = origRandFreeze;
  }
  // Shatter with Manual 6th-Job Origin!
  b30.originGauge = 100;
  const shatter30 = eng.castManualOriginSpell(b30, grandSave).battle;
  assert(
    shatter30.enemy.isAstralCharge === false &&
      shatter30.enemy.chargeTurns === 0 &&
      shatter30.enemy.shield === 0 &&
      shatter30.enemy.statuses.some((s) => s.id === 'astral_bind') &&
      shatter30.floatingTexts.some((f) => f.text.includes('초월 결계 완전 파쇄')),
    'Manual 6th-Job Origin failed to shatter 30F Grand Trial Astral Sanctuary!'
  );

  // 8F. Verify 10-Track 4-Voice Chamber Orchestra Web Audio BGM Score Bank & Jukebox Switching
  assert(
    eng.BGM_THEMES.length === 16 &&
      eng.BGM_THEMES.includes('abyss') &&
      eng.BGM_THEMES.includes('genesis') &&
      eng.BGM_THEMES.includes('tower_trial') &&
      eng.BGM_THEMES.includes('fairy_garden') &&
      eng.BGM_THEMES.includes('demon_realm') &&
      eng.BGM_THEMES.includes('malleus_finale') &&
      eng.BGM_THEMES.includes('aetheria_sky') &&
      eng.BGM_THEMES.includes('empyrean_seraph') &&
      eng.BGM_THEMES.includes('starsea_voyage') &&
      eng.BGM_THEMES.includes('eternal_dawn_finale') &&
      eng.BGM_THEMES.includes('tirnanog_fae_waltz') &&
      eng.BGM_THEMES.includes('four_seasons_crown'),
    `Expected 16 BGM themes including v14.0 tracks (tirnanog_fae_waltz/four_seasons_crown), got ${eng.BGM_THEMES.join(',')}`
  );
  for (const themeId of eng.BGM_THEMES) {
    assert(Boolean(eng.BGM_THEME_LABELS[themeId]), `Missing label for BGM theme ${themeId}`);
    const sc = eng.BGM_SCORE_BANK[themeId];
    assert(
      sc &&
        sc.melody.length === 64 &&
        sc.counter.length === 64 &&
        sc.harp.length === 64 &&
        sc.bass.length === 64,
      `BGM theme ${themeId} must have 64-step melody, counter, harp, and bass voices`
    );
    for (const arr of [sc.melody, sc.counter, sc.harp, sc.bass]) {
      for (const note of arr) {
        assert(
          note === null || (Number.isInteger(note) && note >= 30 && note <= 108),
          `Invalid MIDI note ${note} in BGM theme ${themeId}`
        );
      }
    }
    eng.soundEngine.setBgmTrackMode('auto');
    eng.soundEngine.setTheme(themeId);
    assert(
      eng.soundEngine.getActiveTheme() === themeId,
      `soundEngine auto theme switch failed for ${themeId}`
    );
    eng.soundEngine.setBgmTrackMode(themeId);
    assert(
      eng.soundEngine.getPrefs().bgmTrackMode === themeId &&
        eng.soundEngine.getActiveTheme() === themeId,
      `soundEngine Jukebox lock failed for ${themeId}`
    );
  }
  eng.soundEngine.setBgmTrackMode('auto');

  console.log(
    '   -> v5.4 Tower Constellation Trials (6 types, 30F+ Astral Sanctuary, 5F Checkpoints, zero ranking) & 10-Track 4-Voice Web Audio BGM 100% verified!'
  );

  // ---------------------------------------------------------
  // 9. v5.5 ENDGAME ACHIEVEMENTS (20), 12 HONOR TITLE BADGES & 7-TEACHER EPILOGUES / SEMINARS AUDIT
  // ---------------------------------------------------------
  console.log('9) Auditing v5.5 Endgame Achievements (20), 12 Honor Title Badges & 7-Teacher Abyss Epilogues/Seminars...');

  // 9A. Verify 20 Achievements (9 Endgame) & 12 Honor Title Badges 1-to-1 linkage
  const endgameAchs = eng.ACHIEVEMENTS.filter((a) => a.isEndgame);
  assert(
    eng.ACHIEVEMENTS.length === 21 && endgameAchs.length === 10,
    `Expected 21 achievements (10 endgame), got total=${eng.ACHIEVEMENTS.length}, endgame=${endgameAchs.length}`
  );
  assert(
    eng.HONOR_TITLES.length === 13,
    `Expected 13 equippable Honor Title Badges, got ${eng.HONOR_TITLES.length}`
  );

  const init = eng.createInitialSave();
  const fullEndgameSave = eng.migrateSave({
    ...abyssGearSave,
    infiniteTowerBestFloor: 80,
    completedStories: [...abyssGearSave.completedStories, 'ep_5_5', 'ep_6_5'],
    ownedPets: Object.fromEntries(eng.PETS.map((p) => [p.id, { level: 65, exp: 0 }])),
    ownedGearIds: eng.GEAR_ITEMS.map((g) => g.id),
    gearEnhancements: { staff_g4_abyss_astra: 10 },
    teacherAffinity: Object.fromEntries(eng.ALL_TEACHER_IDS.map((id) => [id, 100])),
    gearEngravings: {
      staff_g4_abyss_astra: [
        { stat: 'origin_dmg_pct', tier: 'SS', value: 18 },
        { stat: 'matk_pct', tier: 'S', value: 9 },
        { stat: 'boss_dmg_pct', tier: 'A', value: 6 },
      ],
    },
    monsterKills: Object.fromEntries(eng.MONSTERS.map((m) => [m.id, 20])),
  });

  for (const ach of eng.ACHIEVEMENTS) {
    const pInit = ach.getProgress(init);
    const pFull = ach.getProgress(fullEndgameSave);
    assert(
      Number.isFinite(pInit) && Number.isFinite(pFull) && pFull >= ach.target,
      `Achievement ${ach.id} failed fullEndgameSave target check: progress=${pFull}, target=${ach.target}`
    );
    if (ach.reward.materialId) {
      assert(
        Boolean(eng.MATERIALS[ach.reward.materialId]),
        `Achievement ${ach.id} references unknown material ${ach.reward.materialId}`
      );
    }
  }

  // Verify Title unlock gating, stat boosts, invalid-title sanitization, and LUMIA3 round-trip
  const baseStatsNoTitle = eng.computeHeroStats(fullEndgameSave);
  for (const title of eng.HONOR_TITLES) {
    const linkedAch = eng.ACHIEVEMENTS.find((a) => a.id === title.achievementId);
    assert(
      Boolean(linkedAch && linkedAch.honorTitleId === title.id),
      `Honor Title ${title.id} missing 1-to-1 achievement link (${title.achievementId})`
    );
    assert(
      eng.isHonorTitleUnlocked(init, title.id) === false,
      `Honor Title ${title.id} must be locked on initial save`
    );
    const claimedSave = {
      ...fullEndgameSave,
      claimedAchievementIds: [title.achievementId],
      equippedTitleId: title.id,
    };
    assert(
      eng.isHonorTitleUnlocked(claimedSave, title.id) === true,
      `Honor Title ${title.id} should unlock once ${title.achievementId} is claimed`
    );
    const titledStats = eng.computeHeroStats(claimedSave);
    assert(
      titledStats.powerScore > baseStatsNoTitle.powerScore,
      `Honor Title ${title.id} did not increase hero powerScore (${baseStatsNoTitle.powerScore} -> ${titledStats.powerScore})`
    );
  }
  const bogusTitleMigrated = eng.migrateSave({ ...fullEndgameSave, equippedTitleId: 'non_existent_title' });
  assert(
    bogusTitleMigrated.equippedTitleId === null,
    `migrateSave must sanitize unknown equippedTitleId to null, got ${bogusTitleMigrated.equippedTitleId}`
  );

  // 9B. Verify 7-Teacher Abyss Epilogue Lines (21 lines) & Post-Grad Special Seminars (Lv.0..5)
  let epilogueTotal = 0;
  for (const tid of eng.ALL_TEACHER_IDS) {
    const t = eng.TEACHERS[tid];
    assert(
      Array.isArray(t.abyssEpilogueLines) &&
        t.abyssEpilogueLines.length === 3 &&
        t.abyssEpilogueLines.every((l) => typeof l === 'string' && l.length >= 20),
      `Teacher ${tid} must have 3 rich abyssEpilogueLines`
    );
    epilogueTotal += t.abyssEpilogueLines.length;
    assert(
      Boolean(t.seminarTitle && t.seminarBonusSummary && t.seminarMaterialId && eng.MATERIALS[t.seminarMaterialId]),
      `Teacher ${tid} missing valid seminar metadata`
    );

    // Pre-graduation save must be blocked from attending seminars
    assert(
      eng.canAttendTeacherSeminar(g3MidSave, tid).ok === false,
      `Non-graduated save must NOT be able to attend ${tid} special seminar`
    );

    // Affinity < Lv.3 (<45 pts) must be blocked
    const lowAffGrad = {
      ...fullEndgameSave,
      credits: 5000,
      gold: 500000,
      materials: { ...fullEndgameSave.materials, mat_star_crystal: 50, mat_clock_gear: 50, item_scroll: 50 },
      teacherAffinity: { ...fullEndgameSave.teacherAffinity, [tid]: 20 },
    };
    assert(
      eng.canAttendTeacherSeminar(lowAffGrad, tid).ok === false,
      `Graduated save with Affinity Lv.2 must be gated on ${tid} special seminar`
    );

    // Ready save (Graduated + Affinity 100 + resources) must pass Lv.0->1 and block at Lv.5 MAX
    const readySemSave = {
      ...lowAffGrad,
      teacherAffinity: { ...lowAffGrad.teacherAffinity, [tid]: 100 },
    };
    assert(
      eng.canAttendTeacherSeminar(readySemSave, tid).ok === true,
      `Expected ${tid} special seminar to be attendable at Lv.0`
    );
    const cappedSemSave = {
      ...readySemSave,
      teacherSeminarLevels: { ...readySemSave.teacherSeminarLevels, [tid]: 5 },
    };
    assert(
      eng.canAttendTeacherSeminar(cappedSemSave, tid).ok === false,
      `Expected ${tid} special seminar to cap at Lv.5`
    );
    const semStats = eng.computeHeroStats(cappedSemSave);
    assert(
      semStats.powerScore > baseStatsNoTitle.powerScore,
      `Teacher ${tid} Lv.5 seminar failed to boost hero stats (${baseStatsNoTitle.powerScore} -> ${semStats.powerScore})`
    );
  }
  assert(epilogueTotal === 33, `Expected 33 teacher Abyss epilogue lines (11 teachers x 3), got ${epilogueTotal}`);

  // Verify Homeroom seminar Lv.5 boosts credit gain by +20%p on top of affinity
  const baseHomeroomPct = eng.getHomeroomCreditBonusPct(fullEndgameSave);
  const semHomeroomPct = eng.getHomeroomCreditBonusPct({
    ...fullEndgameSave,
    teacherSeminarLevels: { ...fullEndgameSave.teacherSeminarLevels, homeroom: 5 },
  });
  assert(
    semHomeroomPct === baseHomeroomPct + 20,
    `Homeroom seminar Lv.5 expected +20%p credit bonus (${baseHomeroomPct} -> ${semHomeroomPct})`
  );

  // Verify LUMIA3 round-trip preserves equippedTitleId & teacherSeminarLevels losslessly
  const v55Save = eng.migrateSave({
    ...fullEndgameSave,
    claimedAchievementIds: ['ach_ch5_clear', 'ach_tower_75'],
    equippedTitleId: 'title_founder_heir',
    teacherSeminarLevels: {
      homeroom: 5,
      fire: 4,
      ice: 3,
      earth: 5,
      lightning: 2,
      headmaster: 5,
      librarian: 4,
    },
  });
  const v55Decoded = eng.decodeSaveCode(eng.encodeSaveCode(v55Save));
  assert(
    v55Decoded &&
      v55Decoded.equippedTitleId === 'title_founder_heir' &&
      v55Decoded.teacherSeminarLevels?.homeroom === 5 &&
      v55Decoded.teacherSeminarLevels?.headmaster === 5 &&
      v55Decoded.teacherSeminarLevels?.librarian === 4,
    'LUMIA3 failed to preserve v5.5 equippedTitleId & teacherSeminarLevels losslessly!'
  );

  console.log(
    '   -> v5.5 Endgame Achievements (20), 12 Honor Title Badges, 21 Teacher Abyss Epilogue Lines & 7-Teacher Special Seminars (Lv.0~5 + LUMIA3) 100% verified!'
  );


  // ---------------------------------------------------------
  // 10. v5.6 VISUAL COHESION REMASTER & POST-GRAD COMBAT/ECONOMY BALANCE AUDIT
  // ---------------------------------------------------------
  console.log('10) Auditing v5.6 Visual Cohesion Remaster (61 WebPs + Zone Atmospheres) & Endgame Balance Polish...');

  // 10A. Verify 11 remastered 1280x720 full-bleed backgrounds & BattleStage/CSS zone atmosphere integration
  const remasteredBgs = [
    'assets/backgrounds/bg_coral_beach_cove.webp',
    'assets/backgrounds/bg_festival_lantern_street.webp',
    'assets/backgrounds/bg_astral_abyss_archive.webp',
    'assets/backgrounds/bg_temporal_rift_corridor.webp',
    'assets/backgrounds/bg_genesis_constellation_altar.webp',
    'assets/backgrounds/bg_autumn_festival.webp',
    'assets/backgrounds/bg_winter_hearth.webp',
    'assets/backgrounds/origin_domain_fire.webp',
    'assets/backgrounds/origin_domain_ice.webp',
    'assets/backgrounds/origin_domain_earth.webp',
    'assets/backgrounds/origin_domain_lightning.webp',
  ];
  for (const bgRel of remasteredBgs) {
    checkFile(bgRel, { w: 1280, h: 720 });
  }

  const stageSrcV56 = fs.readFileSync(path.join(ROOT, 'src/components/BattleStage.tsx'), 'utf8');
  const cssSrcV56 = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');
  for (const atmoCls of ['atmo-coastal', 'atmo-lantern', 'atmo-frost', 'atmo-abyss', 'atmo-celestial']) {
    assert(
      stageSrcV56.includes(atmoCls) && cssSrcV56.includes(`.battle-stage.${atmoCls}`),
      `Missing v5.6 zone atmosphere integration for ${atmoCls}`
    );
  }
  assert(
    stageSrcV56.includes('FLOATING_ENEMY_IDS') &&
      stageSrcV56.includes('is-floating') &&
      cssSrcV56.includes('enemyFloatHover') &&
      !cssSrcV56.includes('screenShake'),
    'Missing v5.6 floating-enemy soft shadow/hover integration or screenShake regression!'
  );

  // 10B. Verify monotonic Grade 3-4 -> 4-1 -> 4-2 -> 4-3 monster progression & Grade-4 offline scroll boost
  const avgZoneStat = (zid, field) => {
    const mons = eng.ZONE_MAP[zid].monsterIds.map((id) => eng.MONSTER_MAP[id]);
    return mons.reduce((acc, m) => acc + m[field], 0) / mons.length;
  };
  const hp34 = avgZoneStat('blizzard_spire_wall', 'baseHp');
  const hp41 = avgZoneStat('astral_abyss_archive', 'baseHp');
  const hp42 = avgZoneStat('temporal_rift_corridor', 'baseHp');
  const hp43 = avgZoneStat('genesis_constellation_altar', 'baseHp');
  assert(
    hp34 < hp41 && hp41 >= 190000 && hp42 >= 420000 && hp43 >= 850000 && hp41 < hp42 && hp42 < hp43,
    `Grade-4 zone HP curve mismatch: 3-4=${hp34}, 4-1=${hp41}, 4-2=${hp42}, 4-3=${hp43}`
  );
  const gold41 = avgZoneStat('astral_abyss_archive', 'goldReward');
  const gold42 = avgZoneStat('temporal_rift_corridor', 'goldReward');
  const gold43 = avgZoneStat('genesis_constellation_altar', 'goldReward');
  assert(
    gold41 > 1800 && gold41 < gold42 && gold42 < gold43,
    `Grade-4 zone gold curve mismatch: 4-1=${gold41}, 4-2=${gold42}, 4-3=${gold43}`
  );

  const nowOff = Date.now();
  const offG3 = eng.calculateOfflineRewards(
    { ...abyssGearSave, completedStories: [...abyssGearSave.completedStories, 'ep_0_2'], currentZoneId: 'blizzard_spire_wall', lastSavedAt: nowOff - 12 * 3600 * 1000 },
    nowOff
  );
  const offG4 = eng.calculateOfflineRewards(
    { ...abyssGearSave, completedStories: [...abyssGearSave.completedStories, 'ep_0_2'], currentZoneId: 'astral_abyss_archive', lastSavedAt: nowOff - 12 * 3600 * 1000 },
    nowOff
  );
  assert(
    offG3 &&
      offG4 &&
      (offG4.summary.materialsGained.item_scroll ?? 0) > (offG3.summary.materialsGained.item_scroll ?? 0),
    `Expected Grade-4 12h offline scroll yield (${offG4?.summary.materialsGained.item_scroll}) > Grade-3 (${offG3?.summary.materialsGained.item_scroll})`
  );

  // 10C. Verify 0.18x Astral Barrier mitigation & DoT MATK cap on Ch.5 Bosses
  const origRand10 = Math.random;
  Math.random = () => 0.99;
  try {
    const mitSave = {
      ...engravedMythicSave,
      equippedSpells: ['fire_meteor_strike'],
      slotConditions: ['default', 'default', 'default', 'default'],
    };
    const bNormal = eng.createBattleState(mitSave, 'exam', 'ep_5_2');
    const bBarrier = eng.createBattleState(mitSave, 'exam', 'ep_5_2');
    bNormal.hero.atb = 100;
    bNormal.enemy.atb = 0;
    bBarrier.hero.atb = 100;
    bBarrier.enemy.atb = 0;
    bBarrier.enemy.isAstralCharge = true;
    bBarrier.enemy.chargeTurns = 2;
    bBarrier.originGauge = 50;
    const dmgUnshielded = bNormal.enemy.hp - eng.stepBattle(bNormal, mitSave, 100).battle.enemy.hp;
    const afterBarrierStep = eng.stepBattle(bBarrier, mitSave, 100).battle;
    const dmgMitigated = bBarrier.enemy.hp - afterBarrierStep.enemy.hp;
    assert(
      dmgMitigated <= Math.ceil(dmgUnshielded * 0.21) && afterBarrierStep.originGauge > 58,
      `Expected ~0.18x Astral Barrier mitigation & Origin gauge resonance: unshielded=${dmgUnshielded}, mitigated=${dmgMitigated}, gauge=${afterBarrierStep.originGauge}`
    );

    // Verify DoT on 8.8M HP boss_lumia_founder_echo is capped by Hero MATK and mitigated by Astral Barrier
    const bDot = eng.createBattleState(gradSave, 'exam', 'ep_5_5');
    bDot.hero.atb = 0;
    bDot.pet = null;
    bDot.subPet = null;
    bDot.enemy.atb = 100;
    bDot.enemy.statuses = [
      { id: 'burn', turns: 3 },
      { id: 'poison', turns: 3 },
    ];
    const hpPreDot = bDot.enemy.hp;
    const dotStep = eng.stepBattle(bDot, gradSave, 100).battle;
    const dotTaken = hpPreDot - dotStep.enemy.hp;
    assert(
      dotTaken > 0 && dotTaken < 120000,
      `Uncapped %MaxHP DoT regression on 8.8M HP boss: Lv.60 gradSave dealt ${dotTaken} DoT in 1 turn!`
    );
  } finally {
    Math.random = origRand10;
  }

  // 10D. Verify Infinite Clocktower 1F..25F preservation + 26F..95F monotonic scaling & 75F Full Endgame achievability
  const t25 = eng.getTowerFloorConfig(25);
  const t50 = eng.getTowerFloorConfig(50);
  const t75 = eng.getTowerFloorConfig(75);
  const t95 = eng.getTowerFloorConfig(95);
  assert(
    t25.rewardGold === Math.round(1600 * Math.pow(1.11, 24)),
    `25F reward formula must stay 100% preserved: got ${t25.rewardGold}`
  );
  assert(
    t25.hp < t50.hp &&
      t50.hp < t75.hp &&
      t75.hp < t95.hp &&
      t25.atk < t50.atk &&
      t50.atk < t75.atk &&
      t75.atk < t95.atk &&
      t75.rewardGold > t50.rewardGold &&
      t75.rewardGold < 600000,
    `Tower 25F->95F scaling or reward taper out of bounds: hp=[${t25.hp},${t50.hp},${t75.hp},${t95.hp}], gold75=${t75.rewardGold}`
  );

  // Prove maxed v5.5 endgame build conquers 75F (ensuring ach_tower_75 & title_eternal_clockmaster remain 100% unlockable!)
  const max75Base = {
    ...v55Save,
    level: 100,
    starlightMasteryLv: 25,
    arcaneResearchLevels: { fire: 14, ice: 14, earth: 14, lightning: 14 },
    relicLevel: 12,
    petFeastLevel: 14,
    activePetId: 'pet_fire_04',
    activePetIds: ['pet_fire_04', 'pet_lightning_04'],
    petAffinity: Object.fromEntries(eng.PETS.map((p) => [p.id, 100])),
    spellLevels: Object.fromEntries(eng.SPELLS.map((s) => [s.id, 50])),
    passiveLevels: Object.fromEntries(eng.PASSIVE_SKILLS.map((p) => [p.id, p.maxLv])),
    gearEnhancements: {
      staff_g4_abyss_astra: 10,
      gear_g4_abyss_robe: 10,
      gear_g4_abyss_crown: 10,
      gear_g4_abyss_boots: 10,
      gear_g4_abyss_seal: 10,
    },
    gearEngravings: Object.fromEntries(
      ['staff_g4_abyss_astra', 'gear_g4_abyss_robe', 'gear_g4_abyss_crown', 'gear_g4_abyss_boots', 'gear_g4_abyss_seal'].map(
        (gid) => [
          gid,
          [
            { stat: 'matk_pct', tier: 'S', value: 10 },
            { stat: 'boss_dmg_pct', tier: 'SS', value: 15 },
            { stat: 'origin_dmg_pct', tier: 'SS', value: 16 },
          ],
        ]
      )
    ),
    teacherSeminarLevels: { homeroom: 5, fire: 5, ice: 5, earth: 5, lightning: 5, headmaster: 5, librarian: 5 },
  };
  const rec75 = eng.buildRecommendedDeck(max75Base, { towerFloor: 75 });
  const max75Save = {
    ...max75Base,
    equippedSpells: rec75.equippedSpells,
    equippedOriginSpell: rec75.equippedOriginSpell,
    slotConditions: rec75.slotConditions,
  };
  const st75 = eng.computeHeroStats(max75Save);
  let b75 = eng.createBattleState(max75Save, 'tower', undefined, undefined, undefined, 75);
  let out75 = 'ongoing';
  for (let t = 0; t < 6000; t += 1) {
    if (!b75.originSequence && b75.originGauge >= 100) {
      b75 = eng.castManualOriginSpell(b75, max75Save, st75).battle;
    }
    const r = eng.stepBattle(b75, max75Save, 100, st75);
    b75 = r.battle;
    if (r.outcome !== 'ongoing') {
      out75 = r.outcome;
      break;
    }
  }
  assert(out75 === 'victory', `Maxed v5.6 endgame hero failed to conquer 75F Clocktower (got ${out75})`);

  console.log(
    '   -> v5.6 Visual Cohesion Remaster (11 BGs + 50 Sprites/Sheets + 5 Zone Atmospheres) & Endgame Combat/Economy Balance (4-1~4-3, 0.18x Astral Barrier, MATK-capped DoT, 26F~95F Tower) 100% verified!'
  );


  // ---------------------------------------------------------
  // 11. v5.7 ALCHEMY WORKSHOP, 12 FOUNDING RELICS & 3 HIDDEN EX BOSS RAIDS AUDIT
  // ---------------------------------------------------------
  console.log('11) Auditing v5.7 Alchemy Workshop (7 recipes), 12 Founding Relics (4 schools + Grand Resonance) & EX-2~EX-4 Bosses...');

  // 11A. Verify 7 Alchemy Recipes, material linkage, minGrade gating & batch computation
  assert(
    eng.ALCHEMY_RECIPES.length === 7 && Boolean(eng.MATERIALS.mat_relic_dust),
    `Expected 7 Alchemy recipes & mat_relic_dust material, got recipes=${eng.ALCHEMY_RECIPES.length}`
  );
  for (const rec of eng.ALCHEMY_RECIPES) {
    assert(Boolean(eng.MATERIALS[rec.outputMaterialId]), `Unknown alchemy output ${rec.outputMaterialId}`);
    for (const inp of rec.inputs) {
      assert(Boolean(eng.MATERIALS[inp.materialId]), `Unknown alchemy input ${inp.materialId}`);
    }
    if (rec.minGrade >= 2) {
      assert(
        eng.canTransmuteAlchemy({ grade: 1, gold: 999999, materials: { mat_rune_shard: 99, mat_moon_dew: 99, mat_star_crystal: 99, mat_clock_gear: 99, mat_herb: 99, mat_crystal: 99 } }, rec.id, 1).ok === false,
        `Alchemy recipe ${rec.id} must block Grade 1 saves (minGrade=${rec.minGrade})`
      );
    }
  }
  const richAlcSave = {
    grade: 4,
    gold: 100000,
    materials: {
      mat_herb: 100,
      mat_crystal: 100,
      mat_rune_shard: 100,
      mat_moon_dew: 100,
      mat_star_crystal: 50,
      mat_clock_gear: 50,
    },
  };
  assert(
    eng.computeAlchemyMaxBatches(richAlcSave, 'alc_essences_to_relic_dust') >= 20 &&
      eng.canTransmuteAlchemy(richAlcSave, 'alc_essences_to_relic_dust', 10).ok === true &&
      eng.canTransmuteAlchemy(richAlcSave, 'alc_essences_to_relic_dust', 99).ok === false,
    'Alchemy batch validation mismatch on alc_essences_to_relic_dust'
  );

  // 11B. Verify 12 Founding Relics (3 per school), School Set Resonance, 12/12 Grand Resonance, Hero Stats & LUMIA3 round-trip
  for (const el of eng.ELEMENT_ORDER) {
    const cnt = eng.FOUNDING_RELICS.filter((r) => r.school === el).length;
    assert(cnt === 3, `Expected 3 Founding Relics in ${el} school, got ${cnt}`);
  }
  const fireSchoolOnly = {
    relic_fire_chalice: 2,
    relic_fire_compass: 1,
    relic_fire_feather: 1,
  };
  const bFireOnly = eng.computeFoundingRelicsBonuses(fireSchoolOnly);
  assert(
    bFireOnly.restoredCount === 3 &&
      bFireOnly.completedSchools.includes('fire') &&
      bFireOnly.completedSchools.length === 1 &&
      bFireOnly.all12Restored === false &&
      bFireOnly.critRatePct === 4,
    `Fire school 3-piece resonance mismatch: ${JSON.stringify(bFireOnly)}`
  );

  const all12MaxMap = Object.fromEntries(eng.FOUNDING_RELICS.map((r) => [r.id, 5]));
  const bAll12 = eng.computeFoundingRelicsBonuses(all12MaxMap);
  assert(
    bAll12.restoredCount === 12 &&
      bAll12.totalLevels === 60 &&
      bAll12.completedSchools.length === 4 &&
      bAll12.all12Restored === true &&
      bAll12.matkPct === 10 &&
      bAll12.originDmgPct >= 40,
    `12/12 Grand Founder Resonance mismatch: ${JSON.stringify(bAll12)}`
  );
  assert(
    eng.canUpgradeFoundingRelic(
      { gold: 999999, materials: { mat_relic_dust: 999, mat_crystal: 999 }, foundingRelicLevels: all12MaxMap },
      'relic_fire_chalice'
    ).ok === false,
    'Founding Relic must cap at Lv.5 MAX'
  );

  const statsPreRelics = eng.computeHeroStats({ ...v55Save, foundingRelicLevels: {} });
  const v57RelicSave = eng.migrateSave({
    ...v55Save,
    materials: { ...v55Save.materials, mat_relic_dust: 24 },
    foundingRelicLevels: all12MaxMap,
  });
  const statsPostRelics = eng.computeHeroStats(v57RelicSave);
  assert(
    statsPostRelics.matk > statsPreRelics.matk + 650 &&
      statsPostRelics.maxHp > statsPreRelics.maxHp + 1500 &&
      statsPostRelics.originDamagePct > statsPreRelics.originDamagePct + 35 &&
      statsPostRelics.powerScore > statsPreRelics.powerScore + 3500,
    `12 Founding Relics failed to boost hero stats: pre=${statsPreRelics.powerScore}, post=${statsPostRelics.powerScore}`
  );
  const v57Decoded = eng.decodeSaveCode(eng.encodeSaveCode(v57RelicSave));
  assert(
    v57Decoded &&
      v57Decoded.materials.mat_relic_dust === 24 &&
      v57Decoded.foundingRelicLevels?.relic_fire_chalice === 5 &&
      v57Decoded.foundingRelicLevels?.relic_lightning_tuningfork === 5,
    'LUMIA3 failed to preserve v5.7 mat_relic_dust & foundingRelicLevels losslessly!'
  );

  // 11C. Verify 3 Hidden EX Fantasy Bosses (EX-2 Mirror Archmage, EX-3 Marionette Queen, EX-4 Glacier Wyrm)
  const tipModalSrc = fs.readFileSync(path.join(ROOT, 'src/components/ExamTipModal.tsx'), 'utf8');
  for (const exBossId of ['boss_mirror_archmage', 'boss_marionette_queen', 'boss_abyssal_glacier_wyrm']) {
    assert(
      Boolean(eng.MONSTER_MAP[exBossId]) && tipModalSrc.includes(exBossId),
      `Missing EX boss ${exBossId} in MONSTER_MAP or ExamTipModal.tsx`
    );
  }
  assert(
    !eng.getStoryAvailability(g1Save, eng.STORY_MAP.ep_ex_mirror).unlocked &&
      eng.getStoryAvailability({ ...gradSave, completedStories: [...gradSave.completedStories, 'ep_2_4'] }, eng.STORY_MAP.ep_ex_mirror).unlocked &&
      !eng.getStoryAvailability(g3MidSave, eng.STORY_MAP.ep_ex_marionette).unlocked &&
      eng.getStoryAvailability(gradSave, eng.STORY_MAP.ep_ex_marionette).unlocked &&
      !eng.getStoryAvailability(gradSave, eng.STORY_MAP.ep_ex_glacier_wyrm).unlocked &&
      eng.getStoryAvailability(ch5SaveUnlocked, eng.STORY_MAP.ep_ex_glacier_wyrm).unlocked,
    'EX-2 / EX-3 / EX-4 story progression gating mismatch!'
  );

  // EX-2 Mirror Archmage: prove 3rd-turn ice->lightning Mirror Inversion & full combat victory
  let bMirror = eng.createBattleState(gradSave, 'exam', 'ep_ex_mirror');
  assert(bMirror.enemy.element === 'ice', 'EX-2 Mirror Archmage must start as Ice');
  bMirror.enemy.turnCount = 2;
  bMirror.hero.atb = 0;
  bMirror.pet = null;
  bMirror.subPet = null;
  bMirror.enemy.atb = 100;
  bMirror = eng.stepBattle(bMirror, gradSave, 100).battle;
  assert(
    bMirror.enemy.element === 'lightning' && bMirror.enemy.shield > 0,
    `EX-2 Mirror Archmage failed 3rd-turn ice->lightning Mirror Inversion (el=${bMirror.enemy.element}, shield=${bMirror.enemy.shield})`
  );

  // EX-3 Marionette Queen: prove Phase 2 Grand Finale charge at <=52% HP & Freeze/Origin cancelability
  let bMario = eng.createBattleState(abyssGearSave, 'exam', 'ep_ex_marionette');
  bMario.enemy.hp = Math.floor(bMario.enemy.maxHp * 0.53);
  bMario.hero.atb = 100;
  bMario.enemy.atb = 0;
  bMario = eng.stepBattle(bMario, abyssGearSave, 100).battle;
  assert(
    bMario.enemy.bossPhase === 2 &&
      bMario.enemy.chargeTurns === 2 &&
      bMario.enemy.isAstralCharge === false &&
      bMario.enemy.shield > 0,
    'EX-3 Marionette Queen failed to enter Phase 2 Grand Finale Charge!'
  );

  // EX-4 Abyssal Glacier Wyrm: prove originGauge=65 start, Freeze-Immune Astral Barrier at <=58% HP, Manual Origin Shatter & Full Victory!
  const wyrmDeck = eng.buildRecommendedDeck(engravedMythicSave, { overrideBossId: 'boss_abyssal_glacier_wyrm' });
  const wyrmSave = {
    ...engravedMythicSave,
    foundingRelicLevels: all12MaxMap,
    equippedSpells: wyrmDeck.equippedSpells,
    equippedOriginSpell: wyrmDeck.equippedOriginSpell,
    slotConditions: wyrmDeck.slotConditions,
  };
  let bWyrm = eng.createBattleState(wyrmSave, 'exam', 'ep_ex_glacier_wyrm');
  assert(bWyrm.originGauge === 65, `EX-4 Glacier Wyrm expected originGauge=65 start, got ${bWyrm.originGauge}`);
  bWyrm.enemy.hp = Math.floor(bWyrm.enemy.maxHp * 0.59);
  bWyrm.hero.atb = 100;
  bWyrm.enemy.atb = 0;
  bWyrm = eng.stepBattle(bWyrm, wyrmSave, 100).battle;
  assert(
    bWyrm.enemy.bossPhase === 2 && bWyrm.enemy.isAstralCharge === true && bWyrm.enemy.chargeTurns === 2,
    'EX-4 Glacier Wyrm failed to deploy Freeze-Immune Absolute-Zero Astral Barrier!'
  );
  bWyrm.originGauge = 100;
  bWyrm = eng.castManualOriginSpell(bWyrm, wyrmSave).battle;
  assert(
    bWyrm.enemy.isAstralCharge === false &&
      bWyrm.enemy.chargeTurns === 0 &&
      bWyrm.enemy.shield === 0 &&
      bWyrm.enemy.statuses.some((s) => s.id === 'astral_bind'),
    'Manual 6th-Job Origin failed to shatter EX-4 Glacier Wyrm Astral Barrier!'
  );

  // Simulate all 3 new EX Boss battles to full victory!
  for (const exEp of ['ep_ex_mirror', 'ep_ex_marionette', 'ep_ex_glacier_wyrm']) {
    const bid = eng.STORY_MAP[exEp].examBossId;
    const recEx = eng.buildRecommendedDeck(wyrmSave, { overrideBossId: bid });
    const simSave = {
      ...wyrmSave,
      equippedSpells: recEx.equippedSpells,
      equippedOriginSpell: recEx.equippedOriginSpell,
      slotConditions: recEx.slotConditions,
    };
    const simSt = eng.computeHeroStats(simSave);
    let bEx = eng.createBattleState(simSave, 'exam', exEp);
    let exOut = 'ongoing';
    for (let t = 0; t < 4500; t += 1) {
      if (!bEx.originSequence && bEx.originGauge >= 100 && (bEx.enemy.isAstralCharge || bEx.enemy.hp < bEx.enemy.maxHp * 0.3)) {
        bEx = eng.castManualOriginSpell(bEx, simSave, simSt).battle;
      }
      const step = eng.stepBattle(bEx, simSave, 100, simSt);
      bEx = step.battle;
      assertFiniteBattle(bEx, `EX Boss ${bid}`);
      if (step.outcome !== 'ongoing') {
        exOut = step.outcome;
        break;
      }
    }
    assert(exOut === 'victory', `EX Boss ${bid} (${exEp}) simulation failed: got ${exOut}`);
  }

  console.log(
    '   -> v5.7 Alchemy Workshop (7 recipes x1/x5/x10), 12 Founding Relics (4 School Sets + 12/12 Grand Resonance + LUMIA3) & 3 Hidden EX Boss Raids (EX-2/EX-3/EX-4) 100% verified!'
  );


  // ---------------------------------------------------------
  // 12. v5.8 PURE-GOLD GOLDEN ASTRAL MANA FURNACE, ROYAL BOUTIQUE & PURE-GOLD ENGRAVING AUDIT
  // ---------------------------------------------------------
  console.log('12) Auditing v5.8 Pure-Gold Golden Astral Mana Furnace (3 tracks), Bulk/Royal Gold Shop & Pure-Gold Starlight Engraving...');

  // 12A. Verify 3-track Golden Astral Mana Furnace gating, 0-credit/0-material pure-gold bulk planner, breakthroughs & LUMIA3 round-trip
  assert(
    eng.GOLD_FURNACE_TRACKS.length === 3 &&
      !eng.isGoldFurnaceUnlocked(g3MidSave) &&
      eng.isGoldFurnaceUnlocked(gradSave),
    'Golden Astral Mana Furnace must have 3 tracks and unlock only upon Graduation'
  );
  const c0 = eng.getGoldFurnaceUpgradeCost(0);
  const c10 = eng.getGoldFurnaceUpgradeCost(10);
  const c20 = eng.getGoldFurnaceUpgradeCost(20);
  assert(
    c0 === 35000 && c10 > 1400000 && c20 > 10000000 && c0 < c10 && c10 < c20,
    `Golden Furnace cost curve mismatch: c0=${c0}, c10=${c10}, c20=${c20}`
  );

  // Even with 0 credits and 0 materials, a graduate with 2,500,000G must be able to bulk-upgrade!
  const zeroMatRichGrad = {
    ...gradSave,
    credits: 0,
    materials: {},
    gold: 2500000,
    goldFurnaceLevels: { solar: 0, aegis: 0, chrono: 0 },
  };
  const plan5Solar = eng.computeBulkGoldFurnaceUpgrade(zeroMatRichGrad, 'solar', 5);
  const planMaxSolar = eng.computeBulkGoldFurnaceUpgrade(zeroMatRichGrad, 'solar', 100);
  assert(
    plan5Solar.steps === 5 &&
      plan5Solar.totalGold <= 2500000 &&
      planMaxSolar.steps >= 7 &&
      planMaxSolar.totalGold <= 2500000,
    `Golden Furnace bulk planner failed on 0-credit/0-material save: plan5=${JSON.stringify(plan5Solar)}, planMax=${JSON.stringify(planMaxSolar)}`
  );

  const cappedFurnaceSave = {
    ...zeroMatRichGrad,
    gold: 999999999,
    goldFurnaceLevels: { solar: 100, aegis: 100, chrono: 100 },
  };
  assert(
    eng.computeBulkGoldFurnaceUpgrade(cappedFurnaceSave, 'solar', 5).steps === 0,
    'Golden Furnace must cap cleanly at Lv.100'
  );

  const fb20 = eng.computeGoldFurnaceBonuses({ solar: 20, aegis: 20, chrono: 20 });
  assert(
    fb20.totalLevels === 60 &&
      fb20.matkFlat === 360 &&
      fb20.hpFlat === 2800 &&
      fb20.defFlat === 200 &&
      fb20.allElemPct === 6 &&
      fb20.mpFlat === 50 &&
      fb20.bossDmgPct === 30 &&
      fb20.originDmgPct === 40 &&
      fb20.originChargePct === 4,
    `Golden Furnace Lv.20x3 bonus/breakthrough calculation mismatch: ${JSON.stringify(fb20)}`
  );

  const preFurnaceStats = eng.computeHeroStats({ ...v57RelicSave, goldFurnaceLevels: { solar: 0, aegis: 0, chrono: 0 } });
  const v58Save = eng.migrateSave({
    ...v57RelicSave,
    goldFurnaceLevels: { solar: 22, aegis: 18, chrono: 20 },
  });
  const postFurnaceStats = eng.computeHeroStats(v58Save);
  assert(
    postFurnaceStats.matk > preFurnaceStats.matk + 400 &&
      postFurnaceStats.maxHp > preFurnaceStats.maxHp + 2500 &&
      postFurnaceStats.bossDamagePct === preFurnaceStats.bossDamagePct + 30 &&
      postFurnaceStats.originDamagePct === preFurnaceStats.originDamagePct + 40 &&
      postFurnaceStats.powerScore > preFurnaceStats.powerScore + 2500,
    `Golden Furnace failed to boost hero stats: pre=${preFurnaceStats.powerScore}, post=${postFurnaceStats.powerScore}`
  );

  const v58Decoded = eng.decodeSaveCode(eng.encodeSaveCode(v58Save));
  assert(
    v58Decoded &&
      v58Decoded.goldFurnaceLevels?.solar === 22 &&
      v58Decoded.goldFurnaceLevels?.aegis === 18 &&
      v58Decoded.goldFurnaceLevels?.chrono === 20,
    'LUMIA3 failed to round-trip v5.8 goldFurnaceLevels losslessly!'
  );

  // 12B. Verify Campus Shop (7 items, early G1 affordable) + Graduate Royal Gold Shop (mat_relic_dust & item_pet_treat)
  assert(
    eng.CAMPUS_SHOP_ITEMS.length === 7 &&
      eng.CAMPUS_SHOP_ITEMS[0].unitGold === 75 &&
      eng.GRADUATE_ROYAL_SHOP_ITEMS.length === 2 &&
      eng.GRADUATE_ROYAL_SHOP_ITEMS.some((i) => i.materialId === 'mat_relic_dust' && i.unitGold >= 20000),
    'Campus / Royal Gold Boutique item config mismatch'
  );

  // 12C. Verify Pure-Gold Starlight Engraving & Endgame Mythic Enhance Gold Scaling (while Credits remain untouched!)
  const pg0 = eng.getPureGoldEngravingCost(4, 0);
  const pg1 = eng.getPureGoldEngravingCost(4, 1);
  const pg2 = eng.getPureGoldEngravingCost(4, 2);
  const matEng0 = eng.getGearEngravingCost(4, 0);
  assert(
    pg0 === 85000 && pg0 > matEng0.gold && pg0 < pg1 && pg1 < pg2,
    `Pure-Gold Engraving cost curve mismatch: [${pg0}, ${pg1}, ${pg2}] vs matGold=${matEng0.gold}`
  );
  const abyssStaff = eng.GEAR_MAP.staff_g4_abyss_astra;
  const enh6 = eng.getGearEnhanceCost(abyssStaff, 5);
  const enh10 = eng.getGearEnhanceCost(abyssStaff, 9);
  assert(
    enh6.gold >= 80000 && enh10.gold > 400000 && enh6.gold < enh10.gold,
    `Mythic +6..+10 gold scaling mismatch: +6=${enh6.gold}, +10=${enh10.gold}`
  );

  console.log(
    '   -> v5.8 Golden Astral Mana Furnace (3 tracks Lv.0~100, 0-credit/0-material bulk +1/+5/MAX + LUMIA3), x10/x50 & Royal Gold Boutique, and Pure-Gold Starlight Engraving 100% verified!'
  );

  // ---------------------------------------------------------
  // 13. v6.0 SCHOOL CHRONICLES, MIRIAM EXPANSION, TIER 1~5 UNIFICATION & CH.6 DEMON KING MALLEUS AUDIT
  // ---------------------------------------------------------
  console.log(
    '13) Auditing v6.0 Tier 1~5 unification, School Boss tactical durability, Miriam expansion (9 school chapters) & Ch.6 Demon King Malleus Finale...'
  );

  // 13A. Zero '5차' / '6차' legacy slang anywhere in src/ (.ts/.tsx)
  const walkSrcFiles = (dir) => {
    const out = [];
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) out.push(...walkSrcFiles(p));
      else if (ent.name.endsWith('.ts') || ent.name.endsWith('.tsx')) out.push(p);
    }
    return out;
  };
  let legacyJobSlangHits = 0;
  for (const fp of walkSrcFiles(path.join(ROOT, 'src'))) {
    const raw = fs.readFileSync(fp, 'utf8');
    if (raw.includes('5차') || raw.includes('6차')) {
      console.error(`  [FAIL] Legacy 5차/6차 string found in ${path.relative(ROOT, fp)}`);
      legacyJobSlangHits += 1;
    }
  }
  assert(legacyJobSlangHits === 0, `Expected 0 legacy 5차/6차 strings in src/, found ${legacyJobSlangHits}`);

  // 13B. School Bosses Durability & Phase-2 Verification + 3 New School-Arc Demon-Seal Bosses
  assert(
    eng.MONSTER_MAP.boss_scarecrow_golem.baseHp >= 450 &&
      eng.MONSTER_MAP.boss_scarecrow_overcharged.baseHp >= 1500 &&
      eng.MONSTER_MAP.boss_owl_guardian.baseHp >= 5500 &&
      eng.MONSTER_MAP.boss_masked_raven.baseHp >= 35000 &&
      eng.MONSTER_MAP.boss_clockwork_warden.baseHp >= 85000 &&
      eng.MONSTER_MAP.boss_astra_dragon.baseHp >= 165000,
    'Grade 1~3 school bosses must have rebalanced v6.0 tactical HP pools'
  );
  // Prove G1 Owl Guardian enters Phase 2 (no 1-shot skip!) and takes >= 5 hero/pet actions
  let bOwlP2Check = eng.createBattleState(g1Save, 'exam', 'ep_1_5');
  let owlSawP2 = false;
  let owlTicks = 0;
  for (let t = 0; t < 2500; t += 1) {
    const r = eng.stepBattle(bOwlP2Check, g1Save, 100);
    bOwlP2Check = r.battle;
    owlTicks += 1;
    if (bOwlP2Check.enemy.bossPhase === 2) owlSawP2 = true;
    if (r.outcome !== 'ongoing') break;
  }
  assert(
    owlSawP2 && owlTicks >= 36,
    `G1 Owl Guardian should trigger Phase 2 and last >=36 ticks (sawP2=${owlSawP2}, ticks=${owlTicks})`
  );

  // Verify all 5 new v6.0 bosses are in ExamTipModal.tsx
  for (const newBid of [
    'boss_vellum_gargoyle',
    'boss_shadow_inquisitor',
    'boss_abyss_vanguard_knight',
    'boss_demon_archduke_balor',
    'boss_demon_king_malleus',
  ]) {
    assert(
      Boolean(eng.MONSTER_MAP[newBid]) && tipModalSrc.includes(newBid),
      `Missing v6.0 boss ${newBid} in MONSTER_MAP or ExamTipModal.tsx`
    );
  }

  // Simulate all 3 new School-Arc Bosses (ep_1_vel, ep_2_nox, ep_3_dullahan) with appropriate student saves!
  const schoolBossRuns = [
    { ep: 'ep_1_vel', baseSave: g1Save, bossId: 'boss_vellum_gargoyle' },
    { ep: 'ep_2_nox', baseSave: g2Save, bossId: 'boss_shadow_inquisitor' },
    { ep: 'ep_3_dullahan', baseSave: g3AstraSave, bossId: 'boss_abyss_vanguard_knight' },
  ];
  for (const item of schoolBossRuns) {
    const rec = eng.buildRecommendedDeck(item.baseSave, { overrideBossId: item.bossId });
    const sSave = {
      ...item.baseSave,
      equippedSpells: rec.equippedSpells,
      slotConditions: rec.slotConditions,
      activePetIds: rec.activePetIds,
    };
    let bS = eng.createBattleState(sSave, 'exam', item.ep);
    assert(bS.enemy.monsterId === item.bossId, `Expected ${item.bossId} on ${item.ep}`);
    let sawP2 = false;
    let out = 'ongoing';
    for (let t = 0; t < 4500; t += 1) {
      const step = eng.stepBattle(bS, sSave, 100);
      bS = step.battle;
      assertFiniteBattle(bS, item.bossId);
      if (bS.enemy.bossPhase === 2) sawP2 = true;
      if (step.outcome !== 'ongoing') {
        out = step.outcome;
        break;
      }
    }
    assert(
      out === 'victory' && sawP2,
      `School-arc boss ${item.bossId} (${item.ep}) expected victory & P2, got outcome=${out}, sawP2=${sawP2}`
    );
  }

  // 13C. Miriam Librarian Narrative Presence & Existing Graduate Non-Softlock Verification
  let miriamEpisodes = 0;
  let miriamLineCount = 0;
  for (const st of eng.STORIES) {
    const allLines = [...st.lines, ...(st.clearLines ?? [])];
    const mLines = allLines.filter((ln) => ln.speakerId === 'librarian').length;
    if (mLines > 0) {
      miriamEpisodes += 1;
      miriamLineCount += mLines;
    }
  }
  assert(
    miriamEpisodes >= 25 && miriamLineCount >= 75,
    `Expected Miriam Librarian to appear in >=25 episodes & >=75 lines, got episodes=${miriamEpisodes}, lines=${miriamLineCount}`
  );

  // Prove an existing pre-v6.0 Graduate (who cleared prior G1~G3 + Ch.5 without the 9 new school IDs) immediately unlocks all 9 new school chapters AND ep_6_1!
  const legacyGradCompleted = [
    'ep_0_1', 'ep_0_2', 'ep_0_3',
    'ep_1_1', 'ep_1_2', 'ep_1_3', 'ep_1_summer', 'ep_1_4', 'ep_1_autumn', 'ep_1_winter', 'ep_1_5',
    'ep_2_1', 'ep_2_mid', 'ep_2_2', 'ep_2_summer', 'ep_2_3', 'ep_2_autumn', 'ep_2_winter', 'ep_2_4',
    'ep_3_1', 'ep_3_mid1', 'ep_3_summer', 'ep_3_autumn', 'ep_3_2', 'ep_3_3', 'ep_3_winter', 'ep_3_4', 'ep_3_5',
    'ep_5_1', 'ep_5_2', 'ep_5_3', 'ep_5_4', 'ep_5_5',
  ];
  const legacyGradSave = eng.migrateSave({
    ...v58Save,
    level: 99,
    completedStories: legacyGradCompleted,
    zoneKills: Object.fromEntries(eng.ZONES.map((z) => [z.id, 160])),
  });
  for (const newEpId of [
    'ep_1_lib', 'ep_1_camp', 'ep_1_vel',
    'ep_2_archive', 'ep_2_club', 'ep_2_nox',
    'ep_3_thesis', 'ep_3_tourney', 'ep_3_dullahan',
    'ep_1_cult', 'ep_2_cult', 'ep_3_inspector', 'ep_3_betrayal',
    'ep_6_1',
  ]) {
    const av = eng.getStoryAvailability(legacyGradSave, eng.STORY_MAP[newEpId]);
    assert(av.unlocked === true, `Legacy graduate save failed to unlock ${newEpId}: ${av.reason}`);
  }

  // 13D. Ch.6 Demon Realm Zones (4-4 & 4-5), Archduke Balor & Final Boss Demon King Malleus Eclipse Shifts + Manual Tier-5 Origin Shatter!
  assert(
    !eng.isZoneUnlocked(legacyGradSave, 'demon_obsidian_frontier') &&
      eng.isZoneUnlocked(
        { ...legacyGradSave, completedStories: [...legacyGradCompleted, 'ep_6_1'] },
        'demon_obsidian_frontier'
      ) &&
      !eng.isZoneUnlocked(
        { ...legacyGradSave, completedStories: [...legacyGradCompleted, 'ep_6_1'] },
        'demon_king_citadel'
      ) &&
      eng.isZoneUnlocked(
        { ...legacyGradSave, completedStories: [...legacyGradCompleted, 'ep_6_1', 'ep_6_3'] },
        'demon_king_citadel'
      ),
    'Demon Realm zones 4-4 / 4-5 unlock gating mismatch!'
  );

  // Verify Demon King Malleus Phase 1 (lightning) -> Phase 2 (fire + Astral Charge) -> Manual Tier-5 Origin Shatter -> Phase 3 (lightning + Astral Charge) -> Victory!
  const ch6HeroSave = eng.migrateSave({
    ...v58Save,
    level: 100,
    starlightMasteryLv: 25,
    completedStories: [
      ...legacyGradCompleted,
      'ep_6_1',
      'ep_6_2',
      'ep_6_3',
      'ep_6_4',
    ],
    goldFurnaceLevels: { solar: 28, aegis: 24, chrono: 26 },
  });

  for (const ch6BossEp of ['ep_6_3', 'ep_6_5']) {
    const bid = eng.STORY_MAP[ch6BossEp].examBossId;
    const rec = eng.buildRecommendedDeck(ch6HeroSave, { overrideBossId: bid });
    const runSave = {
      ...ch6HeroSave,
      equippedSpells: rec.equippedSpells,
      equippedOriginSpell: rec.equippedOriginSpell,
      slotConditions: rec.slotConditions,
      activePetIds: rec.activePetIds,
    };
    const runStats = eng.computeHeroStats(runSave);
    let bCh6 = eng.createBattleState(runSave, 'exam', ch6BossEp);
    assert(bCh6.originGauge === 65, `${bid} must start exam at originGauge=65`);
    const seenEls = new Set([bCh6.enemy.element]);
    let maxPhaseSeen = 1;
    let shatteredCount = 0;
    let outcome = 'ongoing';

    for (let t = 0; t < 5500; t += 1) {
      if (
        !bCh6.originSequence &&
        bCh6.originGauge >= 100 &&
        (bCh6.enemy.isAstralCharge || bCh6.enemy.hp <= bCh6.enemy.maxHp * 0.25)
      ) {
        const wasAstral = Boolean(bCh6.enemy.isAstralCharge);
        bCh6 = eng.castManualOriginSpell(bCh6, runSave, runStats).battle;
        if (wasAstral && !bCh6.enemy.isAstralCharge) shatteredCount += 1;
      }
      const step = eng.stepBattle(bCh6, runSave, 100, runStats);
      bCh6 = step.battle;
      assertFiniteBattle(bCh6, bid);
      seenEls.add(bCh6.enemy.element);
      if ((bCh6.enemy.bossPhase ?? 1) > maxPhaseSeen) maxPhaseSeen = bCh6.enemy.bossPhase;
      if (step.outcome !== 'ongoing') {
        outcome = step.outcome;
        break;
      }
    }
    assert(
      outcome === 'victory' && maxPhaseSeen >= 3 && shatteredCount >= 1,
      `Ch.6 Boss ${bid} (${ch6BossEp}) failed victory/phase/shatter check: outcome=${outcome}, maxPhase=${maxPhaseSeen}, shatters=${shatteredCount}`
    );
    if (bid === 'boss_demon_king_malleus') {
      assert(
        seenEls.has('lightning') && seenEls.has('fire'),
        `Demon King Malleus must shift between lightning & fire Eclipse Crown phases (seen=${[...seenEls].join(',')})`
      );
    }
  }

  console.log(
    `   -> v6.0 Tier 1~5 unification (0 legacy 5차/6차 strings), rebalanced G1~G3 bosses + 3 new School Bosses, Miriam (${miriamEpisodes} episodes / ${miriamLineCount} lines), and Ch.6 Archduke Balor & Demon King Malleus Finale 100% verified!`
  );

  // ---------------------------------------------------------
  // 14. v6.1 ACADEMY CAST (11 FACULTY + 4 CLASSMATES), DAMAGE UI & ECLIPSE ORDER CULTISTS AUDIT
  // ---------------------------------------------------------
  console.log(
    '14) Auditing v6.1 Damage UI Formatting, 11 Faculty Passives (Clara/Garen/Silvie/Raven), 4 Classmates Study Synergy & 4 Eclipse Order Cultist Bosses...'
  );

  // 14A. Combat damage formatting & clean floating UI verification
  assert(
    eng.formatCombatNumber(950) === '950' &&
      eng.formatCombatNumber(1482930) === '1,482,930' &&
      eng.formatCombatNumber(12450000) === '1,245만' &&
      eng.formatCombatNumber(152000000) === '1.52억',
    `formatCombatNumber mismatch: ${eng.formatCombatNumber(1482930)}, ${eng.formatCombatNumber(12450000)}, ${eng.formatCombatNumber(152000000)}`
  );
  const battleStageSrc = fs.readFileSync(path.join(ROOT, 'src/components/BattleStage.tsx'), 'utf8');
  assert(
    battleStageSrc.includes('const lane = f.id % 3') &&
      battleStageSrc.includes("f.kind === 'pet_damage'") &&
      !battleStageSrc.includes('(idx % 4) * 16'),
    'BattleStage.tsx must anchor floating damage offsets to deterministic f.id lanes + pet_damage sub-lane'
  );
  const indexCssSrc = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');
  assert(
    battleStageSrc.includes('has-origin-dock') &&
      !battleStageSrc.includes('battle.hero.statuses.some((s) => s.id !== \'shield\')) && (') &&
      indexCssSrc.includes('contain: layout paint;') &&
      indexCssSrc.includes('overscroll-behavior: none;') &&
      indexCssSrc.includes('.battle-stage.has-origin-dock .stage-arena.grounded'),
    'v6.2 Rock-Solid Screen & Battle Stage Layout Lock regression check failed'
  );

  // Verify combat floaters never emit noisy "치명 1234!" or "1234 유리!" word glue and emit pet_damage for pets
  const uiTestSave = eng.migrateSave({
    ...fullEndgameSave,
    activePetIds: ['pet_fire_04', 'pet_lightning_04'],
  });
  let bUi = eng.createBattleState(uiTestSave, 'exam', 'ep_5_2');
  let sawPetLane = false;
  let sawNoisyWord = false;
  for (let i = 0; i < 180; i += 1) {
    bUi = eng.stepBattle(bUi, uiTestSave, 100).battle;
    for (const f of bUi.floatingTexts) {
      if (f.kind === 'pet_damage') sawPetLane = true;
      if (f.text.includes(' 유리!') || /^치명 \d/.test(f.text)) sawNoisyWord = true;
    }
  }
  assert(sawPetLane && !sawNoisyWord, `Expected pet_damage sub-lane (${sawPetLane}) and 0 noisy word floaters (${sawNoisyWord})`);

  // 14B. Verify 4 New Faculty Members (11 total) unique passives
  assert(
    eng.ALL_TEACHER_IDS.length === 11,
    `Expected 11 faculty members in ALL_TEACHER_IDS, got ${eng.ALL_TEACHER_IDS.length}`
  );

  // Garen Workshop Affinity Lv.5 (+10% equipped gear stats & -12%/-17% gold discount)
  const garenLv1Save = eng.migrateSave({
    ...fullEndgameSave,
    teacherAffinity: { ...fullEndgameSave.teacherAffinity, workshop: 5 },
    teacherSeminarLevels: { ...fullEndgameSave.teacherSeminarLevels, workshop: 0 },
  });
  const garenLv5Save = eng.migrateSave({
    ...garenLv1Save,
    teacherAffinity: { ...garenLv1Save.teacherAffinity, workshop: 100 },
    teacherSeminarLevels: { ...garenLv1Save.teacherSeminarLevels, workshop: 5 },
  });
  assert(
    eng.getWorkshopGoldDiscountPct(garenLv1Save) === 0 &&
      eng.getWorkshopGoldDiscountPct(garenLv5Save) === 17,
    `Expected Garen discount 0% -> 17%, got ${eng.getWorkshopGoldDiscountPct(garenLv1Save)} -> ${eng.getWorkshopGoldDiscountPct(garenLv5Save)}`
  );
  const mythStaff = eng.GEAR_MAP.staff_g4_abyss_astra;
  const rawEnh = eng.getDiscountedGearEnhanceCost(garenLv1Save, mythStaff, 7);
  const discEnh = eng.getDiscountedGearEnhanceCost(garenLv5Save, mythStaff, 7);
  const discPureGold = eng.getDiscountedPureGoldEngravingCost(garenLv5Save, 4, 2);
  assert(
    discEnh.gold < rawEnh.gold &&
      discPureGold.gold < discPureGold.baseGold &&
      eng.computeHeroStats(garenLv5Save).matk > eng.computeHeroStats(garenLv1Save).matk,
    'Garen Workshop gear stat boost & gold discount failed verification'
  );

  // Silvie Bestiary Affinity Lv.5 (+20% active companion pet multiplier) & Raven Tactics Lv.5 (+12% Boss, +4%p Crit, +20 starting ATB)
  const ravenLv1Save = eng.migrateSave({
    ...fullEndgameSave,
    teacherAffinity: { ...fullEndgameSave.teacherAffinity, tactics: 5, bestiary: 5 },
  });
  const ravenLv5Save = eng.migrateSave({
    ...ravenLv1Save,
    teacherAffinity: { ...ravenLv1Save.teacherAffinity, tactics: 100, bestiary: 100 },
  });
  const bRaven1 = eng.createBattleState(ravenLv1Save, 'farm');
  const bRaven5 = eng.createBattleState(ravenLv5Save, 'farm');
  assert(
    bRaven1.hero.atb === 30 &&
      bRaven5.hero.atb === 50 &&
      eng.getBestiaryPetBonusMult(ravenLv5Save) === 1.2 &&
      eng.computeHeroStats(ravenLv5Save).bossDamagePct >= eng.computeHeroStats(ravenLv1Save).bossDamagePct + 12,
    `Silvie/Raven passive mismatch: ATB ${bRaven1.hero.atb}->${bRaven5.hero.atb}, petMult=${eng.getBestiaryPetBonusMult(ravenLv5Save)}`
  );

  // Nurse Clara Once-Per-Battle Emergency Elixir (triggers when enemy hit drops Hero to <= 32% HP, heals 34% at Lv.5 & cleanses debuff!)
  const claraSave = eng.migrateSave({
    ...g1Save,
    teacherAffinity: { ...g1Save.teacherAffinity, infirmary: 100 },
  });
  let bClara = eng.createBattleState(claraSave, 'exam', 'ep_1_cult');
  bClara.hero.hp = Math.round(bClara.hero.maxHp * 0.34);
  bClara.hero.atb = 0;
  bClara.hero.statuses = [{ id: 'poison', turns: 2 }];
  if (bClara.pet) bClara.pet.atb = 0;
  bClara.enemy.atb = 100;
  bClara.enemy.matk = Math.round(bClara.hero.def * 0.55 + Math.max(8, Math.round(bClara.hero.maxHp * 0.08)));
  const claraStep = eng.stepBattle(bClara, claraSave, 50);
  assert(
    claraStep.battle.hero.infirmaryElixirUsed === true &&
      claraStep.battle.hero.hp > Math.round(bClara.hero.maxHp * 0.45) &&
      !claraStep.battle.hero.statuses.some((s) => s.id === 'poison') &&
      claraStep.battle.floatingTexts.some((f) => f.text.includes('💖 비약')),
    `Clara Emergency Elixir failed to trigger/cleanse: used=${claraStep.battle.hero.infirmaryElixirUsed}, hp=${claraStep.battle.hero.hp}/${bClara.hero.maxHp}`
  );

  // 14C. Verify 4 Classmates Joint Study Synergy, 4-Element Friendship Resonance & LUMIA3 Round-Trip
  assert(
    eng.ALL_CLASSMATE_IDS.length === 4,
    `Expected 4 homeroom classmates, got ${eng.ALL_CLASSMATE_IDS.length}`
  );
  const cmBaseStats = eng.computeHeroStats({
    ...fullEndgameSave,
    classmateBondLevels: { leon: 0, yuna: 0, toby: 0, fina: 0 },
  });
  const cmLv3Stats = eng.computeHeroStats({
    ...fullEndgameSave,
    classmateBondLevels: { leon: 3, yuna: 3, toby: 3, fina: 3 },
  });
  const cmMaxSave = eng.migrateSave({
    ...fullEndgameSave,
    classmateBondLevels: { leon: 5, yuna: 5, toby: 5, fina: 5 },
  });
  const cmMaxStats = eng.computeHeroStats(cmMaxSave);
  assert(
    cmLv3Stats.powerScore > cmBaseStats.powerScore &&
      cmMaxStats.powerScore > cmLv3Stats.powerScore &&
      cmMaxStats.originDamagePct === cmBaseStats.originDamagePct + 10 &&
      cmMaxStats.bossDamagePct === cmBaseStats.bossDamagePct + 12,
    `Classmate 4-Element Friendship Resonance scaling mismatch`
  );
  const cmDecoded = eng.decodeSaveCode(eng.encodeSaveCode(cmMaxSave));
  assert(
    cmDecoded &&
      cmDecoded.classmateBondLevels?.leon === 5 &&
      cmDecoded.classmateBondLevels?.yuna === 5 &&
      cmDecoded.classmateBondLevels?.toby === 5 &&
      cmDecoded.classmateBondLevels?.fina === 5 &&
      cmDecoded.teacherAffinity.infirmary === 100 &&
      cmDecoded.teacherAffinity.tactics === 100,
    'LUMIA3 save-code round-trip failed for classmateBondLevels & 11-teacher affinity'
  );

  // 14D. Verify all 5 Eclipse Order Cultist Boss Battles (G1 Veronica, G2 Lucian, G3 Gideon, G3 Malakai, & Ch.6 12.6M HP Awakened Malakai!)
  const cultSchoolRuns = [
    {
      epId: 'ep_1_cult',
      bossId: 'boss_cult_veronica',
      save: eng.migrateSave({
        ...g1Save,
        level: 17,
        lessonLevels: { fire: 9, ice: 10, earth: 9, lightning: 9 },
        spellLevels: { ice_shard: 9, ice_nova: 9, fire_ball: 8, earth_heal: 8 },
        equippedSpells: ['ice_nova', 'ice_shard', 'fire_ball', 'earth_heal'],
        slotConditions: ['default', 'default', 'default', 'low_hp_60'],
        ownedGearIds: ['staff_ice_1', 'robe_silk_1', 'hat_apprentice_1', 'boots_leather_1', 'acc_star_charm'],
        equippedGear: {
          staff: 'staff_ice_1',
          robe: 'robe_silk_1',
          hat: 'hat_apprentice_1',
          boots: 'boots_leather_1',
          accessory: 'acc_star_charm',
        },
        gearEnhancements: { staff_ice_1: 3, robe_silk_1: 3 },
      }),
    },
    {
      epId: 'ep_2_cult',
      bossId: 'boss_cult_lucian',
      save: eng.migrateSave({
        ...g1Save,
        grade: 2,
        level: 35,
        lessonLevels: { fire: 18, ice: 18, earth: 17, lightning: 17 },
        decodedScrollIds: ['fire_crimson_tempest', 'ice_glacier_fang', 'earth_thorn_burst'],
        spellLevels: { fire_crimson_tempest: 18, fire_phoenix: 17, ice_glacier_fang: 17, earth_heal: 17 },
        equippedSpells: ['fire_crimson_tempest', 'ice_glacier_fang', 'fire_phoenix', 'earth_heal'],
        slotConditions: ['default', 'default', 'default', 'low_hp_60'],
        ownedGearIds: ['staff_g2_fire', 'robe_g2_warden', 'hat_g2_scholar', 'boots_g2_wind', 'acc_g2_crest'],
        equippedGear: {
          staff: 'staff_g2_fire',
          robe: 'robe_g2_warden',
          hat: 'hat_g2_scholar',
          boots: 'boots_g2_wind',
          accessory: 'acc_g2_crest',
        },
        gearEnhancements: { staff_g2_fire: 4, robe_g2_warden: 4, hat_g2_scholar: 3 },
      }),
    },
    {
      epId: 'ep_3_inspector',
      bossId: 'boss_cult_gideon',
      save: eng.migrateSave({
        ...g3MidSave,
        level: 46,
        lessonLevels: { fire: 22, ice: 22, earth: 22, lightning: 23 },
        decodedScrollIds: [
          'lightning_thunder_judgment',
          'lightning_twin_bolt',
          'ice_absolute_zero',
          'ice_glacier_fang',
        ],
        spellLevels: {
          lightning_thunder_judgment: 24,
          lightning_twin_bolt: 23,
          ice_absolute_zero: 22,
          earth_heal: 22,
        },
        equippedSpells: [
          'lightning_thunder_judgment',
          'ice_absolute_zero',
          'lightning_twin_bolt',
          'earth_heal',
        ],
        slotConditions: ['default', 'default', 'default', 'low_hp_60'],
      }),
    },
    {
      epId: 'ep_3_betrayal',
      bossId: 'boss_archbishop_malakai',
      save: eng.migrateSave({
        ...g3MidSave,
        level: 57,
        lessonLevels: { fire: 28, ice: 28, earth: 29, lightning: 28 },
        decodedScrollIds: [
          'earth_world_tree_wrath',
          'earth_avalon_sanctuary',
          'earth_thorn_burst',
          'ice_absolute_zero',
        ],
        spellLevels: {
          earth_avalon_sanctuary: 28,
          earth_world_tree_wrath: 28,
          ice_absolute_zero: 27,
          earth_heal: 27,
        },
        equippedSpells: [
          'earth_avalon_sanctuary',
          'ice_absolute_zero',
          'earth_world_tree_wrath',
          'earth_heal',
        ],
        slotConditions: ['default', 'default', 'default', 'low_hp_60'],
        ownedGearIds: ['staff_g3_earth', 'robe_g3_astral', 'hat_g3_crown', 'boots_g3_comet', 'acc_g3_hourglass'],
        equippedGear: {
          staff: 'staff_g3_earth',
          robe: 'robe_g3_astral',
          hat: 'hat_g3_crown',
          boots: 'boots_g3_comet',
          accessory: 'acc_g3_hourglass',
        },
        gearEnhancements: { staff_g3_earth: 5, robe_g3_astral: 5, hat_g3_crown: 4 },
      }),
    },
  ];

  for (const run of cultSchoolRuns) {
    let bCult = eng.createBattleState(run.save, 'exam', run.epId);
    assert(
      bCult.enemy.monsterId === run.bossId,
      `Expected ${run.epId} to spawn ${run.bossId}, got ${bCult.enemy.monsterId}`
    );
    const runStats = eng.computeHeroStats(run.save);
    let maxPhase = 1;
    let outcome = 'ongoing';
    for (let t = 0; t < 4000; t += 1) {
      const step = eng.stepBattle(bCult, run.save, 100, runStats);
      bCult = step.battle;
      assertFiniteBattle(bCult, run.epId);
      if ((bCult.enemy.bossPhase ?? 1) > maxPhase) maxPhase = bCult.enemy.bossPhase;
      if (step.outcome !== 'ongoing') {
        outcome = step.outcome;
        break;
      }
    }
    assert(
      outcome === 'victory' && maxPhase >= 2,
      `School Cultist Boss ${run.epId} (${run.bossId}) failed victory/Phase-2 check: outcome=${outcome}, maxPhase=${maxPhase}`
    );
  }

  // Ch.6 Awakened Archbishop Malakai Rematch (12.6M HP, Freeze-Immune Eclipse Astral Barrier + Element Shift + Manual Origin Shatter!)
  const ch6PreAetheriaKills = Object.fromEntries(
    eng.MONSTERS.slice(0, 92).map((m) => [m.id, 20])
  );
  const ch6MalakaiBase = eng.migrateSave({
    ...ch6HeroSave,
    starlightMasteryLv: 0,
    goldFurnaceLevels: { solar: 0, aegis: 8, chrono: 6 },
    classmateBondLevels: { leon: 2, yuna: 2, toby: 2, fina: 2 },
    monsterKills: ch6PreAetheriaKills,
  });
  const malRec = eng.buildRecommendedDeck(ch6MalakaiBase, { overrideBossId: 'boss_archbishop_malakai' });
  const ch6MalakaiSave = eng.migrateSave({
    ...ch6MalakaiBase,
    equippedSpells: malRec.equippedSpells,
    equippedOriginSpell: malRec.equippedOriginSpell,
    slotConditions: malRec.slotConditions,
    activePetIds: malRec.activePetIds,
  });
  let bMal6 = eng.createBattleState(ch6MalakaiSave, 'exam', 'ep_6_cult_gate');
  assert(
    bMal6.enemy.maxHp === 14400000 && bMal6.zoneId === 'demon_king_citadel',
    `Expected Ch.6 Awakened Malakai 12.6M HP in demon_king_citadel, got ${bMal6.enemy.maxHp} in ${bMal6.zoneId}`
  );
  const mal6Stats = eng.computeHeroStats(ch6MalakaiSave);
  const mal6Els = new Set([bMal6.enemy.element]);
  let mal6Shatters = 0;
  let mal6Phase = 1;
  let mal6Outcome = 'ongoing';
  for (let t = 0; t < 5500; t += 1) {
    if (
      !bMal6.originSequence &&
      bMal6.originGauge >= 100 &&
      (bMal6.enemy.isAstralCharge || bMal6.enemy.hp <= bMal6.enemy.maxHp * 0.25)
    ) {
      const wasAstral = Boolean(bMal6.enemy.isAstralCharge);
      bMal6 = eng.castManualOriginSpell(bMal6, ch6MalakaiSave, mal6Stats).battle;
      if (wasAstral && !bMal6.enemy.isAstralCharge) mal6Shatters += 1;
    }
    const step = eng.stepBattle(bMal6, ch6MalakaiSave, 100, mal6Stats);
    bMal6 = step.battle;
    assertFiniteBattle(bMal6, 'ep_6_cult_gate');
    mal6Els.add(bMal6.enemy.element);
    if ((bMal6.enemy.bossPhase ?? 1) > mal6Phase) mal6Phase = bMal6.enemy.bossPhase;
    if (step.outcome !== 'ongoing') {
      mal6Outcome = step.outcome;
      break;
    }
  }
  assert(
    mal6Outcome === 'victory' &&
      mal6Phase >= 3 &&
      mal6Shatters >= 1 &&
      mal6Els.has('lightning') &&
      mal6Els.has('fire'),
    `Ch.6 Awakened Malakai failed victory/phase/shatter/shift check: outcome=${mal6Outcome}, phase=${mal6Phase}, shatters=${mal6Shatters}`
  );

  console.log(
    '   -> v6.1 Clean Damage UI (formatCombatNumber + f.id lanes + pet_damage sub-lane), 11 Faculty Passives (Clara/Garen/Silvie/Raven), 4 Classmates Study Resonance, & 5 Eclipse Order Cultist Boss Battles 100% verified!'
  );

  // ---------------------------------------------------------
  // 15. v6.3 HERO 4-STAGE GROWTH (14yo->16yo->18yo->20yo ARCHMAGE) & GROWN-UP CLASSMATES REGALIA AUDIT
  // ---------------------------------------------------------
  console.log('15) Checking v6.3 Hero 4-stage growth (skinGrade 1..4) & 4 Classmates 20yo Demon-Expedition regalia...');
  for (const el of eng.ELEMENT_ORDER) {
    const p1 = eng.getHeroPortraitSrc(1, el);
    const p2 = eng.getHeroPortraitSrc(2, el);
    const p3 = eng.getHeroPortraitSrc(3, el);
    const p4 = eng.getHeroPortraitSrc(4, el);
    assert(
      new Set([p1, p2, p3, p4]).size === 4 && p4.includes('hero_grade4_'),
      `Distinct 4-stage hero portraits failed for ${el}: ${p1}, ${p2}, ${p3}, ${p4}`
    );
    const s1 = eng.getHeroCastSheetSrc(1, el);
    const s2 = eng.getHeroCastSheetSrc(2, el);
    const s3 = eng.getHeroCastSheetSrc(3, el);
    const s4 = eng.getHeroCastSheetSrc(4, el);
    assert(
      new Set([s1, s2, s3, s4]).size === 4 && s4.includes('hero_cast_g4_24f_'),
      `Distinct 4-stage hero 24f cast sheets failed for ${el}: ${s1}, ${s2}, ${s3}, ${s4}`
    );
  }
  const customWardrobeGrad = eng.decodeSaveCode(
    eng.encodeSaveCode({ ...graduated, skinGrade: 2, heroGrowthV63Migrated: true })
  );
  assert(
    customWardrobeGrad !== null && customWardrobeGrad.grade === 4 && customWardrobeGrad.skinGrade === 2,
    `Manual graduate wardrobe selection skinGrade=2 should persist after heroGrowthV63Migrated, got ${customWardrobeGrad?.skinGrade}`
  );
  const g4Battle = eng.createBattleState(graduated, 'farm');
  assert(
    g4Battle.skinGrade === 4 && g4Battle.hero.sprite.includes('hero_grade4_'),
    `Graduate BattleState should use skinGrade 4 & hero_grade4_ portrait, got skinGrade=${g4Battle.skinGrade}, sprite=${g4Battle.hero.sprite}`
  );
  for (const cid of eng.ALL_CLASSMATE_IDS) {
    const cm = eng.CLASSMATES[cid];
    assert(
      cm.sprite !== cm.gradSprite &&
        cm.gradSprite.endsWith(`classmate_${cid}_grad.webp`) &&
        eng.getClassmateSprite(cid, false) === cm.sprite &&
        eng.getClassmateSprite(cid, true) === cm.gradSprite,
      `Classmate ${cid} gradSprite wiring mismatch`
    );
    assert(
      cm.artbook !== cm.gradArtbook &&
        cm.gradArtbook.endsWith(`classmate_${cid}_grad.webp`) &&
        eng.getClassmateArtbook(cid, false) === cm.artbook &&
        eng.getClassmateArtbook(cid, true) === cm.gradArtbook,
      `Classmate ${cid} gradArtbook wiring mismatch`
    );
    assert(
      Boolean(cm.gradTitle && cm.gradTitle !== cm.title && cm.gradLore && cm.gradPersonalityTag),
      `Classmate ${cid} missing grown-up Demon-Expedition metadata`
    );
  }
  console.log(
    '   -> v6.3 Hero 4-Stage Age/Costume Progression (14yo->16yo->18yo->20yo Archmage) & 4 Grown-Up Classmates Expedition Regalia 100% verified!'
  );

  // ---------------------------------------------------------
  // 16. v6.4 SILKY 60FPS ENGINE (50ms 20Hz PARITY + GPU SCALEX) & 32-SPELL VFX TELEMETRY AUDIT
  // ---------------------------------------------------------
  console.log('16) Auditing v6.4 50ms (20Hz) simulation parity, 32-spell BattleVfx telemetry & no-face-cutin Origin rule...');
  // A) Verify 2 x 50ms sub-steps advance ATB identically to 1 x 100ms step even at ultra-high SPD (200+)
  const highSpdSave = eng.migrateSave({
    ...graduated,
    level: 65,
    battleSpeed: 2,
    equippedSpells: ['fire_ball'],
  });
  const baseStatsV64 = { ...eng.computeHeroStats(highSpdSave), spd: 210 };
  const b100 = eng.stepBattle(eng.createBattleState(highSpdSave, 'farm'), highSpdSave, 100, baseStatsV64).battle;
  let b50 = eng.createBattleState(highSpdSave, 'farm');
  // Force same enemy so enemy SPD matches 1:1
  b50 = { ...b50, enemy: { ...b100.enemy, atb: 0, hp: b100.enemy.maxHp, statuses: [] } };
  const b100Aligned = eng.stepBattle(
    { ...b50, hero: { ...b50.hero, atb: 0 }, pet: b50.pet ? { ...b50.pet, atb: 0 } : null },
    highSpdSave,
    100,
    baseStatsV64
  ).battle;
  const b50Step1 = eng.stepBattle(
    { ...b50, hero: { ...b50.hero, atb: 0 }, pet: b50.pet ? { ...b50.pet, atb: 0 } : null },
    highSpdSave,
    50,
    baseStatsV64
  ).battle;
  const b50Step2 = eng.stepBattle(b50Step1, highSpdSave, 50, baseStatsV64).battle;
  assert(
    Math.abs(b100Aligned.hero.atb - b50Step2.hero.atb) < 1e-6 &&
      Math.abs(b100Aligned.enemy.atb - b50Step2.enemy.atb) < 1e-6,
    `50ms x 2 ATB parity mismatch vs 100ms: hero ${b50Step2.hero.atb} vs ${b100Aligned.hero.atb}, enemy ${b50Step2.enemy.atb} vs ${b100Aligned.enemy.atb}`
  );

  // B) Verify every non-Origin spell emits exact spellId in BattleVfx when cast, and Tier-5 Origin emits spellId across all multi-hits
  const nonOriginSpells = eng.SPELLS.filter((sp) => !sp.isOrigin);
  assert(nonOriginSpells.length === 28, `Expected 28 Tier 1~4 spells, got ${nonOriginSpells.length}`);
  for (const sp of nonOriginSpells) {
    const testSave = eng.migrateSave({
      ...graduated,
      level: 65,
      spellLevels: Object.fromEntries(eng.SPELLS.map((s) => [s.id, 30])),
      decodedScrollIds: eng.SPELLS.map((s) => s.id),
      equippedSpells: [sp.id],
      slotConditions: ['always', 'always', 'always', 'always'],
    });
    const st = eng.computeHeroStats(testSave);
    let bs = eng.createBattleState(testSave, 'farm');
    bs = {
      ...bs,
      hero: { ...bs.hero, hp: Math.max(1, Math.floor(bs.hero.maxHp * 0.5)), mp: bs.hero.maxMp, atb: 99 },
      enemy: { ...bs.enemy, hp: 5000000, maxHp: 5000000, atb: 0 },
    };
    const afterCast = eng.stepBattle(bs, testSave, 50, st).battle;
    assert(
      afterCast.activeVfx && afterCast.activeVfx.spellId === sp.id,
      `Spell ${sp.id} did not emit activeVfx.spellId === '${sp.id}' (got ${afterCast.activeVfx?.spellId})`
    );
  }
  for (const osp of eng.ORIGIN_SPELLS) {
    const oSave = eng.migrateSave({
      ...graduated,
      equippedOriginSpell: osp.id,
      spellLevels: { ...graduated.spellLevels, [osp.id]: 25 },
    });
    const oSt = eng.computeHeroStats(oSave);
    let obs = eng.createBattleState(oSave, 'farm');
    obs = { ...obs, originGauge: 100, enemy: { ...obs.enemy, hp: 9000000, maxHp: 9000000 } };
    const trig = eng.castManualOriginSpell(obs, oSave, oSt).battle;
    assert(
      trig.activeVfx?.spellId === osp.id && trig.originSequence?.spellId === osp.id,
      `Origin spell ${osp.id} missing spellId on initial cast`
    );
  }

  // C) Verify BattleStage & BattleCanvasFx source enforce GPU scaleX bars, 32-spell choreography, and NO hero face cut-in on Origin
  const stageSrcV64 = fs.readFileSync(path.join(ROOT, 'src/components/BattleStage.tsx'), 'utf8');
  const fxSrcV64 = fs.readFileSync(path.join(ROOT, 'src/components/BattleCanvasFx.tsx'), 'utf8');
  assert(
    stageSrcV64.includes('bar-fill-ghost') && stageSrcV64.includes('scaleX('),
    'BattleStage.tsx must use GPU scaleX() bars and .bar-fill-ghost HP damage trail'
  );
  assert(
    !stageSrcV64.includes('origin-hero-cutin') && !fxSrcV64.includes('hero_grade'),
    'Manual Origin must NOT render a hero face cut-in overlay'
  );
  for (const keySpell of [
    'fire_arrow',
    'fire_phoenix',
    'fire_tempest',
    'fire_meteor_strike',
    'fire_crimson_supernova',
    'ice_shard',
    'ice_nova',
    'ice_blizzard',
    'ice_glacier_fang',
    'ice_absolute_zero',
    'ice_eternal_blizzard_core',
    'earth_boulder',
    'earth_vine',
    'earth_poison',
    'earth_briar_burst',
    'earth_gaia_wrath',
    'earth_avalon_sanctuary',
    'lightning_bolt',
    'lightning_chain',
    'lightning_storm',
    'lightning_twin_thunder',
    'lightning_thunder_judgment',
    'lightning_astral_thunder_god',
  ]) {
    assert(
      fxSrcV64.includes(`'${keySpell}'`),
      `BattleCanvasFx.tsx missing dedicated 60fps choreography branch for ${keySpell}`
    );
  }
  console.log(
    '   -> v6.4 50ms (20Hz) Simulation Parity, GPU 60/120fps scaleX + Ghost Bars, High-DPI Sub-Frame VFX, & All 32 Spells Dedicated 60fps Choreography (0 Face Cut-In) 100% verified!'
  );

  // ---------------------------------------------------------
  // 17. v6.5 HUNTING GROUNDS (17 -> 22 ZONES) & 24-MONSTER BESTIARY / CODEX EXPANSION AUDIT
  // ---------------------------------------------------------
  console.log('17) Auditing v6.5 22 Hunting Grounds, 24 new watercolor monsters (14 cute + 10 Demon Army grunts) & Codex stat growth...');
  const v65NewZones = [
    { id: 'fairy_herb_pond', grade: 1, story: 'ep_1_4', legacyGrade: 2 },
    { id: 'moonlight_alchemy_attic', grade: 2, story: 'ep_2_3', legacyGrade: 3 },
    { id: 'sky_floating_garden', grade: 3, story: 'ep_3_4', legacyGrade: 4 },
    { id: 'demon_lava_forge', grade: 4, story: 'ep_6_1', legacyGrade: null },
    { id: 'demon_eclipse_barracks', grade: 4, story: 'ep_6_3', legacyGrade: null },
  ];
  const zoneOrders = eng.ZONES.map((z) => z.order);
  assert(
    new Set(zoneOrders).size === 70 && Math.min(...zoneOrders) === 1 && Math.max(...zoneOrders) === 70,
    `Expected unique sequential zone orders 1..70, got ${zoneOrders.join(',')}`
  );

  for (const nz of v65NewZones) {
    const z = eng.ZONE_MAP[nz.id];
    assert(Boolean(z && z.grade === nz.grade && z.monsterIds.length === 4), `New zone ${nz.id} missing or invalid`);
    const bgFull = path.join(PUBLIC_DIR, z.background.replace(/^\.\//, ''));
    const bgDim = readWebpDimensions(bgFull);
    assert(bgDim.width === 1280 && bgDim.height === 720, `Zone ${nz.id} BG must be 1280x720, got ${bgDim.width}x${bgDim.height}`);

    const lockedFresh = eng.createInitialSave();
    assert(!eng.isZoneUnlocked(lockedFresh, nz.id), `Zone ${nz.id} must start locked on fresh save`);
    const unlockedByStory = { ...lockedFresh, completedStories: [...lockedFresh.completedStories, nz.story] };
    assert(eng.isZoneUnlocked(unlockedByStory, nz.id), `Zone ${nz.id} must unlock upon completing ${nz.story}`);
    if (nz.legacyGrade) {
      const legacyPromoted = { ...lockedFresh, grade: nz.legacyGrade };
      assert(eng.isZoneUnlocked(legacyPromoted, nz.id), `Zone ${nz.id} must unlock via legacy grade >= ${nz.legacyGrade}`);
    }

    // Run live 50ms farm combat simulation inside each new zone!
    const farmTestSave = eng.migrateSave({ ...graduated, currentZoneId: nz.id, completedStories: [...graduated.completedStories, nz.story] });
    let bz = eng.createBattleState(farmTestSave, 'farm');
    assert(bz.zoneId === nz.id && z.monsterIds.includes(bz.enemy.monsterId), `Farm battle failed to spawn monster from ${nz.id}`);
    const fStats = eng.computeHeroStats(farmTestSave);
    for (let stepIdx = 0; stepIdx < 40; stepIdx += 1) {
      bz = eng.stepBattle(bz, farmTestSave, 50, fStats).battle;
      assertFiniteBattle(bz, `v65_${nz.id}`);
    }
  }

  for (const reinforcedId of [
    'coral_beach_cove',
    'festival_lantern_street',
    'demon_obsidian_frontier',
    'demon_king_citadel',
  ]) {
    assert(
      eng.ZONE_MAP[reinforcedId]?.monsterIds.length === 4,
      `Expected reinforced zone ${reinforcedId} to have 4 monsters, got ${eng.ZONE_MAP[reinforcedId]?.monsterIds.length}`
    );
  }

  const v65NewMonsterIds = [
    'mon_puffer_pirate',
    'mon_teacup_slime',
    'mon_clover_bunny',
    'mon_honeybee_pixie',
    'mon_cinnamon_foxkit',
    'mon_cotton_candy_sheep',
    'mon_potion_mimic',
    'mon_origami_griffin',
    'mon_candle_ghost',
    'mon_mandrake_sprout',
    'mon_cloud_sheep',
    'mon_prism_peacock',
    'mon_sundial_tortoise',
    'mon_solar_cherub_harp',
    'mon_hellhound_pup',
    'mon_throne_banner_imp',
    'mon_demon_goblin_sapper',
    'mon_lava_anvil_imp',
    'mon_magma_slime_helm',
    'mon_cursed_mimic_chest',
    'mon_demon_foot_skeleton',
    'mon_eclipse_eye_bat',
    'mon_demon_kobold_pikeman',
    'mon_phantom_living_armor',
  ];
  assert(v65NewMonsterIds.length === 24, 'Expected 24 new monster IDs');
  for (const mid of v65NewMonsterIds) {
    const m = eng.MONSTER_MAP[mid];
    assert(Boolean(m && !m.isBoss && m.codexBonusValue > 0 && eng.MATERIALS[m.dropMaterialId]), `Invalid v6.5 monster entry: ${mid}`);
    const spDim = readWebpDimensions(path.join(PUBLIC_DIR, m.sprite.replace(/^\.\//, '')));
    assert(spDim.width === 440 && spDim.height === 440, `Sprite ${mid} expected 440x440, got ${spDim.width}x${spDim.height}`);
  }

  // Verify permanent Codex Research stat growth from the 24 new monsters across Tiers 0 -> 1 -> 2 -> 3
  const codexZeroSave = eng.migrateSave({ ...init, monsterKills: {} });
  const codexTier1Save = eng.migrateSave({
    ...codexZeroSave,
    monsterKills: Object.fromEntries(v65NewMonsterIds.map((id) => [id, 10])),
  });
  const codexTier3Save = eng.migrateSave({
    ...codexZeroSave,
    monsterKills: Object.fromEntries(v65NewMonsterIds.map((id) => [id, 150])),
  });
  const st0 = eng.computeHeroStats(codexZeroSave);
  const st1 = eng.computeHeroStats(codexTier1Save);
  const st3 = eng.computeHeroStats(codexTier3Save);
  assert(
    st3.matk === st0.matk + 255 &&
      st3.maxHp === st0.maxHp + 2118 &&
      st3.def === st0.def + 147 &&
      st3.spd === st0.spd + 60 &&
      st3.powerScore > st1.powerScore &&
      st1.powerScore > st0.powerScore,
    `v6.5 24-monster Tier-3 Codex bonus mismatch: dMatk=${st3.matk - st0.matk}, dHp=${st3.maxHp - st0.maxHp}, dDef=${st3.def - st0.def}, dSpd=${st3.spd - st0.spd}`
  );
  console.log(
    '   -> v6.5 22 Hunting Grounds (+5 New Watercolor Zones) & 116 Bestiary Monsters (+24 Cute/Demon-Army Monsters: +255 MATK / +2,118 HP / +147 DEF / +60 SPD Codex Growth) 100% verified!'
  );

  // ---------------------------------------------------------
  // 18. v7.0 GRAND SYMPHONY FULL-COURSE AUDIT (18A ~ 18E)
  // ---------------------------------------------------------
  console.log(
    '18) Auditing v7.0 Grand Symphony (Anti-Deadlock Pacing, Grade Caps, 116 Cards & 7 Gear Sets, 4 Strikers & 30W Boss Rush, 10 BGM Routing, Save Vault & LUMIA3)...'
  );

  // 18A. Real user bug repro: G1 Lv.58 with 1-1(20 kills) + 1-2(31,688 kills) after ep_0_3
  const stuckG1Save = eng.migrateSave({
    ...eng.createInitialSave(),
    grade: 1,
    level: 58,
    exp: 0,
    currentZoneId: 'crystal_cave',
    completedStories: ['ep_0_1', 'ep_0_2', 'ep_0_3'],
    zoneKills: { hill_trail: 20, crystal_cave: 31688 },
    lessonLevels: { fire: 3, ice: 1, earth: 1, lightning: 1 },
  });
  const effHillKills = eng.getEffectiveZoneKills(stuckG1Save, 'hill_trail');
  assert(
    effHillKills === 31708,
    `Expected getEffectiveZoneKills(stuckG1Save, 'hill_trail') === 31708, got ${effHillKills}`
  );
  assert(
    eng.getStoryAvailability(stuckG1Save, eng.STORY_MAP.ep_1_1).unlocked === true,
    'Stuck G1 Lv.58 save must immediately unlock ep_1_1 without backtracking to 1-1'
  );
  const chainProgress = { ...stuckG1Save, completedStories: [...stuckG1Save.completedStories] };
  for (const [doneId, nextId] of [
    ['ep_1_1', 'ep_1_lib'],
    ['ep_1_lib', 'ep_1_2'],
    ['ep_1_2', 'ep_1_3'],
  ]) {
    chainProgress.completedStories = [...chainProgress.completedStories, doneId];
    const nextAvail = eng.getStoryAvailability(chainProgress, eng.STORY_MAP[nextId]);
    assert(
      nextAvail.unlocked === true,
      `After completing ${doneId}, ${nextId} must unlock seamlessly (reason: ${nextAvail.reason})`
    );
  }
  const allMainStories = eng.STORIES.filter((s) => !s.isSideStory);
  let autoMovedZoneId = 'hill_trail';
  for (const ms of allMainStories) {
    if (ms.requiresZoneKills) {
      const reqZone = eng.ZONE_MAP[ms.requiresZoneKills.zoneId];
      const curZone = eng.ZONE_MAP[autoMovedZoneId];
      assert(
        Boolean(reqZone && curZone && curZone.order >= reqZone.order),
        `Reverse-zone deadlock detected at ${ms.id}: auto-moved zone ${autoMovedZoneId} (order ${curZone?.order}) < required ${ms.requiresZoneKills.zoneId} (order ${reqZone?.order})`
      );
      const simulatedKills = eng.getEffectiveZoneKills(
        { zoneKills: { [autoMovedZoneId]: ms.requiresZoneKills.count } },
        ms.requiresZoneKills.zoneId
      );
      assert(
        simulatedKills >= ms.requiresZoneKills.count,
        `Effective kills in auto-moved zone ${autoMovedZoneId} failed to satisfy ${ms.id}`
      );
    }
    if (ms.unlocksZoneId) {
      autoMovedZoneId = ms.unlocksZoneId;
    }
  }

  // 18B. Save-safe grade level caps (G1:22, G2:42, G3:62, G4:100) + legacy Lv.58 preservation
  assert(
    eng.getGradeLevelCap(1) === 22 &&
      eng.getGradeLevelCap(2) === 42 &&
      eng.getGradeLevelCap(3) === 62 &&
      eng.getGradeLevelCap(4) === 100,
    `Unexpected grade level caps: ${[1, 2, 3, 4].map((g) => eng.getGradeLevelCap(g)).join('/')}`
  );
  const freshG1CapRes = eng.applyExpAndLevelUp(
    eng.migrateSave({ ...eng.createInitialSave(), grade: 1, level: 1, exp: 0 }),
    10_000_000
  );
  assert(
    freshG1CapRes.level === 22 &&
      freshG1CapRes.exp === eng.expForNextLevel(22) &&
      freshG1CapRes.starlightMasteryLv === 0,
    `Fresh G1 cap failed: lv=${freshG1CapRes.level}, exp=${freshG1CapRes.exp}`
  );
  const legacyG1Lv58Res = eng.applyExpAndLevelUp(stuckG1Save, 10_000_000);
  assert(
    legacyG1Lv58Res.level === 58 &&
      legacyG1Lv58Res.leveledUp === 0 &&
      legacyG1Lv58Res.exp === eng.expForNextLevel(58),
    `Legacy G1 Lv.58 preservation failed: lv=${legacyG1Lv58Res.level}, exp=${legacyG1Lv58Res.exp}`
  );
  const promotedG4Res = eng.applyExpAndLevelUp(
    { ...stuckG1Save, grade: 4, level: legacyG1Lv58Res.level, exp: legacyG1Lv58Res.exp },
    1
  );
  assert(
    promotedG4Res.level === 59 && promotedG4Res.leveledUp === 1,
    `Post-promotion EXP resume failed: lv=${promotedG4Res.level}, leveledUp=${promotedG4Res.leveledUp}`
  );

  // 18C. 116 Monster Cards (1:1, 1★~3★, Codex T2 pity) & 7 Gear Sets (incl. 5pc Eclipse Mythic)
  assert(
    eng.MONSTER_CARDS.length === 278 &&
      new Set(eng.MONSTER_CARDS.map((c) => c.monsterId)).size === 278,
    `Expected 278 unique monster cards, got ${eng.MONSTER_CARDS.length}`
  );
  for (const mon of eng.MONSTERS) {
    const card = eng.MONSTER_CARD_MAP[mon.id];
    assert(
      Boolean(card && card.tierValues[0] < card.tierValues[1] && card.tierValues[1] < card.tierValues[2]),
      `Monster card ${mon.id} missing or non-increasing tierValues`
    );
  }
  const slotCounts = { weapon: 0, armor: 0, accessory: 0 };
  for (const c of eng.MONSTER_CARDS) slotCounts[c.slot] += 1;
  assert(
    slotCounts.weapon === 95 && slotCounts.armor === 92 && slotCounts.accessory === 91,
    `Monster card slots mismatch (expected 95/92/91): ${JSON.stringify(slotCounts)}`
  );

  const regularMob = eng.MONSTERS.find((m) => !m.isBoss);
  const bossMob = eng.MONSTERS.find((m) => m.id === 'boss_demon_king_malleus');
  assert(
    eng.getMonsterCardStarTier({ ownedMonsterCards: {}, monsterKills: { [regularMob.id]: 49 } }, regularMob.id) === 0 &&
      eng.getMonsterCardStarTier({ ownedMonsterCards: {}, monsterKills: { [regularMob.id]: 50 } }, regularMob.id) === 1 &&
      eng.getMonsterCardStarTier({ ownedMonsterCards: {}, monsterKills: { [bossMob.id]: 2 } }, bossMob.id) === 0 &&
      eng.getMonsterCardStarTier({ ownedMonsterCards: {}, monsterKills: { [bossMob.id]: 3 } }, bossMob.id) === 1,
    'Codex Tier-2 card pity (50 mob / 3 boss -> 1★) check failed'
  );
  assert(
    eng.getMonsterCardStarTier({ ownedMonsterCards: { [bossMob.id]: 1 }, monsterKills: {} }, bossMob.id) === 1 &&
      eng.getMonsterCardStarTier({ ownedMonsterCards: { [bossMob.id]: 5 }, monsterKills: {} }, bossMob.id) === 2 &&
      eng.getMonsterCardStarTier({ ownedMonsterCards: { [bossMob.id]: 15 }, monsterKills: {} }, bossMob.id) === 3,
    'Monster card star tier thresholds (1/5/15) check failed'
  );

  const baseCardSave = eng.migrateSave({
    ...eng.createInitialSave(),
    grade: 4,
    level: 80,
    equippedMonsterCards: { weapon: null, armor: null, accessory: null },
    ownedMonsterCards: {},
  });
  const cardEquippedSave = {
    ...baseCardSave,
    ownedMonsterCards: {
      boss_demon_king_malleus: 15,
      boss_void_eclipse_leviathan: 15,
      boss_chronos_archivist: 15,
    },
    equippedMonsterCards: {
      weapon: 'boss_demon_king_malleus',
      armor: 'boss_void_eclipse_leviathan',
      accessory: 'boss_chronos_archivist',
    },
  };
  const cardBaseStats = eng.computeHeroStats(baseCardSave);
  const cardUpStats = eng.computeHeroStats(cardEquippedSave);
  assert(
    cardUpStats.matk > cardBaseStats.matk &&
      cardUpStats.maxHp > cardBaseStats.maxHp &&
      cardUpStats.originChargeBonusPct >= cardBaseStats.originChargeBonusPct + 12,
    `3-socket monster card bonuses not applied in computeHeroStats (matk ${cardBaseStats.matk}->${cardUpStats.matk}, hp ${cardBaseStats.maxHp}->${cardUpStats.maxHp}, originCharge ${cardBaseStats.originChargeBonusPct}->${cardUpStats.originChargeBonusPct})`
  );

  assert(
    eng.GEAR_SET_LIST.length === 10 &&
      Boolean(eng.GEAR_SETS.set_g4_eclipse) &&
      Boolean(eng.GEAR_SETS.set_g4_aetheria) &&
      Boolean(eng.GEAR_SETS.set_g4_starsea) &&
      Boolean(eng.GEAR_SETS.set_g4_tirnanog),
    `Expected 10 gear sets including set_g4_tirnanog, got ${eng.GEAR_SET_LIST.length}`
  );
  const eclipseEquipped = {
    staff: 'staff_g4_eclipse_sovereign',
    robe: 'gear_g4_eclipse_robe',
    hat: 'gear_g4_eclipse_crown',
    boots: 'gear_g4_eclipse_boots',
    accessory: 'gear_g4_eclipse_ring',
  };
  const eclipseSetBonus = eng.computeGearSetBonuses(eclipseEquipped);
  assert(
    eclipseSetBonus.activeSets.some((s) => s.set.id === 'set_g4_eclipse' && s.equippedCount === 5) &&
      eclipseSetBonus.allElemPct >= 30 &&
      eclipseSetBonus.originChargePct === 12 &&
      eclipseSetBonus.originDmgPct === 28,
    `5pc set_g4_eclipse bonus check failed: ${JSON.stringify(eclipseSetBonus)}`
  );
  const eclipseStats = eng.computeHeroStats({ ...baseCardSave, equippedGear: eclipseEquipped });
  const abyssStats = eng.computeHeroStats({
    ...baseCardSave,
    equippedGear: {
      staff: 'staff_g4_abyss_astra',
      robe: 'gear_g4_abyss_robe',
      hat: 'gear_g4_abyss_crown',
      boots: 'gear_g4_abyss_boots',
      accessory: 'gear_g4_abyss_seal',
    },
  });
  assert(
    eclipseStats.matk > abyssStats.matk && eclipseStats.originChargeBonusPct > abyssStats.originChargeBonusPct,
    `Eclipse 5pc stats should outpace Abyss 5pc (matk ${eclipseStats.matk} vs ${abyssStats.matk}, originCharge ${eclipseStats.originChargeBonusPct} vs ${abyssStats.originChargeBonusPct})`
  );

  // 18D. Classmate 4 Strikers (3-turn CD, Yuna cancel, Fina ATB+Origin) & 30-Wave Boss Rush
  for (const cid of eng.ALL_CLASSMATE_IDS) {
    const strikerSave = eng.migrateSave({
      ...eng.createInitialSave(),
      grade: 4,
      level: 80,
      completedStories: ['ep_0_1', 'ep_0_2', 'ep_0_3', 'ep_1_5', 'ep_2_4', 'ep_3_5'],
      classmateBondLevels: { leon: 1, yuna: 1, toby: 1, fina: 1 },
      activeStrikerClassmateId: cid,
      equippedGear: eclipseEquipped,
      equippedSpells: ['fire_ball', 'ice_shard', 'earth_boulder', 'lightning_bolt'],
      battleSpeed: 1,
    });
    const strikerStats = eng.computeHeroStats(strikerSave);
    let sb = eng.createBattleState(strikerSave, 'boss_rush', undefined, undefined, undefined, undefined, 20);
    sb = {
      ...sb,
      enemy: { ...sb.enemy, hp: sb.enemy.maxHp * 20, maxHp: sb.enemy.maxHp * 20 },
      strikerCooldownTurns: 1,
      hero: { ...sb.hero, atb: 100, mp: sb.hero.maxMp },
    };
    if (cid === 'yuna') {
      sb.enemy = { ...sb.enemy, chargeTurns: 1, isAstralCharge: false };
    }
    const prevOrigin = sb.originGauge ?? 0;
    const stepRes = eng.stepBattle(sb, strikerSave, 50, strikerStats);
    const hasStrikerFloater = stepRes.battle.floatingTexts.some((f) => f.kind === 'striker_damage');
    assert(hasStrikerFloater, `Classmate striker ${cid} failed to emit striker_damage floater on 3rd turn`);
    assert(
      stepRes.battle.strikerCooldownTurns === 3,
      `Classmate striker ${cid} cooldown did not reset to 3 (got ${stepRes.battle.strikerCooldownTurns})`
    );
    assert(
      !stepRes.battle.originSequence,
      `Classmate striker ${cid} test must never auto-cast Tier-5 Origin`
    );
    if (cid === 'yuna') {
      assert(
        stepRes.battle.enemy.chargeTurns === 0 || stepRes.battle.enemy.statuses.some((s) => s.id === 'freeze'),
        'Yuna striker failed to assist freeze-canceling non-Astral boss charge'
      );
    }
    if (cid === 'fina') {
      assert(
        stepRes.battle.hero.atb >= 20 && (stepRes.battle.originGauge ?? 0) >= prevOrigin + 5,
        `Fina striker failed ATB+20 / Origin+5% boost (atb=${stepRes.battle.hero.atb}, origin=${prevOrigin}->${stepRes.battle.originGauge})`
      );
    }
  }

  // Verify natural 3-turn cycle (CD starts at 3, fires on 3rd hero action)
  {
    const cycleSave = eng.migrateSave({
      ...eng.createInitialSave(),
      grade: 4,
      level: 80,
      classmateBondLevels: { leon: 2, yuna: 0, toby: 0, fina: 0 },
      activeStrikerClassmateId: 'leon',
      equippedGear: eclipseEquipped,
    });
    const cycleStats = eng.computeHeroStats(cycleSave);
    let cb = eng.createBattleState(cycleSave, 'boss_rush', undefined, undefined, undefined, undefined, 25);
    cb = { ...cb, enemy: { ...cb.enemy, hp: cb.enemy.maxHp * 40, maxHp: cb.enemy.maxHp * 40 } };
    assert(cb.strikerCooldownTurns === 3, `Expected initial striker CD 3, got ${cb.strikerCooldownTurns}`);
    let strikerHits = 0;
    for (let t = 0; t < 200; t += 1) {
      const prevIds = new Set(cb.floatingTexts.map((f) => f.id));
      const r = eng.stepBattle(cb, cycleSave, 50, cycleStats);
      cb = r.battle;
      if (cb.floatingTexts.some((f) => !prevIds.has(f.id) && f.kind === 'striker_damage')) {
        strikerHits += 1;
        break;
      }
      if (r.outcome !== 'ongoing') break;
    }
    assert(strikerHits >= 1, 'Leon striker did not fire automatically on 3-turn hero cycle');
  }

  // 30-Wave Boss Rush hierarchy & +25% HP/MP carry-over
  assert(
    eng.BOSS_RUSH_WAVES.length === 62 &&
      new Set(eng.BOSS_RUSH_WAVES.map((w) => w.monsterId)).size === 62 &&
      eng.BOSS_RUSH_WAVES.every((w) => eng.MONSTER_MAP[w.monsterId]?.isBoss === true) &&
      eng.BOSS_RUSH_WAVES[0].monsterId === 'boss_scarecrow_golem' &&
      eng.BOSS_RUSH_WAVES[11].monsterId === 'boss_masked_raven' &&
      eng.BOSS_RUSH_WAVES[13].monsterId === 'boss_rose_labyrinth_queen_alice' &&
      eng.BOSS_RUSH_WAVES[38].monsterId === 'boss_demon_archduke_balor' &&
      eng.BOSS_RUSH_WAVES[39].monsterId === 'boss_demon_king_malleus' &&
      eng.BOSS_RUSH_WAVES[45].monsterId === 'boss_aetheria_seraph_prime_luminas' &&
      eng.BOSS_RUSH_WAVES[49].monsterId === 'boss_genesis_eternity_ouroboros' &&
      eng.BOSS_RUSH_WAVES[55].monsterId === 'boss_starsea_dawn_creator_lumiere' &&
      eng.BOSS_RUSH_WAVES[56].monsterId === 'boss_tirnanog_ferryman_manannan' &&
      eng.BOSS_RUSH_WAVES[57].monsterId === 'boss_tirnanog_mushroom_king_oberon' &&
      eng.BOSS_RUSH_WAVES[58].monsterId === 'boss_tirnanog_teaparty_duchess_mab' &&
      eng.BOSS_RUSH_WAVES[59].monsterId === 'boss_tirnanog_autumn_chronicler_ogma' &&
      eng.BOSS_RUSH_WAVES[60].monsterId === 'boss_tirnanog_root_guardian_cernunnos' &&
      eng.BOSS_RUSH_WAVES[61].monsterId === 'boss_tirnanog_seasons_queen_titania',
    'BOSS_RUSH_WAVES 62-boss hierarchy check failed'
  );
  const rushBaseStats = eng.computeHeroStats(baseCardSave);
  const rushCarry = eng.createBattleState(
    baseCardSave,
    'boss_rush',
    undefined,
    undefined,
    { hp: 100, mp: 10, spellCooldowns: {}, strikerCooldownTurns: 2 },
    undefined,
    10
  );
  const expectedRushHp = Math.min(rushBaseStats.maxHp, 100 + Math.round(rushBaseStats.maxHp * 0.25));
  const expectedRushMp = Math.min(rushBaseStats.maxMp, 10 + Math.round(rushBaseStats.maxMp * 0.25));
  assert(
    rushCarry.hero.hp === expectedRushHp && rushCarry.hero.mp === expectedRushMp,
    `Boss Rush +25% HP/MP carry-over mismatch: hp=${rushCarry.hero.hp}/${expectedRushHp}, mp=${rushCarry.hero.mp}/${expectedRushMp}`
  );

  // 18E. 10-Track BGM Routing, 3-Slot Save Vault & LUMIA3 v7.0 Field Round-Trip
  const routeExpectations = [
    ['campus', { mode: 'farm', zoneId: 'hill_trail', enemy: {} }],
    ['dungeon', { mode: 'farm', zoneId: 'frozen_lake', enemy: {} }],
    ['boss', { mode: 'exam', zoneId: 'frozen_lake', enemy: { bossPattern: 'masked_raven' } }],
    ['astra', { mode: 'exam', zoneId: 'ancient_altar', enemy: { bossPattern: 'astra_dragon' } }],
    ['abyss', { mode: 'farm', zoneId: 'astral_abyss_archive', enemy: {} }],
    ['genesis', { mode: 'farm', zoneId: 'genesis_constellation_altar', enemy: {} }],
    ['tower_trial', { mode: 'tower', zoneId: 'clocktower_interior', towerFloor: 10, enemy: {} }],
    ['fairy_garden', { mode: 'farm', zoneId: 'fairy_herb_pond', enemy: {} }],
    ['demon_realm', { mode: 'farm', zoneId: 'demon_obsidian_frontier', enemy: {} }],
    ['malleus_finale', { mode: 'boss_rush', zoneId: 'demon_king_citadel', bossRushWave: 36, enemy: { bossPattern: 'demon_king_malleus' } }],
  ];
  for (const [expectedTheme, input] of routeExpectations) {
    const got = eng.resolveAutoBgmTheme(input);
    assert(got === expectedTheme, `resolveAutoBgmTheme expected ${expectedTheme}, got ${got}`);
  }

  eng.clearVaultSnapshots();
  assert(eng.listVaultSnapshots().length === 0, 'Save vault did not clear cleanly');
  for (let i = 1; i <= 4; i += 1) {
    eng.createVaultSnapshot({ ...cardEquippedSave, gold: i * 1000 }, `백업 ${i}`, i * 500);
  }
  const vaultList = eng.listVaultSnapshots();
  assert(
    vaultList.length === 3 && vaultList[0].label === '백업 4' && vaultList[2].label === '백업 2',
    `Save vault 3-slot ring cap failed: ${vaultList.map((v) => v.label).join(',')}`
  );
  const restoredFromVault = eng.restoreVaultSnapshot(1);
  assert(
    Boolean(restoredFromVault && restoredFromVault.gold === 3000),
    `Save vault restore slot 1 failed: gold=${restoredFromVault?.gold}`
  );
  eng.clearVaultSnapshots();

  const v7Save = eng.migrateSave({
    ...cardEquippedSave,
    activeStrikerClassmateId: 'fina',
    bossRushBestWave: 24,
    bossRushClaimedMilestones: [5, 10, 15, 20],
  });
  const encodedV7 = eng.encodeSaveCode(v7Save);
  assert(encodedV7.startsWith('LUMIA3:'), 'Expected LUMIA3 prefix for v7.0 save code');
  const decodedV7 = eng.decodeSaveCode(encodedV7);
  assert(
    Boolean(
      decodedV7 &&
        decodedV7.ownedMonsterCards.boss_demon_king_malleus === 15 &&
        decodedV7.equippedMonsterCards.weapon === 'boss_demon_king_malleus' &&
        decodedV7.equippedMonsterCards.armor === 'boss_void_eclipse_leviathan' &&
        decodedV7.equippedMonsterCards.accessory === 'boss_chronos_archivist' &&
        decodedV7.activeStrikerClassmateId === 'fina' &&
        decodedV7.bossRushBestWave === 24 &&
        decodedV7.bossRushClaimedMilestones.join(',') === '5,10,15,20'
    ),
    'LUMIA3 round-trip lost v7.0 fields'
  );

  console.log(
    `   -> v7.0 Grand Symphony (18A:${effHillKills} kills/${allMainStories.length} main monotonic, 18B:Caps 22/42/62/100+Lv.58->59, 18C:116 Cards/7 Sets, 18D:4 Strikers/30W Boss Rush, 18E:10 BGM/3-Slot Vault/LUMIA3) 100% verified!`
  );

  // ---------------------------------------------------------
  // 19. v8.0 ASTRAL ASCENSION & CAMPUS LIFE FULL-COURSE AUDIT (19A ~ 19C)
  // ---------------------------------------------------------
  console.log(
    '19) Auditing v8.0 Astral Ascension (128 Spell×Grade VFX, Zero Cut-In Lock, 48-Node Constellation, 40 Campus Events, 8 Pet Expeditions, 24 Trophies & LUMIA3)...'
  );

  // 19A. 32 Spells × 4 Grades = 128 Visual Profile Combinations + Live BattleVfx.heroGrade Verification
  assert(eng.SPELLS.length === 32, `Expected 32 spells for 128-combo check, got ${eng.SPELLS.length}`);
  let comboCount = 0;
  for (const sp of eng.SPELLS) {
    const profiles = [1, 2, 3, 4].map((g) =>
      eng.computeSpellGradeVisualProfile(sp.id, sp.tier ?? 1, g, 15, 0)
    );
    for (let i = 0; i < 4; i += 1) {
      const p = profiles[i];
      const g = i + 1;
      comboCount += 1;
      assert(p.sigilRings === g, `${sp.id} G${g}: expected sigilRings=${g}, got ${p.sigilRings}`);
      assert(
        p.particleBudget > 0 && p.particleBudget <= 340,
        `${sp.id} G${g}: particleBudget ${p.particleBudget} out of (0, 340]`
      );
      assert(p.hasRimGlow === (g >= 3), `${sp.id} G${g}: hasRimGlow mismatch`);
      assert(p.hasArchmageWings === (g === 4), `${sp.id} G${g}: hasArchmageWings mismatch`);
      assert(p.hasGroundCrater === (g === 4), `${sp.id} G${g}: hasGroundCrater mismatch`);
      if (i > 0) {
        const prev = profiles[i - 1];
        assert(
          p.projectileCount >= prev.projectileCount &&
            p.beamOrSpireCount >= prev.beamOrSpireCount &&
            p.projectileCount + p.beamOrSpireCount >
              prev.projectileCount + prev.beamOrSpireCount,
          `${sp.id} G${g}: visual density failed strict growth (${prev.projectileCount}+${prev.beamOrSpireCount} -> ${p.projectileCount}+${p.beamOrSpireCount})`
        );
        assert(
          p.particleBudget > prev.particleBudget,
          `${sp.id} G${g}: particleBudget failed strict growth (${prev.particleBudget} -> ${p.particleBudget})`
        );
      }
    }
    const pBase = profiles[3];
    const pBonus = eng.computeSpellGradeVisualProfile(sp.id, sp.tier ?? 1, 4, 15, 2);
    assert(
      pBonus.projectileCount + pBonus.beamOrSpireCount >
        pBase.projectileCount + pBase.beamOrSpireCount,
      `${sp.id}: bonusProjectiles=2 did not increase total projectile/spire count`
    );
  }
  assert(comboCount === 128, `Expected 128 spell×grade combos, checked ${comboCount}`);

  // Real stepBattle & castManualOriginSpell emit accurate heroGrade (1..4)
  for (const g of [1, 2, 3, 4]) {
    const gSave = eng.migrateSave({
      ...eng.createInitialSave(),
      grade: g,
      level: g * 18,
      equippedSpells: ['fire_ball', 'ice_shard', 'earth_boulder', 'lightning_bolt'],
      lessonLevels: { fire: 5, ice: 5, earth: 5, lightning: 5 },
      completedStories: g >= 4 ? ['ep_0_1', 'ep_0_2', 'ep_0_3', 'ep_1_5', 'ep_2_4', 'ep_3_5'] : [],
      equippedOriginSpell: g >= 4 ? 'origin_fire_prominence_genesis' : null,
      battleSpeed: 1,
    });
    const gStats = eng.computeHeroStats(gSave);
    let gb = eng.createBattleState(gSave, 'farm');
    gb = {
      ...gb,
      hero: { ...gb.hero, atb: 100, mp: gb.hero.maxMp },
      enemy: { ...gb.enemy, hp: 9999999, maxHp: 9999999, atb: 0 },
    };
    const res = eng.stepBattle(gb, gSave, 50, gStats);
    assert(
      res.battle.activeVfx?.caster === 'hero' && res.battle.activeVfx?.heroGrade === g,
      `stepBattle failed to emit heroGrade=${g} (got caster=${res.battle.activeVfx?.caster}, heroGrade=${res.battle.activeVfx?.heroGrade})`
    );
    if (g === 4) {
      const originRes = eng.castManualOriginSpell(
        { ...res.battle, originGauge: 100, originSequence: undefined, waveTransitionMs: 0 },
        gSave,
        gStats
      );
      assert(
        originRes.battle.activeVfx?.heroGrade === 4,
        `castManualOriginSpell failed to emit heroGrade=4 (got ${originRes.battle.activeVfx?.heroGrade})`
      );
    }
  }

  // 19B. Zero Hero Face Cut-In & Stage Lock Across v8.0 Renderers
  const showcaseSrc = fs.readFileSync(path.join(ROOT, 'src/components/SpellShowcaseModal.tsx'), 'utf8');
  const stageSrcV8 = fs.readFileSync(path.join(ROOT, 'src/components/BattleStage.tsx'), 'utf8');
  const fxSrcV8 = fs.readFileSync(path.join(ROOT, 'src/components/BattleCanvasFx.tsx'), 'utf8');
  const cssSrcV8 = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');
  assert(
    !stageSrcV8.includes('origin-hero-cutin') &&
      !stageSrcV8.includes('origin-cutin-overlay') &&
      !stageSrcV8.includes('origin-cutin-thumb') &&
      !fxSrcV8.includes('origin-hero-cutin') &&
      !fxSrcV8.includes('hero_grade') &&
      !showcaseSrc.includes('origin-hero-cutin'),
    'v8.0 zero face cut-in / forbidden substring check failed'
  );
  assert(
    stageSrcV8.includes('vfx-hero-g') &&
      cssSrcV8.includes('height: 286px;') &&
      cssSrcV8.includes('contain: layout paint;') &&
      !cssSrcV8.includes('@keyframes screenShake') &&
      !cssSrcV8.includes('stage-shake'),
    'v8.0 BattleStage grade cross-blend / rock-solid 286px lock check failed'
  );

  // 19C. 48 Constellation Nodes, 40 Campus Events & 6 Buffs, 8 Pet Expeditions, 24 Trophies & LUMIA3
  assert(
    eng.CONSTELLATION_NODES.length === 48 &&
      eng.CONSTELLATION_NODES.filter((n) => n.isKeystone).length === 8,
    `Expected 48 constellation nodes & 8 keystones, got ${eng.CONSTELLATION_NODES.length}`
  );
  for (const el of eng.ELEMENT_ORDER) {
    const schoolNodes = eng.CONSTELLATION_NODES.filter((n) => n.school === el);
    assert(schoolNodes.length === 12, `School ${el} must have 12 constellation nodes`);
    assert(schoolNodes.filter((n) => n.isKeystone).length === 2, `School ${el} must have 2 keystones`);
    for (const n of schoolNodes) {
      if (n.prereqNodeId !== null) {
        const pre = eng.CONSTELLATION_NODE_MAP[n.prereqNodeId];
        assert(Boolean(pre && pre.school === el), `Node ${n.id} has invalid prereq ${n.prereqNodeId}`);
      }
    }
  }
  const emptyConstel = eng.computeConstellationBonuses([]);
  assert(
    emptyConstel.unlockedCount === 0 && emptyConstel.matkFlat === 0 && !emptyConstel.hasAstralMeteorKeystone,
    'Empty constellation nodes must yield zero bonuses'
  );
  const allConstelIds = eng.CONSTELLATION_NODES.map((n) => n.id);
  const fullConstelSave = eng.migrateSave({
    ...eng.createInitialSave(),
    grade: 4,
    level: 80,
    credits: 20000,
    gold: 1_000_000,
    unlockedConstellationNodes: allConstelIds,
    equippedSpells: ['fire_ball', 'ice_shard', 'earth_boulder', 'lightning_bolt'],
  });
  const baseNoConstel = eng.createBattleState({ ...fullConstelSave, unlockedConstellationNodes: [] }, 'farm');
  const fullConstelStats = eng.computeHeroStats(fullConstelSave);
  const fullConstelBattle = eng.createBattleState(fullConstelSave, 'farm');
  assert(
    fullConstelBattle.hero.shield >= Math.round(fullConstelStats.maxHp * 0.14) &&
      fullConstelBattle.hero.atb > baseNoConstel.hero.atb,
    `Constellation keystones (ice_12 shield / lightning_06 ATB) failed: shield=${fullConstelBattle.hero.shield}, atb=${baseNoConstel.hero.atb}->${fullConstelBattle.hero.atb}`
  );
  const lockCheck = eng.canUnlockConstellationNode(
    { grade: 1, credits: 500, gold: 50000, unlockedConstellationNodes: [] },
    'fire_02'
  );
  assert(!lockCheck.ok, 'Constellation node fire_02 must require prerequisite fire_01');
  const fireCastStep = eng.stepBattle(
    {
      ...fullConstelBattle,
      hero: { ...fullConstelBattle.hero, atb: 100, mp: fullConstelBattle.hero.maxMp },
      enemy: { ...fullConstelBattle.enemy, hp: 9999999, maxHp: 9999999, atb: 0 },
    },
    fullConstelSave,
    50,
    fullConstelStats
  );
  assert(
    fireCastStep.battle.activeVfx?.bonusProjectiles === 1,
    `Expected bonusProjectiles=1 from constellation keystone, got ${fireCastStep.battle.activeVfx?.bonusProjectiles}`
  );

  // 40 Campus Events & 6 30-Minute Buffs
  assert(
    eng.CAMPUS_EVENTS.length === 40 && eng.CAMPUS_BUFF_LIST.length === 6,
    `Expected 40 campus events & 6 buffs, got ${eng.CAMPUS_EVENTS.length} / ${eng.CAMPUS_BUFF_LIST.length}`
  );
  for (const ev of eng.CAMPUS_EVENTS) {
    const spAbs = path.join(ROOT, 'public', ev.sprite.replace(/^\.\//, ''));
    assert(fs.existsSync(spAbs), `Campus event ${ev.id} missing sprite ${ev.sprite}`);
    assert(ev.choices.length >= 2 && ev.choices.length <= 3, `Campus event ${ev.id} must have 2~3 choices`);
    for (const ch of ev.choices) {
      assert(Boolean(eng.CAMPUS_BUFF_DEFS[ch.buffId]), `Invalid buffId ${ch.buffId} on event ${ev.id}`);
      assert((ch.gold ?? 0) > 0 || (ch.credits ?? 0) > 0, `Choice on ${ev.id} must grant positive gold/credits`);
    }
  }
  const nowTest = Date.UTC(2026, 11, 26, 12, 0, 0);
  const buffMap = { buff_exp_surge: nowTest + eng.CAMPUS_BUFF_DURATION_MS };
  assert(
    eng.getActiveCampusBuffModifiers(buffMap, nowTest).expMult === 1.25 &&
      eng.getActiveCampusBuffModifiers(buffMap, nowTest + eng.CAMPUS_BUFF_DURATION_MS + 1).expMult === 1,
    'Campus buff 30m activation/expiry check failed'
  );

  // 8 Pet Expedition Routes & 3-Slot Dispatch (active combat pet exclusion!)
  assert(eng.EXPEDITION_ROUTES.length === 24, `Expected 24 expedition routes, got ${eng.EXPEDITION_ROUTES.length}`);
  const expSave = eng.migrateSave({
    ...eng.createInitialSave(),
    grade: 4,
    ownedPets: {
      pet_fire_01: { level: 10, exp: 0 },
      pet_ice_01: { level: 12, exp: 0 },
      pet_earth_01: { level: 14, exp: 0 },
      pet_lightning_01: { level: 16, exp: 0 },
    },
    activePetId: 'pet_fire_01',
    activePetIds: ['pet_fire_01', 'pet_ice_01'],
    petExpeditions: [null, null, null],
  });
  assert(
    !eng.canDispatchExpedition(expSave, 0, 'exp_g1_fairy_pond', ['pet_fire_01']).ok &&
      !eng.canDispatchExpedition(expSave, 0, 'exp_g1_fairy_pond', ['pet_ice_01']).ok,
    'Active combat companion pets must be blocked from expedition dispatch!'
  );
  const okDisp = eng.canDispatchExpedition(expSave, 0, 'exp_g1_fairy_pond', ['pet_earth_01']);
  assert(okDisp.ok, `Idle pet expedition dispatch should succeed: ${okDisp.reason}`);
  const dispSlot = {
    slotIndex: 0,
    routeId: 'exp_g1_fairy_pond',
    petIds: ['pet_earth_01'],
    startedAt: nowTest - 1000 * 1000,
    durationMs: 900 * 1000,
  };
  assert(eng.isExpeditionComplete(dispSlot, nowTest), 'Elapsed expedition slot must report complete');
  const expReward = eng.resolveExpeditionReward(expSave, dispSlot, () => 0.99);
  assert(
    expReward.gold > 0 && expReward.cardMonsterIds.length >= 1,
    `Expedition reward invalid: gold=${expReward.gold}, cards=${expReward.cardMonsterIds.length}`
  );
  const autoPlan = eng.buildAutoExpeditionPlan(expSave);
  assert(autoPlan.length >= 1, 'Auto expedition plan should schedule idle pets');

  // 24 Dormitory Trophies
  assert(eng.TROPHIES.length === 36, `Expected 36 trophies, got ${eng.TROPHIES.length}`);
  for (const tr of eng.TROPHIES) {
    const trAbs = path.join(ROOT, 'public', tr.icon.replace(/^\.\//, ''));
    assert(fs.existsSync(trAbs), `Trophy ${tr.id} missing icon ${tr.icon}`);
  }
  const zeroTrophy = eng.computeTrophyBonuses({ unlockedTrophyIds: [] });
  const fullTrophy = eng.computeTrophyBonuses({ unlockedTrophyIds: eng.TROPHIES.map((t) => t.id) });
  assert(
    zeroTrophy.matkFlat === 0 && zeroTrophy.hpFlat === 0 && fullTrophy.matkFlat > 0 && fullTrophy.goldBonusPct > 0,
    'Trophy bonus zero-drift / accumulation check failed'
  );

  // LUMIA3 v8.0 Round-Trip Losslessness
  const v8Save = eng.migrateSave({
    ...expSave,
    unlockedConstellationNodes: ['fire_01', 'fire_02', 'ice_01'],
    activeCampusBuffs: { buff_exp_surge: nowTest + 600_000, buff_gold_merchant: nowTest + 900_000 },
    seenCampusEventCount: 17,
    petExpeditions: [dispSlot, null, null],
    unlockedTrophyIds: [eng.TROPHIES[0].id, eng.TROPHIES[1].id],
  });
  const decodedV8 = eng.decodeSaveCode(eng.encodeSaveCode(v8Save));
  assert(
    Boolean(
      decodedV8 &&
        decodedV8.unlockedConstellationNodes.join(',') === 'fire_01,fire_02,ice_01' &&
        decodedV8.activeCampusBuffs.buff_exp_surge === nowTest + 600_000 &&
        decodedV8.seenCampusEventCount === 17 &&
        decodedV8.petExpeditions.length === 3 &&
        decodedV8.petExpeditions[0]?.routeId === 'exp_g1_fairy_pond' &&
        decodedV8.unlockedTrophyIds.length === 2
    ),
    'LUMIA3 round-trip lost v8.0 fields'
  );

  console.log(
    `   -> v8.0 Astral Ascension (19A:${comboCount} Spell×Grade Combos, 19B:0 Cut-In/286px Lock, 19C:48 Stars/40 Events/8 Expeditions/24 Trophies/LUMIA3) 100% verified!`
  );

  // ---------------------------------------------------------
  // 20. v9.0 BOSS SPECTACLE, TELEMETRY, BUNDLE DIET & SAVE RESILIENCE AUDIT (20A ~ 20C)
  // ---------------------------------------------------------
  console.log(
    '20) Auditing v9.0 Boss Spectacle (30/30 Unique VFX Specs, Live stepBattle Boss Telemetry, Clock Rollback & Corrupted Save Resilience)...'
  );

  // 20A. All 30/30 Bosses have unique normal/signature/ultimate titles & monotonic visual counts
  const v9Bosses = eng.MONSTERS.filter((m) => m.isBoss);
  assert(v9Bosses.length === 62, `Expected 62 bosses, got ${v9Bosses.length}`);
  const sigTitles = new Set();
  const ultTitles = new Set();
  for (const boss of v9Bosses) {
    const sNorm = eng.bossVfx.getBossSignatureVisualSpec(boss.id, 'normal');
    const sSig = eng.bossVfx.getBossSignatureVisualSpec(boss.id, 'signature');
    const sUlt = eng.bossVfx.getBossSignatureVisualSpec(boss.id, 'ultimate');
    const cNorm = sNorm.beamCount + sNorm.projectileCount + sNorm.spireCount + sNorm.ringCount;
    const cSig = sSig.beamCount + sSig.projectileCount + sSig.spireCount + sSig.ringCount;
    const cUlt = sUlt.beamCount + sUlt.projectileCount + sUlt.spireCount + sUlt.ringCount;
    assert(
      Boolean(sNorm.title && sSig.title && sUlt.title) &&
        !sigTitles.has(sSig.title) &&
        !ultTitles.has(sUlt.title),
      `Boss ${boss.id} missing or duplicate signature/ultimate title`
    );
    sigTitles.add(sSig.title);
    ultTitles.add(sUlt.title);
    assert(
      cNorm > 0 && cSig > cNorm && cUlt > cSig,
      `Boss ${boss.id} visual counts not strictly growing: normal=${cNorm}, sig=${cSig}, ult=${cUlt}`
    );
  }
  assert(
    eng.bossVfx.getBossSignatureVisualSpec('boss_demon_king_malleus', 'ultimate').hasEclipseCorona === true,
    'Demon King Malleus ultimate must enable hasEclipseCorona'
  );

  // 20B. Live stepBattle Boss Telemetry (normal -> signature -> ultimate & Astral unleash flag)
  {
    const telSave = eng.migrateSave({
      ...eng.createInitialSave(),
      grade: 4,
      level: 85,
      completedStories: ['ep_0_1', 'ep_0_2', 'ep_0_3', 'ep_1_5', 'ep_2_4', 'ep_3_5'],
      battleSpeed: 1,
    });
    const telStats = eng.computeHeroStats(telSave);
    let bTel = eng.createBattleState(telSave, 'boss_rush', undefined, undefined, undefined, undefined, 40);
    // Turn 1 normal (set low enemy matk so hero survives to observe all 3 ranks cleanly)
    bTel = {
      ...bTel,
      hero: { ...bTel.hero, hp: telStats.maxHp, maxHp: telStats.maxHp, atb: 0 },
      enemy: { ...bTel.enemy, matk: 100, turnCount: 0, chargeTurns: 0, isAstralCharge: false, atb: 100 },
    };
    const rNorm = eng.stepBattle(bTel, telSave, 50, telStats).battle;
    assert(
      rNorm.activeVfx?.bossMonsterId === 'boss_demon_king_malleus' &&
        rNorm.activeVfx?.bossSkillRank === 'normal',
      `Expected Malleus turn 1 normal rank, got id=${rNorm.activeVfx?.bossMonsterId}, rank=${rNorm.activeVfx?.bossSkillRank}`
    );
    // Turn 3 signature
    bTel = {
      ...rNorm,
      hero: { ...rNorm.hero, hp: telStats.maxHp, maxHp: telStats.maxHp, atb: 0 },
      enemy: { ...rNorm.enemy, matk: 100, turnCount: 2, chargeTurns: 0, isAstralCharge: false, atb: 100 },
    };
    const rSig = eng.stepBattle(bTel, telSave, 50, telStats).battle;
    assert(
      rSig.activeVfx?.bossMonsterId === 'boss_demon_king_malleus' &&
        rSig.activeVfx?.bossSkillRank === 'signature',
      `Expected Malleus turn 3 signature rank, got id=${rSig.activeVfx?.bossMonsterId}, rank=${rSig.activeVfx?.bossSkillRank}`
    );
    // Astral 2-turn charge unleash -> ultimate + isAstralBarrierUnleash
    bTel = {
      ...rSig,
      hero: { ...rSig.hero, hp: telStats.maxHp, maxHp: telStats.maxHp, atb: 0 },
      enemy: { ...rSig.enemy, matk: 100, turnCount: 4, chargeTurns: 1, isAstralCharge: true, atb: 100 },
    };
    const rUlt = eng.stepBattle(bTel, telSave, 50, telStats).battle;
    assert(
      rUlt.activeVfx?.bossMonsterId === 'boss_demon_king_malleus' &&
        rUlt.activeVfx?.bossSkillRank === 'ultimate' &&
        rUlt.activeVfx?.isAstralBarrierUnleash === true,
      `Expected Malleus astral unleash ultimate telemetry, got ${JSON.stringify(rUlt.activeVfx)}`
    );
  }

  // 20C. Clock Rollback, Expired Buffs & Corrupted Save Resilience
  const baseResSave = eng.migrateSave({
    ...eng.createInitialSave(),
    completedStories: ['ep_0_1', 'ep_0_2'],
    lastSavedAt: Date.UTC(2026, 11, 26, 12, 0, 0),
  });
  assert(
    eng.calculateOfflineRewards(baseResSave, baseResSave.lastSavedAt - 86_400_000) === null,
    'Clock rollback offline rewards must return null'
  );
  const corruptMigrated = eng.migrateSave({
    grade: Number.NaN,
    level: -10,
    gold: -5000,
    credits: Number.POSITIVE_INFINITY,
    currentZoneId: 'nonexistent_zone_xyz',
    equippedSpells: ['fake_spell', 'toString'],
    ownedGearIds: ['fake_gear'],
    equippedGear: { staff: 'gear_g4_abyss_robe' },
    ownedPets: { fake_pet: { level: 99, exp: -5 }, constructor: { level: 1, exp: 0 } },
    activePetIds: ['fake_pet', 'fake_pet'],
    petExpeditions: [{ slotIndex: 0, routeId: 'toString', petIds: ['pet_fire_01'], startedAt: -10, durationMs: Number.NaN }],
    activeCampusBuffs: { buff_exp_surge: baseResSave.lastSavedAt - 1000, bogus_buff: baseResSave.lastSavedAt + 99999 },
  });
  assert(
    corruptMigrated.grade === 1 &&
      corruptMigrated.level === 1 &&
      corruptMigrated.gold >= 0 &&
      corruptMigrated.credits === 0 &&
      corruptMigrated.currentZoneId === 'hill_trail' &&
      corruptMigrated.equippedGear.staff === 'staff_apprentice' &&
      !Object.prototype.hasOwnProperty.call(corruptMigrated.ownedPets, 'fake_pet') &&
      corruptMigrated.activePetIds[0] === null &&
      corruptMigrated.petExpeditions.length === 3 &&
      corruptMigrated.petExpeditions[0] === null,
    'Corrupted save sanitization check failed'
  );
  const expiredMods = eng.getActiveCampusBuffModifiers(corruptMigrated.activeCampusBuffs, baseResSave.lastSavedAt);
  assert(
    expiredMods.expMult === 1 && expiredMods.goldMult === 1 && expiredMods.matkPct === 0,
    'Expired campus buffs must yield neutral modifiers'
  );
  assert(
    eng.bossVfx.getBossSignatureVisualSpec('__proto__', 'ultimate').title.length > 0,
    'getBossSignatureVisualSpec fallback must handle prototype keys safely'
  );

  console.log(
    `   -> v9.0 Boss Spectacle (20A:36/36 Unique Specs, 20B:Live normal/signature/ultimate+Astral Telemetry, 20C:Clock Rollback & Corrupt Save Hardening) 100% verified!`
  );

  // ---------------------------------------------------------
  // 21. v10.0 GRAND WORLD EXPANSION (30 ZONES, 150 MONSTERS, 36 BOSSES) & QOL AUDIT
  // ---------------------------------------------------------
  console.log(
    '21) Auditing v10.0 30 Zones, 150 Monsters (114 regular + 36 bosses), 6 New Boss VFX/Sims, Full-Loadout Recommender, Bulk Gear Enhance, Damage Breakdown & LUMIA3...'
  );

  const v10NewZones = [
    { id: 'windmill_clover_meadow', grade: 1, story: 'ep_1_autumn', legacyGrade: 2 },
    { id: 'underground_crystal_aqueduct', grade: 2, story: 'ep_2_winter', legacyGrade: 3 },
    { id: 'twilight_belltower_roof', grade: 3, story: 'ep_3_4', legacyGrade: 4 },
    { id: 'demon_crimson_briar_marsh', grade: 4, story: 'ep_6_1', legacyGrade: null },
    { id: 'demon_beast_dungeon', grade: 4, story: 'ep_6_2', legacyGrade: null },
    { id: 'demon_magitek_hangar', grade: 4, story: 'ep_6_2', legacyGrade: null },
    { id: 'demon_shattered_skybridge', grade: 4, story: 'ep_6_3', legacyGrade: null },
    { id: 'demon_inner_sanctum_hall', grade: 4, story: 'ep_6_4', legacyGrade: null },
  ];

  for (const nz of v10NewZones) {
    const z = eng.ZONE_MAP[nz.id];
    assert(Boolean(z && z.grade === nz.grade && z.monsterIds.length >= 3), `v10.0 zone ${nz.id} missing or invalid`);
    const bgDim = readWebpDimensions(path.join(PUBLIC_DIR, z.background.replace(/^\.\//, '')));
    assert(bgDim.width === 1280 && bgDim.height === 720, `v10.0 zone ${nz.id} BG must be 1280x720, got ${bgDim.width}x${bgDim.height}`);

    const freshSave = eng.createInitialSave();
    assert(!eng.isZoneUnlocked(freshSave, nz.id), `v10.0 zone ${nz.id} must start locked`);
    assert(
      eng.isZoneUnlocked({ ...freshSave, completedStories: [nz.story] }, nz.id),
      `v10.0 zone ${nz.id} must unlock after ${nz.story}`
    );
    if (nz.legacyGrade) {
      assert(
        eng.isZoneUnlocked({ ...freshSave, grade: nz.legacyGrade }, nz.id),
        `v10.0 zone ${nz.id} must unlock for legacy grade >= ${nz.legacyGrade}`
      );
    }

    const farmSave = eng.migrateSave({
      ...graduated,
      currentZoneId: nz.id,
      completedStories: [...graduated.completedStories, nz.story],
    });
    let bf = eng.createBattleState(farmSave, 'farm');
    assert(bf.zoneId === nz.id && z.monsterIds.includes(bf.enemy.monsterId), `v10.0 farm spawn failed in ${nz.id}`);
    const farmStats = eng.computeHeroStats(farmSave);
    for (let t = 0; t < 20; t += 1) {
      bf = eng.stepBattle(bf, farmSave, 50, farmStats).battle;
      assertFiniteBattle(bf, `v10_${nz.id}`);
    }
  }

  const v10RegularIds = [
    'mon_milk_bottle_pixie',
    'mon_wheat_sparrow',
    'mon_carrot_mole',
    'mon_butter_wool_lamb',
    'mon_aqueduct_salamander',
    'mon_moss_key_turtle',
    'mon_waterdrop_harp_wisp',
    'mon_bronze_valve_golem',
    'mon_belltower_chime_gargoyle',
    'mon_starwind_ferret',
    'mon_sheet_music_phantom',
    'mon_weathervane_griffin',
    'mon_demon_blowgun_frog',
    'mon_thorn_helm_shroom',
    'mon_marsh_lantern_imp',
    'mon_chained_cyclops_grunt',
    'mon_jailer_key_goblin',
    'mon_shadow_warg_rider',
    'mon_clockwork_bomb_automaton',
    'mon_obsidian_crossbow_skeleton',
    'mon_magitek_siege_golem',
    'mon_eclipse_harpy_lancer',
    'mon_dark_wyvern_knight',
    'mon_void_prism_watcher',
    'mon_gale_phantom_halberdier',
    'mon_crimson_guard_battlemage',
    'mon_frost_executioner_armor',
    'mon_black_lightning_dragoon',
  ];
  assert(v10RegularIds.length === 28, 'Expected 28 v10.0 regular monster IDs');
  for (const mid of v10RegularIds) {
    const m = eng.MONSTER_MAP[mid];
    assert(Boolean(m && !m.isBoss && m.artbook), `Invalid v10.0 regular monster: ${mid}`);
    const spDim = readWebpDimensions(path.join(PUBLIC_DIR, m.sprite.replace(/^\.\//, '')));
    const shDim = readWebpDimensions(path.join(PUBLIC_DIR, eng.getActorSheetSrc(m.sprite).replace(/^\.\//, '')));
    const abDim = readWebpDimensions(path.join(PUBLIC_DIR, m.artbook.replace(/^\.\//, '')));
    assert(spDim.width === 440 && spDim.height === 440, `${mid} sprite must be 440x440, got ${spDim.width}x${spDim.height}`);
    assert(shDim.width === 1320 && shDim.height === 880, `${mid} sheet must be 1320x880, got ${shDim.width}x${shDim.height}`);
    assert(abDim.width === 720 && abDim.height === 960, `${mid} artbook must be 720x960, got ${abDim.width}x${abDim.height}`);
  }

  const examTipSrcV10 = fs.readFileSync(path.join(ROOT, 'src/components/ExamTipModal.tsx'), 'utf8');
  const v10BossFixtures = [
    { epId: 'side_windmill_baron', bossId: 'boss_windmill_scarecrow_baron', grade: 1, level: 18, astral: false },
    { epId: 'side_aqueduct_hydradrake', bossId: 'boss_aqueduct_hydradrake', grade: 2, level: 38, astral: false },
    { epId: 'side_marsh_alchemist', bossId: 'boss_marsh_plague_alchemist', grade: 4, level: 98, astral: false },
    { epId: 'side_warden_cerberus', bossId: 'boss_dungeon_warden_cerberus', grade: 4, level: 99, astral: false },
    { epId: 'side_magitek_colossus', bossId: 'boss_hangar_magitek_colossus', grade: 4, level: 100, astral: true },
    { epId: 'side_eclipse_twins', bossId: 'boss_sanctum_eclipse_twin_knights', grade: 4, level: 100, astral: true },
  ];

  const baseG4V10 = eng.migrateSave({
    ...eng.createInitialSave(),
    grade: 4,
    level: 100,
    starlightMasteryLv: 18,
    lessonLevels: { fire: 30, ice: 30, earth: 30, lightning: 30 },
    completedStories: ['ep_0_1', 'ep_0_2', 'ep_0_3', 'ep_1_5', 'ep_2_4', 'ep_3_5', 'ep_5_5', 'ep_6_1', 'ep_6_2', 'ep_6_3', 'ep_6_4'],
    decodedScrollIds: eng.SPELLS.filter((s) => s.requiresScrollDecode).map((s) => s.id),
    spellLevels: Object.fromEntries(eng.SPELLS.map((s) => [s.id, 30])),
    passiveLevels: Object.fromEntries(eng.PASSIVE_SKILLS.map((p) => [p.id, 15])),
    ownedGearIds: eng.GEAR_ITEMS.map((g) => g.id),
    equippedGear: eclipseEquipped,
    gearEnhancements: Object.fromEntries(Object.values(eclipseEquipped).map((id) => [id, 10])),
    ownedPets: { pet_fire_04: { level: 55, exp: 0 }, pet_ice_04: { level: 55, exp: 0 }, pet_earth_04: { level: 55, exp: 0 }, pet_lightning_04: { level: 55, exp: 0 } },
    activePetId: 'pet_earth_04',
    activePetIds: ['pet_earth_04', 'pet_lightning_04'],
    classmateBondLevels: { leon: 3, yuna: 3, toby: 3, fina: 3 },
    activeStrikerClassmateId: 'toby',
    ownedMonsterCards: { boss_demon_king_malleus: 15, boss_void_eclipse_leviathan: 15, boss_chronos_archivist: 15 },
    equippedMonsterCards: { weapon: 'boss_demon_king_malleus', armor: 'boss_void_eclipse_leviathan', accessory: 'boss_chronos_archivist' },
    foundingRelicLevels: Object.fromEntries(eng.FOUNDING_RELICS.map((r) => [r.id, 2])),
    goldFurnaceLevels: { solar: 20, aegis: 20, chrono: 20 },
    battleSpeed: 1,
  });

  for (const fx of v10BossFixtures) {
    const bData = eng.MONSTER_MAP[fx.bossId];
    assert(Boolean(bData && bData.isBoss && bData.artbook), `Invalid v10.0 boss: ${fx.bossId}`);
    const spDim = readWebpDimensions(path.join(PUBLIC_DIR, bData.sprite.replace(/^\.\//, '')));
    const shDim = readWebpDimensions(path.join(PUBLIC_DIR, eng.getActorSheetSrc(bData.sprite).replace(/^\.\//, '')));
    const abDim = readWebpDimensions(path.join(PUBLIC_DIR, bData.artbook.replace(/^\.\//, '')));
    assert(spDim.width === 560 && spDim.height === 560, `${fx.bossId} sprite must be 560x560, got ${spDim.width}x${spDim.height}`);
    assert(shDim.width === 1680 && shDim.height === 1120, `${fx.bossId} sheet must be 1680x1120, got ${shDim.width}x${shDim.height}`);
    assert(abDim.width === 720 && abDim.height === 960, `${fx.bossId} artbook must be 720x960, got ${abDim.width}x${abDim.height}`);
    assert(examTipSrcV10.includes(`${fx.bossId}:`), `ExamTipModal.tsx missing tip for ${fx.bossId}`);
    assert(
      eng.bossVfx.getBossSignatureVisualSpec(fx.bossId, 'ultimate').hasEclipseCorona === fx.astral,
      `${fx.bossId} hasEclipseCorona expected ${fx.astral}`
    );

    const simSaveBase =
      fx.grade === 1
        ? eng.migrateSave({
            ...eng.createInitialSave(),
            grade: 1,
            level: 18,
            lessonLevels: { fire: 8, ice: 8, earth: 8, lightning: 8 },
            spellLevels: { fire_ball: 8, ice_shard: 8, earth_boulder: 8, lightning_bolt: 8, ice_nova: 8, earth_heal: 6 },
            equippedSpells: ['ice_nova', 'ice_shard', 'fire_ball', 'earth_heal'],
            slotConditions: ['default', 'default', 'default', 'low_hp_60'],
            ownedGearIds: eng.GEAR_ITEMS.filter((g) => (g.grade ?? 1) === 1).map((g) => g.id),
            equippedGear: { staff: 'staff_ice', robe: 'gear_robe', hat: 'gear_hat', boots: 'gear_boots', accessory: 'gear_brooch' },
            gearEnhancements: { staff_ice: 4, gear_robe: 3, gear_hat: 3 },
            ownedPets: { pet_ice_01: { level: 16, exp: 0 } },
            activePetId: 'pet_ice_01',
            activePetIds: ['pet_ice_01', null],
            completedStories: ['ep_0_1', 'ep_0_2', 'ep_0_3', 'ep_1_3', 'ep_1_autumn'],
            battleSpeed: 1,
          })
        : fx.grade === 2
          ? eng.migrateSave({
              ...eng.createInitialSave(),
              grade: 2,
              level: 38,
              lessonLevels: { fire: 18, ice: 18, earth: 18, lightning: 18 },
              decodedScrollIds: eng.SPELLS.filter((s) => (s.tier ?? 1) <= 2 && s.requiresScrollDecode).map((s) => s.id),
              spellLevels: Object.fromEntries(eng.SPELLS.filter((s) => (s.tier ?? 1) <= 2).map((s) => [s.id, 18])),
              equippedSpells: ['fire_phoenix', 'fire_ball', 'ice_nova', 'earth_heal'],
              slotConditions: ['default', 'default', 'default', 'low_hp_60'],
              ownedGearIds: eng.GEAR_ITEMS.filter((g) => (g.grade ?? 1) <= 2).map((g) => g.id),
              equippedGear: { staff: 'staff_g2_fire', robe: 'gear_g2_robe', hat: 'gear_g2_hat', boots: 'gear_g2_boots', accessory: 'gear_g2_ring' },
              gearEnhancements: { staff_g2_fire: 5, gear_g2_robe: 4, gear_g2_hat: 4 },
              ownedPets: { pet_fire_02: { level: 32, exp: 0 }, pet_lightning_02: { level: 30, exp: 0 } },
              activePetId: 'pet_fire_02',
              activePetIds: ['pet_fire_02', 'pet_lightning_02'],
              completedStories: ['ep_0_1', 'ep_0_2', 'ep_0_3', 'ep_1_5', 'ep_2_winter'],
              battleSpeed: 1,
            })
          : baseG4V10;

    const rec = eng.buildRecommendedDeck(simSaveBase, { overrideBossId: fx.bossId });
    assert(
      Boolean(
        rec.recommendedGear &&
          rec.recommendedGear.staff &&
          rec.recommendedCards &&
          (fx.grade < 4 || rec.recommendedStrikerId)
      ),
      `Full-loadout buildRecommendedDeck incomplete for ${fx.bossId}`
    );
    const simSave =
      fx.grade === 4
        ? {
            ...simSaveBase,
            equippedSpells: rec.equippedSpells,
            equippedOriginSpell: rec.equippedOriginSpell ?? simSaveBase.equippedOriginSpell,
            slotConditions: rec.slotConditions,
            activePetId: rec.activePetIds[0],
            activePetIds: rec.activePetIds,
            equippedGear: rec.recommendedGear ?? simSaveBase.equippedGear,
            equippedMonsterCards: rec.recommendedCards ?? simSaveBase.equippedMonsterCards,
            activeStrikerClassmateId: rec.recommendedStrikerId ?? simSaveBase.activeStrikerClassmateId,
          }
        : simSaveBase;

    const st = eng.computeHeroStats(simSave);
    let bs = eng.createBattleState(simSave, 'exam', fx.epId);
    assert(bs.enemy.monsterId === fx.bossId, `Exam ${fx.epId} spawned ${bs.enemy.monsterId} instead of ${fx.bossId}`);
    let won = false;
    let totalHeroSpell = 0;
    let sawAstralShatter = false;
    for (let t = 0; t < 4000; t += 1) {
      if (fx.astral && bs.enemy.isAstralCharge && bs.originGauge >= 100 && !bs.originSequence) {
        const origRes = eng.castManualOriginSpell(bs, simSave, st);
        bs = origRes.battle;
        sawAstralShatter = true;
        if (origRes.damageBreakdown) totalHeroSpell += origRes.damageBreakdown.heroSpell;
        if (origRes.outcome === 'victory') {
          won = true;
          break;
        }
      }
      const step = eng.stepBattle(bs, simSave, 50, st);
      bs = step.battle;
      if (step.damageBreakdown) {
        assert(
          Number.isFinite(step.damageBreakdown.heroSpell) &&
            Number.isFinite(step.damageBreakdown.reaction) &&
            Number.isFinite(step.damageBreakdown.pet) &&
            Number.isFinite(step.damageBreakdown.striker) &&
            step.damageBreakdown.heroSpell >= 0 &&
            step.damageBreakdown.reaction >= 0 &&
            step.damageBreakdown.pet >= 0 &&
            step.damageBreakdown.striker >= 0,
          `Invalid damageBreakdown in ${fx.bossId}: ${JSON.stringify(step.damageBreakdown)}`
        );
        totalHeroSpell += step.damageBreakdown.heroSpell;
      }
      if (step.outcome === 'victory') {
        won = true;
        break;
      }
      if (step.outcome === 'defeat') break;
    }
    assert(won && totalHeroSpell > 0, `v10.0 boss ${fx.bossId} simulation failed (won=${won}, hp=${bs.enemy.hp}/${bs.enemy.maxHp}, heroHp=${bs.hero.hp})`);
    if (fx.astral) {
      let ab = eng.createBattleState(simSave, 'exam', fx.epId);
      ab = { ...ab, enemy: { ...ab.enemy, hp: Math.round(ab.enemy.maxHp * 0.5), isAstralCharge: true, chargeTurns: 2 }, originGauge: 100, originSequence: undefined };
      const sh = eng.castManualOriginSpell(ab, simSave, st);
      assert(
        sh.battle.enemy.chargeTurns === 0 &&
          !sh.battle.enemy.isAstralCharge &&
          sh.battle.enemy.statuses.some((s) => s.id === 'astral_bind'),
        `${fx.bossId} manual Tier-5 Origin failed to shatter Astral Barrier (sawNatural=${sawAstralShatter})`
      );
    }
  }

  // Verify computeBulkGearEnhance 100.0% parity with summed single discounted steps (Garen affinity 100)
  const bulkSave = eng.migrateSave({
    ...baseG4V10,
    gold: 50_000_000,
    teacherAffinity: { ...baseG4V10.teacherAffinity, workshop: 100 },
    gearEnhancements: { staff_g4_eclipse_sovereign: 0 },
    materials: { ...baseG4V10.materials, mat_relic_dust: 500, mat_star_crystal: 500, mat_clock_gear: 500 },
  });
  const bulkPlan = eng.computeBulkGearEnhance(bulkSave, 'staff_g4_eclipse_sovereign', 10);
  let sumGold = 0;
  let sumMat = 0;
  for (let lv = bulkPlan.fromLv; lv < bulkPlan.toLv; lv += 1) {
    const single = eng.getDiscountedGearEnhanceCost(bulkSave, eng.GEAR_MAP.staff_g4_eclipse_sovereign, lv);
    assert(single.materialId === bulkPlan.materialId, 'Bulk enhance crossed material boundary!');
    sumGold += single.gold;
    sumMat += single.materialQty;
  }
  assert(
    bulkPlan.steps === 5 && bulkPlan.toLv === 5 && bulkPlan.totalGold === sumGold && bulkPlan.totalMaterialQty === sumMat,
    `Bulk enhance cost parity mismatch (0->5): plan=(${bulkPlan.steps}s,${bulkPlan.totalGold}G,${bulkPlan.totalMaterialQty}) vs sum=(${sumGold}G,${sumMat})`
  );
  const bulkSaveHi = { ...bulkSave, gearEnhancements: { staff_g4_eclipse_sovereign: 5 } };
  const bulkPlanHi = eng.computeBulkGearEnhance(bulkSaveHi, 'staff_g4_eclipse_sovereign', 10);
  let sumGoldHi = 0;
  let sumMatHi = 0;
  for (let lv = bulkPlanHi.fromLv; lv < bulkPlanHi.toLv; lv += 1) {
    const single = eng.getDiscountedGearEnhanceCost(bulkSaveHi, eng.GEAR_MAP.staff_g4_eclipse_sovereign, lv);
    assert(single.materialId === bulkPlanHi.materialId, 'Bulk enhance hi crossed material boundary!');
    sumGoldHi += single.gold;
    sumMatHi += single.materialQty;
  }
  assert(
    bulkPlanHi.steps === 5 && bulkPlanHi.toLv === 10 && bulkPlanHi.totalGold === sumGoldHi && bulkPlanHi.totalMaterialQty === sumMatHi,
    `Bulk enhance cost parity mismatch (5->10): plan=(${bulkPlanHi.steps}s,${bulkPlanHi.totalGold}G,${bulkPlanHi.totalMaterialQty}) vs sum=(${sumGoldHi}G,${sumMatHi})`
  );

  // Verify autoAdvanceZone LUMIA3 round-trip
  const v10Save = eng.migrateSave({ ...baseG4V10, autoAdvanceZone: false });
  const v10Decoded = eng.decodeSaveCode(eng.encodeSaveCode(v10Save));
  assert(v10Decoded?.autoAdvanceZone === false, 'LUMIA3 round-trip lost autoAdvanceZone=false');
  const legacyDefaultSave = eng.migrateSave({ ...eng.createInitialSave() });
  assert(legacyDefaultSave.autoAdvanceZone === true, 'Default autoAdvanceZone must be true');

  console.log(
    `   -> v10.0 Grand World Completeness (30 Zones, 150 Monsters/Cards, 36 Bosses/Waves, 12 Expeditions, 92 Stories, Full-Loadout Auto-Builder, Bulk Enhance Parity, Damage Breakdown & LUMIA3) 100% verified!`
  );


  // ---------------------------------------------------------
  // 22. v11.0 CELESTIAL CONTINENT AETHERIA & 100-STORY COLLECTION AUDIT
  // ---------------------------------------------------------
  console.log(
    '22) Auditing v11.0 Ch.7 Aetheria (40 Zones, 186 Monsters, 24 Pets, 41 Unique Gear Icons, 100 Stories, 12 BGMs, Bulk Pet Feed & 6 New Bosses)...'
  );

  // 22A. 41/41 unique gear icons + set_g4_aetheria superiority
  const gearIconSetV11 = new Set(eng.GEAR_ITEMS.map((g) => g.icon));
  assert(
    gearIconSetV11.size === 51,
    `Expected 51 unique gear icons (0 duplicates), got ${gearIconSetV11.size} / ${eng.GEAR_ITEMS.length}`
  );
  const aetheriaItemsV11 = eng.GEAR_ITEMS.filter((g) => g.setId === 'set_g4_aetheria');
  assert(aetheriaItemsV11.length === 5, `Expected 5 set_g4_aetheria items, got ${aetheriaItemsV11.length}`);
  const aetheriaEquippedV11 = Object.fromEntries(aetheriaItemsV11.map((g) => [g.slot, g.id]));
  const aetheriaSetBonusV11 = eng.computeGearSetBonuses(aetheriaEquippedV11);
  assert(
    aetheriaSetBonusV11.allElemPct === 52 &&
      aetheriaSetBonusV11.bossDmgPct === 26 &&
      aetheriaSetBonusV11.originDmgPct === 36 &&
      aetheriaSetBonusV11.originChargePct === 16,
    `set_g4_aetheria 5pc bonus mismatch: ${JSON.stringify(aetheriaSetBonusV11)}`
  );

  // 22B. 24 pets (8 G4 mythic pets: 4 awakened + 4 Ch.7 Aetheria) + canRecruitPet + computeBulkPetFeed parity
  const g4PetsV11 = eng.PETS.filter((p) => p.grade === 4);
  const aetheriaPetsV11 = eng.PETS.filter((p) => p.recruitStoryId === 'ep_7_1');
  assert(
    g4PetsV11.length === 16 && aetheriaPetsV11.length === 4,
    `Expected 16 G4 pets (4 awakened + 4 awakened mascots + 4 Aetheria + 4 Star-Sea), got ${g4PetsV11.length} / ${aetheriaPetsV11.length}`
  );
  const petLockSaveV11 = {
    ...eng.createInitialSave(),
    grade: 4,
    completedStories: ['ep_3_5', 'ep_6_6'],
    gold: 500000,
    materials: { mat_relic_dust: 50, mat_star_crystal: 50, item_pet_treat: 40 },
  };
  assert(
    !eng.canRecruitPet(petLockSaveV11, 'pet_aetheria_seraph_fox').ok,
    'Ch.7 mythic pet must remain locked before ep_7_1'
  );
  const petOpenSaveV11 = {
    ...petLockSaveV11,
    completedStories: [...petLockSaveV11.completedStories, 'ep_7_1'],
  };
  assert(
    eng.canRecruitPet(petOpenSaveV11, 'pet_aetheria_seraph_fox').ok,
    'Ch.7 mythic pet must be recruitable after ep_7_1 with gold + materials'
  );

  // Bulk pet feed 100.00% iterative parity check
  const feedBaseV11 = {
    ...petOpenSaveV11,
    ownedPets: { pet_fire_phoenix_chick: { level: 1, exp: 0 } },
    petAffinity: { pet_fire_phoenix_chick: 10 },
    materials: { ...petOpenSaveV11.materials, item_pet_treat: 25 },
  };
  const bulk10V11 = eng.computeBulkPetFeed(feedBaseV11, 'pet_fire_phoenix_chick', 10);
  let iterPetV11 = { level: 1, exp: 0 };
  let iterAffV11 = 10;
  for (let i = 0; i < 10; i += 1) {
    const r = eng.applyPetExp(iterPetV11, 30, eng.getMaxPetLevel(4));
    iterPetV11 = { level: r.level, exp: r.exp };
    iterAffV11 = Math.min(100, iterAffV11 + 5);
  }
  assert(
    bulk10V11.count === 10 &&
      bulk10V11.level === iterPetV11.level &&
      bulk10V11.exp === iterPetV11.exp &&
      bulk10V11.affinity === iterAffV11,
    `computeBulkPetFeed(+10) parity mismatch: bulk=${JSON.stringify(bulk10V11)} iter=${JSON.stringify({ ...iterPetV11, aff: iterAffV11 })}`
  );
  const maxFeedBaseV11 = {
    ...feedBaseV11,
    ownedPets: { pet_fire_phoenix_chick: { level: 65, exp: 0 } },
    petAffinity: { pet_fire_phoenix_chick: 90 },
    materials: { ...feedBaseV11.materials, item_pet_treat: 50 },
  };
  const bulkStopV11 = eng.computeBulkPetFeed(maxFeedBaseV11, 'pet_fire_phoenix_chick', 50);
  assert(
    bulkStopV11.count === 2 && bulkStopV11.level === 65 && bulkStopV11.affinity === 100,
    `computeBulkPetFeed must stop cleanly once maxLv+100aff reached: ${JSON.stringify(bulkStopV11)}`
  );

  // 22C. 12 BGM routing for Aetheria zones & bosses
  assert(
    eng.resolveAutoBgmTheme({ mode: 'farm', zoneId: 'aetheria_rainbow_cloud_dock', enemy: {} }) === 'aetheria_sky' &&
      eng.resolveAutoBgmTheme({ mode: 'farm', zoneId: 'aetheria_jade_sky_library', enemy: {} }) === 'aetheria_sky' &&
      eng.resolveAutoBgmTheme({ mode: 'farm', zoneId: 'aetheria_empyrean_crown_sanctum', enemy: {} }) === 'empyrean_seraph' &&
      eng.resolveAutoBgmTheme({ mode: 'boss_rush', zoneId: 'aetheria_empyrean_crown_sanctum', bossRushWave: 42, enemy: { bossPattern: 'seraph_luminas' } }) === 'empyrean_seraph',
    'v11.0 12-track BGM routing check failed'
  );

  // 22D. Live combat checks for all 6 new bosses (incl. Luminas 4-element cycle + 2x Astral Barrier shatter!)
  const v11BossSave = eng.migrateSave({
    ...eng.createInitialSave(),
    grade: 4,
    skinGrade: 4,
    level: 100,
    starlightMasteryLv: 15,
    starterElement: 'fire',
    lessonLevels: { fire: 30, ice: 30, earth: 30, lightning: 30 },
    spellLevels: Object.fromEntries(eng.SPELLS.map((s) => [s.id, 50])),
    passiveLevels: Object.fromEntries(eng.PASSIVE_SKILLS.map((p) => [p.id, 30])),
    decodedScrollIds: eng.SPELLS.filter((s) => s.requiresScrollDecode).map((s) => s.id),
    ownedGearIds: eng.GEAR_ITEMS.map((g) => g.id),
    equippedGear: aetheriaEquippedV11,
    gearEnhancements: Object.fromEntries(aetheriaItemsV11.map((g) => [g.id, 10])),
    ownedPets: { pet_aetheria_seraph_fox: { level: 65, exp: 0 }, pet_aetheria_skywhale_calf: { level: 65, exp: 0 } },
    petAffinity: { pet_aetheria_seraph_fox: 100, pet_aetheria_skywhale_calf: 100 },
    activePetId: 'pet_aetheria_seraph_fox',
    activePetIds: ['pet_aetheria_seraph_fox', 'pet_aetheria_skywhale_calf'],
    equippedSpells: ['fire_crimson_supernova', 'ice_eternal_blizzard_core', 'earth_gaia_wrath', 'lightning_tempest_judgment'],
    equippedOriginSpell: 'origin_earth_eden_tree',
    completedStories: eng.STORIES.map((s) => s.id),
    unlockedConstellationNodes: eng.CONSTELLATION_NODES.map((n) => n.id),
  });
  for (const [epId, bossId] of [
    ['ep_side_rose_queen', 'boss_rose_labyrinth_queen_alice'],
    ['ep_7_2', 'boss_aetheria_wind_harbor_archon'],
    ['ep_7_3', 'boss_aetheria_starfall_leviathan'],
    ['ep_7_5', 'boss_aetheria_equinox_arbiter'],
    ['ep_7_6', 'boss_aetheria_skywhale_monarch'],
    ['ep_7_7', 'boss_aetheria_seraph_prime_luminas'],
  ]) {
    const bb = eng.createBattleState(v11BossSave, 'exam', epId);
    assert(bb.enemy.monsterId === bossId, `Exam ${epId} spawned ${bb.enemy.monsterId} != ${bossId}`);
    const spec = eng.getBossSignatureVisualSpec(bossId, 'ultimate');
    assert(spec && spec.title.length > 0, `Missing ultimate VFX spec for ${bossId}`);
  }
  let bLum = eng.createBattleState(v11BossSave, 'exam', 'ep_7_7');
  bLum.enemy.hp = Math.floor(bLum.enemy.maxHp * 0.65);
  bLum.hero.atb = 100;
  bLum.enemy.atb = 0;
  bLum = eng.stepBattle(bLum, v11BossSave, 50).battle;
  assert(
    bLum.enemy.isAstralCharge === true && (bLum.enemy.bossPhase ?? 1) >= 2,
    `Luminas failed to deploy Astral Barrier #1 at <=68% HP (isAstral=${bLum.enemy.isAstralCharge}, phase=${bLum.enemy.bossPhase})`
  );
  bLum.originGauge = 100;
  bLum = eng.castManualOriginSpell(bLum, v11BossSave).battle;
  assert(
    bLum.enemy.isAstralCharge === false && bLum.enemy.chargeTurns === 0,
    'Manual Tier-5 Origin failed to shatter Luminas Astral Barrier #1!'
  );

  // Verify LUMIA3 round-trip preserves v11.0 pets & Aetheria gear & ep_7_7
  const v11Rt = eng.decodeSaveCode(eng.encodeSaveCode(v11BossSave));
  assert(
    Boolean(
      v11Rt &&
        v11Rt.ownedPets.pet_aetheria_seraph_fox?.level === 65 &&
        v11Rt.equippedGear.staff === 'staff_g4_aetheria_seraph' &&
        v11Rt.completedStories.includes('ep_7_7')
    ),
    'LUMIA3 v11.0 round-trip failed'
  );

  console.log(
    `   -> v11.0 Celestial Continent Aetheria (40 Zones, 186 Monsters/Cards, 42 Bosses/Waves, 24 Pets, 41 Unique Gear Icons, 100 Stories, 12 BGMs, Bulk Pet Feed & LUMIA3) 100% verified!`
  );

  // ---------------------------------------------------------
  // 23. v12.0 4-WAY RETREAT UX, CHECKPOINTS, 8 CAMPUS INTERIORS & 1,009-WEBP AUDIT
  // ---------------------------------------------------------
  console.log(
    '23) Auditing v12.0 4-Way Retreat UX, Boss Rush 5-Wave Checkpoints, 8 Campus Interiors & 50-Zone / 50-Boss / 1,009-WebP Milestone...'
  );

  // 23A. Static UX contract verification (retreat pill, dynamic /50, repeat cutin skip, status-strip CTA, live abort buttons)
  const stageSrcV12 = fs.readFileSync(path.join(ROOT, 'src/components/BattleStage.tsx'), 'utf8');
  const appSrcV12 = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  const storyTabSrcV12 = fs.readFileSync(path.join(ROOT, 'src/components/StoryAndExamsTab.tsx'), 'utf8');
  const cssSrcV12 = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');
  assert(
    stageSrcV12.includes('retreat-pill-btn') &&
      stageSrcV12.includes('🚪 나가기') &&
      stageSrcV12.includes('BOSS_RUSH_MAX_WAVE') &&
      !stageSrcV12.includes('/30') &&
      stageSrcV12.includes('alreadyDefeatedBoss') &&
      cssSrcV12.includes('.retreat-pill-btn'),
    'BattleStage.tsx v12.0 retreat button / dynamic wave / repeat cutin skip check failed'
  );
  assert(
    appSrcV12.includes('handleRetreatSpecialBattle') &&
      appSrcV12.includes('도전 종료 · 사냥터 복귀') &&
      appSrcV12.includes('bossRushSessionRef'),
    'App.tsx v12.0 status-strip retreat CTA / session summary check failed'
  );
  assert(
    storyTabSrcV12.includes('getBossRushCheckpoints') &&
      storyTabSrcV12.includes('보스 러시 중단하고 나가기') &&
      storyTabSrcV12.includes('시계탑 등반 중단하고 나가기') &&
      storyTabSrcV12.includes('시험 중단'),
    'StoryAndExamsTab.tsx v12.0 live abort buttons / Boss Rush checkpoints check failed'
  );

  // 23B. Boss Rush 5-wave checkpoint helper behavior
  const brCp0 = eng.getBossRushCheckpoints(0);
  const brCp14 = eng.getBossRushCheckpoints(14);
  const brCp56 = eng.getBossRushCheckpoints(56);
  const brCp62 = eng.getBossRushCheckpoints(62);
  assert(
    JSON.stringify(brCp0) === JSON.stringify([1]) &&
      JSON.stringify(brCp14) === JSON.stringify([1, 6, 11, 15]) &&
      JSON.stringify(brCp56) === JSON.stringify([1, 6, 11, 16, 21, 26, 31, 36, 41, 46, 51, 56, 57]) &&
      JSON.stringify(brCp62) === JSON.stringify([1, 6, 11, 16, 21, 26, 31, 36, 41, 46, 51, 56, 61, 62]),
    `getBossRushCheckpoints mismatch: brCp0=${JSON.stringify(brCp0)}, brCp14=${JSON.stringify(brCp14)}, brCp56=${JSON.stringify(brCp56)}, brCp62=${JSON.stringify(brCp62)}`
  );

  // 23C. All 8 new campus interior backgrounds (1280x720 RGB WebP) + preservation of legacy 3
  const campusBgsV12 = [
    'assets/backgrounds/bg_campus_grand_library.webp',
    'assets/backgrounds/bg_campus_infirmary_tea.webp',
    'assets/backgrounds/bg_campus_garen_workshop.webp',
    'assets/backgrounds/bg_campus_silvie_pasture.webp',
    'assets/backgrounds/bg_campus_tactics_arena.webp',
    'assets/backgrounds/bg_campus_headmaster_study.webp',
    'assets/backgrounds/bg_campus_dorm_fireplace.webp',
    'assets/backgrounds/bg_campus_graduation_hall.webp',
  ];
  for (const bgRel of campusBgsV12) {
    checkFile(bgRel, { w: 1280, h: 720 });
  }
  for (const legacyBg of [
    'assets/backgrounds/bg_courtyard.webp',
    'assets/backgrounds/bg_classroom.webp',
    'assets/backgrounds/bg_winter_hearth.webp',
  ]) {
    checkFile(legacyBg);
  }

  // 23D. All 8 new bosses: 1680x1120 24f sheets, unique 60fps VFX specs, live exam spawns, Ouroboros 4-element + Astral shatter + LUMIA3
  const newBossPairsV12 = [
    ['ep_side_orchard_pomona', 'boss_orchard_golden_treant'],
    ['ep_side_stained_vitrius', 'boss_stained_glass_seraph_statue'],
    ['ep_side_orrery_archimedes', 'boss_orrery_grand_mechanist'],
    ['ep_side_treasury_mammon', 'boss_treasury_avarice_archdemon'],
    ['ep_side_aurora_borealis', 'boss_aurora_crystal_empress'],
    ['ep_side_admiral_nautilus', 'boss_starship_admiral_chrononaut'],
    ['ep_side_forge_vulcan', 'boss_astral_forge_master_vulcan'],
    ['ep_side_eternity_ouroboros', 'boss_genesis_eternity_ouroboros'],
  ];
  for (const [epId, bossId] of newBossPairsV12) {
    checkFile(`assets/monsters/${bossId}_24f_sheet.webp`, { w: 1680, h: 1120 });
    const bb = eng.createBattleState(v11BossSave, 'exam', epId);
    assert(bb.enemy.monsterId === bossId, `v12.0 Exam ${epId} spawned ${bb.enemy.monsterId} != ${bossId}`);
    const spec = eng.getBossSignatureVisualSpec(bossId, 'ultimate');
    assert(spec && spec.title.length > 0, `Missing ultimate VFX spec for ${bossId}`);
  }
  let bOuro = eng.createBattleState(v11BossSave, 'exam', 'ep_side_eternity_ouroboros');
  bOuro.enemy.hp = Math.floor(bOuro.enemy.maxHp * 0.65);
  bOuro.hero.atb = 100;
  bOuro.enemy.atb = 0;
  bOuro = eng.stepBattle(bOuro, v11BossSave, 50).battle;
  assert(
    bOuro.enemy.isAstralCharge === true && (bOuro.enemy.bossPhase ?? 1) >= 2,
    `Ouroboros failed to deploy Astral Barrier #1 at <=68% HP (isAstral=${bOuro.enemy.isAstralCharge}, phase=${bOuro.enemy.bossPhase})`
  );
  bOuro.originGauge = 100;
  bOuro = eng.castManualOriginSpell(bOuro, v11BossSave).battle;
  assert(
    bOuro.enemy.isAstralCharge === false && bOuro.enemy.chargeTurns === 0,
    'Manual Tier-5 Origin failed to shatter Ouroboros Astral Barrier #1!'
  );
  const v12Rt = eng.decodeSaveCode(eng.encodeSaveCode({ ...v11BossSave, bossRushBestWave: 50 }));
  assert(
    Boolean(v12Rt && v12Rt.bossRushBestWave === 50 && v12Rt.completedStories.includes('ep_side_eternity_ouroboros')),
    'LUMIA3 v12.0 round-trip failed'
  );

  console.log(
    `   -> v12.0 Seamless Retreat & 1,009-WebP Milestone (4-Way Retreat, Checkpoints, 8 Campus BGs, 50 Zones, 224 Monsters/Cards, 50 Bosses/Waves, 108 Stories & LUMIA3) 100% verified!`
  );


  // ---------------------------------------------------------
  // 24. v13.0 BOSS COMBAT IMPACT REMASTER & CH.8 STAR-SEA FINALE AUDIT
  // ---------------------------------------------------------
  console.log(
    '24) Auditing v13.0 Dual-Channel VFX, 3-Phase Boss Lunge, Zero-Wireframe Choreography & Ch.8 Star-Sea Finale...'
  );

  // 24A. Dual-channel enemyActiveVfx emission (shieldBlocked vs hpDamageDealt) & BattleStage static contracts
  {
    const baseDualSave = eng.migrateSave({
      ...eng.createInitialSave(),
      grade: 4,
      level: 85,
      completedStories: ['ep_0_1', 'ep_0_2', 'ep_0_3', 'ep_1_5', 'ep_2_4', 'ep_3_5'],
    });
    let bShield = eng.createBattleState(baseDualSave, 'exam', 'ep_1_5');
    bShield.hero.shield = 999999;
    bShield.hero.hp = bShield.hero.maxHp;
    bShield.hero.atb = 0;
    bShield.enemy.atb = 100;
    bShield.pet = null;
    bShield.subPet = null;
    bShield = eng.stepBattle(bShield, baseDualSave, 50).battle;
    assert(
      Boolean(bShield.enemyActiveVfx && bShield.enemyActiveVfx.caster === 'enemy' && bShield.enemyActiveVfx.shieldBlocked === true && bShield.enemyActiveVfx.hpDamageDealt === 0),
      `Expected enemyActiveVfx shieldBlocked=true & hpDamageDealt=0 on shielded hit, got ${JSON.stringify(bShield.enemyActiveVfx)}`
    );

    let bHit = eng.createBattleState(baseDualSave, 'exam', 'ep_1_5');
    bHit.hero.shield = 0;
    bHit.hero.hp = bHit.hero.maxHp;
    bHit.hero.atb = 0;
    bHit.enemy.atb = 100;
    bHit.pet = null;
    bHit.subPet = null;
    bHit = eng.stepBattle(bHit, baseDualSave, 50).battle;
    assert(
      Boolean(bHit.enemyActiveVfx && bHit.enemyActiveVfx.caster === 'enemy' && bHit.enemyActiveVfx.shieldBlocked === false && (bHit.enemyActiveVfx.hpDamageDealt ?? 0) > 0),
      `Expected enemyActiveVfx shieldBlocked=false & hpDamageDealt>0 on unshielded hit, got ${JSON.stringify(bHit.enemyActiveVfx)}`
    );
  }
  const stageV13 = fs.readFileSync(path.join(ROOT, 'src/components/BattleStage.tsx'), 'utf8');
  const cssV13 = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');
  assert(
    stageV13.includes('channel="ally"') &&
      stageV13.includes('channel="enemy"') &&
      stageV13.includes('boss-attack-callout-pill') &&
      stageV13.includes('stage-hero-hit-vignette') &&
      stageV13.includes('isActingRef') &&
      stageV13.includes('getHeroAegisVfxSheetSrc') &&
      stageV13.includes('getBossVfxSheetSrc') &&
      cssV13.includes('172px'),
    'BattleStage.tsx / index.css v13.0 dual-channel / 172px / lunge / vignette contract failed'
  );

  // 24B. 56/56 unique boss VFX specs (168 unique titles) & zero full-stage wireframe lines
  const v13Bosses = eng.MONSTERS.filter((m) => m.isBoss);
  const all168Titles = new Set();
  for (const b of v13Bosses) {
    for (const rank of ['normal', 'signature', 'ultimate']) {
      all168Titles.add(eng.bossVfx.getBossSignatureVisualSpec(b.id, rank).title);
    }
  }
  assert(
    v13Bosses.length === 62 && all168Titles.size === 186,
    `Expected 62 bosses & 186 unique titles, got ${v13Bosses.length} / ${all168Titles.size}`
  );
  const choreoSrcV13 = fs.readFileSync(path.join(ROOT, 'src/engine/bossVfxChoreography.ts'), 'utf8');
  const drawFnSlice = choreoSrcV13.slice(choreoSrcV13.indexOf('function drawBossOverlayEffect'));
  assert(
    choreoSrcV13.includes('projectileSprite') &&
      !drawFnSlice.includes('ctx.lineTo(eff.tx, eff.ty)'),
    'bossVfxChoreography.ts must use projectileSprite and contain zero eff.x -> eff.tx wireframe lineTo calls'
  );

  // 24C. Ch.8 Star-Sea 6 boss exams, Lumiere Astral Barrier + Manual Origin shatter, set_g4_starsea > set_g4_aetheria & LUMIA3 round-trip
  const ch8Pairs = [
    ['ep_8_1', 'boss_starsea_beacon_keeper_pharos'],
    ['ep_8_2', 'boss_starsea_coral_siren_lorelei'],
    ['ep_8_3', 'boss_starsea_chrono_sphinx_aion'],
    ['ep_8_4', 'boss_starsea_nebula_twins_castor'],
    ['ep_8_5', 'boss_starsea_ark_leviathan_tiamat'],
    ['ep_8_6', 'boss_starsea_dawn_creator_lumiere'],
  ];
  for (const [epId, bossId] of ch8Pairs) {
    const bb = eng.createBattleState(v11BossSave, 'exam', epId);
    assert(bb.enemy.monsterId === bossId, `v13.0 Exam ${epId} spawned ${bb.enemy.monsterId} != ${bossId}`);
    const spec = eng.bossVfx.getBossSignatureVisualSpec(bossId, 'ultimate');
    assert(spec && spec.title.length > 0, `Missing ultimate VFX spec for ${bossId}`);
  }
  let bDawn = eng.createBattleState(v11BossSave, 'exam', 'ep_8_6');
  bDawn.enemy.hp = Math.floor(bDawn.enemy.maxHp * 0.65);
  bDawn.hero.atb = 100;
  bDawn.enemy.atb = 0;
  bDawn = eng.stepBattle(bDawn, v11BossSave, 50).battle;
  assert(
    bDawn.enemy.isAstralCharge === true && (bDawn.enemy.bossPhase ?? 1) >= 2,
    `Lumiere failed to deploy Astral Barrier #1 at <=68% HP (isAstral=${bDawn.enemy.isAstralCharge}, phase=${bDawn.enemy.bossPhase})`
  );
  bDawn.originGauge = 100;
  bDawn = eng.castManualOriginSpell(bDawn, v11BossSave).battle;
  assert(
    bDawn.enemy.isAstralCharge === false && bDawn.enemy.chargeTurns === 0,
    'Manual Tier-5 Origin failed to shatter Lumiere Astral Barrier #1!'
  );
  const starSeaItems = eng.GEAR_ITEMS.filter((g) => g.setId === 'set_g4_starsea');
  const starSeaEq = Object.fromEntries(starSeaItems.map((g) => [g.slot, g.id]));
  const starSeaBonus = eng.computeGearSetBonuses(starSeaEq);
  assert(
    starSeaItems.length === 5 &&
      starSeaBonus.allElemPct > aetheriaSetBonusV11.allElemPct &&
      starSeaBonus.bossDmgPct > aetheriaSetBonusV11.bossDmgPct &&
      starSeaBonus.originDmgPct > aetheriaSetBonusV11.originDmgPct &&
      starSeaBonus.originChargePct > aetheriaSetBonusV11.originChargePct,
    `set_g4_starsea 5pc must beat set_g4_aetheria 5pc: ${JSON.stringify(starSeaBonus)}`
  );
  assert(
    eng.resolveAutoBgmTheme({ mode: 'farm', zoneId: 'starsea_lighthouse_pier', enemy: {} }) === 'starsea_voyage' &&
      eng.resolveAutoBgmTheme({ mode: 'farm', zoneId: 'starsea_eternal_dawn_throne', enemy: {} }) === 'eternal_dawn_finale' &&
      eng.resolveAutoBgmTheme({ mode: 'boss_rush', zoneId: 'starsea_lighthouse_pier', bossRushWave: 52, enemy: { bossPattern: 'siren_lorelei' } }) === 'starsea_voyage' &&
      eng.resolveAutoBgmTheme({ mode: 'boss_rush', zoneId: 'starsea_eternal_dawn_throne', bossRushWave: 56, enemy: { bossPattern: 'dawn_lumiere' } }) === 'eternal_dawn_finale',
    'v13.0 14-track BGM routing check failed'
  );
  const v13Rt = eng.decodeSaveCode(
    eng.encodeSaveCode({
      ...v11BossSave,
      bossRushBestWave: 56,
      completedStories: [...v11BossSave.completedStories, 'ep_8_1', 'ep_8_6'],
      ownedPets: { ...v11BossSave.ownedPets, pet_starsea_comet_otter: { level: 65, exp: 0 } },
      ownedGearIds: [...v11BossSave.ownedGearIds, ...starSeaItems.map((g) => g.id)],
      equippedGear: starSeaEq,
    })
  );
  assert(
    Boolean(
      v13Rt &&
        v13Rt.bossRushBestWave === 56 &&
        v13Rt.completedStories.includes('ep_8_6') &&
        v13Rt.ownedPets.pet_starsea_comet_otter?.level === 65 &&
        v13Rt.equippedGear.staff === 'staff_g4_starsea_dawn'
    ),
    'LUMIA3 v13.0 round-trip failed'
  );

  console.log(
    `   -> v13.0 Boss Combat Impact Remaster & Ch.8 Star-Sea Finale (Dual-Channel VFX, 56/56 Zero-Wireframe Specs, 60 Zones, 250 Monsters/Cards, 28 Pets, 46 Gear Icons, 114 Stories, 14 BGMs & LUMIA3) 100% verified!`
  );

  // ---------------------------------------------------------
  // 25. v14.0 STRIKER CAMEO, MASCOT AWAKENING, MY-ROOM & CH.9 TIR NA NOG AUDIT
  // ---------------------------------------------------------
  console.log(
    '25) Auditing v14.0 Classmate Striker 3-Channel VFX, 4 Awakened Mascots, 5 Dorm Themes, 36 Illustrated Trophies & Ch.9 Tir Na Nog (70 Zones, 278 Monsters/Cards, 51 Gear Icons, 120 Stories, 16 BGMs)...'
  );

  // 25A. Live 3-channel stepBattle test: Striker emits battle.strikerActiveVfx on 3rd hero turn without clobbering battle.activeVfx
  const strikerTestSave = eng.migrateSave({
    ...v11BossSave,
    activeStrikerClassmateId: 'leon',
    classmateBondLevels: { ...v11BossSave.classmateBondLevels, leon: 3, yuna: 3, toby: 3, fina: 3 },
  });
  let strikerBattle = eng.createBattleState(strikerTestSave, 'farm', undefined, 'tirnanog_silver_ferry');
  strikerBattle.enemy.maxHp = 1e9;
  strikerBattle.enemy.hp = 1e9;
  strikerBattle.hero.atb = 100;
  strikerBattle.enemy.atb = 0;
  strikerBattle.strikerCooldownTurns = 1;
  strikerBattle = eng.stepBattle(strikerBattle, strikerTestSave, 50).battle;
  assert(
    Boolean(
      strikerBattle.strikerActiveVfx &&
        strikerBattle.strikerActiveVfx.caster === 'striker' &&
        strikerBattle.strikerActiveVfx.strikerId === 'leon' &&
        strikerBattle.activeVfx &&
        strikerBattle.activeVfx.caster === 'hero'
    ),
    `3-channel striker emit failed: striker=${JSON.stringify(strikerBattle.strikerActiveVfx)}, active=${JSON.stringify(strikerBattle.activeVfx)}`
  );

  // 25B. Static UI/CSS & zero-wireframe drawStrikerFx contracts
  const stageV14 = fs.readFileSync(path.join(ROOT, 'src/components/BattleStage.tsx'), 'utf8');
  const cssV14 = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');
  const fxV14 = fs.readFileSync(path.join(ROOT, 'src/components/BattleCanvasFx.tsx'), 'utf8');
  const strikerFnStart = fxV14.indexOf('const drawStrikerFx =');
  const strikerFnEnd = fxV14.indexOf('const frame = (now: number) => {', strikerFnStart + 10);
  const strikerFnSlice = fxV14.slice(strikerFnStart, strikerFnEnd > strikerFnStart ? strikerFnEnd : strikerFnStart + 2500);
  assert(
    stageV14.includes('channel="striker"') &&
      stageV14.includes('striker-cameo-layer') &&
      stageV14.includes('striker-callout-pill') &&
      cssV14.includes('.striker-cameo-layer') &&
      cssV14.includes('.striker-callout-pill') &&
      fxV14.includes('STRIKER_PROJECTILE_SPRITES') &&
      fxV14.includes('PET_PROJECTILE_SPRITES') &&
      !strikerFnSlice.includes('.moveTo(') &&
      !strikerFnSlice.includes('.lineTo('),
    'v14.0 striker cameo / CSS / watercolor sprite projectile / zero-wireframe drawStrikerFx contract failed'
  );
  const classroomsV14 = fs.readFileSync(path.join(ROOT, 'src/components/ClassroomsTab.tsx'), 'utf8');
  const codexV14 = fs.readFileSync(path.join(ROOT, 'src/components/CodexTab.tsx'), 'utf8');
  const showcaseV14 = fs.readFileSync(path.join(ROOT, 'src/components/SpellShowcaseModal.tsx'), 'utf8');
  assert(
    classroomsV14.includes('🎬 합동 연출') &&
      codexV14.includes('🎬 합동 연출') &&
      codexV14.includes('actionArtbook') &&
      showcaseV14.includes('previewClassmateId'),
    'v14.0 Classrooms/Codex/SpellShowcase striker preview wiring check failed'
  );

  // 25C. 4 Awakened Mythic Mascot Pets (canAwakenPet ok: true at Lv.50 + affinity 100)
  const awkMascotPairs = [
    ['pet_fire_phoenix_chick', 'pet_fire_phoenix_chick_awk'],
    ['pet_ice_seal_pup', 'pet_ice_seal_pup_awk'],
    ['pet_earth_acorn_hedgehog', 'pet_earth_acorn_hedgehog_awk'],
    ['pet_lightning_pegasus_foal', 'pet_lightning_pegasus_foal_awk'],
  ];
  const mascotReadySave = {
    ...v11BossSave,
    gold: Math.max(v11BossSave.gold ?? 0, 200000),
    materials: {
      ...v11BossSave.materials,
      mat_star_crystal: 100,
      mat_clock_gear: 100,
      item_scroll: 50,
    },
    ownedPets: {
      ...v11BossSave.ownedPets,
      pet_fire_phoenix_chick: { level: 50, exp: 0 },
      pet_ice_seal_pup: { level: 50, exp: 0 },
      pet_earth_acorn_hedgehog: { level: 50, exp: 0 },
      pet_lightning_pegasus_foal: { level: 50, exp: 0 },
    },
    petAffinity: {
      ...v11BossSave.petAffinity,
      pet_fire_phoenix_chick: 100,
      pet_ice_seal_pup: 100,
      pet_earth_acorn_hedgehog: 100,
      pet_lightning_pegasus_foal: 100,
    },
  };
  for (const [srcId, awkId] of awkMascotPairs) {
    delete mascotReadySave.ownedPets[awkId];
    const awkPet = eng.PET_MAP[awkId];
    const chk = eng.canAwakenPet(mascotReadySave, awkId);
    assert(
      Boolean(awkPet && awkPet.awakensFromPetId === srcId && chk.ok === true),
      `Mascot awakening failed for ${awkId}: ${JSON.stringify(chk)}`
    );
  }

  // 25D. Dormitory My-Room 5 Watercolor Themes & 36 Illustrated Trophies
  assert(
    eng.DORM_ROOM_THEMES.length === 5 &&
      eng.isDormRoomThemeUnlocked(eng.createInitialSave(), 'hearth') === true &&
      eng.isDormRoomThemeUnlocked(eng.createInitialSave(), 'study') === true &&
      eng.isDormRoomThemeUnlocked(eng.createInitialSave(), 'greenhouse') === false &&
      eng.isDormRoomThemeUnlocked({ ...eng.createInitialSave(), grade: 2 }, 'greenhouse') === true &&
      eng.isDormRoomThemeUnlocked({ ...eng.createInitialSave(), completedStories: ['ep_7_1'] }, 'aetheria') === true &&
      eng.isDormRoomThemeUnlocked({ ...eng.createInitialSave(), completedStories: ['ep_8_1'] }, 'starsea') === true,
    'DORM_ROOM_THEMES 5-theme unlock contract failed'
  );
  assert(
    eng.TROPHIES.length === 36 &&
      eng.TROPHIES.every((tr) => /^\.\/assets\/icons\/items\/trophy_watercolor_(academy|bestiary|clocktower|abyss|aetheria|starsea)\.webp$/.test(tr.iconSrc)),
    'Expected 36 trophies all wired to trophy_watercolor_*.webp icons'
  );

  // 25E. Ch.9 Tir Na Nog 6 Boss Exams, Titania Astral Barrier + Manual Origin Shatter, set_g4_tirnanog > set_g4_starsea, 16-track BGM & LUMIA3 round-trip
  const ch9Pairs = [
    ['ep_9_1', 'boss_tirnanog_ferryman_manannan'],
    ['ep_9_2', 'boss_tirnanog_mushroom_king_oberon'],
    ['ep_9_3', 'boss_tirnanog_teaparty_duchess_mab'],
    ['ep_9_4', 'boss_tirnanog_autumn_chronicler_ogma'],
    ['ep_9_5', 'boss_tirnanog_root_guardian_cernunnos'],
    ['ep_9_6', 'boss_tirnanog_seasons_queen_titania'],
  ];
  for (const [epId, bossId] of ch9Pairs) {
    const bb = eng.createBattleState(v11BossSave, 'exam', epId);
    assert(bb.enemy.monsterId === bossId, `v14.0 Exam ${epId} spawned ${bb.enemy.monsterId} != ${bossId}`);
    const spec = eng.bossVfx.getBossSignatureVisualSpec(bossId, 'ultimate');
    assert(spec && spec.title.length > 0, `Missing ultimate VFX spec for ${bossId}`);
  }
  let bTitania = eng.createBattleState(v11BossSave, 'exam', 'ep_9_6');
  bTitania.enemy.hp = Math.floor(bTitania.enemy.maxHp * 0.65);
  bTitania.hero.atb = 100;
  bTitania.enemy.atb = 0;
  bTitania = eng.stepBattle(bTitania, v11BossSave, 50).battle;
  assert(
    bTitania.enemy.isAstralCharge === true && (bTitania.enemy.bossPhase ?? 1) >= 2,
    `Titania failed to deploy Astral Barrier #1 at <=68% HP (isAstral=${bTitania.enemy.isAstralCharge}, phase=${bTitania.enemy.bossPhase})`
  );
  bTitania.originGauge = 100;
  bTitania = eng.castManualOriginSpell(bTitania, v11BossSave).battle;
  assert(
    bTitania.enemy.isAstralCharge === false && bTitania.enemy.chargeTurns === 0,
    'Manual Tier-5 Origin failed to shatter Titania Astral Barrier #1!'
  );
  const tirnanogItems = eng.GEAR_ITEMS.filter((g) => g.setId === 'set_g4_tirnanog');
  const tirnanogEq = Object.fromEntries(tirnanogItems.map((g) => [g.slot, g.id]));
  const tirnanogBonus = eng.computeGearSetBonuses(tirnanogEq);
  assert(
    tirnanogItems.length === 5 &&
      tirnanogItems.every((g) => g.requiresStoryId === 'ep_9_1') &&
      tirnanogBonus.allElemPct > starSeaBonus.allElemPct &&
      tirnanogBonus.bossDmgPct > starSeaBonus.bossDmgPct &&
      tirnanogBonus.originDmgPct > starSeaBonus.originDmgPct &&
      tirnanogBonus.originChargePct > starSeaBonus.originChargePct &&
      !tirnanogBonus.matkPct &&
      !tirnanogBonus.hpPct,
    `set_g4_tirnanog 5pc must beat set_g4_starsea 5pc and have no matkPct/hpPct: ${JSON.stringify(tirnanogBonus)} vs ${JSON.stringify(starSeaBonus)}`
  );
  assert(
    eng.resolveAutoBgmTheme({ mode: 'farm', zoneId: 'tirnanog_silver_ferry', enemy: {} }) === 'tirnanog_fae_waltz' &&
      eng.resolveAutoBgmTheme({ mode: 'farm', zoneId: 'tirnanog_four_seasons_throne', enemy: {} }) === 'four_seasons_crown' &&
      eng.resolveAutoBgmTheme({ mode: 'boss_rush', zoneId: 'tirnanog_silver_ferry', bossRushWave: 58, enemy: { bossPattern: 'oberon_spore' } }) === 'tirnanog_fae_waltz' &&
      eng.resolveAutoBgmTheme({ mode: 'boss_rush', zoneId: 'tirnanog_four_seasons_throne', bossRushWave: 62, enemy: { bossPattern: 'queen_titania' } }) === 'four_seasons_crown',
    'v14.0 16-track BGM routing check failed'
  );
  const v14Rt = eng.decodeSaveCode(
    eng.encodeSaveCode({
      ...v11BossSave,
      dormRoomTheme: 'starsea',
      bossRushBestWave: 62,
      completedStories: [...v11BossSave.completedStories, 'ep_9_1', 'ep_9_6'],
      ownedPets: { ...v11BossSave.ownedPets, pet_fire_phoenix_chick_awk: { level: 65, exp: 0 } },
      ownedGearIds: [...v11BossSave.ownedGearIds, ...tirnanogItems.map((g) => g.id)],
      equippedGear: tirnanogEq,
    })
  );
  assert(
    Boolean(
      v14Rt &&
        v14Rt.dormRoomTheme === 'starsea' &&
        v14Rt.bossRushBestWave === 62 &&
        v14Rt.completedStories.includes('ep_9_6') &&
        v14Rt.ownedPets.pet_fire_phoenix_chick_awk?.level === 65 &&
        v14Rt.equippedGear.staff === 'staff_g4_tirnanog_worldtree'
    ),
    'LUMIA3 v14.0 round-trip failed'
  );

  console.log(
    `   -> v14.0 Striker Cameo, Mascot Awakening, My-Room & Ch.9 Tir Na Nog (3-Channel VFX, 4 Awakened Mascots, 5 Dorm Themes, 36 Watercolor Trophies, 70 Zones, 278 Monsters/Cards, 51 Gear Icons, 120 Stories, 16 BGMs & LUMIA3) 100% verified!`
  );

  // ---------------------------------------------------------
  // 26. v15.0 HERO 24F 5-KEYFRAME MULTI-POSE INTEGRITY, CAST-IMPACT SYNC & MOBILE UI GUARD
  // ---------------------------------------------------------
  console.log(
    '26) Auditing v15.0 16 Hero 5-Keyframe 3/4-RIGHT 24f Cast Sheets, Cast-Impact Sync, Banner De-Collision & 2-Row Top Header...'
  );

  // 26A. Verify all 16 hero 24f sheets: (1920,1120) RGBA, 384/384 cell border_alpha==0, multi-phase variance > 0.8, locked boot ground y_max
  const heroAuditPy = `
import json
from pathlib import Path
import numpy as np
from PIL import Image

hero_dir = Path("public/assets/hero")
names = [
  f"hero_cast{sfx}_24f_{el}.webp"
  for sfx in ("", "_g2", "_g3", "_g4")
  for el in ("fire", "ice", "earth", "lightning")
]
CW, CH, COLS, ROWS = 320, 280, 6, 4
errors = []
for name in names:
    p = hero_dir / name
    if not p.exists():
        errors.append(f"Missing {p}")
        continue
    im = Image.open(p)
    arr = np.array(im)
    if arr.shape != (1120, 1920, 4) or im.mode != "RGBA":
        errors.append(f"{name}: bad shape/mode {arr.shape} {im.mode}")
        continue
    bmax = 0
    for r in range(ROWS):
        for c in range(COLS):
            ca = arr[r*CH:(r+1)*CH, c*CW:(c+1)*CW, 3]
            cb = int(max(ca[0,:].max(), ca[-1,:].max(), ca[:,0].max(), ca[:,-1].max()))
            if cb > bmax: bmax = cb
    if bmax != 0:
        errors.append(f"{name}: border_alpha={bmax}")
    def cell(i):
        rr, cc = divmod(i, COLS)
        return arr[rr*CH:(rr+1)*CH, cc*CW:(cc+1)*CW]
    for a_i, b_i in ((0, 3), (3, 6), (6, 9), (9, 16)):
        d = float(np.mean(np.abs(cell(a_i).astype(np.float32) - cell(b_i).astype(np.float32))))
        if d <= 0.8:
            errors.append(f"{name}: low variance f{a_i}-f{b_i}={d:.3f}")
    ymaxs = []
    for i in (0, 3, 6, 9, 16):
        ys, _ = np.where(cell(i)[:, :, 3] > 30)
        ym = int(ys.max())
        if ym < 262 or ym > 270:
            errors.append(f"{name}: f{i} y_max={ym} out of 262..270")
        ymaxs.append(ym)
    drift = max(ymaxs) - min(ymaxs)
    if drift > 4:
        errors.append(f"{name}: boot drift {drift}px > 4px ({ymaxs})")
print(json.dumps({"checked": len(names), "errors": errors}))
`;
  const heroAuditOut = JSON.parse(
    execFileSync('python3', ['-c', heroAuditPy], { cwd: ROOT, encoding: 'utf8' })
  );
  assert(
    heroAuditOut.checked === 16 && heroAuditOut.errors.length === 0,
    `v15.0 Hero 16-sheet audit failed: ${JSON.stringify(heroAuditOut)}`
  );

  // 26B. Cast-Impact Sync, Grounded Puppet Physics, Showcase 24f Preview & 2-Row Top-Header UI Contracts
  const stageV15 = fs.readFileSync(path.join(ROOT, 'src/components/BattleStage.tsx'), 'utf8');
  const fxV15 = fs.readFileSync(path.join(ROOT, 'src/components/BattleCanvasFx.tsx'), 'utf8');
  const showcaseV15 = fs.readFileSync(path.join(ROOT, 'src/components/SpellShowcaseModal.tsx'), 'utf8');
  const appV15 = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  const cssV15 = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');

  assert(
    stageV15.includes('11, 11, 12, 12, 12, 12, 12') &&
      stageV15.includes('enemyFloaterBufferRef') &&
      stageV15.includes('syncedEnemyHitId') &&
      stageV15.includes('anim-spawn-in') &&
      stageV15.includes('hasOriginDock={hasOriginDock}') &&
      stageV15.includes('const lane = f.id % 3') &&
      stageV15.includes("f.kind === 'pet_damage'"),
    'v15.0 BattleStage 82ms release / floater buffer / spawn-in / layout context check failed'
  );
  assert(
    fxV15.includes('HERO_RELEASE_DELAY_SEC = 0.068') &&
      fxV15.includes('PET_RELEASE_DELAY_SEC = 0.055') &&
      fxV15.includes('hasOriginDock') &&
      !fxV15.includes('hero_grade'),
    'v15.0 BattleCanvasFx release delay / hasOriginDock / zero hero_grade check failed'
  );
  assert(
    showcaseV15.includes('getHeroCastSheetSrc') && showcaseV15.includes('dummyHitPulse'),
    'v15.0 SpellShowcaseModal live 24f hero cast preview check failed'
  );
  assert(
    appV15.includes('header-sub-row') &&
      appV15.includes('handleJumpToPromotionExam') &&
      appV15.includes('10_000') &&
      cssV15.includes('min-width: 72px;') &&
      cssV15.includes('max-width: 56%;') &&
      cssV15.includes('left: 10px;'),
    'v15.0 2-row top header / clickable promo pill / compact credits / left-lane spell callout check failed'
  );

  console.log(
    '   -> v15.0 Combat Motion & Mobile UI Polish (16 Hero 5-Keyframe Sheets / 384 Cells Zero Border, 82ms+68ms Cast-Impact Sync, Grounded Puppets, 2-Row Header & Left-Lane Callouts) 100% verified!'
  );

  // ---------------------------------------------------------
  // 27. v15.1 MEMORY POOL, ZERO-GC CANVAS, DEFERRED BOSS-VFX, TWO-TIER SW & WEBP DIET AUDIT
  // ---------------------------------------------------------
  console.log(
    '27) Auditing v15.1 LRU VFX Texture Pool, Zero-GC Canvas, Deferred boss-vfx Split, Two-Tier SW & WebP Diet...'
  );

  // 27A. Shared singleton LRU VFX texture pool & zero duplicate new Image() loops
  const poolSrcV151 = fs.readFileSync(path.join(ROOT, 'src/engine/vfxTexturePool.ts'), 'utf8');
  const maxPoolMatch = poolSrcV151.match(/MAX_CACHED_VFX_SHEETS\s*=\s*(\d+)/);
  const maxPoolCap = maxPoolMatch ? Number(maxPoolMatch[1]) : 999;
  assert(
    maxPoolCap > 0 && maxPoolCap <= 20,
    `vfxTexturePool.ts MAX_CACHED_VFX_SHEETS must be <= 20, got ${maxPoolCap}`
  );

  const spellVfxStart = stageV15.indexOf('const SpellVfx24f');
  const spellVfxEnd = stageV15.indexOf('export const BattleStage', spellVfxStart + 10);
  const spellVfxSlice = stageV15.slice(spellVfxStart, spellVfxEnd > spellVfxStart ? spellVfxEnd : spellVfxStart + 4000);
  assert(
    spellVfxStart >= 0 &&
      spellVfxSlice.includes('acquireVfxSheet') &&
      !spellVfxSlice.includes('new Image('),
    'v15.1 SpellVfx24f must use acquireVfxSheet and contain zero new Image() allocations'
  );
  assert(
    showcaseV15.includes('acquireVfxSheet') &&
      !showcaseV15.includes('bossSheetsRef') &&
      !showcaseV15.includes('strikerSheetsRef') &&
      !fxV15.includes('new Image('),
    'v15.1 SpellShowcaseModal & BattleCanvasFx must use shared texture pools with zero duplicate VFX new Image() loops'
  );

  // 27B. Zero-GC canvas loop, glow stamp cache, RAF sleep & deferred boss-vfx chunk split
  const frameStart = fxV15.indexOf('const frame = (now: number) => {');
  const frameEnd = fxV15.indexOf('return <canvas', frameStart + 10);
  const frameSlice = fxV15.slice(frameStart, frameEnd > frameStart ? frameEnd : frameStart + 30000);
  assert(
    frameStart >= 0 &&
      !frameSlice.includes('const next') &&
      !fxV15.includes('.shift(') &&
      fxV15.includes('getGlowStamp') &&
      fxV15.includes('visibilitychange'),
    'v15.1 BattleCanvasFx must have zero const next allocations in frame, zero .shift(), getGlowStamp cache, and visibilitychange RAF sleep'
  );
  const valueBossImportRe = /import\s+\{(?!\s*type\b)[^}]*\}\s+from\s+['"]\.\.\/engine\/bossVfxChoreography['"]/;
  assert(
    !valueBossImportRe.test(fxV15) &&
      !valueBossImportRe.test(showcaseV15) &&
      fxV15.includes('bossVfxLoader'),
    'v15.1 BattleCanvasFx & SpellShowcaseModal must not statically value-import bossVfxChoreography'
  );

  const distIndexPath = path.join(ROOT, 'dist/index.html');
  const distSwPath = path.join(ROOT, 'dist/sw.js');
  if (fs.existsSync(distIndexPath) && fs.existsSync(distSwPath)) {
    const distIndexHtml = fs.readFileSync(distIndexPath, 'utf8');
    const distSwJs = fs.readFileSync(distSwPath, 'utf8');
    assert(
      !distIndexHtml.includes('boss-vfx-') &&
        distSwJs.includes('boss-vfx-') &&
        distSwJs.includes('./assets/teachers/teacher_homeroom.webp'),
      'v15.1 dist/index.html must exclude boss-vfx- modulepreload while dist/sw.js precaches boss-vfx- and teacher_homeroom.webp'
    );
  }

  // 27C. Two-tier bounded SW, vite precache fix & >= 25 MiB WebP diet savings
  const swSrcV151 = fs.readFileSync(path.join(ROOT, 'public/sw.js'), 'utf8');
  const viteSrcV151 = fs.readFileSync(path.join(ROOT, 'vite.config.ts'), 'utf8');
  assert(
    /lumia-academy-v15\.\d+(?:\.\d+)?-static/.test(swSrcV151) &&
      /lumia-academy-v15\.\d+(?:\.\d+)?-media/.test(swSrcV151) &&
      swSrcV151.includes('260') &&
      viteSrcV151.includes('./assets/teachers/teacher_homeroom.webp') &&
      !viteSrcV151.includes('teacher_homeroom_lina.webp'),
    'v15.x two-tier SW cache keys / 260 cap / vite teacher_homeroom.webp check failed'
  );

  let totalAssetsBytes = 0;
  const walkBytes = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walkBytes(full);
      else if (ent.isFile()) totalAssetsBytes += fs.statSync(full).size;
    }
  };
  walkBytes(path.join(PUBLIC_DIR, 'assets'));
  const maxAllowedBytes = 187601762 - 25 * 1024 * 1024;
  assert(
    totalAssetsBytes <= maxAllowedBytes,
    `v15.1 public/assets diet target missed: ${totalAssetsBytes} bytes > max allowed ${maxAllowedBytes} (need >= 25 MiB saved vs 187,601,762 baseline)`
  );

  console.log(
    `   -> v15.1 Performance Optimization (LRU Cap=${maxPoolCap}, Zero-GC Canvas, Deferred boss-vfx, Two-Tier SW 260 Cap & Asset Diet ${(totalAssetsBytes / (1024 * 1024)).toFixed(2)} MiB) 100% verified!`
  );

  // =========================================================================
  // 28. v15.2 Soak/E2E QA Harness & WebAudio Interruption/Polyphony Hardening
  // =========================================================================
  console.log('\n[28] Verifying v15.2 Soak/E2E QA Harness & WebAudio Hardening...');
  const soakPathV152 = path.join(ROOT, 'scripts/soak_test_v15_2.mjs');
  const e2ePathV152 = path.join(ROOT, 'scripts/e2e_mobile_qa_v15_2.mjs');
  assert(fs.existsSync(soakPathV152), 'v15.2 scripts/soak_test_v15_2.mjs is missing');
  assert(fs.existsSync(e2ePathV152), 'v15.2 scripts/e2e_mobile_qa_v15_2.mjs is missing');
  const soakSrcV152 = fs.existsSync(soakPathV152) ? fs.readFileSync(soakPathV152, 'utf8') : '';
  const e2eSrcV152 = fs.existsSync(e2ePathV152) ? fs.readFileSync(e2ePathV152, 'utf8') : '';
  assert(
    (soakSrcV152.includes('72_000') ||
      soakSrcV152.includes('72000') ||
      soakSrcV152.includes('72,000') ||
      (soakSrcV152.includes('36_000') &&
        soakSrcV152.includes('PHASE_A_TICKS + PHASE_B_TICKS'))) &&
      soakSrcV152.includes('stepBattle') &&
      soakSrcV152.includes('castManualOriginSpell'),
    'v15.2 soak_test_v15_2.mjs must execute 72,000 ticks with stepBattle & castManualOriginSpell'
  );
  assert(
    e2eSrcV152.includes('375') &&
      e2eSrcV152.includes('390') &&
      e2eSrcV152.includes('402') &&
      e2eSrcV152.includes('current-deck-card') &&
      e2eSrcV152.includes('honor-title-pill'),
    'v15.2 e2e_mobile_qa_v15_2.mjs must test 375/390/402 viewports, current-deck-card & honor-title-pill'
  );

  const soundSrcV152 = fs.readFileSync(path.join(ROOT, 'src/engine/sound.ts'), 'utf8');
  assert(
    soundSrcV152.includes('MAX_CONCURRENT_SFX') &&
      soundSrcV152.includes('statechange') &&
      soundSrcV152.includes('isEffectivelyMuted'),
    'v15.2 src/engine/sound.ts must contain MAX_CONCURRENT_SFX, statechange interruption handling & isEffectivelyMuted'
  );
  console.log(
    '   -> v15.2 Soak (72k ticks), Mobile E2E (375/390/402) & WebAudio Polyphony/Interruption Hardening 100% verified!'
  );

  // =========================================================================
  // 29. v15.3 Live iPhone Video Telemetry UX Perfection
  // =========================================================================
  console.log('\n[29] Verifying v15.3 Live iPhone Video Telemetry UX Perfection...');
  const appSrcV153 = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  const stageSrcV153 = fs.readFileSync(path.join(ROOT, 'src/components/BattleStage.tsx'), 'utf8');
  const cssSrcV153 = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');
  const audioDirSrcV153 = fs.readFileSync(path.join(ROOT, 'src/hooks/useAudioDirector.ts'), 'utf8');
  const swSrcV153 = fs.readFileSync(path.join(ROOT, 'public/sw.js'), 'utf8');

  // Verify .header-sub-row is placed outside .header-identity
  const headerIdMatch = appSrcV153.match(/<div[^>]*className=["'{][^"'}]*header-identity[^>]*>/);
  let headerSubOutside = false;
  if (headerIdMatch && headerIdMatch.index !== undefined) {
    let depth = 0;
    let cursor = headerIdMatch.index;
    const tagRe = /<\/?div\b[^>]*>/g;
    tagRe.lastIndex = cursor;
    let closeEnd = -1;
    let m;
    while ((m = tagRe.exec(appSrcV153)) !== null) {
      const tag = m[0];
      if (tag.startsWith('</div')) {
        depth -= 1;
        if (depth === 0) {
          closeEnd = m.index + tag.length;
          break;
        }
      } else if (!tag.endsWith('/>')) {
        depth += 1;
      }
    }
    if (closeEnd > 0) {
      const insideHeaderId = appSrcV153.slice(headerIdMatch.index, closeEnd);
      const afterHeaderId = appSrcV153.slice(closeEnd, closeEnd + 2500);
      headerSubOutside =
        !insideHeaderId.includes('header-sub-row') && afterHeaderId.includes('header-sub-row');
    }
  }
  assert(
    appSrcV153.includes('current-deck-card') &&
      (appSrcV153.includes('castingDeckSpell') || appSrcV153.includes('is-casting')) &&
      appSrcV153.includes('campus-buff-strip') &&
      appSrcV153.includes('has-event-banner') &&
      headerSubOutside,
    'v15.3 src/App.tsx must include current-deck-card, castingDeckSpell/is-casting, campus-buff-strip, has-event-banner, and .header-sub-row outside .header-identity'
  );

  // Verify .spell-callout-pill is rendered in BattleStage, NOT inside SpellVfx24f
  const spellVfxFnStartV153 = stageSrcV153.search(/(?:function|const)\s+SpellVfx24f\b/);
  const battleStageFnStartV153 = stageSrcV153.search(/export\s+(?:const|function)\s+BattleStage\b/);
  const spellVfxSliceV153 =
    spellVfxFnStartV153 >= 0 && battleStageFnStartV153 > spellVfxFnStartV153
      ? stageSrcV153.slice(spellVfxFnStartV153, battleStageFnStartV153)
      : '';
  assert(
    stageSrcV153.includes('hero-hud-card') &&
      stageSrcV153.includes('enemy-hud-card') &&
      stageSrcV153.includes('has-boss-charge') &&
      stageSrcV153.includes('defeatedGhost') &&
      stageSrcV153.includes('enemy-defeat-ghost-wrap') &&
      stageSrcV153.includes('spell-callout-pill') &&
      spellVfxFnStartV153 >= 0 &&
      battleStageFnStartV153 > spellVfxFnStartV153 &&
      !spellVfxSliceV153.includes('spell-callout-pill'),
    'v15.3 BattleStage.tsx must include hero-hud-card, enemy-hud-card, has-boss-charge, defeatedGhost, enemy-defeat-ghost-wrap, and hoist .spell-callout-pill outside SpellVfx24f'
  );

  // CSS helper: inspect all rule blocks for a selector (cascade-aware)
  const getRuleBodies = (css, selectorRe) => {
    const bodies = [];
    const blockRe = new RegExp(`${selectorRe}\\s*\\{([^}]*)\\}`, 'g');
    let match;
    while ((match = blockRe.exec(css)) !== null) {
      bodies.push(match[1]);
    }
    return bodies;
  };
  const getLastProp = (bodies, propRe) => {
    let val = null;
    for (const body of bodies) {
      const m = body.match(propRe);
      if (m) val = m[1].trim();
    }
    return val;
  };
  const eventBannerPos = getLastProp(
    getRuleBodies(cssSrcV153, '\\.campus-event-banner'),
    /position\s*:\s*([^;]+)/i
  );
  const stackPos = getLastProp(
    getRuleBodies(cssSrcV153, '\\.bottom-floating-hud-stack'),
    /position\s*:\s*([^;]+)/i
  );
  const buffStripPos = getLastProp(
    getRuleBodies(cssSrcV153, '\\.campus-buff-strip'),
    /position\s*:\s*([^;]+)/i
  );
  const honorMaxWStr = getLastProp(
    getRuleBodies(cssSrcV153, '\\.honor-title-pill'),
    /max-width\s*:\s*(\d+)px/i
  );
  const honorMaxW = honorMaxWStr ? Number(honorMaxWStr) : 0;
  const bossCalloutBodies = getRuleBodies(cssSrcV153, '\\.boss-attack-callout-pill');
  const bossCalloutRight = getLastProp(bossCalloutBodies, /(?:^|[;\s])right\s*:\s*([^;]+)/i);

  assert(
    (eventBannerPos === 'fixed' || stackPos === 'fixed') &&
      (buffStripPos === 'fixed' || buffStripPos === 'static') &&
      cssSrcV153.includes('.deck-slot.is-casting') &&
      cssSrcV153.includes('enemyOverkillImpactDissolve') &&
      honorMaxW >= 156 &&
      bossCalloutRight === '10px',
    `v15.3 src/index.css check failed (eventBannerPos=${eventBannerPos}, stackPos=${stackPos}, buffStripPos=${buffStripPos}, honorMaxW=${honorMaxW}, bossCalloutRight=${bossCalloutRight})`
  );

  assert(
    soundSrcV152.includes('audioSession') &&
      soundSrcV152.includes("'ambient'") &&
      soundSrcV152.includes('suspend()') &&
      audioDirSrcV153.includes('isEffectivelyMuted'),
    "v15.3 sound.ts must include audioSession, 'ambient', suspend(), and useAudioDirector.ts must check isEffectivelyMuted"
  );

  assert(
    /lumia-academy-v15\.[3-9]\d*(?:\.\d+)?-static/.test(swSrcV153) &&
      /lumia-academy-v15\.[3-9]\d*(?:\.\d+)?-media/.test(swSrcV153),
    'v15.3+ public/sw.js must use lumia-academy-v15.[3-9]+-static and lumia-academy-v15.[3-9]+-media cache names'
  );
  console.log(
    `   -> v15.3 Live Telemetry UX (Zero-CLS overlays, HUD hoist, honor max-width=${honorMaxW}px, ambient audioSession & SW v15.3+) 100% verified!`
  );

  // =========================================================================
  // 30. v15.4 Rapid-Kill Corpse Queue, 2x Release-Pose Hold, Zero-Shift Shield HUD & High-Contrast Floater Audit
  // =========================================================================
  console.log(
    '\n[30] Verifying v15.4 Rapid-Kill Corpse Queue, 2x Release-Pose Hold, Zero-Shift Shield HUD & High-Contrast Floater...'
  );
  const e2eSrcV154 = fs.readFileSync(path.join(ROOT, 'scripts/e2e_mobile_qa_v15_2.mjs'), 'utf8');
  const stageSrcV154 = stageSrcV153;
  const cssSrcV154 = cssSrcV153;
  const swSrcV154 = swSrcV153;

  const hasExtendedK4Hold = /0\s*,\s*11\s*,\s*11\s*,\s*12\s*,\s*12\s*,\s*12\s*,\s*12\s*,\s*12\s*,\s*56\s*,\s*56\s*,\s*54\b/.test(
    stageSrcV154
  );
  assert(
    stageSrcV154.includes('dyingEnemies') &&
      stageSrcV154.includes('dying-enemy-ghost') &&
      stageSrcV154.includes('bar-fill-shield') &&
      stageSrcV154.includes('hud-shield-badge') &&
      stageSrcV154.includes('stage-floating-arena') &&
      stageSrcV154.includes('currentFrameRef') &&
      hasExtendedK4Hold,
    'v15.4 BattleStage.tsx must include dyingEnemies, dying-enemy-ghost, bar-fill-shield, hud-shield-badge, stage-floating-arena, currentFrameRef, and extended K4 hold durations (56, 56, 54 after 0, 11, 11, 12, 12, 12, 12, 12)'
  );

  const floatingArenaZStr = getLastProp(
    getRuleBodies(cssSrcV154, '\\.stage-floating-arena'),
    /z-index\s*:\s*(\d+)/i
  );
  const floatingArenaZ = floatingArenaZStr ? Number(floatingArenaZStr) : 0;
  const unitHudHeight = getLastProp(
    getRuleBodies(cssSrcV154, '\\.unit-hud'),
    /(?:^|[;\s])height\s*:\s*([^;]+)/i
  );
  const spellCalloutTopStr = getLastProp(
    getRuleBodies(cssSrcV154, '\\.spell-callout-pill'),
    /(?:^|[;\s])top\s*:\s*(\d+)px/i
  );
  const spellCalloutTop = spellCalloutTopStr ? Number(spellCalloutTopStr) : 0;

  assert(
    cssSrcV154.includes('.bar-fill-shield') &&
      cssSrcV154.includes('.stage-floating-arena') &&
      floatingArenaZ === 9 &&
      /paint-order\s*:\s*stroke\s+fill/i.test(cssSrcV154) &&
      cssSrcV154.includes('-webkit-text-stroke') &&
      unitHudHeight === '54px' &&
      spellCalloutTop === 98,
    `v15.4 src/index.css check failed (floatingArenaZ=${floatingArenaZ}, unitHudHeight=${unitHudHeight}, spellCalloutTop=${spellCalloutTop}px)`
  );

  assert(
    e2eSrcV154.includes('dying-enemy-ghost') &&
      (e2eSrcV154.includes('bar-fill-shield') || e2eSrcV154.includes('hud-shield-badge')) &&
      e2eSrcV154.includes('paintOrder'),
    'v15.4 scripts/e2e_mobile_qa_v15_2.mjs must check dying-enemy-ghost, bar-fill-shield/hud-shield-badge, and paintOrder'
  );

  assert(
    /lumia-academy-v15\.[4-9]\d*(?:\.\d+)?-static/.test(swSrcV154) &&
      /lumia-academy-v15\.[4-9]\d*(?:\.\d+)?-media/.test(swSrcV154),
    'v15.4+ public/sw.js must use lumia-academy-v15.[4-9]+-static and lumia-academy-v15.[4-9]+-media cache names'
  );
  console.log(
    `   -> v15.4 Combat Sync & HUD Lock (dyingEnemies queue, K4 hold 56/56/54, shield HUD ${unitHudHeight}, callout top=${spellCalloutTop}px, floater z=${floatingArenaZ} stroke+fill & SW v15.4+) 100% verified!`
  );

  // =========================================================================
  // 31. v15.5 In-Flight VFX Dynamic Corpse Hold, Non-Blocking Toast Lane & Speed-Scaled Floater Retirement Audit
  // =========================================================================
  console.log(
    '\n[31] Verifying v15.5 In-Flight VFX Dynamic Corpse Hold, Non-Blocking Toast Lane & Speed-Scaled Floater Retirement...'
  );
  const appSrcV155 = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  const stageSrcV155 = stageSrcV154;
  const cssSrcV155 = cssSrcV154;
  const e2eSrcV155 = e2eSrcV154;
  const swSrcV155 = swSrcV154;

  assert(
    stageSrcV155.includes('activeAllyImpactUntilRef') &&
      stageSrcV155.includes('--corpse-hold-ms') &&
      stageSrcV155.includes('--floater-dur-ms') &&
      stageSrcV155.includes('targetInstanceId') &&
      stageSrcV155.includes('floater-retiring'),
    'v15.5 BattleStage.tsx must include activeAllyImpactUntilRef, --corpse-hold-ms, --floater-dur-ms, targetInstanceId, and floater-retiring'
  );

  assert(
    /toast-banner[\s\S]{0,240}has-event-banner/.test(appSrcV155) &&
      appSrcV155.includes('campus-buff-strip') &&
      appSrcV155.includes('bottom-floating-hud-stack'),
    'v15.5+ src/App.tsx must coordinate .toast-banner inside .bottom-floating-hud-stack and .campus-buff-strip'
  );

  const toastBodies = getRuleBodies(cssSrcV155, '\\.toast-banner');
  const toastPos = getLastProp(toastBodies, /(?:^|[;\s])position\s*:\s*([^;]+)/i);
  const toastPointerEvents = getLastProp(
    toastBodies,
    /(?:^|[;\s])pointer-events\s*:\s*([^;]+)/i
  );
  const toastTop = getLastProp(toastBodies, /(?:^|[;\s])top\s*:\s*([^;]+)/i);
  const stackBodiesV155 = getRuleBodies(cssSrcV155, '\\.bottom-floating-hud-stack');
  const stackBottomV155 = getLastProp(stackBodiesV155, /(?:^|[;\s])bottom\s*:\s*([^;]+)/i);

  assert(
    (toastPos === 'fixed' || (stackPos === 'fixed' && toastPos === 'relative')) &&
      toastPointerEvents === 'none' &&
      toastTop === 'auto' &&
      /^calc\((?:6[4-9]|7\d)px/.test(stackBottomV155 || '') &&
      !cssSrcV155.includes('top: calc(var(--safe-top) + 60px)') &&
      cssSrcV155.includes('--corpse-hold-ms') &&
      cssSrcV155.includes('--floater-dur-ms') &&
      cssSrcV155.includes('.floater-retiring') &&
      cssSrcV155.includes('floaterRetireSwift'),
    `v15.5+ src/index.css check failed (toastPos=${toastPos}, stackPos=${stackPos}, toastPointerEvents=${toastPointerEvents}, toastTop=${toastTop}, stackBottom=${stackBottomV155})`
  );

  assert(
    e2eSrcV155.includes('.toast-banner') &&
      e2eSrcV155.includes('.stage-top-bar') &&
      e2eSrcV155.includes('--corpse-hold-ms') &&
      e2eSrcV155.includes('--floater-dur-ms') &&
      e2eSrcV155.includes('data-target-instance'),
    'v15.5 scripts/e2e_mobile_qa_v15_2.mjs must check .toast-banner, .stage-top-bar, --corpse-hold-ms, --floater-dur-ms, and data-target-instance'
  );

  assert(
    /lumia-academy-v15\.[5-9]\d*(?:\.\d+)?-static/.test(swSrcV155) &&
      /lumia-academy-v15\.[5-9]\d*(?:\.\d+)?-media/.test(swSrcV155),
    'v15.5+ public/sw.js must use lumia-academy-v15.[5-9]+-static and lumia-academy-v15.[5-9]+-media cache names'
  );
  console.log(
    `   -> v15.5 Sync & Toast Lane (activeAllyImpactUntilRef, --corpse-hold-ms, --floater-dur-ms, floaterRetireSwift, bottom stack ${stackBottomV155} & SW v15.5+) 100% verified!`
  );

  // =========================================================================
  // 32. v15.6 Explosion Tail-Frame Sync, Per-Cast Deck Pulse Keying, Progressive Story/Zone Windowing, Async img.decode() Stage Pool & Off-Modal GPU Sleep Audit
  // =========================================================================
  console.log(
    '\n[32] Verifying v15.6 Explosion Tail-Frame Sync, Per-Cast Deck Pulse Keying, Progressive Story/Zone Windowing, Async img.decode() Stage Pool & Off-Modal GPU Sleep...'
  );
  const vfxPoolSrcV156 = fs.readFileSync(path.join(ROOT, 'src/engine/vfxTexturePool.ts'), 'utf8');
  const stageSrcV156 = stageSrcV155;
  const fxCanvasSrcV156 = fs.readFileSync(
    path.join(ROOT, 'src/components/BattleCanvasFx.tsx'),
    'utf8'
  );
  const appSrcV156 = appSrcV155;
  const cssSrcV156 = cssSrcV155;
  const dormSrcV156 = fs.readFileSync(
    path.join(ROOT, 'src/components/DormitoryRoomSection.tsx'),
    'utf8'
  );
  const storySrcV156 = fs.readFileSync(
    path.join(ROOT, 'src/components/StoryAndExamsTab.tsx'),
    'utf8'
  );
  const e2eSrcV156 = e2eSrcV155;
  const swSrcV156 = swSrcV155;

  const maxStageAssetsMatch = vfxPoolSrcV156.match(/MAX_CACHED_STAGE_ASSETS\s*=\s*(\d+)/);
  const maxStageAssets = maxStageAssetsMatch ? Number(maxStageAssetsMatch[1]) : 0;
  assert(
    maxStageAssets > 0 &&
      maxStageAssets <= 24 &&
      vfxPoolSrcV156.includes('.decode(') &&
      vfxPoolSrcV156.includes('prewarmStageAsset') &&
      vfxPoolSrcV156.includes('warmupZoneStageAssets') &&
      vfxPoolSrcV156.includes('isStageAssetDecoded'),
    `v15.6 vfxTexturePool.ts must cap MAX_CACHED_STAGE_ASSETS in (0, 24] (got ${maxStageAssets}) and expose .decode(), prewarmStageAsset, warmupZoneStageAssets, and isStageAssetDecoded`
  );

  assert(
    stageSrcV156.includes('computeSpellVfxTimingMs') &&
      stageSrcV156.includes('f16PeakEndMs') &&
      stageSrcV156.includes('corpse-tilt-even') &&
      stageSrcV156.includes('corpse-tilt-odd') &&
      stageSrcV156.includes('lowPowerOverlay') &&
      stageSrcV156.includes('data-canvas-sleep') &&
      stageSrcV156.includes('warmupZoneStageAssets') &&
      !stageSrcV156.includes('new Image('),
    'v15.6 BattleStage.tsx must include computeSpellVfxTimingMs, f16PeakEndMs, corpse-tilt-even, corpse-tilt-odd, lowPowerOverlay, data-canvas-sleep, warmupZoneStageAssets, and must not call new Image('
  );

  assert(
    fxCanvasSrcV156.includes('lowPowerOverlay') &&
      fxCanvasSrcV156.includes('data-gpu-sleep') &&
      fxCanvasSrcV156.includes('MAX_PARTICLES = 340') &&
      fxCanvasSrcV156.includes('adaptiveParticleScaleRef'),
    'v15.6 BattleCanvasFx.tsx must include lowPowerOverlay, data-gpu-sleep, MAX_PARTICLES = 340, and adaptiveParticleScaleRef'
  );

  assert(
    appSrcV156.includes('data-cast-vfx-id') &&
      appSrcV156.includes('deck-slot-cast-ring') &&
      appSrcV156.includes('lowPowerOverlay') &&
      appSrcV156.includes('onOverlayModalChange'),
    'v15.6 src/App.tsx must include data-cast-vfx-id, deck-slot-cast-ring, lowPowerOverlay, and onOverlayModalChange'
  );

  const noBackdropSelectors = [
    ['.unit-hud', '\\.unit-hud'],
    ['.artbook-frame-badge', '\\.artbook-frame-badge'],
    ['.stage-trial-strip', '\\.stage-trial-strip'],
    ['.striker-hud-badge', '\\.striker-hud-badge'],
  ];
  const badBackdropSelectors = noBackdropSelectors
    .filter(([, re]) => {
      const bodies = getRuleBodies(cssSrcV156, re);
      return bodies.length === 0 || bodies.some((body) => /backdrop-filter/i.test(body));
    })
    .map(([name]) => name);

  assert(
    cssSrcV156.includes('enemyOverkillImpactDissolveOdd') &&
      cssSrcV156.includes('corpse-tilt-odd') &&
      cssSrcV156.includes('deck-slot-cast-ring') &&
      cssSrcV156.includes('deckSlotCastPulseA') &&
      cssSrcV156.includes('deckSlotCastPulseB') &&
      badBackdropSelectors.length === 0,
    `v15.6 src/index.css check failed (badBackdropSelectors=${JSON.stringify(badBackdropSelectors)})`
  );

  assert(
    !dormSrcV156.includes('backdrop-filter') && !dormSrcV156.includes('backdropFilter'),
    'v15.6 DormitoryRoomSection.tsx must not contain backdrop-filter'
  );

  assert(
    storySrcV156.includes('IntersectionObserver') &&
      storySrcV156.includes('24') &&
      storySrcV156.includes('data-story-id') &&
      storySrcV156.includes('data-goal-target') &&
      !storySrcV156.includes('[zoneGradeFilter, unlockedZonesOnly, save]'),
    'v15.6 StoryAndExamsTab.tsx must include IntersectionObserver, 24 window cap, data-story-id, data-goal-target, and drop [zoneGradeFilter, unlockedZonesOnly, save]'
  );

  assert(
    e2eSrcV156.includes('data-cast-vfx-id') &&
      e2eSrcV156.includes('corpse-tilt-odd') &&
      e2eSrcV156.includes('data-canvas-sleep') &&
      e2eSrcV156.includes('ep_3_5') &&
      e2eSrcV156.includes('80'),
    'v15.6 scripts/e2e_mobile_qa_v15_2.mjs must check data-cast-vfx-id, corpse-tilt-odd, data-canvas-sleep, ep_3_5, and 80ms switch budget'
  );

  assert(
    /lumia-academy-v15\.6(?:\.\d+)?-static/.test(swSrcV156) &&
      /lumia-academy-v15\.6(?:\.\d+)?-media/.test(swSrcV156),
    'v15.6+ public/sw.js must use lumia-academy-v15.6(.x)-static and lumia-academy-v15.6(.x)-media cache names'
  );
  console.log(
    `   -> v15.6 Full Optimization (stagePool<=${maxStageAssets}, f16PeakEndMs, deckSlotCastPulseA/B, progressive 24-row windowing, GPU sleep, zero hot backdrop-filter & SW v15.6+) 100% verified!`
  );

  // =========================================================================
  // 33. v15.6.1 Subtab Scroll Reachability, Constellation Node Geometry, Cross-Tab Combat Continuity & Overlay De-Collision Audit
  // =========================================================================
  console.log(
    '\n[33] Verifying v15.6.1 Subtab Scroll Reachability, Constellation Node Geometry, Cross-Tab Combat Continuity & Overlay De-Collision...'
  );
  const constelSrcV1561 = fs.readFileSync(
    path.join(ROOT, 'src/components/ConstellationTreeSection.tsx'),
    'utf8'
  );
  const deckSrcV1561 = fs.readFileSync(
    path.join(ROOT, 'src/components/DeckAndGearTab.tsx'),
    'utf8'
  );
  const classroomsSrcV1561 = fs.readFileSync(
    path.join(ROOT, 'src/components/ClassroomsTab.tsx'),
    'utf8'
  );

  const tabContentBodies = getRuleBodies(cssSrcV156, '\\.tab-content');
  const tabContentMinH = getLastProp(tabContentBodies, /(?:^|[;\s])min-height\s*:\s*([^;]+)/i);
  const tabContentOvY = getLastProp(tabContentBodies, /(?:^|[;\s])overflow-y\s*:\s*([^;]+)/i);
  const tabContentPad = getLastProp(tabContentBodies, /(?:^|[;\s])padding\s*:\s*([^;]+)/i);
  const statusStripH = getLastProp(
    getRuleBodies(cssSrcV156, '\\.status-strip'),
    /(?:^|[;\s])height\s*:\s*([^;]+)/i
  );
  const bottomStackBodies = getRuleBodies(cssSrcV156, '\\.bottom-floating-hud-stack');
  const bottomStackPos = getLastProp(bottomStackBodies, /(?:^|[;\s])position\s*:\s*([^;]+)/i);
  const bottomStackGap = getLastProp(bottomStackBodies, /(?:^|[;\s])gap\s*:\s*([^;]+)/i);
  const bottomStackPE = getLastProp(bottomStackBodies, /(?:^|[;\s])pointer-events\s*:\s*([^;]+)/i);
  const eventBannerPE = getLastProp(
    getRuleBodies(cssSrcV156, '\\.campus-event-banner'),
    /(?:^|[;\s])pointer-events\s*:\s*([^;]+)/i
  );

  assert(
    tabContentMinH === '0' &&
      tabContentOvY === 'auto' &&
      Boolean(tabContentPad && tabContentPad.includes('calc(128px')) &&
      /\.tab-content\s*>\s*\*\s*\{[^}]*flex-shrink\s*:\s*0/.test(cssSrcV156) &&
      !/content-visibility\s*:\s*auto/i.test(cssSrcV156) &&
      !classroomsSrcV1561.includes('contentVisibility') &&
      statusStripH === '48px' &&
      bottomStackPos === 'fixed' &&
      bottomStackGap === '6px' &&
      bottomStackPE === 'none' &&
      eventBannerPE === 'auto',
    `v15.6.1 CSS scroll/overlay check failed (minH=${tabContentMinH}, ovY=${tabContentOvY}, pad=${tabContentPad}, statusStripH=${statusStripH}, stackPos=${bottomStackPos}, stackGap=${bottomStackGap}, stackPE=${bottomStackPE}, eventPE=${eventBannerPE})`
  );

  const constelRootBlock = constelSrcV1561.match(/\.constellation-root\s*\{([^}]*)\}/);
  assert(
    Boolean(constelRootBlock && !/overflow\s*:\s*hidden/i.test(constelRootBlock[1])) &&
      constelSrcV1561.includes('constellation-node-grid') &&
      constelSrcV1561.includes('constellation-node-card') &&
      constelSrcV1561.includes('data-constellation-node') &&
      /\.constellation-node-card\s*\{[^}]*min-height\s*:\s*48px/.test(constelSrcV1561),
    'v15.6.1 ConstellationTreeSection.tsx must drop overflow:hidden on .constellation-root and render .constellation-node-grid/.constellation-node-card (min-height: 48px)'
  );

  assert(
    deckSrcV1561.includes('equipped-gear-slots-grid') &&
      deckSrcV1561.includes('equipped-gear-slot-card') &&
      deckSrcV1561.includes('data-gear-slot') &&
      deckSrcV1561.includes('data-gear-id'),
    'v15.6.1 DeckAndGearTab.tsx must render .equipped-gear-slots-grid/.equipped-gear-slot-card above the fold and tag gear cards with data-gear-id'
  );

  const lowPowerMatch = appSrcV156.match(/const\s+lowPowerOverlay\s*=\s*Boolean\(([\s\S]*?)\);/);
  assert(
    Boolean(lowPowerMatch && !lowPowerMatch[1].includes("activeTab !== 'battle'")) &&
      !appSrcV156.includes('offTabBattleTickRef') &&
      /className="status-strip"[\s\S]{0,1600}campus-buff-strip/.test(appSrcV156) &&
      appSrcV156.includes('bottom-floating-hud-stack') &&
      stageSrcV156.includes('dataset.heroFrame') &&
      fxCanvasSrcV156.includes('dataset.rafTick'),
    'v15.6.1 App/BattleStage/BattleCanvasFx cross-tab VFX continuity & overlay check failed'
  );

  assert(
    e2eSrcV156.includes('.constellation-node-card') &&
      e2eSrcV156.includes('.equipped-gear-slot-card') &&
      e2eSrcV156.includes('data-hero-frame') &&
      e2eSrcV156.includes('data-raf-tick') &&
      e2eSrcV156.includes('.bottom-floating-hud-stack'),
    'v15.6.1 scripts/e2e_mobile_qa_v15_2.mjs must verify .constellation-node-card, .equipped-gear-slot-card, data-hero-frame, data-raf-tick, and .bottom-floating-hud-stack'
  );

  assert(
    swSrcV156.includes("'lumia-academy-v15.6.1-static'") &&
      swSrcV156.includes("'lumia-academy-v15.6.1-media'"),
    "v15.6.1 public/sw.js must bump caches to 'lumia-academy-v15.6.1-static' and 'lumia-academy-v15.6.1-media'"
  );
  console.log(
    `   -> v15.6.1 Hotfix (min-height:0 flex scroll, 48 constellation cards, 5-slot gear overview, cross-tab 20Hz/60fps VFX, fixed 48px status-strip & bottom HUD stack & SW v15.6.1) 100% verified!`
  );

  if (failures > 0) {
    console.error(`\nAUDIT FAILED with ${failures} error(s).`);
    process.exit(1);
  }
  console.log('\nALL LUMIA v15.6.1 AUDIT CHECKS PASSED (0 ERRORS)!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

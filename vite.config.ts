import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Automatically injects built JS/CSS entry bundles and core boot artwork into dist/sw.js
 * so first-boot airplane-mode PWA offline startup works without any external Workbox plugin.
 */
function lumiaSwPrecachePlugin(): Plugin {
  return {
    name: 'lumia-sw-precache',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const swPath = path.join(distDir, 'sw.js');
      const assetsDir = path.join(distDir, 'assets');
      if (!fs.existsSync(swPath)) return;

      const precache: string[] = [];
      if (fs.existsSync(assetsDir)) {
        for (const entry of fs.readdirSync(assetsDir)) {
          if (entry.endsWith('.js') || entry.endsWith('.css') || entry.endsWith('.woff2')) {
            precache.push(`./assets/${entry}`);
          }
        }
      }

      // Add core first-screen icons & backgrounds if present
      const bootAssets = [
        './assets/icons/items/mat_gold.webp',
        './assets/backgrounds/bg_hill_trail.webp',
        './assets/backgrounds/bg_courtyard.webp',
        './assets/teachers/teacher_homeroom.webp',
      ];
      for (const rel of bootAssets) {
        if (fs.existsSync(path.join(distDir, rel.replace(/^\.\//, '')))) {
          precache.push(rel);
        }
      }

      const swRaw = fs.readFileSync(swPath, 'utf8');
      const injected = precache.map((u) => JSON.stringify(u)).join(', ');
      const updated = swRaw.replace('/*__LUMIA_PRECACHE_URLS__*/', injected ? `, ${injected}` : '');
      fs.writeFileSync(swPath, updated, 'utf8');
    },
  };
}

const CAMPUS_LIFE_DATA = [
  '/src/data/campusEvents',
  '/src/data/expeditions',
  '/src/data/trophies',
];

const WORLD_CODEX_DATA = [
  '/src/data/elements',
  '/src/data/monsters',
  '/src/data/monsterCards',
  '/src/data/constellationTree',
  '/src/data/gear',
  '/src/data/spells',
  '/src/data/pets',
  '/src/data/teachers',
  '/src/data/classmates',
  '/src/data/relics',
  '/src/data/bossRush',
  '/src/data/passives',
  '/src/data/engravings',
  '/src/data/furnace',
  '/src/data/titles',
];

const CORE_ENGINE_MODULES = [
  '/src/engine/pacing',
  '/src/engine/assets',
  '/src/engine/progression',
  '/src/engine/storage',
  '/src/engine/saveVault',
  '/src/engine/combat',
  '/src/engine/bossSignatureSpecs',
  '/src/engine/vfxTexturePool',
  '/src/engine/bossVfxLoader',
  '/src/data/quests',
];

const BATTLE_STAGE_VFX = [
  '/src/components/BattleCanvasFx',
  '/src/components/BattleStage',
];

function matchesAnyModule(id: string, targets: readonly string[]): boolean {
  return targets.some((target) => id.includes(`${target}.`) || id.endsWith(target));
}

// Use relative base so assets work identically on GitHub Pages (/lumia-magic-academy/) and localhost.
export default defineConfig({
  base: './',
  plugins: [react(), lumiaSwPrecachePlugin()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor',
              priority: 50,
              test: (id) => id.replace(/\\/g, '/').includes('node_modules'),
            },
            {
              name: 'stories-data',
              priority: 40,
              test: (id) => id.replace(/\\/g, '/').includes('/src/data/stories'),
            },
            {
              name: 'campus-life-data',
              priority: 35,
              test: (id) => matchesAnyModule(id.replace(/\\/g, '/'), CAMPUS_LIFE_DATA),
            },
            {
              name: 'world-codex-data',
              priority: 30,
              test: (id) => matchesAnyModule(id.replace(/\\/g, '/'), WORLD_CODEX_DATA),
            },
            {
              name: 'audio-engine',
              priority: 25,
              test: (id) => id.replace(/\\/g, '/').includes('/src/engine/sound'),
            },
            {
              name: 'core-engine',
              priority: 20,
              test: (id) => matchesAnyModule(id.replace(/\\/g, '/'), CORE_ENGINE_MODULES),
            },
            {
              name: 'boss-vfx',
              priority: 19,
              test: (id) => id.replace(/\\/g, '/').includes('/src/engine/bossVfxChoreography'),
            },
            {
              name: 'battle-stage-vfx',
              priority: 15,
              test: (id) => matchesAnyModule(id.replace(/\\/g, '/'), BATTLE_STAGE_VFX),
            },
          ],
        },
      },
    },
  },
});

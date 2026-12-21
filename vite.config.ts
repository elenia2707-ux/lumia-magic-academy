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
        './assets/teachers/teacher_homeroom_lina.webp',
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

// Use relative base so assets work identically on GitHub Pages (/lumia-magic-academy/) and localhost.
export default defineConfig({
  base: './',
  plugins: [react(), lumiaSwPrecachePlugin()],
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) return 'vendor';
          if (id.includes('/src/data/stories')) return 'stories-data';
          return undefined;
        },
      },
    },
  },
});

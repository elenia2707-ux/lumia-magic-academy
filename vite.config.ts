import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use relative base so assets work identically on GitHub Pages (/lumia-magic-academy/) and localhost.
export default defineConfig({
  base: './',
  plugins: [react()],
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The built site is served by GitHub Pages from /portfolio/04-ledgerly/,
// so it goes one folder up, next to this app/ source folder.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: '..',
    emptyOutDir: false,
    assetsDir: 'assets',
  },
});

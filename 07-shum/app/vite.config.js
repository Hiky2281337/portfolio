import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

// The built site lands one folder up (07-shum/), which GitHub Pages serves at
// /portfolio/07-shum/. Relative base keeps every asset path working there and locally.
export default defineConfig({
  plugins: [svelte()],
  base: './',
  build: {
    outDir: '..',
    emptyOutDir: false,
    assetsDir: 'build',
    target: 'es2022',
  },
})

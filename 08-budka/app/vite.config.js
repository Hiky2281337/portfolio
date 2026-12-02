import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

// The built site lands one folder up (08-budka/), next to this app folder,
// so GitHub Pages serves it as a plain static page.
export default defineConfig({
  // Media paths in templates stay as written; the files live in public/media.
  plugins: [vue({ template: { transformAssetUrls: false } })],
  base: './',
  build: { outDir: '..', emptyOutDir: false, assetsDir: 'build', target: 'es2022' },
});

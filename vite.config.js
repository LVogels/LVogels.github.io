import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// base './' lets the site run from any folder on the host.
// Fonts are small enough to be inlined, so nothing loads from third parties.
export default defineConfig(({ isSsrBuild }) => ({
  base: './',
  plugins: [vue()],
  build: { assetsInlineLimit: 80000, chunkSizeWarningLimit: 900, copyPublicDir: !isSsrBuild }
}))

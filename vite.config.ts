import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [react()],
  css: {
    preprocessorOptions: {
      // permet `@use 'tokens' as *;` / `@use 'mixins' as *;` dans tous les modules
      scss: { loadPaths: [fileURLToPath(new URL('./src/styles', import.meta.url))] },
    },
  },
})

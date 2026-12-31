import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  build: {
    emptyOutDir: false,
    manifest: 'manifest.json',
    rollupOptions: { input: 'src/main.js', preserveEntrySignatures: 'strict' },
    chunkSizeWarningLimit: 800,
  },
})

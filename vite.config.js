import {defineConfig} from 'vite'
export default defineConfig({
  build: {
    emptyOutDir:false,
    manifest:"release.json",
    rollupOptions:{input:"src/main.js", preserveEntrySignatures:'strict'},
    chunkSizeWarningLimit:800
  }
})

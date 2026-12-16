import {defineConfig} from 'vite'
export default defineConfig({
  base:'./',build:{outDir:'town-dist',assetsInlineLimit:200000,
    rollupOptions:{input:'town.html',output:{inlineDynamicImports:true}}}
})

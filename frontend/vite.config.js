import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Vercel serves the SPA at the site root; Docker/Laravel serves it under /spa/
const isVercel = process.env.VERCEL === '1'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: isVercel ? '/' : '/spa/',
  build: {
    outDir: isVercel ? 'dist' : '../backend/public/spa',
    emptyOutDir: true,
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { offline } from './build/offline.js'

export default defineConfig({
  plugins: [react(), offline()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})

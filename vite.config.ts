import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { imageSizes } from './vite/imageSizes.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), imageSizes()],
})

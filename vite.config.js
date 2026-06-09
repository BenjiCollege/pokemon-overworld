import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' so the production build works from a subpath (GitHub Pages)
// or a domain root without changes.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 5273, strictPort: true },
})

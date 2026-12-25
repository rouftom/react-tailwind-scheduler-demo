import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // GitHub Pages serves the project site under /react-tailwind-scheduler-demo/.
  base: '/react-tailwind-scheduler-demo/',
  plugins: [react(), tailwindcss()],
  resolve: {
    // One copy of React: the scheduler is a peer of the app, not a bundled one.
    dedupe: ['react', 'react-dom']
  },
  server: {
    port: 3002
  }
})

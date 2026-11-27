// Vite configuration: React (JSX + Fast Refresh) and Tailwind CSS v4.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Tailwind v4 runs as a Vite plugin, so no postcss/tailwind.config files are needed.
  plugins: [react(), tailwindcss()],
})

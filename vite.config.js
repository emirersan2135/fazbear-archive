// Vite configuration: React (JSX + Fast Refresh) and Tailwind CSS v4.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The FNaF API sends no CORS headers, so the browser refuses to let our
// JavaScript read its responses. Instead the app calls /fnaf-api/... on its own
// origin and the dev server forwards the request to the API (server-to-server,
// where CORS does not apply). On Vercel, vercel.json does the same job.
const fnafApiProxy = {
  '/fnaf-api': {
    target: 'https://fnaf-api.gsarvente.workers.dev',
    changeOrigin: true, // send the API's own Host header, not localhost
    rewrite: (path) => path.replace(/^\/fnaf-api/, ''),
  },
}

export default defineConfig({
  // Tailwind v4 runs as a Vite plugin, so no postcss/tailwind.config files are needed.
  plugins: [react(), tailwindcss()],
  // Same proxy for `npm run dev` and `npm run preview`.
  server: { proxy: fnafApiProxy },
  preview: { proxy: fnafApiProxy },
})

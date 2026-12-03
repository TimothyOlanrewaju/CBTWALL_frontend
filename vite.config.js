import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // The CBTWall backend uses JWT (Authorization: Bearer). Proxying /api through
  // the dev server keeps the frontend and API on one origin, so no CORS setup
  // is needed in development.
  const backend = env.VITE_BACKEND_ORIGIN || 'http://127.0.0.1:8000'

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': { target: backend },
      },
    },
  }
})

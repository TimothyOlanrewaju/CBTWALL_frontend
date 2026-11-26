import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // The Django backend uses session authentication (IsAdminUser). Proxying the
  // API and Django admin through the dev server keeps them on one origin, so the
  // session and CSRF cookies set when signing in at /admin/login/ are sent with API calls.
  // Only Django's auth pages are proxied: /admin/examinations etc. are SPA routes.
  const backend = env.VITE_BACKEND_ORIGIN || 'http://127.0.0.1:8000'

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': { target: backend },
        '^/admin/(login|logout|jsi18n)/': { target: backend },
        '/static': { target: backend },
      },
    },
  }
})

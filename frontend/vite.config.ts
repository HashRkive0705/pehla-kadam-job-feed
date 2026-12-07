import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const base = (env.VITE_API_BASE_URL ?? '/api').replace(/\/+$/, '')
  const proxy = base.startsWith('/') && !base.startsWith('//')
    ? {
        [base]: {
          target: env.API_PROXY_TARGET || 'http://127.0.0.1:8000',
          rewrite: (path: string) => path.slice(base.length),
        },
      }
    : undefined

  return {
    plugins: [react(), tailwindcss()],
    server: { host: '127.0.0.1', port: 5173, strictPort: true, proxy },
    preview: { host: '127.0.0.1', port: 4173, strictPort: true, proxy },
  }
})

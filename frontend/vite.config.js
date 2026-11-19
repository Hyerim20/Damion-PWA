import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  server: {
    host: 'localhost',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': { target: 'http://localhost:8080', changeOrigin: true },
      '/ws': { target: 'ws://localhost:8080', ws: true, changeOrigin: true },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // /admin 은 서비스 워커 캐시를 거치지 않고 항상 서버(Nginx 추가 비밀번호)를 거치게 한다.
      workbox: {
        navigateFallbackDenylist: [/^\/api(?:\/|$)/, /^\/ws(?:\/|$)/, /^\/admin(?:\/|$)/],
      },
      includeAssets: ['logo.png', 'pwa-192.png', 'pwa-512.png'],
      manifest: {
        id: '/damoim/',
        name: '다모임',
        short_name: '다모임',
        description: '서울과학기술대학교 학생 통합 서비스 플랫폼',
        theme_color: '#031c43',
        background_color: '#f5f7fb',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
})

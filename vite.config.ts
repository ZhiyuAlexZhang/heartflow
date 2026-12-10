import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'
import pkg from './package.json'

// base './' + hash routing: the same build runs from GitHub Pages (/heartflow/), a custom domain,
// Cloudflare Pages, or a folder on a laptop, with no rewrites.
export default defineConfig({
  base: './',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  server: { port: 5173 },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // A new version waits until every tab is closed, so a deploy never swaps the app mid-class.
      registerType: 'prompt',
      includeAssets: ['icons/*.png', 'icons/*.svg'],
      manifest: {
        name: 'HeartFlow for Teachers',
        short_name: 'HeartFlow',
        description: '心乐律动教师版：上课用的音乐和律动。',
        lang: 'zh-CN',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        background_color: '#FFFFFF',
        theme_color: '#1899EE',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // The app shell and Xing's pictures are installed up front. Audio is not: see src/lib/offline.ts.
        globPatterns: ['**/*.{js,css,html,woff2,svg,png,jpg,webmanifest}'],
        globIgnores: ['**/audio/**'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        runtimeCaching: [{
          urlPattern: ({ url }) => url.pathname.includes('/audio/'),
          handler: 'CacheFirst',
          options: {
            cacheName: 'hf-audio-v1',
            rangeRequests: true, // <audio> asks for byte ranges; serve them from the stored file
            cacheableResponse: { statuses: [200] },
            matchOptions: { ignoreSearch: true },
          },
        }],
      },
    }),
  ],
})

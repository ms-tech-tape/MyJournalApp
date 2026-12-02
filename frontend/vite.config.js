
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),

    VitePWA({
      registerType: 'prompt',

      includeAssets: [
        'favicon.svg',
      ],

      manifest: {
        name: 'My Journal',
        short_name: 'My Journal',
        description: 'Your personal space to write, reflect, and remember.',
        theme_color: '#123C3A',
        background_color: '#FFF5E6',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',

        icons: [
          {
            src: '/my-journal-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/my-journal-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },

      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        navigateFallback: 'index.html',
      },
    }),
  ],
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      // Ensure the service worker precaches everything properly
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff2}'],
      },
      includeAssets: ['icon-192.png', 'icon-512.png', 'icon-192.svg', 'icon-512.svg'],
      manifest: {
        name: 'Golazo – Goal & Habit Tracker',
        short_name: 'Golazo',
        description: 'Set goals, build habits, and celebrate wins every day.',
        theme_color: '#14b8a6',
        background_color: '#11211f',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        categories: ['productivity', 'lifestyle'],
        icons: [
          // PNG icons (preferred — put your image in public/ as icon-192.png / icon-512.png)
          { src: 'icon-192.png',  sizes: '192x192',  type: 'image/png', purpose: 'any maskable' },
          { src: 'icon-512.png',  sizes: '512x512',  type: 'image/png', purpose: 'any maskable' },
          // SVG fallback
          { src: 'icon-192.svg',  sizes: '192x192',  type: 'image/svg+xml', purpose: 'any' },
          { src: 'icon-512.svg',  sizes: '512x512',  type: 'image/svg+xml', purpose: 'any' },
        ],
      },
    }),
  ],
})
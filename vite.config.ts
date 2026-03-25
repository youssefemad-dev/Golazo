import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      // Enable dev testing of SW in dev mode
      devOptions: {
        enabled: true,
        suppressWarnings: true,
        navigateFallback: "index.html",
        type: "module",
      },
      // Comprehensive asset caching strategy
      workbox: {
        // Precache all essential assets
        globPatterns: [
          "**/*.{js,css,html,ico,png,svg,webp,woff,woff2,ttf,eot}",
        ],
        // Don't precache source maps or other non-essentials
        globIgnores: ["**/*.map", "**/node_modules/**/*"],
        // Aggressive caching for images, fonts
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-cache",
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
              },
            },
          },
          {
            urlPattern: /^https:\/\/js\.puter\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "puter-cache",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
              },
            },
          },
        ],
      },
      includeAssets: [
        "icon-192.png",
        "icon-512.png",
        "icon-180.png", // iOS home screen

      ],
      manifest: {
        name: "Golazo – Goal & Habit Tracker",
        short_name: "Golazo",
        description: "Set goals, build habits, and celebrate wins every day.",
        theme_color: "#14b8a6",
        background_color: "#ffffff",
        display: "standalone",
        orientation: "portrait-primary",
        scope: "/",
        start_url: "/",
        categories: ["productivity", "lifestyle"],
        // Core icons for all platforms
        icons: [
          // Primary PNG icons — REQUIRED for PWA to work properly
          // 192x192: Android home screen, Chrome install prompt
          {
            src: "icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any maskable",
          },
          // 512x512: Splash screens, high-res devices
          {
            src: "icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
          // 180x180: iOS home screen (Apple standard)
          {
            src: "icon-180.png",
            sizes: "180x180",
            type: "image/png",
            purpose: "any",
          },

        ],

      },
    }),
  ],
});

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import legacy from '@vitejs/plugin-legacy'

// https://vite.dev/config/
export default defineConfig({

  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',

      includeAssets: [
        'favicon.ico',
        'rasarahasa-logo.png',
        '.well-known/assetlinks.json'
      ],

      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,webp,json}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024
      },

      manifest: {
        name: "SDS Rasa Rahasa",
        short_name: "Rasa Rahasa",
        start_url: "/",
        display: "standalone",
        background_color: "#ffffff",
        theme_color: "#ff6347",
        icons: [
          {
            src: "/rasarahasa-logo.png",
            sizes: "192x192",
            type: "image/png"
          },
          {
            src: "/rasarahasa-logo.png",
            sizes: "512x512",
            type: "image/png"
          }
        ]
      }
    })

    ,
    legacy({
      targets: [
        'defaults',         // reasonable modern defaults
        'ie >= 11',         // optional IE11 support
        'android >= 5',     // for old WebViews
        'ios >= 10',        // for old Safari
      ],
      additionalLegacyPolyfills: [
        'regenerator-runtime/runtime', // needed for async/await
      ],
      modernPolyfills: true, // adds core-js automatically
    }),

  ],

  server: {
    host: true,
    port: 5173,
    allowedHosts: ['.ngrok-free.app'],
  },
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  assetsInclude: ['**/*.svg'],
  build: {
    target: 'es2018',
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) return 'vendor';
        },
      },
    },
  },

})

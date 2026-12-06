/**
 * @file vite.config.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Build configuration: Preact, the offline service worker and the app manifest.
 */

import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages serves the app under /<repository name>/.
const BASE_PATH = process.env.BASE_PATH || '/Bellezza/';

export default defineConfig({
  // The Firebase SDK alone is about 650 KB, loaded only when the cloud is configured.
  build: { chunkSizeWarningLimit: 800 },
  base: BASE_PATH,
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,png,svg}'],
        navigateFallback: 'index.html'
      },
      manifest: {
        name: 'Bellezza',
        short_name: 'Bellezza',
        description: 'Estoque e vendas da Bellezza Semi Joias',
        lang: 'pt-BR',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0B0B0B',
        theme_color: '#0B0B0B',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      }
    })
  ]
});

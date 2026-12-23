import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['emblem.svg'],
      manifest: {
        name: 'GHATSLOT 2027 - Godavari Pushkaralu',
        short_name: 'GHATSLOT',
        description: 'Smart pilgrim slot booking and QR pass management for Godavari Pushkaralu',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#F0F8FF',
        theme_color: '#0F2942',
        icons: [
          {
            src: '/emblem.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any'
          },
          {
            src: '/emblem.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        navigateFallback: '/index.html',
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff,woff2}']
      }
    })
  ]
});

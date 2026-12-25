import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite 6 + @vitejs/plugin-react 4 is the compatible, documented pairing.
// Vitest shares this config so component tests resolve the same aliases/plugins.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const path = id.replace(/\\/g, '/');
          if (!path.includes('/node_modules/')) return undefined;
          if (/\/node_modules\/(react|react-dom|react-router|react-router-dom|react-redux|@reduxjs\/toolkit|redux|immer|reselect|react-is|scheduler|history|@remix-run\/router)\//.test(path)) return 'react-vendor';
          if (/\/node_modules\/(framer-motion|motion-dom|motion-utils)\//.test(path)) return 'motion';
          if (/\/node_modules\/(recharts|victory-vendor|d3-[^/]+)\//.test(path)) return 'charts';
          if (path.includes('/node_modules/lucide-react/')) return 'icons';
          if (/\/node_modules\/(socket\.io-client|engine\.io-client|socket\.io-parser|engine\.io-parser|ws)\//.test(path)) return 'socket';
          if (path.includes('/node_modules/axios/')) return 'http';
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.js'],
    css: true,
  },
});

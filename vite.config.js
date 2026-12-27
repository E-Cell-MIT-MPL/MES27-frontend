
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

const root = import.meta.dirname;

export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: { '@': resolve(root, 'src') },
  },

  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: false,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },

  build: {
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        footer: resolve(root, 'footer.html'),
        speakers: resolve(root, 'speaker-demo.html'),
        sponsors: resolve(root, 'sponsor-demo.html'),
        agenda: resolve(root, 'agenda-demo.html'),
        'agenda-static': resolve(root, 'agenda.html'),
      },
    },
  },
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

const root = import.meta.dirname;

export default defineConfig({
  plugins: [react()],
  resolve: {
    // the opening film was written for the Next.js site and imports with "@/…"
    alias: { '@': resolve(root, 'src') },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),          // full NIRMAN site
        footer: resolve(root, 'footer.html'),       // section previews
        speakers: resolve(root, 'speaker-demo.html'),
        sponsors: resolve(root, 'sponsor-demo.html'),
        agenda: resolve(root, 'agenda-demo.html'),
        'agenda-static': resolve(root, 'agenda.html'),
      },
    },
  },
});

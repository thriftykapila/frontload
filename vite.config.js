import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Don't ship source maps to production. Vite omits them by default, but we
    // set it explicitly so a stray `.map` never leaks original filenames and
    // unminified source into the Sources panel. (In `vite dev` / StackBlitz the
    // source is always visible — that's the dev server, not the built output.)
    sourcemap: false,
    // esbuild minify is on by default for builds; stated here for intent. This
    // mangles/strips the shipped code — friction against casual copy-paste, not
    // true protection (see SECURITY.md).
    minify: 'esbuild',
    // Split the React runtime into its own long-lived chunk so app updates don't
    // bust the vendor cache, and the initial parse is split into cacheable pieces.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-dom')) return 'react-dom';
            if (id.includes('react') || id.includes('scheduler')) return 'react';
            return 'vendor';
          }
        },
      },
    },
    chunkSizeWarningLimit: 900,
  },
});

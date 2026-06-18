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
    // Terser (over the default esbuild) for stronger casual-copy friction: it
    // mangles top-level names too, runs multiple compress passes, and strips
    // console/debugger calls from the shipped bundle. This is a speed bump, not
    // protection — the code still runs on the client and prerendered page text
    // stays readable HTML by design (SEO). See SECURITY.md.
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        passes: 2,
      },
      mangle: {
        toplevel: true,
      },
      format: {
        comments: false,
      },
    },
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
    // Skip Vite's gzip-size reporting: it re-compresses every chunk just to
    // print a console table, which slows the build. Our own performance budget
    // (scripts/check-bundle-size.mjs) gzips the output independently, so we lose
    // nothing by turning this off.
    reportCompressedSize: false,
  },
});

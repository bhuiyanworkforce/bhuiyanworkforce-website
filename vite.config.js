import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// The page list now lives in src/routes.js (used by scripts/generate-pages.mjs).
// Vendor chunking only applies to the browser build, not the --ssr build.
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  // Browser build: the 436 kB guide text is not part of the main bundle; it is fetched on demand
  // (see ensureGuides in src/data/countryGuides.jsx). The server build keeps the real data.
  resolve: isSsrBuild ? {} : {
    alias: [{ find: /^\.\/guidesSource\.js$/, replacement: fileURLToPath(new URL('./src/data/guidesStub.js', import.meta.url)) }],
  },
  build: {
    outDir: 'dist',
    rollupOptions: isSsrBuild
      ? {}
      : {
          output: {
            // Function form on purpose. With the object form, `prop-types` (used by the app AND by
            // react-simple-maps) was placed in the map chunk, so the entry bundle imported the map
            // chunk and every page downloaded and ran it. Shared helpers must live in `vendor`.
            // Everything else under node_modules that only the map uses falls into the `map` chunk.
            manualChunks(id) {
              if (!id.includes('node_modules')) return undefined;
              if (/[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom|@remix-run|scheduler|prop-types|react-is|object-assign)[\\/]/.test(id)) {
                return 'vendor';
              }
              if (/[\\/]node_modules[\\/](react-simple-maps|d3-[^\\/]+|topojson-client|topojson-[^\\/]+|internmap)[\\/]/.test(id)) {
                return 'map';
              }
              return undefined;
            },
          },
        },
  },
}));

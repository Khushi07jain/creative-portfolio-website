import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig(({ mode }) => {
  const isAnalyze = process.env.ANALYZE === 'true';

  return {
    plugins: [
      react(),

      ...(isAnalyze
        ? [
            visualizer({
              open: true,
              filename: 'stats.html',
              gzipSize: true,
              brotliSize: true,
              template: 'treemap',
            }),
          ]
        : []),
    ],

    build: {
      outDir: 'dist',
      emptyOutDir: true,
      minify: 'esbuild',
      cssMinify: 'esbuild',
      sourcemap: false,

      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) {
              return;
            }

            if (
              id.includes('framer-motion') ||
              id.includes('motion-dom') ||
              id.includes('motion-utils')
            ) {
              return 'framer-motion';
            }

            if (
              id.includes('react-router') ||
              id.includes('@remix-run')
            ) {
              return 'react-router';
            }

            if (
              id.includes('react-dom') ||
              id.includes('/node_modules/react/')
            ) {
              return 'react-vendor';
            }
          },
        },
      },
    },

    server: {
      proxy: {
        '/api': 'http://localhost:5000',
      },
    },
  };
});
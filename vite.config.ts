import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Recharts (+ its d3 deps) is ~510 kB minified on its own and can't be split further;
    // it is loaded lazily only by pages that render charts.
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      output: {
        // Split vendors into long-term cacheable chunks. Charts stay lazy:
        // only pages that render a chart pull in the "charts" chunk.
        codeSplitting: {
          groups: [
            {
              name: 'charts',
              priority: 20,
              test: /node_modules[\\/](recharts|d3-[^\\/]+|victory-vendor|internmap|es-toolkit|@reduxjs|redux|react-redux|immer|reselect|decimal\.js-light|eventemitter3|tiny-invariant|use-sync-external-store)[\\/]/,
            },
            {
              name: 'react-vendor',
              priority: 10,
              test: /node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|cookie|set-cookie-parser)[\\/]/,
            },
          ],
        },
      },
    },
  },
})

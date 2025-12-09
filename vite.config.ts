import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Output to a folder named 'dist'
    outDir: 'dist',
    rollupOptions: {
      output: {
        // Force the javascript to be named 'widget.js'
        entryFileNames: 'widget.js',
        // Bundle everything into one file (no code splitting)
        manualChunks: undefined,
        // Ensure CSS is also named consistently (optional, but good)
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'widget.css';
          }
          return 'assets/[name]-[hash][extname]';
        },
      },
    },
  },
  // Ensure "process.env" works if you use it, or replace variables manually
  define: {
    'process.env': process.env
  }
});
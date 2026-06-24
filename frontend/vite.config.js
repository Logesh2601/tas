import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  build: {
    // Output built files directly into backend/public
    outDir: path.resolve(__dirname, '../backend/public'),
    emptyOutDir: true
  },
  server: {
    // Dev proxy — forwards /api calls to the backend during local dev
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  }
});

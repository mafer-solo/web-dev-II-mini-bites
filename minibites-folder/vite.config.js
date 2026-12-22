import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// During development, Vite runs the React app on port 5173 and
// forwards any request that starts with /api to the Express server on port 3001.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});

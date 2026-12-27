import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // The build also runs the pages once to write them out; these must be bundled for that.
  ssr: {
    noExternal: ['react-router-dom', 'react-router', '@remix-run/router', 'lucide-react'],
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});

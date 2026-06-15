import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'esnext',
    rolldownOptions: {
      external: [],
    },
  },
  optimizeDeps: {
    include: ['three', '@react-three/fiber', '@react-three/drei', 'prop-types', 'react-simple-maps'],
  },
  resolve: {
    alias: {
      'prop-types': 'prop-types',
    },
  },
});

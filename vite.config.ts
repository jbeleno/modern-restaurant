import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
  // `public/assets` es la carpeta de imágenes: el bundle va aparte para poder cachearlo sin caducidad.
  build: { assetsDir: 'static' },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/setupTests.js', './tests/setup.ts'],
    coverage: {
      include: ['src/**/*.{js,jsx,ts,tsx}'],
      exclude: ['src/main.jsx', 'src/setupTests.js', 'src/**/*.test.{js,jsx}'],
      thresholds: { branches: 50, functions: 50, lines: 50, statements: 50 },
    },
  },
});

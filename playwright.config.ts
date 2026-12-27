import { defineConfig, devices } from '@playwright/test';

const PORT = 4380;

/** Contra `dist/`, sin GPU: es el peor equipo. Lo que la necesita va en `gpu.spec.ts`. */
export default defineConfig({
  testDir: 'tests/browser',
  outputDir: 'node_modules/.cache/playwright',
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    channel: 'chrome',
    locale: 'es-CO',
    // En Neiva siempre es Neiva, se mire desde donde se mire.
    timezoneId: 'Europe/Madrid',
  },
  projects: [
    { name: 'móvil', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
    { name: 'escritorio', use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: `npx vite preview --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false,
  },
});

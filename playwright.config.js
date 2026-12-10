import { defineConfig } from '@playwright/test';
import { loadEnv } from 'vite';

const { PORTFOLIO_URL } = loadEnv('production', process.cwd(), 'PORTFOLIO_');
const basePath = PORTFOLIO_URL ? new URL(PORTFOLIO_URL).pathname.replace(/\/?$/, '/') : '/';
const baseURL = `http://127.0.0.1:4174${basePath}`;

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  workers: process.env.CI ? 1 : undefined,
  use: {
    baseURL,
    browserName: 'chromium',
    reducedMotion: 'reduce',
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE },
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4174 --strictPort',
    url: baseURL,
    timeout: 15_000,
  },
});

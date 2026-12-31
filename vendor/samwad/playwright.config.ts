import { defineConfig, devices } from '@playwright/test';

const PORTAL_PORT = process.env.VITE_PORT || process.env.PORT || '3004';
const BASE_URL = process.env.QA_PORTAL_URL || process.env.BASE_URL || `http://127.0.0.1:${PORTAL_PORT}`;
const RECORD_VIDEO = process.env.RECORD_VIDEO === 'true' || process.env.STUDIO === 'true';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 120_000,
  expect: {
    timeout: 15_000,
  },
  fullyParallel: false,
  workers: 1,
  reporter: [['list'], ['json', { outputFile: process.env.QA_PW_JSON || 'test-results/results.json' }]],
  outputDir: process.env.QA_VIDEO_DIR || 'test-results',
  use: {
    baseURL: BASE_URL,
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    headless: process.env.HEADLESS !== 'false',
    launchOptions: {
      slowMo: process.env.SLOWMO ? parseInt(process.env.SLOWMO, 10) : 0,
    },
    trace: 'retain-on-failure',
    video: RECORD_VIDEO ? 'on' : 'off',
  },
  webServer: process.env.QA_MANAGED_SERVERS === 'true'
    ? undefined
    : {
        command: 'VITE_NO_OPEN=true VITE_DISABLE_HTTPS=true npm run dev',
        url: BASE_URL,
        reuseExistingServer: true,
        timeout: 60_000,
      },
  projects: [
    {
      name: 'desktop-chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      name: 'mobile-chromium',
      use: {
        ...devices['Pixel 7'],
        viewport: { width: 390, height: 844 },
        hasTouch: true,
      },
    },
  ],
});

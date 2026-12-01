import { defineConfig, devices } from '@playwright/test';

if (process.env.E2E_ALLOW_WRITE !== '1') {
  throw new Error(
    'E2E tests register users and upload videos. Set E2E_ALLOW_WRITE=1 only on an isolated test database and video volume.',
  );
}

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never', outputFolder: './playwright-report' }]],
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://127.0.0.1:8080',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  outputDir: './test-results',
  timeout: 60_000,
  expect: { timeout: 15_000 },
});

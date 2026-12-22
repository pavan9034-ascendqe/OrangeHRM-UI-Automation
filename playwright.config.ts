import { defineConfig, devices } from '@playwright/test';
import { ADMIN_STATE, env } from './config/environments';

export default defineConfig({
  testDir: './tests',
  timeout: 360_000, // 6 min: the shared demo is sometimes very slow
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1, // one shared public demo: run tests one after another
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['junit', { outputFile: 'reports/junit.xml' }],
  ],
  outputDir: 'reports/artifacts',
  use: {
    baseURL: env.baseUrl,
    headless: env.headless,
    viewport: { width: 1366, height: 900 },
    actionTimeout: 20_000,
    navigationTimeout: 60_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    // Logs in once through the UI and saves the session for every test.
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'chromium',
      testMatch: /.*\.spec\.ts/,
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1366, height: 900 },
        channel: env.browserChannel || undefined,
        storageState: ADMIN_STATE,
      },
    },
  ],
});

import { defineConfig, devices } from '@playwright/test';

const studentId = process.env.STUDENT_ID || '23120044';
const runTimestamp = new Date().toISOString();

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: [
    ['list'],
    [
      'html',
      {
        outputFolder: 'reports/playwright-html',
        open: 'never',
      },
    ],
  ],
  metadata: {
    runBy: `Run by: ${studentId}`,
    timestamp: runTimestamp,
  },
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    actionTimeout: 10000,
    navigationTimeout: 15000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});

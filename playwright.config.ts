import { defineConfig, devices } from '@playwright/test';

/**
 * Browser tests run against the real dev server, since the whole point is to
 * verify canvas rendering and pointer interaction that unit tests cannot reach.
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: process.env.CI ? 'list' : [['list']],
  use: {
    baseURL: 'http://127.0.0.1:5178',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: 'BASE_PATH=/ npx vite --port 5178 --strictPort --host 127.0.0.1',
    url: 'http://127.0.0.1:5178',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});

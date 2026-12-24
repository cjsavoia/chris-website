import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:8787';
const onGitHub = Boolean(process.env.CI);

export default defineConfig({
  testDir: '.',
  testMatch: '{features,shared}/**/*.spec.ts',
  fullyParallel: true,
  forbidOnly: onGitHub,
  use: { baseURL, contextOptions: { reducedMotion: 'reduce' } },
  projects: [
    { name: 'chrome', use: devices['Desktop Chrome'] },
    { name: 'safari', use: devices['Desktop Safari'] },
  ],
  webServer: {
    command: 'wrangler dev --ip 127.0.0.1 --port 8787',
    url: baseURL,
    reuseExistingServer: !onGitHub,
  },
});

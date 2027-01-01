import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env.PORT ?? 8787);
const baseURL = `http://127.0.0.1:${port}`;
const onGitHub = Boolean(process.env.CI);

export default defineConfig({
  testDir: '.',
  testMatch: '{features,robot,shared}/**/*.spec.ts',
  fullyParallel: true,
  forbidOnly: onGitHub,
  use: { baseURL, contextOptions: { reducedMotion: 'reduce' } },
  projects: [
    { name: 'chrome', use: devices['Desktop Chrome'] },
    { name: 'safari', use: devices['Desktop Safari'] },
  ],
  webServer: {
    command: `wrangler dev --ip 127.0.0.1 --port ${port} --inspector-port ${port + 1000}`,
    url: baseURL,
    reuseExistingServer: !onGitHub,
  },
});

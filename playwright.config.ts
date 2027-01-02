import { globSync, readFileSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env.PORT ?? 8787);
const baseURL = `http://127.0.0.1:${port}`;
const tests = '{features,robot,settings,shared}/**/*.spec.ts';
const opensPage = /\(\{[^}]*\bpage\b|\bexpectSettings\(/;
const withoutPage = globSync(tests).filter((file) => !opensPage.test(readFileSync(file, 'utf8')));
const onGitHub = Boolean(process.env.CI);

export default defineConfig({
  testDir: '.',
  testMatch: tests,
  fullyParallel: true,
  forbidOnly: onGitHub,
  reporter: 'list',
  timeout: onGitHub ? 60_000 : 30_000,
  expect: { timeout: onGitHub ? 15_000 : 5000 },
  use: { baseURL, contextOptions: { reducedMotion: 'reduce' } },
  projects: [
    { name: 'chrome', use: devices['Desktop Chrome'] },
    {
      name: 'safari',
      use: devices['Desktop Safari'],
      testIgnore: [...withoutPage, '**/*.chrome.spec.ts'],
    },
  ],
  webServer: {
    command: `wrangler dev --ip 127.0.0.1 --port ${port} --inspector-port ${port + 1000}`,
    url: baseURL,
    reuseExistingServer: !onGitHub,
  },
});

import { test as base, expect, type Page } from '@playwright/test';

export { expect };

const countVisit =
  "fetch('https://cloudflareinsights.com/cdn-cgi/rum', { method: 'POST', mode: 'no-cors' }).catch(() => {});";

export const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ context, page }, use) => {
      const problems: string[] = [];
      await page.addInitScript(() => {
        Math.random = () => 0;
      });
      await context.route('https://static.cloudflareinsights.com/**', (route) =>
        route.fulfill({
          contentType: 'text/javascript',
          headers: { 'Access-Control-Allow-Origin': '*' },
          body: countVisit,
        }),
      );
      await context.route('https://cloudflareinsights.com/**', (route) =>
        route.fulfill({ status: 204 }),
      );
      page.on('pageerror', (error) => problems.push(String(error)));
      page.on('console', (message) => {
        if (message.text().includes('Content Security Policy')) {
          problems.push(message.text());
        }
      });
      await use(problems);
      expect(problems, 'A script failed, or the security headers blocked something.').toEqual([]);
    },
    { auto: true },
  ],
});

export const turnOffGraphics = (page: Page) =>
  page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null });
  });

export const watchClipboard = async (page: Page) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: (text: string) => Promise.resolve(Object.assign(window, { text })) },
    });
  });
  return () => page.evaluate(() => (window as unknown as { text: string }).text);
};

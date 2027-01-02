import { test as base, expect, type Page } from '@playwright/test';

export { expect };

const countVisit =
  "fetch('https://cloudflareinsights.com/cdn-cgi/rum', { method: 'POST', mode: 'no-cors' }).catch(() => {});";

const leaveUndrawn = () => {
  const refuse = () => {
    throw new Error('Nothing is drawn here, to save time. Add test.use({ isDrawn: true }).');
  };
  for (const name of ['drawArrays', 'drawArraysInstanced', 'drawElements'] as const) {
    WebGL2RenderingContext.prototype[name] = () => undefined;
  }
  OffscreenCanvasRenderingContext2D.prototype.getImageData = refuse;
  const { getImageData } = CanvasRenderingContext2D.prototype;
  CanvasRenderingContext2D.prototype.getImageData = function (...box) {
    return this.canvas.isConnected ? refuse() : getImageData.apply(this, box);
  };
  const { toDataURL } = HTMLCanvasElement.prototype;
  HTMLCanvasElement.prototype.toDataURL = function (...kind) {
    return this.isConnected ? refuse() : toDataURL.apply(this, kind);
  };
};

export const test = base.extend<{ isDrawn: boolean; problems: string[] }>({
  isDrawn: [false, { option: true }],
  problems: [
    async ({ context, page, isDrawn }, use) => {
      const problems: string[] = [];
      await page.addInitScript(() => {
        Math.random = () => 0;
      });
      if (!isDrawn) {
        await page.addInitScript(leaveUndrawn);
      }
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

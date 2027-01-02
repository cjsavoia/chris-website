import { mainPages, sizedPages } from './built.ts';
import { expect, test } from './test.ts';

const missingPage = '/no-such-page';
const phones = [
  [320, 426],
  [360, 555],
  [375, 500],
  [390, 633],
  [430, 699],
] as const;
const computers = [768, 1024, 1440, 1920].map((width) => [width, 600] as const);
const footerWidths = [320, 390, 1440, 1920];
const edge = 40;
const smallestTap = 36;

for (const path of new Set([...mainPages, ...sizedPages, missingPage])) {
  test(`${path} fits every screen, down to the small legal link, and counts the visit once`, async ({
    page,
  }) => {
    const visits: string[] = [];
    page.on('request', (request) => {
      if (request.url().startsWith('https://cloudflareinsights.com/')) {
        visits.push(request.url());
      }
    });
    await page.goto(path);
    for (const [width, height] of [...phones, ...computers]) {
      await page.setViewportSize({ width, height });
      const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(contentWidth, `${width}px screen`).toBeLessThanOrEqual(width);
      const isCity = path.startsWith('/map/') && width < 960;
      await expect(
        isCity ? page.locator('.steps') : page.getByRole('heading', { level: 1 }),
        `${width} by ${height} screen`,
      ).toBeInViewport({ ratio: 1 });
    }
    const footer = page.getByRole('contentinfo');
    const [owner, legal] = [footer.getByText('©'), footer.getByRole('link', { name: 'Legal' })];
    await expect(footer).toHaveText(/^\s*© Chris Savoia\s*Legal\s*$/);
    await expect(legal).toHaveCSS('font-size', '11px');
    for (const width of footerWidths) {
      await page.setViewportSize({ width, height: 700 });
      await footer.scrollIntoViewIfNeeded();
      const { x: left = width } = (await owner.boundingBox()) ?? {};
      const box = (await legal.boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 };
      expect(left, `${width}px screen`).toBeLessThan(edge);
      expect(width - box.x - box.width, `${width}px screen`).toBeLessThan(edge);
      expect(700 - box.y - box.height, `${width}px screen`).toBeLessThan(edge);
      expect(box.height, 'easy to tap').toBeGreaterThan(smallestTap);
    }
    await expect.poll(() => visits.length).toBe(1);
    await expect(page.locator('[data-cf-beacon]')).toHaveCount(1);
  });
}

test('an unknown address leads back to the homepage', async ({ page }) => {
  const response = await page.goto(missingPage);
  expect(response?.status()).toBe(404);
  await page.getByRole('link', { name: 'homepage' }).click();
  await expect(page).toHaveURL('/');
});

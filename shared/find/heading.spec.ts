import { expect, test } from '../test.ts';

const corner = 56;
const margin = 20;

for (const [path, name] of [
  ['/bookmarks', 'Bookmarks'],
  ['/map', 'Map'],
  ['/projects', 'Projects'],
] as const) {
  test(`${path} keeps its name on one line and leaves the top right corner free`, async ({
    page,
  }) => {
    await page.goto(path);
    const heading = page.getByRole('heading', { name: `${name} by Chris Savoia` });
    for (const width of [320, 344, 360, 375, 390, 430]) {
      await page.setViewportSize({ width, height: 664 });
      const { height = 99 } = (await heading.boundingBox()) ?? {};
      expect(height, `at ${width}`).toBeLessThanOrEqual(corner);
      const { x = width, width: length = 0 } = (await heading.locator('small').boundingBox()) ?? {};
      expect(x + length, `at ${width}`).toBeLessThanOrEqual(width - margin - corner);
    }
  });
}

import { expect, test } from '../../shared/test.ts';

const corner = 56;
const margin = 20;

test('the name of the page stays on one line and leaves the top right corner free', async ({
  page,
}) => {
  await page.goto('/bookmarks');
  const heading = page.getByRole('heading', { name: 'Bookmarks by Chris Savoia' });
  for (const width of [320, 344, 360, 375, 390, 430]) {
    await page.setViewportSize({ width, height: 664 });
    const { height = 99 } = (await heading.boundingBox()) ?? {};
    expect(height, `at ${width}`).toBeLessThanOrEqual(corner);
    const { x = width, width: length = 0 } = (await heading.locator('small').boundingBox()) ?? {};
    expect(x + length, `at ${width}`).toBeLessThanOrEqual(width - margin - corner);
  }
});

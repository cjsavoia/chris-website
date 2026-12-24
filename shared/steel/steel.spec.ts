import { expect, test } from '@playwright/test';

test('the laser marks the name in color, and the name stays readable to a screen reader', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Chris Savoia');
  const steel = page.locator('.steel');
  await expect(steel).toHaveClass(/is-drawn/);
  await steel.scrollIntoViewIfNeeded();
  const picture = await steel.screenshot();
  const purplePixels = await page.evaluate(
    async (bytes) => {
      const image = await createImageBitmap(new Blob([new Uint8Array(bytes)]));
      const pen = new OffscreenCanvas(image.width, image.height).getContext('2d');
      pen?.drawImage(image, 0, 0);
      const colors = pen?.getImageData(0, 0, image.width, image.height).data ?? [];
      let count = 0;
      for (let index = 0; index < colors.length; index += 4) {
        const [red = 0, green = 0, blue = 0] = colors.slice(index, index + 3);
        count += Math.min(red, blue) - green > 40 ? 1 : 0;
      }
      return count;
    },
    [...picture],
  );
  expect(purplePixels).toBeGreaterThan(1000);
});

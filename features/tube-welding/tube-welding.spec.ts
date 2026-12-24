import { expect, test } from '@playwright/test';

test('the tube turns under the beam, and the speed follows the slider', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 320, height: 480 });
  await page.goto('/');
  const welding = page.getByRole('region', { name: 'A tube, a beam and four axes' });
  await welding.getByRole('slider', { name: 'Travel speed' }).fill('60');
  await expect(welding.getByText('60 mm/s')).toBeVisible();
  await welding.locator('canvas').scrollIntoViewIfNeeded();
  await expect(welding.locator('.tube-welding-axes')).toHaveText(/A [1-9]\d*°$/, {
    timeout: 20_000,
  });
});

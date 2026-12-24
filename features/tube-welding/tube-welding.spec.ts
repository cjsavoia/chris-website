import { expect, test } from '@playwright/test';

test('the weld starts, and its speed follows the slider', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const welding = page.getByRole('region', { name: 'A tube, a beam and four axes' });
  await welding.scrollIntoViewIfNeeded();
  await expect(welding.getByText(/^X /)).toBeVisible({ timeout: 20_000 });
  await welding.getByRole('slider', { name: 'Travel speed' }).fill('15');
  await expect(welding.getByText('15 mm/s')).toBeVisible();
});

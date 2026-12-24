import { expect, test } from '@playwright/test';
import { countPixels } from '../../shared/pixels.ts';

test('the pan has golden food in it', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await page.goto('/');
  const pan = page.getByRole('img', { name: 'Scallops searing' });
  await pan.scrollIntoViewIfNeeded();
  await expect
    .poll(async () => countPixels(pan, 'golden'), { timeout: 20_000 })
    .toBeGreaterThan(3000);
});

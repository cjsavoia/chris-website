import { expect, test } from '@playwright/test';
import { countPixels } from '../pixels.ts';

test('the laser marks the name in color, and the name stays readable to a screen reader', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Chris Savoia');
  const steel = page.locator('.steel');
  await expect(steel).toHaveClass(/is-drawn/);
  await steel.scrollIntoViewIfNeeded();
  expect(await countPixels(steel, 'purple')).toBeGreaterThan(1000);
});

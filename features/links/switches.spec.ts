import { expect, test } from '../../shared/test.ts';
import { choose } from './links-page.ts';

test('Scan is dark and Drawing is light, whatever the device prefers', async ({ page }) => {
  const colors = () =>
    page.evaluate(() => {
      const { colorScheme } = getComputedStyle(document.documentElement);
      const { backgroundColor } = getComputedStyle(document.body);
      const link = document.querySelector('.picks a') ?? document.body;
      return [colorScheme.includes('only'), backgroundColor, getComputedStyle(link).color];
    });
  await page.goto('/');
  for (const [view, ...shades] of [
    ['Scan, dark', 'rgb(5, 5, 5)', 'rgb(242, 242, 240)'],
    ['Drawing, light', 'rgb(244, 244, 242)', 'rgb(17, 17, 17)'],
  ] as const) {
    await choose(page, view);
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme });
      await expect.poll(colors, `${view} on a ${colorScheme} device`).toEqual([true, ...shades]);
    }
  }
});

test('on a phone, one button opens the tool and view, and a pick closes them', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/');
  const opener = page.getByRole('button', { name: 'Tool and view' });
  const laser = page.locator('[value="laser"]');
  await expect(opener).toBeVisible();
  await expect(laser).toBeHidden();
  await opener.click();
  await page.keyboard.press('Escape');
  await expect(laser).toBeHidden();
  await opener.click();
  await page.getByRole('heading', { name: 'Picks' }).click();
  await expect(laser).toBeHidden();
  await choose(page, 'Laser');
  await expect(laser).toBeHidden();
  await expect(laser).toBeChecked();
});

import { expect, test } from '../../shared/test.ts';
import { choose } from './links-page.ts';

test('Scan comes first and follows the device, and Drawing stays dark on white', async ({
  page,
}) => {
  const colors = () =>
    page.evaluate(() => {
      const link = document.querySelector('.picks a') ?? document.body;
      const { colorScheme } = getComputedStyle(document.documentElement);
      return [
        colorScheme,
        getComputedStyle(document.body).backgroundColor,
        getComputedStyle(link).color,
      ];
    });
  const black = ['light dark', 'rgb(5, 5, 5)', 'rgb(242, 242, 240)'];
  const white = ['rgb(244, 244, 242)', 'rgb(17, 17, 17)'];
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.getByRole('radio', { name: 'Scan' })).toBeChecked();
  await expect.poll(colors).toEqual(black);
  await choose(page, 'Drawing');
  await expect.poll(colors).toEqual([expect.stringContaining('only'), ...white]);
  await page.emulateMedia({ colorScheme: 'light' });
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(colors).toEqual([expect.stringContaining('only'), ...white]);
  await choose(page, 'Scan');
  await expect.poll(colors).toEqual(black);
  await page.emulateMedia({ colorScheme: 'light' });
  await expect.poll(colors).toEqual(['light dark', ...white]);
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

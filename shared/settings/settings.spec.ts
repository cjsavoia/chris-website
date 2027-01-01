import type { Page } from '@playwright/test';
import { expect, test, turnOffGraphics } from '../test.ts';
import { choose } from './choose.ts';

const phone = { width: 390, height: 664 };
const isLight = (page: Page) =>
  expect(page.locator('body')).toHaveCSS('background-color', 'rgb(244, 244, 242)');
const isDark = (page: Page) =>
  expect(page.locator('body')).toHaveCSS('background-color', 'rgb(5, 5, 5)');

test('the settings stay from page to page, in the address and nowhere else', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await choose(page, 'Laser');
  await choose(page, 'Drawing, light');
  await expect(page).toHaveURL('/?tool=laser&view=light');
  await page.getByRole('link', { name: 'Link Picks' }).click();
  await expect(page).toHaveURL('/picks?tool=laser&view=light');
  await choose(page, 'Grid');
  await page.getByRole('link', { name: 'Legal' }).click();
  await expect(page).toHaveURL('/legal?tool=laser&view=light&layout=grid');
  await isLight(page);
  await choose(page, 'Scan, dark');
  await page.getByRole('link', { name: 'Chris Savoia' }).click();
  await expect(page).toHaveURL('/?layout=grid&tool=laser');
  await isDark(page);
  expect(await context.storageState()).toEqual({ cookies: [], origins: [] });
});

test('a page offers only the settings that do something there', async ({ page }) => {
  for (const [path, names] of [
    ['/', ['Tool', 'View']],
    ['/picks', ['Layout', 'Tool', 'View']],
    ['/legal', ['View']],
  ] as const) {
    await page.goto(path);
    await page.getByRole('button', { name: 'Settings' }).click();
    const groups = page.getByRole('radiogroup');
    await expect(groups, path).toHaveCount(names.length);
    for (const name of names) {
      await expect(page.getByRole('radiogroup', { name }), path).toBeVisible();
    }
    const speeds = (names as readonly string[]).includes('Tool') ? 1 : 0;
    await expect(page.getByRole('slider', { name: 'Speed' }), path).toHaveCount(speeds);
  }
});

test('on a phone, the settings open at the top right and close with Escape or a tap', async ({
  page,
}) => {
  await turnOffGraphics(page);
  await page.setViewportSize(phone);
  await page.goto('/');
  const opener = page.getByRole('button', { name: 'Settings' });
  const panel = page.locator('.settings');
  const { x = 0, y = 999 } = (await opener.boundingBox()) ?? {};
  expect(x).toBeGreaterThan(phone.width * 0.75);
  expect(y).toBeLessThan(phone.height * 0.1);
  await opener.click();
  await expect(panel).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await opener.click();
  await page.mouse.click(20, 600);
  await expect(panel).toBeHidden();
});

test('the speed of the robot is a slider without units that stays from page to page', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Settings' }).click();
  const slider = page.getByRole('slider', { name: 'Speed' });
  await expect(slider).toHaveValue('100');
  await slider.click();
  await expect(slider).toHaveValue('50');
  await slider.press('Home');
  await expect(page).toHaveURL('/?speed=0');
  await page.reload();
  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(slider).toHaveValue('0');
  await expect(page.locator('.switches')).toHaveText(/Speed\s*View/);
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: 'Link Picks' }).click();
  await expect(page).toHaveURL('/picks?speed=0');
  await page.getByRole('button', { name: 'Settings' }).click();
  await slider.press('End');
  await expect(page).toHaveURL('/picks');
});

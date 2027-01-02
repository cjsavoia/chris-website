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
  await choose(page, 'Gripper');
  await choose(page, 'Drawing, light');
  await expect(page).toHaveURL('/?tool=gripper&view=light');
  await page.getByRole('link', { name: 'Bookmarks' }).click();
  await expect(page).toHaveURL('/bookmarks?tool=gripper&view=light');
  await choose(page, 'Grid');
  await page.getByRole('link', { name: 'Legal' }).click();
  await expect(page).toHaveURL('/legal?view=light&tool=gripper&layout=grid');
  await isLight(page);
  await choose(page, 'Scan, dark');
  await page.getByRole('link', { name: 'Chris Savoia' }).click();
  await expect(page).toHaveURL('/?layout=grid&tool=gripper');
  await isDark(page);
  expect(await context.storageState()).toEqual({ cookies: [], origins: [] });
});

test('the laser is the usual tool on every page with a robot, and an address can ask for the gripper', async ({
  page,
}) => {
  await turnOffGraphics(page);
  for (const path of ['/', '/bookmarks', '/contact']) {
    for (const [address, tool] of [
      [path, 'laser'],
      [`${path}?tool=gripper`, 'gripper'],
    ] as const) {
      await page.goto(address);
      await expect(page.locator('[name="tool"]').first()).toHaveValue('laser');
      await expect(page.locator('[name="tool"]:checked'), address).toHaveValue(tool);
    }
  }
});

test('a page offers only the settings that do something there, the view first', async ({
  page,
}) => {
  for (const [path, names] of [
    ['/', ['View', 'Tool', 'Speed']],
    ['/bookmarks', ['View', 'Layout', 'Tool', 'Speed']],
    ['/map', ['View']],
    ['/legal', ['View']],
  ] as const) {
    await page.goto(path);
    await page.getByRole('button', { name: 'Settings' }).click();
    const labels = page.locator('.switches > :is(span, label)').filter({ visible: true });
    await expect(labels, path).toHaveText([...names]);
    await expect(page.getByRole('slider').or(page.getByRole('radiogroup')), path).toHaveCount(
      names.length,
    );
  }
});

test('the map shows the view above its filters, and passes the tool of another page on', async ({
  page,
}) => {
  await page.goto('/contact?tool=gripper');
  await page.getByRole('link', { name: 'Map', exact: true }).click();
  await expect(page).toHaveURL('/map?tool=gripper');
  await page.locator('.areas').getByRole('link', { name: 'Boston' }).first().click();
  await expect(page).toHaveURL('/map/boston?tool=gripper');
  await page.getByRole('button', { name: 'Settings' }).click();
  const topOf = async (part: string) => (await page.locator(part).boundingBox())?.y ?? 0;
  expect(await topOf('.switches')).toBeLessThan(await topOf('.topics'));
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: 'Contact', exact: true }).click();
  await expect(page).toHaveURL('/contact?tool=gripper');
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
  expect(x).toBeGreaterThan(phone.width * 0.6);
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
  await expect(page.locator('.switches')).toHaveText(/Gripper\s*Speed\s*$/);
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: 'Bookmarks' }).click();
  await expect(page).toHaveURL('/bookmarks?speed=0');
  await page.getByRole('button', { name: 'Settings' }).click();
  await slider.press('End');
  await expect(page).toHaveURL('/bookmarks');
});

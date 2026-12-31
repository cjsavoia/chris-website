import type { Page } from '@playwright/test';
import { choose } from '../../shared/settings/choose.ts';
import { expect, test } from '../../shared/test.ts';
import { list } from './links-page.ts';

const shown = (page: Page) =>
  page
    .locator('.switches :checked')
    .evaluateAll((options) => options.map((option) => option.getAttribute('value')).join(' '));

test('every visit opens the same way, and the address stays clean', async ({ page }) => {
  for (let visit = 0; visit < 2; visit += 1) {
    await page.goto('/picks');
    await expect(page.getByRole('button', { name: 'Settings' })).toBeVisible();
    expect(await shown(page)).toBe('list gripper dark');
    await expect(page).toHaveURL('/picks');
  }
});

test('the address keeps the settings that were changed', async ({ page, context }) => {
  await page.goto('/picks');
  await choose(page, 'Grid');
  await expect(page).toHaveURL('/picks?layout=grid');
  await choose(page, 'Laser');
  await choose(page, 'Drawing, light');
  await page.getByRole('button', { name: 'Space', exact: true }).click();
  await expect(page).toHaveURL('/picks?layout=grid&tool=laser&view=light&topic=space');
  await page.reload();
  expect(await shown(page)).toBe('grid laser light');
  await expect(list(page)).toHaveCount(3);

  const friend = await context.newPage();
  await friend.goto(page.url());
  expect(await shown(friend)).toBe('grid laser light');
  await expect(list(friend)).toHaveCount(3);
  await friend.getByRole('button', { name: 'All', exact: true }).click();
  await choose(friend, 'List');
  await expect(friend).toHaveURL('/picks?tool=laser&view=light');
  expect(await context.storageState()).toEqual({ cookies: [], origins: [] });
});

test('an address with settings that do not exist opens the usual page', async ({ page }) => {
  await page.goto('/picks?layout=pile&topic=nothing');
  expect(await shown(page)).toBe('list gripper dark');
  const all = await page.locator('.picks li').count();
  await expect(list(page)).toHaveCount(all);
});

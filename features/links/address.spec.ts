import type { Page } from '@playwright/test';
import { list } from '../../shared/cards/cards-page.ts';
import { choose } from '../../shared/settings/choose.ts';
import { expect, test } from '../../shared/test.ts';

const shown = (page: Page) =>
  page
    .locator('.switches :checked')
    .evaluateAll((options) => options.map((option) => option.getAttribute('value')).join(' '));

test('every visit opens the same way, and the address stays clean', async ({ page }) => {
  for (let visit = 0; visit < 2; visit += 1) {
    await page.goto('/bookmarks');
    await expect(page.getByRole('button', { name: 'Settings' })).toBeVisible();
    expect(await shown(page)).toBe('dark list laser');
    await expect(page).toHaveURL('/bookmarks');
  }
});

const changed = '/bookmarks?layout=grid&tool=gripper&view=light&topic=space';

test('the address keeps the settings that were changed', async ({ page, context }) => {
  await page.goto('/bookmarks');
  await choose(page, 'Grid');
  await expect(page).toHaveURL('/bookmarks?layout=grid');
  await choose(page, 'Gripper');
  await choose(page, 'Drawing, light');
  await page.getByRole('button', { name: 'Space', exact: true }).click();
  await expect(page).toHaveURL(changed);
  await page.reload();
  expect(await shown(page)).toBe('light grid gripper');
  await expect(list(page)).toHaveCount(3);

  expect(await context.storageState()).toEqual({ cookies: [], origins: [] });
});

test('a shared address opens with its settings, and they can be changed back', async ({
  page,
  context,
}) => {
  await page.goto(changed);
  expect(await shown(page)).toBe('light grid gripper');
  await expect(list(page)).toHaveCount(3);
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await choose(page, 'List');
  await expect(page).toHaveURL('/bookmarks?tool=gripper&view=light');
  expect(await context.storageState()).toEqual({ cookies: [], origins: [] });
});

test('an address with settings that do not exist opens the usual page', async ({ page }) => {
  await page.goto('/bookmarks?layout=pile&topic=nothing');
  expect(await shown(page)).toBe('dark list laser');
  const all = await page.locator('.cards li').count();
  await expect(list(page)).toHaveCount(all);
});

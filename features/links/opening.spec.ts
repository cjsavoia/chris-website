import type { Page } from '@playwright/test';
import { expect, test } from '../../shared/test.ts';
import { choose } from './links-page.ts';

const shown = (page: Page) =>
  page
    .locator('.switches :checked')
    .evaluateAll((options) => options.map((option) => option.getAttribute('value')).join(' '));

for (const [chance, choice] of [
  [0, 'list gripper scan'],
  [0.3, 'list gripper drawing'],
  [0.6, 'list laser scan'],
  [0.9, 'list laser drawing'],
] as const) {
  test(`a visit can open with ${choice}`, async ({ page }) => {
    await page.addInitScript((value) => {
      Math.random = () => value;
    }, chance);
    await page.goto('/');
    expect(await shown(page)).toBe(choice);
    await expect(page.getByRole('button', { name: 'Settings' })).toBeVisible();
    expect(await shown(page)).toBe(choice);
  });
}

test('each load opens differently, until the visitor chooses', async ({ page }) => {
  await page.goto('/');
  const first = await shown(page);
  await page.reload();
  expect(await shown(page)).not.toBe(first);
  await choose(page, 'Laser');
  await choose(page, 'Scan');
  for (let load = 0; load < 2; load += 1) {
    await page.reload();
    expect(await shown(page)).toBe('list laser scan');
  }
});

test('without the robot, the page follows dark mode', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0.9;
  });
  await page.route('**/models/*.bin', (route) => route.abort('aborted'));
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(5, 5, 5)');
});

import { globSync } from 'node:fs';
import { basename } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { drawingIn, list } from '../../shared/cards/cards-page.ts';
import { database } from '../../shared/database/database.ts';
import { choose } from '../../shared/settings/choose.ts';
import { expectSettings } from '../../shared/settings/expect-settings.ts';
import { expect, test } from '../../shared/test.ts';
import { website } from './tables.ts';

expectSettings('/projects', ['View', 'Layout', 'Tool', 'Speed']);

const websites = await database.select().from(website);
const phone = { width: 390, height: 664 };

test('every website has one drawing, and every drawing a website', () => {
  const files = globSync('features/projects/images/*').map((file) => basename(file));
  expect(files.sort()).toEqual(websites.map(({ drawing }) => `${drawing}.svg`).sort());
});

test('every website opens in a new tab and says what it is', async ({ page }) => {
  await page.goto('/projects');
  await expect(list(page)).toHaveCount(websites.length);
  for (const { name, url, summary } of websites) {
    const item = list(page).filter({ has: page.getByRole('link', { name, exact: true }) });
    const link = item.getByRole('link');
    await expect(link).toHaveAttribute('href', url);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAccessibleDescription('Opens in a new tab');
    await expect(item.getByRole('paragraph')).toHaveText(summary);
    await expect(item.locator('.site')).toHaveText(new URL(url).hostname);
  }
});

test('a visitor searches the websites, which have no topics', async ({ page }) => {
  await page.goto('/projects');
  await expect(page.getByRole('group')).toHaveCount(0);
  await page.getByRole('searchbox', { name: 'Search' }).fill('ex-military');
  await expect(list(page)).toHaveText(/Durrt Rigs/);
  await expect(page.getByRole('status')).toHaveText('1 website');
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(page.getByRole('status')).toHaveText(`${websites.length} websites`);
});

test('in the grid, each tool draws every website from the first to the last', async ({ page }) => {
  for (const tool of ['laser', 'gripper']) {
    await page.goto(`/projects?layout=grid&tool=${tool}`);
    for (const { name } of websites) {
      await list(page)
        .filter({ has: page.getByRole('link', { name, exact: true }) })
        .scrollIntoViewIfNeeded();
      await expect(drawingIn(page, name), `${name}, ${tool}`).toHaveCount(1);
    }
  }
});

test('in the list, the robot draws the website in the middle of a phone', async ({ page }) => {
  await page.setViewportSize(phone);
  await page.goto('/projects');
  await expect(drawingIn(page, 'Durrt Rigs')).toHaveCount(0);
  await list(page)
    .filter({ hasText: 'Durrt Rigs' })
    .evaluate((item) => item.scrollIntoView({ block: 'center' }));
  await expect(drawingIn(page, 'Durrt Rigs')).toHaveCount(1);
});

test('on a phone, the settings still open after the page scrolls', async ({ page }) => {
  await page.setViewportSize(phone);
  await page.goto('/projects');
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await choose(page, 'Grid');
  await expect(page).toHaveURL(/\/projects\?layout=grid$/);
  await expect(page.getByRole('radio', { name: 'Grid' })).toBeHidden();
});

test('the websites are accessible in the grid, in both views', async ({ page }) => {
  await page.goto('/projects?layout=grid');
  for (const view of ['Scan, dark', 'Drawing, light']) {
    await choose(page, view);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations, view).toEqual([]);
  }
});

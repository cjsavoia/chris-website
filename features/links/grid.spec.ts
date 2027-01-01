import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import { drawingIn, list } from '../../shared/cards/cards-page.ts';
import { choose } from '../../shared/settings/choose.ts';
import { expect, test, turnOffGraphics } from '../../shared/test.ts';

const placesOf = (items: Locator) =>
  items.evaluateAll((tiles) =>
    tiles.map((tile) => {
      const { left, width } = tile.getBoundingClientRect();
      return { left: Math.round(left), width: Math.round(width) };
    }),
  );

const framesGoBy = (page: Page, frames: number) =>
  page.evaluate(async (count) => {
    for (let frame = 0; frame < count; frame += 1) {
      await new Promise(requestAnimationFrame);
    }
  }, frames);

test('the grid shows every link with its drawing and text, two across on a phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/bookmarks?tool=gripper');
  const all = await list(page).count();
  await choose(page, 'Grid');
  await expect(list(page).locator('.drawing path')).toHaveCount(all);
  for (const tile of await list(page).all()) {
    await expect(tile.getByRole('paragraph')).toBeVisible();
    await expect(tile.locator('.site')).toBeVisible();
  }
  const tiles = await placesOf(list(page));
  expect(tiles).toHaveLength(all);
  expect(new Set(tiles.map(({ left }) => left)).size, 'columns').toBe(2);
  expect(new Set(tiles.map(({ width }) => width)).size, 'widths').toBe(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('on a computer, the grid leaves the robot its own side', async ({ page }) => {
  await page.goto('/bookmarks');
  await choose(page, 'Grid');
  const tiles = await placesOf(list(page));
  expect(new Set(tiles.map(({ left }) => left)).size).toBeGreaterThan(2);
  const edge = Math.max(...tiles.map(({ left, width }) => left + width));
  expect(edge).toBeLessThan(1280 * 0.78);
});

test('search and topics narrow the grid without changing its tiles', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/bookmarks');
  await choose(page, 'Grid');
  const [first] = await placesOf(list(page));
  await list(page).getByRole('button', { name: 'Show AI only' }).first().click();
  await expect(list(page)).toHaveCount(4);
  await page.getByRole('searchbox').fill('pstack');
  await expect(list(page)).toHaveCount(1);
  expect(await placesOf(list(page))).toEqual([first]);
});

test('in the grid, the laser etches what is on the screen as the page scrolls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/bookmarks');
  await choose(page, 'Grid');
  await expect(drawingIn(page, 'pstack')).toHaveCount(1);
  await expect(drawingIn(page, 'Coding Machines')).toHaveCount(0);
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(drawingIn(page, 'Coding Machines')).toHaveCount(1);
  await choose(page, 'Gripper');
  await expect(list(page).locator('.drawing path')).toHaveCount(await list(page).count());
});

test('in the grid, a drawing waits until it is clear of the bottom of the screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/bookmarks?layout=grid');
  const above = drawingIn(page, 'LLM Wiki');
  const low = drawingIn(page, 'Automate the Boring Stuff with Python');
  const holder = list(page).filter({ hasText: 'Automate the Boring Stuff' }).locator('.drawing');
  await holder.evaluate((drawing) => {
    scrollTo(0, scrollY + drawing.getBoundingClientRect().top - innerHeight + 60);
  });
  await expect(above).toHaveCount(1);
  await framesGoBy(page, 30);
  await expect(low).toHaveCount(0);
  await page.evaluate(() => scrollBy(0, 200));
  await expect(low).toHaveCount(1);
});

test('in the grid, the gripper brings each drawing on the screen to its tile', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/bookmarks?layout=grid&tool=gripper');
  await expect(list(page).locator('.drawing svg').first()).toBeAttached();
  await expect(list(page).locator('.drawing path')).toHaveCount(0);
  await expect(drawingIn(page, 'Skills for Real Engineers')).toHaveCount(1, { timeout: 20_000 });
  await expect(drawingIn(page, 'pstack')).toHaveCount(0);
  await expect(drawingIn(page, 'pstack')).toHaveCount(1, { timeout: 20_000 });
  await expect(drawingIn(page, 'Coding Machines')).toHaveCount(0);
});

test('a tile opens its link wherever it is tapped', async ({ page }) => {
  await page.goto('/bookmarks');
  await choose(page, 'Grid');
  const tile = list(page).filter({ hasText: 'pstack' });
  const tapped = await tile.locator('img').evaluate((drawing) => {
    const { left, top, width, height } = drawing.getBoundingClientRect();
    return document.elementFromPoint(left + width / 2, top + height / 2)?.closest('a')?.href;
  });
  expect(tapped).toBe(await tile.getByRole('link').getAttribute('href'));
  await expect(tile.locator('.drawing')).toHaveJSProperty('inert', true);
});

test('the grid lasts for the visit, and the list lets the robot draw again', async ({ page }) => {
  await page.goto('/bookmarks?tool=gripper');
  await expect(page.locator('[value="list"]')).toBeChecked();
  await choose(page, 'Grid');
  await page.reload();
  await expect(page.locator('[value="grid"]')).toBeChecked();
  await expect(drawingIn(page, 'Coding Machines')).toHaveCount(1);
  await choose(page, 'List');
  await expect(drawingIn(page, 'Coding Machines')).toHaveCount(0);
  await expect(list(page).getByRole('paragraph').first()).toBeVisible();
});

test('without 3D graphics, the grid still works', async ({ page }) => {
  await turnOffGraphics(page);
  await page.goto('/bookmarks');
  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(page.getByRole('radiogroup')).toHaveCount(2);
  await page.keyboard.press('Escape');
  await choose(page, 'Grid');
  await expect(list(page).getByRole('paragraph').first()).toBeVisible();
  expect(new Set((await placesOf(list(page))).map(({ left }) => left)).size).toBeGreaterThan(2);
});

test('the grid is accessible in both views', async ({ page }) => {
  await page.goto('/bookmarks');
  await choose(page, 'Grid');
  for (const view of ['Scan, dark', 'Drawing, light']) {
    await choose(page, view);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations, view).toEqual([]);
  }
});

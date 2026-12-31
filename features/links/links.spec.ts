import type { Page } from '@playwright/test';
import { expect, test } from '../../shared/test.ts';

const list = (page: Page) => page.getByRole('list').getByRole('listitem');
const picked = (page: Page) => page.locator('[data-picked]');
const tools = (page: Page) => page.getByRole('button', { name: /^(Laser|Gripper)$/ });
const drawingIn = (page: Page, title: string) =>
  list(page).filter({ hasText: title }).locator('path');

const turnOffGraphics = (page: Page) =>
  page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null });
  });

test('a visitor finds links that open securely, each with its site, a summary and a drawing', async ({
  page,
}) => {
  await page.goto('/');
  expect(await list(page).count()).toBeGreaterThan(0);
  for (const item of await list(page).all()) {
    const address = new URL((await item.getByRole('link').getAttribute('href')) ?? '');
    expect(address.protocol).toBe('https:');
    await expect(item).toContainText(address.hostname.replace(/^www\./, ''));
    await expect(item.getByRole('paragraph')).toHaveText(/\S.*\.$/);
    await expect(item.locator('img')).toHaveAttribute('src', /\.svg$/);
  }
});

test('a visitor narrows the links by word and topic, and sorts them', async ({ page }) => {
  await turnOffGraphics(page);
  await page.goto('/');
  const all = await list(page).count();
  const search = page.getByRole('searchbox', { name: 'Search' });
  await search.fill('cube RUWIX');
  await expect(list(page)).toHaveText(/Rubik/);
  await search.fill('no such thing');
  await expect(list(page)).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('Nothing matches.');
  await search.fill('');
  await page.getByRole('button', { name: 'Space' }).click();
  await expect(list(page).getByRole('link')).toHaveText([/NASA/, /Akin/].reverse());
  await page.getByRole('button', { name: 'All' }).click();
  await expect(list(page)).toHaveCount(all);
  const newest = await list(page).getByRole('link').allTextContents();
  await page.getByRole('button', { name: 'A–Z' }).click();
  const sorted = newest.toSorted((a, b) => a.localeCompare(b));
  await expect(list(page).getByRole('link')).toHaveText(sorted);
  await page.getByRole('button', { name: 'Newest' }).click();
  await expect(list(page).getByRole('link')).toHaveText(newest);
});

test('the gripper brings the drawing of the link a visitor picks, by mouse or keyboard', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto('/');
  await expect(picked(page)).toContainText('AP Style');
  await list(page).filter({ hasText: 'DESIGN.md' }).hover();
  await expect(picked(page)).toContainText('DESIGN.md');
  await expect(drawingIn(page, 'DESIGN.md')).toHaveCount(1);
  await page.getByRole('link', { name: 'AP Style' }).focus();
  await expect(picked(page)).toContainText('AP Style');
  await expect(drawingIn(page, 'AP Style')).toHaveCount(1);
  await expect(drawingIn(page, 'Fast')).toHaveCount(0);
});

test('the laser etches the drawing again, a little at a time', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/');
  await tools(page).click();
  await expect(tools(page)).toHaveText('Gripper');
  const drawing = drawingIn(page, 'DESIGN.md');
  await expect.poll(() => drawing.count(), { timeout: 20_000 }).toBeGreaterThan(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(drawing).toHaveCount(1);
});

test('on a phone, the robot picks the link in the middle as the page scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/');
  await expect(picked(page)).toContainText('DESIGN.md');
  await list(page)
    .filter({ hasText: 'Anki' })
    .evaluate((item) => item.scrollIntoView({ block: 'center' }));
  await expect(picked(page)).toContainText('Anki');
  await expect(drawingIn(page, 'Anki')).toHaveCount(1);
});

test('the handle that the gripper pulls scrolls the page', async ({ page }) => {
  await page.goto('/');
  const handle = page.locator('.handle');
  await expect(handle).toBeVisible();
  const { x = 0, y = 0 } = (await handle.boundingBox()) ?? {};
  await page.mouse.move(x + 3, y + 20);
  await page.mouse.down();
  await page.mouse.move(x + 3, y + 220, { steps: 4 });
  await page.mouse.up();
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(300);
  await expect.poll(async () => (await handle.boundingBox())?.y).toBeGreaterThan(y + 150);
});

test('the switch turns the scan into a drawing and back', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const dark = await background();
  await page.getByRole('button', { name: 'Drawing' }).click();
  await expect.poll(background).not.toBe(dark);
  await page.getByRole('button', { name: 'Scan' }).click();
  await expect.poll(background).toBe(dark);
});

test('without 3D graphics, the links can still be searched and the robot is gone', async ({
  page,
}) => {
  await turnOffGraphics(page);
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search' }).fill('rockets');
  await expect(list(page)).toHaveText(/NASASpaceflight/);
  await expect(page.locator('.arm')).toBeHidden();
  await expect(tools(page)).toBeHidden();
});

test('the robot’s makers get their copyright lines and terms, one tap away', async ({
  page,
  request,
}) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Legal' }).click();
  await expect(page.getByRole('main')).toContainText(
    '© 2023 Universal Robots A/S. Use hereof is subject to Universal Robots A/S’ Terms and Conditions for Use of Graphical Documentation.',
  );
  for (const [name, words] of [
    ['Terms and Conditions', 'GRAPHICAL DOCUMENTATION'],
    ['BSD 3-Clause License', 'PickNik Robotics'],
  ] as const) {
    const terms = await page.getByRole('link', { name }).getAttribute('href');
    expect(await (await request.get(terms ?? '')).text()).toContain(words);
  }
});

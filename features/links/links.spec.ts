import { expect, test } from '../../shared/test.ts';
import { choose, drawingIn, list, picked, turnOffGraphics } from './links-page.ts';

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

test('a visitor narrows the links by word and topic', async ({ page }) => {
  await turnOffGraphics(page);
  await page.goto('/');
  const all = await list(page).count();
  const search = page.getByRole('searchbox', { name: 'Search' });
  await search.fill('cube RUWIX');
  await expect(list(page)).toHaveText(/How to Solve a Rubik/);
  await search.fill('no such thing');
  await expect(list(page)).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('Nothing matches.');
  await search.fill('');
  await page.getByRole('button', { name: 'Space', exact: true }).click();
  await expect(list(page).getByRole('link')).toHaveText([/Akin/, /NASA/, /Ringwatchers/]);
  await page.getByRole('button', { name: 'All' }).click();
  await expect(list(page)).toHaveCount(all);
});

test('the gripper brings the drawing of the link a visitor picks, by mouse or keyboard', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto('/');
  await expect(picked(page)).toContainText('pstack');
  await list(page).filter({ hasText: 'Skills for Real Engineers' }).hover();
  await expect(picked(page)).toContainText('Skills for Real Engineers');
  await expect(drawingIn(page, 'Skills for Real Engineers')).toHaveCount(1);
  await page.getByRole('link', { name: 'pstack' }).focus();
  await expect(picked(page)).toContainText('pstack');
  await expect(drawingIn(page, 'pstack')).toHaveCount(1);
  await expect(drawingIn(page, 'Fast')).toHaveCount(0);
});

test('the laser etches the drawing again, a little at a time', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/');
  await choose(page, 'Laser');
  const drawing = drawingIn(page, 'Skills for Real Engineers');
  await expect.poll(() => drawing.count(), { timeout: 20_000 }).toBeGreaterThan(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(drawing).toHaveCount(1);
});

test('the laser beam goes out when a drawing is done', async ({ page }) => {
  await page.goto('/');
  await choose(page, 'Laser');
  await expect(drawingIn(page, 'Skills for Real Engineers')).toHaveCount(1);
  await expect(page.locator('.beam')).toBeHidden();
});

test('a drawing stays when a visitor scrolls away and back, and a tap draws it again', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/');
  const drawing = drawingIn(page, 'Skills for Real Engineers');
  await expect(drawing).toHaveCount(1);
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(picked(page)).toContainText('Coding Machines');
  await expect(drawing).toHaveCount(1);
  await page.evaluate(() => scrollTo(0, 0));
  await expect(picked(page)).toContainText('Skills for Real Engineers');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByRole('button', { name: 'Draw Skills for Real Engineers again' }).click();
  await expect(drawing).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(drawing).toHaveCount(1);
  await expect(page).toHaveURL('/');
});

test('on a phone, the robot picks the link in the middle as the page scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/');
  await expect(picked(page)).toContainText('Skills for Real Engineers');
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

test('without 3D graphics, the links can still be searched and the robot is gone', async ({
  page,
}) => {
  await turnOffGraphics(page);
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search' }).fill('rockets');
  await expect(list(page)).toHaveText(/NASASpaceflight/);
  await expect(page.locator('.arm')).toBeHidden();
  await expect(page.getByRole('radio')).toHaveCount(0);
});

test('when the robot cannot load, the links are still there', async ({ page }) => {
  await page.route('**/models/*.bin', (route) => route.abort('aborted'));
  await page.goto('/');
  await expect(page.locator('.arm')).toBeHidden();
  await expect(list(page).first()).toBeVisible();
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

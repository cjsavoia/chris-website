import { drawingIn, list, picked } from '../../shared/cards/cards-page.ts';
import { expect, test, turnOffGraphics } from '../../shared/test.ts';

test('a visitor finds links that open securely in a new tab, each with its site, a summary and a drawing', async ({
  page,
}) => {
  await page.goto('/bookmarks');
  expect(await list(page).count()).toBeGreaterThan(0);
  for (const item of await list(page).all()) {
    const address = new URL((await item.getByRole('link').getAttribute('href')) ?? '');
    expect(address.protocol).toBe('https:');
    await expect(item).toContainText(address.hostname.replace(/^www\./, ''));
    await expect(item.getByRole('link')).toHaveAttribute('target', '_blank');
    await expect(item.getByRole('link')).toHaveAccessibleDescription('Opens in a new tab');
    await expect(item.getByRole('paragraph')).toHaveText(/\S.*\.$/);
    await expect(item.locator('img')).toHaveAttribute('src', /\.svg$/);
  }
});

test('the gripper brings the drawing of the link a visitor picks, by mouse or keyboard', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 1200 });
  await page.goto('/bookmarks?tool=gripper');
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
  await page.goto('/bookmarks');
  const drawing = drawingIn(page, 'Skills for Real Engineers');
  await expect.poll(() => drawing.count(), { timeout: 20_000 }).toBeGreaterThan(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(drawing).toHaveCount(1);
});

test('the laser beam goes out when a drawing is done', async ({ page }) => {
  await page.goto('/bookmarks');
  await expect(drawingIn(page, 'Skills for Real Engineers')).toHaveCount(1);
  await expect(page.locator('.beam')).toBeHidden();
});

test('a drawing stays when a visitor scrolls away and back, and a tap draws it again', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/bookmarks?tool=gripper');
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
  await expect(page).toHaveURL('/bookmarks?tool=gripper');
});

test('on a phone, the robot picks the link in the middle as the page scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/bookmarks');
  await expect(picked(page)).toContainText('Skills for Real Engineers');
  await list(page)
    .filter({ hasText: 'Anki' })
    .evaluate((item) => item.scrollIntoView({ block: 'center' }));
  await expect(picked(page)).toContainText('Anki');
  await expect(drawingIn(page, 'Anki')).toHaveCount(1);
});

test('on a computer, the robot draws every link that is fully on the screen, and no other', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 950 });
  for (const tool of ['gripper', 'laser']) {
    await page.goto(`/bookmarks?tool=${tool}`);
    await page.mouse.move(400, 90);
    await list(page)
      .filter({ hasText: 'The Science of Scientific Writing' })
      .evaluate((item) => {
        item.scrollIntoView({ block: 'center' });
        scrollBy(0, 110);
      });
    for (const name of ['The Science of Scientific Writing', 'AP Stylebook']) {
      await expect(drawingIn(page, name), `${name}, ${tool}`).toHaveCount(1);
    }
    for (const name of ['Umami', 'Anki']) {
      await expect(drawingIn(page, name), `${name}, ${tool}`).toHaveCount(0);
    }
  }
});

test('the handle that the gripper pulls scrolls the page', async ({ page }) => {
  await page.goto('/bookmarks?tool=gripper');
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
  await page.goto('/bookmarks');
  await page.getByRole('searchbox', { name: 'Search' }).fill('rockets');
  await expect(list(page)).toHaveText(/NASASpaceflight/);
  await expect(page.locator('.arm')).toBeHidden();
  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(page.getByRole('radio', { name: 'Grid' })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Gripper' })).toHaveCount(0);
});

test('when the robot cannot load, the links are still there', async ({ page }) => {
  await page.route('**/models/*.bin', (route) => route.abort('aborted'));
  await page.goto('/bookmarks');
  await expect(page.locator('.arm')).toBeHidden();
  await expect(list(page).first()).toBeVisible();
});

test('the robot’s makers get their copyright lines and terms, one tap away', async ({
  page,
  request,
}) => {
  await page.goto('/bookmarks');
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

test('summaries and website names are quieter than titles', async ({ page }) => {
  await page.goto('/bookmarks');
  const first = page.locator('.cards > li').first();
  const colorOf = (selector: string) =>
    first.locator(selector).evaluate((element) => getComputedStyle(element).color);
  const title = await colorOf('a');
  expect(await colorOf('p')).not.toBe(title);
  expect(await colorOf('.site')).not.toBe(title);
});

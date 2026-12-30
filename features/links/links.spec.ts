import { expect, test } from '../../shared/test.ts';

test('a visitor finds links that open securely, each with the site it leads to', async ({
  page,
}) => {
  await page.goto('/');
  const links = page.getByRole('list').getByRole('link');
  expect(await links.count()).toBeGreaterThan(0);
  for (const link of await links.all()) {
    const address = new URL((await link.getAttribute('href')) ?? '');
    expect(address.protocol).toBe('https:');
    await expect(link).toContainText(address.hostname.replace(/^www\./, ''));
  }
});

test('the arm moves to the link a visitor picks, by mouse or keyboard', async ({ page }) => {
  await page.goto('/');
  const arm = page.locator('.arm');
  await expect(arm).toBeVisible();
  const links = page.getByRole('list').getByRole('link');
  const drawn = () =>
    arm
      .locator('canvas')
      .last()
      .evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  await links.first().hover();
  await expect(links.first()).toHaveAttribute('data-active');
  const atFirst = await drawn();
  await links.last().hover();
  await expect(links.last()).toHaveAttribute('data-active');
  await expect.poll(drawn).not.toBe(atFirst);
  await links.nth(1).focus();
  await expect(links.nth(1)).toHaveAttribute('data-active');
  await expect(page.locator('[data-active]')).toHaveCount(1);
});

test('on a phone, the arm follows the list as it scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/');
  const links = page.getByRole('list').getByRole('link');
  await expect(links.first()).toHaveAttribute('data-active');
  await links.last().evaluate((link) => {
    scrollBy(0, link.getBoundingClientRect().top - innerHeight * 0.54);
  });
  await expect(links.last()).toHaveAttribute('data-active');
  await expect(links.last()).toBeInViewport({ ratio: 1 });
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

test('the arm still settles for visitors who allow motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/');
  await expect(page.locator('.arm')).toBeVisible();
  await expect(page.getByRole('link', { name: 'DESIGN.md' })).toHaveAttribute('data-active');
});

test('without 3D graphics, the links are all there and the arm is not', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null });
  });
  await page.goto('/');
  await expect(page.getByRole('list').getByRole('link').first()).toBeVisible();
  await expect(page.locator('.arm')).toBeHidden();
});

test('the robot carries its maker’s copyright line and terms', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.getByRole('main')).toContainText(
    '© 2023 Universal Robots A/S. Use hereof is subject to Universal Robots A/S’ Terms and Conditions for Use of Graphical Documentation.',
  );
  const terms = await page.getByRole('link', { name: 'Terms and Conditions' }).getAttribute('href');
  expect(await (await request.get(terms ?? '')).text()).toContain('GRAPHICAL DOCUMENTATION');
});

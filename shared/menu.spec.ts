import { expect, test, turnOffGraphics } from './test.ts';

const isOutside: ReadonlySet<string> = new Set(['/', '/legal']);
const isInside = (path: string) => path.lastIndexOf('/') > 0;

test.beforeEach(({ page }) => turnOffGraphics(page));

test('the menu leads to every page and marks the one a visitor is on', async ({
  page,
  request,
}) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const listed = [...sitemap.matchAll(/<loc>([^<]+)/g)].map(([, found = '']) => new URL(found));
  const wanted = listed
    .map(({ pathname }) => pathname)
    .filter((path) => !isOutside.has(path) && !isInside(path));
  await page.goto('/');
  const links = page.getByRole('navigation', { name: 'Pages' }).getByRole('link');
  const names = await links.allTextContents();
  const paths = await links.evaluateAll((all) => all.map((link) => link.getAttribute('href')));
  expect(paths.sort()).toEqual(wanted.sort());
  for (const name of names) {
    await page.goto('/');
    await links.filter({ hasText: name }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(name);
    await expect(links).toHaveText(['Home', ...names]);
    await expect(links.and(page.locator('[aria-current="page"]'))).toHaveText(name);
  }
});

test('on a phone, every page has the menu in the same place', async ({ page, request }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const paths = [...sitemap.matchAll(/<loc>([^<]+)/g)].map(
    ([, found = '']) => new URL(found).pathname,
  );
  const inside = paths.filter(isInside).slice(0, 1);
  const opener = page.getByRole('button', { name: 'Menu' });
  for (const path of [...paths.filter((one) => !isInside(one)), ...inside, '/no-such-page']) {
    await page.goto(path);
    expect(await opener.boundingBox(), path).toEqual({ x: 256, y: 20, width: 44, height: 44 });
    await page.getByRole('button', { name: 'Settings' }).click();
    await expect(page.getByRole('radiogroup', { name: 'View' }), path).toBeInViewport({ ratio: 1 });
  }
});

test('on a phone, a button opens the menu, and a tap elsewhere or Escape closes it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/no-such-page');
  const opener = page.getByRole('button', { name: 'Menu' });
  const menu = page.getByRole('navigation', { name: 'Pages' });
  await expect(menu).toBeHidden();
  await opener.click();
  await expect(menu).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await opener.click();
  await page.mouse.click(20, 600);
  await expect(menu).toBeHidden();
  await opener.click();
  await menu.getByRole('link', { name: 'Bookmarks' }).click();
  await expect(page).toHaveURL('/bookmarks');
  await opener.click();
  await menu.getByRole('link', { name: 'Home' }).click();
  await expect(page).toHaveURL('/');
});

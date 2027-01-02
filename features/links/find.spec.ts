import { list } from '../../shared/cards/cards-page.ts';
import { expect, test, turnOffGraphics } from '../../shared/test.ts';

test.beforeEach(async ({ page }) => {
  await turnOffGraphics(page);
  await page.goto('/bookmarks');
});

test('a visitor narrows the links by word and topic', async ({ page }) => {
  const all = await list(page).count();
  const search = page.getByRole('searchbox', { name: 'Search' });
  await search.fill('cube RUWIX');
  await expect(list(page)).toHaveText(/How to Solve a Rubik/);
  await expect(page.getByRole('status')).toHaveText('1 link');
  await search.fill('no such thing');
  await expect(list(page)).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('Nothing matches.');
  await search.fill('');
  await page.getByRole('button', { name: 'Space', exact: true }).click();
  await expect(list(page).getByRole('link')).toHaveText([/Akin/, /NASA/, /Ringwatchers/]);
  await page.getByRole('button', { name: 'All' }).click();
  await expect(list(page)).toHaveCount(all);
});

test('typing anywhere goes into the search, and Escape clears it', async ({ page }) => {
  const search = page.getByRole('searchbox', { name: 'Search' });
  const all = await list(page).count();
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await page.keyboard.type('umami');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('umami');
  await expect(list(page)).toHaveText(/Discovery of Umami/);
  await expect(list(page)).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(list(page).getByRole('link')).toBeFocused();
  await page.keyboard.type('x');
  await expect(search).toHaveValue('umamix');
  await page.keyboard.press('Escape');
  await expect(search).toHaveValue('');
  await expect(list(page)).toHaveCount(all);
  await page.keyboard.press('Escape');
  await expect(search).not.toBeFocused();
});

test('shortcuts and Space keep their own meaning', async ({ page }) => {
  const search = page.getByRole('searchbox', { name: 'Search' });
  for (const keys of ['Control+b', 'Meta+b', 'Alt+b', 'Space']) {
    await page.keyboard.press(keys);
  }
  await expect(search).not.toBeFocused();
  await expect(search).toHaveValue('');
  await page.keyboard.press('/');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
});

test('on a phone, the search stays at the top and shows its first result below it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  const search = page.getByRole('searchbox', { name: 'Search' });
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight / 2));
  await expect.poll(async () => (await page.getByRole('search').boundingBox())?.y).toBe(0);
  await search.fill('nothing like this');
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await search.fill('cube');
  const result = list(page).getByRole('link').first();
  await expect(result).toBeInViewport({ ratio: 1 });
  const { y = 0, height = 0 } = (await search.boundingBox()) ?? {};
  expect((await result.boundingBox())?.y).toBeGreaterThan(y + height);
  const size = await search.evaluate((field) =>
    Number.parseFloat(getComputedStyle(field).fontSize),
  );
  expect(size, 'Safari zooms into a field with smaller text.').toBeGreaterThanOrEqual(16);
});

test('on a phone, the topics are one line that slides sideways', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const topics = page.getByRole('group', { name: 'Topics' });
  const [before, after] = [topics.locator('.before'), topics.locator('.after')];
  const last = topics.getByRole('button', { name: 'Stories' });
  await expect(before).toBeHidden();
  await expect(last).not.toBeInViewport();
  await expect(async () => {
    await after.click({ timeout: 500 });
    await expect(last).toBeInViewport({ ratio: 0.99, timeout: 500 });
  }).toPass();
  await expect(after).toBeHidden();
  await expect(before).toBeVisible();
  await last.click();
  await expect(list(page).getByRole('link').first()).toBeInViewport({ ratio: 1 });
  await topics.getByRole('button', { name: 'Learning' }).click();
  await expect(topics.getByRole('button', { name: 'Learning' })).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => scrollX)).toBe(0);
});

for (const [device, width, height] of [
  ['phone', 390, 664],
  ['computer', 1280, 720],
] as const) {
  test(`on a ${device}, the topics fold into the settings while the page scrolls`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    const topics = page.getByRole('group', { name: 'Topics' });
    const first = list(page).getByRole('link').first();
    const settings = page.getByRole('button', { name: 'Settings' });
    const placeOnPage = () =>
      first.evaluate((link) => Math.round(link.getBoundingClientRect().top + scrollY));
    await expect(topics).toBeVisible();
    const before = await placeOnPage();
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight / 2));
    await expect(topics).toBeHidden();
    expect(await placeOnPage(), 'Folding moves nothing on the page.').toBe(before);
    await settings.click();
    await topics.getByRole('button', { name: 'Stories' }).click();
    await expect(settings).toHaveAttribute('aria-expanded', 'false');
    await expect(list(page).getByRole('link')).toHaveText([/Last Question/, /Coding Machines/]);
    await expect(first).toBeInViewport({ ratio: 1 });
    await expect(topics).toBeInViewport();
  });
}

test('the topics fly into the settings button as the page scrolls', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(() => {
    const { animate } = Element.prototype;
    Element.prototype.animate = function (...how) {
      const flight = animate.apply(this, how);
      if (this.matches('.zapping')) {
        flight.pause();
        flight.currentTime = Number(flight.effect?.getComputedTiming().endTime) - 1;
      }
      return flight;
    };
    scrollTo(0, document.body.scrollHeight / 2);
  });
  const middle = async (selector: string) => {
    const box = await page.locator(selector).boundingBox();
    return box && { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  await expect(page.locator('.zapping')).toBeAttached();
  const [topics, button] = [await middle('.zapping'), await middle('.opener')];
  expect(Math.abs((topics?.x ?? 0) - (button?.x ?? 999))).toBeLessThan(12);
  expect(Math.abs((topics?.y ?? 0) - (button?.y ?? 999))).toBeLessThan(12);
});

test('the topic under a link shows the rest of its group', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.getByRole('searchbox', { name: 'Search' }).fill('coding machines');
  await list(page).getByRole('button', { name: 'Show Stories only' }).click();
  await expect(list(page).getByRole('link')).toHaveText([/Last Question/, /Coding Machines/]);
  await expect(page.getByRole('searchbox', { name: 'Search' })).toHaveValue('');
  const chosen = page.getByRole('group', { name: 'Topics' }).getByRole('button', { pressed: true });
  await expect(chosen).toHaveText('Stories');
  await expect(chosen).toBeInViewport({ ratio: 0.99 });
  expect(page.context().pages(), 'The link itself stays closed.').toHaveLength(1);
});

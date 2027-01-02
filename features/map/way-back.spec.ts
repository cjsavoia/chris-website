import type { Page } from '@playwright/test';
import { expect, test } from '../../shared/test.ts';
import { zoomStep } from './globe/close.ts';

const canvas = (page: Page) => page.locator('.globe canvas');
const steps = (page: Page) => page.getByRole('navigation', { name: 'Where you are' });
const back = (page: Page) => steps(page).getByRole('link', { name: /^Back to/ });
const robot = (page: Page) => page.locator('.arm canvas');
const isStill = (page: Page) => expect(canvas(page)).toHaveAttribute('data-still');
const drawn = (page: Page) =>
  canvas(page).evaluate((globe) => (globe as HTMLCanvasElement).toDataURL());
const pixels = (page: Page): Promise<number[]> =>
  canvas(page).evaluate((globe) => {
    const { width, height } = globe as HTMLCanvasElement;
    const pen = (globe as HTMLCanvasElement).getContext('2d');
    return [...(pen?.getImageData(0, 0, width, height).data ?? [])].filter((_, at) => at % 4 === 0);
  });
const zoomIn = (page: Page) => page.getByRole('button', { name: 'Zoom in' });
const zoomOut = (page: Page) => page.getByRole('button', { name: 'Zoom out' });

const waysOut: Record<string, (page: Page) => Promise<unknown>> = {
  'the arrow, past its country,': async (page) => {
    await back(page).click();
    await expect(page).toHaveURL('/map/united-states');
    await back(page).click();
  },
  'the cross in the search': (page) => page.getByRole('button', { name: 'Clear search' }).click(),
  'the back button of the browser': (page) => page.goBack(),
};

test.beforeEach(({ page }) => page.setViewportSize({ width: 390, height: 844 }));

test('zooming all the way out of a city leads back to everywhere', async ({ page }) => {
  await page.goto('/map/providence');
  for (let step = 0; step < 14 && page.url().endsWith('/providence'); step++) {
    await zoomOut(page).click();
    await isStill(page);
  }
  await expect(page).toHaveURL('/map');
  await expect(steps(page)).toBeHidden();
});

test('the search bar leads up to the city and its country, and leaves the place out', async ({
  page,
}) => {
  await page.goto('/map/providence#the-hot-club');
  await expect(page.locator('[data-picked]')).toContainText('The Hot Club');
  await expect(steps(page)).toHaveText(/^\s*United States\s*Providence\s*$/);
  await steps(page).getByRole('link', { name: 'Providence', exact: true }).click();
  await expect(page).toHaveURL('/map/providence');
  await expect(page.locator('[data-picked]')).toHaveCount(0);
  await steps(page).getByRole('link', { name: 'United States', exact: true }).click();
  await expect(page).toHaveURL('/map/united-states');
});

test('the robot leaves when a visitor picks a city, and stays away', async ({ page }) => {
  await page.goto('/map');
  await expect(robot(page)).toBeVisible();
  await page
    .locator('.areas')
    .getByRole('link', { name: /Boston/ })
    .first()
    .click();
  await expect(robot(page)).toBeHidden();
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(page).toHaveURL('/map');
  await isStill(page);
  await expect(robot(page)).toBeHidden();
  await page.goto('/map/providence#the-hot-club');
  await isStill(page);
  await expect(robot(page)).toBeHidden();
});

test('a place found by searching opens in its city, and back leads to the same search', async ({
  page,
}) => {
  await page.goto('/map');
  const search = page.getByRole('searchbox', { name: 'Search' });
  await search.fill('hot club');
  await expect(robot(page)).toBeHidden();
  await page.getByRole('link', { name: 'The Hot Club' }).click();
  await expect(page).toHaveURL('/map/providence#the-hot-club');
  await expect(page.locator('[data-picked]')).toContainText('The Hot Club');
  await page.goBack();
  await expect(page).toHaveURL('/map');
  await expect(search).toHaveValue('hot club');
  await expect(page.getByRole('link', { name: 'The Hot Club' })).toBeVisible();
});

test.describe(() => {
  test.use({ isDrawn: true });

  for (const [name, leave] of Object.entries(waysOut)) {
    test(`${name} leads from a city back to the same list and the same globe`, async ({ page }) => {
      await page.goto('/map');
      await isStill(page);
      await zoomIn(page).click();
      await isStill(page);
      const before = await drawn(page);
      await page.locator('.areas').getByRole('button', { name: 'Big US cities' }).click();
      const row = page.locator('.areas > li', { hasText: 'Nashville' });
      await row.evaluate((one) => one.scrollIntoView({ block: 'center', behavior: 'instant' }));
      const scroll = await page.evaluate(() => scrollY);
      expect(scroll).toBeGreaterThan(200);
      await row.getByRole('heading', { level: 2 }).click();
      await expect(page).toHaveURL('/map/nashville');
      await leave(page);
      await expect(page).toHaveURL('/map');
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(scroll);
      await expect(row).toBeInViewport();
      if (!name.includes('country')) {
        await expect(row).toHaveAttribute('data-from');
      }
      await expect.poll(() => drawn(page)).toBe(before);
    });
  }

  test('two taps on plus go from a city to its streets, and two on minus bring the same view back', async ({
    page,
  }) => {
    await page.goto('/map/providence');
    await page.waitForLoadState('networkidle');
    await isStill(page);
    const before = await pixels(page);
    await zoomIn(page).click();
    await zoomIn(page).click();
    await isStill(page);
    expect(await pixels(page)).not.toEqual(before);
    expect(zoomStep ** 2).toBeGreaterThan(8);
    await zoomOut(page).click();
    await zoomOut(page).click();
    await isStill(page);
    const after = await pixels(page);
    const changed = after.filter((part, at) => Math.abs(part - (before[at] ?? 0)) > 64);
    expect(changed.length / after.length).toBeLessThan(0.002);
  });
});

import type { Page } from '@playwright/test';
import { expect, test, turnOffGraphics } from '../../shared/test.ts';
import { lensAt, onSphere, type Position, project, turn, type View } from './globe/sphere.ts';

const home: Position = { longitude: -42, latitude: 32 };
const puntaCana: Position = { longitude: -68.372, latitude: 18.555 };

const area = (page: Page, name: string) =>
  page.locator('.areas > li').filter({ has: page.getByRole('heading', { name, exact: true }) });
const placesIn = (page: Page, name: string) => area(page, name).getByRole('link');
const globe = (page: Page) => page.locator('.globe canvas');

const measure = async (
  page: Page,
  center: Position,
): Promise<View & { readonly corner: View['middle'] }> => {
  const box = await globe(page).boundingBox();
  const { x = 0, y = 0, width = 0 } = box ?? {};
  const porthole = width / 2 - 1;
  const middle = { x: width / 2, y: width / 2 };
  return { center, porthole, radius: porthole, middle, corner: { x, y } };
};

const press = async (page: Page, view: Awaited<ReturnType<typeof measure>>, at: Position) => {
  const spot = project(view, lensAt(view.center), onSphere(at));
  expect(spot, 'This place is on the far side of the globe.').toBeDefined();
  await page.mouse.click(view.corner.x + (spot?.x ?? 0), view.corner.y + (spot?.y ?? 0));
};

test('a visitor narrows the places by word and kind', async ({ page }) => {
  await page.goto('/map');
  const status = page.getByRole('status');
  const search = page.getByRole('searchbox', { name: 'Search' });
  await search.fill('quebec chateau');
  await expect(placesIn(page, 'Québec City')).toHaveText(['Hôtel Château Laurier']);
  await expect(status).toHaveText('1 place');
  await page.getByRole('button', { name: 'Food', exact: true }).click();
  await expect(status).toHaveText('Nothing matches.');
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(area(page, 'Québec City')).toContainText('Canada · 4');
  await expect(area(page, 'Venice')).toBeHidden();
  await expect(placesIn(page, 'Québec City').first()).toBeHidden();
});

test('an area opens, closes the one before it, and can be shared', async ({ page }) => {
  await page.goto('/map');
  await expect(globe(page)).toBeVisible();
  await area(page, 'Venice').getByRole('heading').click();
  await expect(placesIn(page, 'Venice')).toBeInViewport();
  await area(page, 'Ottawa').getByRole('heading').click();
  await expect(placesIn(page, 'Venice')).toBeHidden();
  await expect(page).toHaveURL('/map#ottawa');
  await page.reload();
  await expect(placesIn(page, 'Ottawa')).toBeInViewport();
  await area(page, 'Ottawa').getByRole('heading').click();
  await expect(placesIn(page, 'Ottawa')).toBeHidden();
  await expect(page).toHaveURL('/map');
});

test('an area stays under the pointer when the one above it closes', async ({ page }) => {
  await page.goto('/map');
  await area(page, 'Boston').getByRole('heading').click();
  const heading = area(page, 'Sicily').getByRole('heading');
  await heading.scrollIntoViewIfNeeded();
  const before = await heading.boundingBox();
  await heading.click();
  await expect(placesIn(page, 'Boston').first()).toBeHidden();
  await expect(placesIn(page, 'Sicily').first()).toBeVisible();
  const moved = Math.abs(((await heading.boundingBox())?.y ?? 99) - (before?.y ?? 0));
  expect(moved).toBeLessThanOrEqual(1);
});

test('a press on the globe opens the area there, also after a turn and a zoom', async ({
  page,
}) => {
  await page.goto('/map');
  await expect(globe(page)).toBeVisible();
  const view = await measure(page, home);
  await press(page, view, puntaCana);
  await expect(placesIn(page, 'Dominican Republic').first()).toBeInViewport();
  await page.goto('/bookmarks');
  await page.goto('/map');
  await expect(globe(page)).toBeVisible();
  const [x, y] = [view.corner.x + view.middle.x, view.corner.y + view.middle.y];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 90, y + 40);
  await page.mouse.up();
  await expect(placesIn(page, 'Dominican Republic').first()).toBeHidden();
  await page.getByRole('button', { name: 'Zoom in' }).click();
  const { corner } = await measure(page, home);
  const closer = { ...view, corner, center: turn(view, 90, 40), radius: view.radius * 2 };
  await press(page, closer, puntaCana);
  await expect(placesIn(page, 'Dominican Republic').first()).toBeInViewport();
});

test('on a phone, the globe and the first area share the screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/map');
  await expect(globe(page)).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.areas').getByRole('heading').first()).toBeInViewport({ ratio: 1 });
});

test('on a phone, a link to an area shows the globe and the area together', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const time of ['first', 'second']) {
    await page.goto('/map#ottawa');
    await expect(placesIn(page, 'Ottawa').first(), time).toBeInViewport();
    await expect(globe(page), time).toBeInViewport({ ratio: 1 });
  }
});

test('without graphics, the list still opens and searches', async ({ page }) => {
  await turnOffGraphics(page);
  await page.goto('/map');
  await page.getByRole('searchbox', { name: 'Search' }).fill('taormina cocktail');
  await expect(placesIn(page, 'Sicily')).toHaveText(['Daiquiri', 'Morgana Lounge Bar']);
  await expect(globe(page)).toBeHidden();
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });

  test('every area still opens', async ({ page }) => {
    await page.goto('/map');
    await area(page, 'Venice').getByRole('heading').click();
    await expect(placesIn(page, 'Venice')).toHaveText('Venice');
  });
});

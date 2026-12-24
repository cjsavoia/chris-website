import { expect, test } from '@playwright/test';
import { sharePicture } from './preview.ts';
import { placeItem } from './view.ts';

const dot = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

test.beforeEach(async ({ page }) => {
  await page.route('https://tiles.openfreemap.org/**', (route) => route.abort());
  await page.route('/previews/**', (route) => route.abort());
  await page.goto('/map');
});

test('a visitor filters the places by region and by kind', async ({ page }) => {
  const places = page.locator('.map-place');
  const everything = await places.count();
  await page.getByText('Europe', { exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Europe' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'New England' })).toBeHidden();
  await page.getByText('Work trip', { exact: true }).first().click();
  for (const place of await places.filter({ visible: true }).all()) {
    await expect(place).toHaveAttribute('data-kind', 'work');
  }
  await page.getByText('Everywhere').click();
  await page.getByText('Everything').click();
  await expect(places.filter({ visible: true })).toHaveCount(everything);
});

test('choosing a place gives it a link to share', async ({ page }) => {
  await page.getByRole('link', { name: 'Lake Bled', exact: true }).click();
  await expect(page).toHaveURL(/\/map#lake-bled$/);
  await page.reload();
  await expect(page.locator('#lake-bled')).toBeInViewport();
});

test('a rated place shows its rating, note, and where to book', async ({ page }) => {
  const { markup } = placeItem('europe', {
    name: 'A Table',
    kind: 'eat',
    at: [48.85, 2.35],
    book: 'https://resy.com/cities/par/a-table',
    rating: 4,
    note: 'Sit at the bar.',
  });
  await page.setContent(`<ul>${markup}</ul>`);
  const place = page.getByRole('listitem');
  await expect(place).toContainText('4 out of 5');
  await expect(place).toContainText('Sit at the bar.');
  await expect(place.getByRole('link', { name: 'Book on Resy' })).toBeVisible();
  await expect(place.getByRole('link', { name: 'Google Maps' })).toHaveAttribute(
    'href',
    'https://www.google.com/maps/search/A%20Table/@48.85,2.35,13z',
  );
});

test('the map starts and draws', async ({ page }) => {
  await expect(page.locator('.map-canvas canvas')).toBeVisible();
  await expect(page.locator('.map-status')).toBeEmpty();
});

test('the list still works when the browser cannot draw the map', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.reload();
  await expect(page.getByText("This browser can't draw the map")).toBeVisible();
  await page.getByText('Asia', { exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Europe' })).toBeHidden();
});

test('a place shows its share picture, or its coordinates when there is none', async ({ page }) => {
  await page.route('/previews/monet-garden', (route) =>
    route.fulfill({ body: dot, contentType: 'image/gif' }),
  );
  await page.reload();
  const garden = page.locator('#monet-garden');
  await garden.scrollIntoViewIfNeeded();
  await expect(garden.locator('img')).toHaveJSProperty('naturalWidth', 1);
  const spaceX = page.locator('#spacex');
  await spaceX.scrollIntoViewIfNeeded();
  await expect(spaceX.locator('img')).toHaveCount(0);
  await expect(spaceX).toContainText('33.92064 -118.32815');
});

test('the share picture is read from the page of the place', async ({ request }) => {
  const site = 'https://example.com/en/';
  expect(sharePicture('<meta content="/a.jpg?w=1&amp;h=2" property="og:image">', site)?.href).toBe(
    'https://example.com/a.jpg?w=1&h=2',
  );
  expect(
    sharePicture("<meta property='og:image' content='http://cdn.test/b.png'>", site)?.href,
  ).toBe('https://cdn.test/b.png');
  expect(sharePicture('<meta property="og:title" content="No picture">', site)).toBeUndefined();
  expect((await request.get('/previews/no-such-place')).status()).toBe(404);
});

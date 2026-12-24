import { expect, test } from '@playwright/test';
import { sharePicture } from './preview.ts';

const dot = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

test.beforeEach(async ({ page }) => {
  await page.route('https://tiles.openfreemap.org/**', (route) => route.abort());
  await page.route('/previews/**', (route) => route.abort());
  await page.goto('/map');
});

test('a visitor filters the places by city and by kind', async ({ page }) => {
  const places = page.locator('.map-place');
  const everything = await places.count();
  await page.getByText('Paris', { exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Paris' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Boston' })).toBeHidden();
  await page.getByText('Eat', { exact: true }).first().click();
  for (const place of await places.filter({ visible: true }).all()) {
    await expect(place).toHaveAttribute('data-kind', 'eat');
  }
  await page.getByText('Everywhere').click();
  await page.getByText('Everything').click();
  await expect(places.filter({ visible: true })).toHaveCount(everything);
});

test('choosing a place gives it a link to share', async ({ page }) => {
  await page.getByRole('link', { name: 'Septime', exact: true }).click();
  await expect(page).toHaveURL(/\/map#septime$/);
  await page.reload();
  await expect(page.locator('#septime')).toBeInViewport();
});

test('every place opens directions, and booking links name their system', async ({ page }) => {
  for (const place of await page.locator('.map-place').all()) {
    await expect(place.getByRole('link', { name: 'Directions' })).toHaveAttribute(
      'href',
      /^https:\/\/www\.google\.com\/maps\/search\//,
    );
  }
  await expect(page.getByRole('link', { name: 'Book on Resy' }).first()).toHaveAttribute(
    'href',
    /^https:\/\/resy\.com\//,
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
  await page.getByText('Odense', { exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Boston' })).toBeHidden();
});

test('a place shows its share picture, and no empty frame when there is none', async ({ page }) => {
  const frames = page.locator('.map-picture');
  await expect(page.locator('#neptune-oyster .map-picture')).toHaveCount(0);
  await page.route('/previews/neptune-oyster', (route) =>
    route.fulfill({ body: dot, contentType: 'image/gif' }),
  );
  await page.reload();
  await expect(frames.first().locator('img')).toHaveJSProperty('naturalWidth', 1);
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

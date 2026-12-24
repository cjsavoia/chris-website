import { expect, test } from '@playwright/test';
import { sunOverhead } from './globe/sun.ts';
import { idOf } from './places/place.ts';
import { places } from './places.ts';
import { sharePicture } from './preview.ts';
import { placeItem } from './view.ts';

const dot = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const table = {
  name: 'A Table',
  kind: 'eat',
  at: [48.85, 2.35],
  city: 'Paris',
  country: 'France',
  region: 'Europe',
  book: 'https://resy.com/cities/par/a-table',
  rating: 4,
  note: 'Sit at the bar.',
} as const;

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://tiles.openfreemap.org/**', (route) => route.abort());
  await page.route('/previews/**', (route) => route.abort());
  await page.route('/map', async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    const { markup } = placeItem(table);
    await route.fulfill({ response, body: body.replace('</ol>', `${markup}</ol>`) });
  });
  await page.goto('/map');
});

test('a visitor finds places by region, kind, stars and words', async ({ page }) => {
  const shown = page.locator('.map-place').filter({ visible: true });
  const everything = await shown.count();
  await page.getByLabel('Region').selectOption('Europe');
  await page.getByLabel('Type').selectOption('Work trip');
  for (const place of await shown.all()) {
    await expect(place).toContainText('Work trip · Europe');
  }
  await page.getByLabel('Region').selectOption('Everywhere');
  await page.getByLabel('Type').selectOption('Everything');
  await expect(shown).toHaveCount(everything);
  await page.getByRole('combobox', { name: 'Stars' }).selectOption('4');
  await expect(shown.first()).toContainText('A Table');
  await page.getByRole('searchbox').fill('paris BAR');
  await expect(shown).toHaveCount(1);
  await expect(page.getByText('1 place', { exact: true })).toBeVisible();
});

test('a long list opens a page at a time', async ({ page }) => {
  const shown = page.locator('.map-place').filter({ visible: true });
  await expect(shown).toHaveCount(60);
  await page.getByRole('button', { name: 'Show more places' }).click();
  await expect(shown).toHaveCount(120);
  await page.getByRole('searchbox').fill('lake bled');
  await expect(page.getByRole('button', { name: 'Show more places' })).toBeHidden();
});

test('the best places come first', async ({ page }) => {
  const first = page.locator('.map-place').first();
  await expect(first.getByRole('img', { name: /^[1-5] out of 5 stars$/ })).toBeVisible();
  await page.getByLabel('Order').selectOption('North to south');
  await expect(first).toContainText('Elmendorf');
});

test('a rated place shows its stars, note and where to book', async ({ page }) => {
  const place = page.locator('#a-table-paris');
  await place.getByRole('heading').click();
  await expect(place.getByRole('img', { name: '4 out of 5 stars' })).toBeVisible();
  await expect(place).toContainText('Food · Paris, France');
  await expect(place).toContainText('Sit at the bar.');
  await expect(place).toContainText(/[\d,]+ miles from Boston\. .*sun .*horizon/);
  await expect(place.getByRole('link', { name: 'Book on Resy' })).toBeVisible();
  await expect(place.getByRole('link', { name: 'Google Maps' })).toHaveAttribute(
    'href',
    'https://www.google.com/maps/search/A%20Table/@48.85,2.35,13z',
  );
});

test('an opened place gets a link to share, and the globe takes a visitor back', async ({
  page,
}) => {
  const back = page.getByRole('button', { name: 'Back to the globe' });
  await expect(back).toBeHidden();
  await page.getByRole('searchbox').fill('lake bled');
  await page.getByRole('heading', { name: 'Lake Bled', exact: true }).click();
  await expect(page).toHaveURL(/\/map#lake-bled$/);
  await page.reload();
  const maps = page.locator('#lake-bled').getByRole('link', { name: 'Google Maps' });
  await expect(maps).toBeInViewport();
  await back.click();
  await expect(maps).toBeHidden();
  await expect(page).toHaveURL(/\/map$/);
});

test('touching a light on the globe opens that place', async ({ page }) => {
  await page.getByRole('searchbox').fill('lake bled');
  const { width, height } = (await page.locator('.map-canvas').boundingBox()) ?? {};
  await expect(async () => {
    await page
      .locator('.map-canvas')
      .click({ position: { x: (width ?? 0) / 2, y: ((height ?? 0) + 124) / 2 } });
    await expect(page).toHaveURL(/#lake-bled$/, { timeout: 500 });
  }).toPass();
});

test('a visitor can ask to be taken somewhere', async ({ page }) => {
  await page.getByRole('button', { name: 'Take me somewhere' }).click();
  await expect(page).toHaveURL(/\/map#.+/);
  await expect(page.locator('.map-place details[open]')).toHaveCount(1);
});

test('the list still works when the browser cannot draw the map', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.reload();
  await expect(page.getByText("This browser can't draw the map")).toBeVisible();
  await page.getByLabel('Region').selectOption('Asia');
  await expect(page.getByRole('heading', { name: 'Paris', exact: true })).toBeHidden();
});

test('a place shows its share picture when there is one', async ({ page }) => {
  await page.route('/previews/monet-garden', (route) =>
    route.fulfill({ body: dot, contentType: 'image/gif' }),
  );
  await page.getByRole('searchbox').fill('monet garden');
  await page.getByRole('heading', { name: 'Monet Garden' }).click();
  await expect(page.locator('#monet-garden img')).toHaveJSProperty('naturalWidth', 1);
  await page.getByRole('searchbox').fill('spacex');
  await page.getByRole('heading', { name: 'SpaceX' }).click();
  await expect(page.locator('#spacex .map-picture')).toHaveCount(0);
});

test('every place has its own link and is somewhere on Earth', () => {
  expect(new Set(places.map(idOf)).size).toBe(places.length);
  for (const { name, at } of places) {
    expect(Math.abs(at[0]), name).toBeLessThanOrEqual(90);
    expect(Math.abs(at[1]), name).toBeLessThanOrEqual(180);
  }
});

test('the sun is overhead where it should be', () => {
  const [juneLongitude, juneLatitude] = sunOverhead(Date.UTC(2026, 5, 21, 12));
  expect(juneLongitude).toBeCloseTo(0.5, 0);
  expect(juneLatitude).toBeCloseTo(23.44, 1);
  const [decemberLongitude, decemberLatitude] = sunOverhead(Date.UTC(2026, 11, 21, 18));
  expect(decemberLongitude).toBeCloseTo(-90.5, 0);
  expect(decemberLatitude).toBeCloseTo(-23.44, 1);
});

test('the share picture is read from the page of the place', async ({ request }) => {
  const site = 'https://example.com/en/';
  expect(sharePicture('<meta content="/a.jpg?w=1&amp;h=2" property="og:image">', site)?.href).toBe(
    'https://example.com/a.jpg?w=1&h=2',
  );
  expect(
    sharePicture("<meta property='og:image' content='http://cdn.test/b.png'>", site)?.href,
  ).toBe('https://cdn.test/b.png');
  expect(sharePicture('{"image":["https:\\/\\/example.com\\/c.jpg"]}', site)?.pathname).toBe(
    '/c.jpg',
  );
  expect(sharePicture('<img src="logo.svg"><img src="room.jpg">', site)?.pathname).toBe(
    '/en/room.jpg',
  );
  expect(sharePicture('<meta property="og:title" content="No picture">', site)).toBeUndefined();
  expect((await request.get('/previews/no-such-place')).status()).toBe(404);
});

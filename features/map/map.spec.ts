import type { Page } from '@playwright/test';
import { expect, test, turnOffGraphics } from '../../shared/test.ts';
import { groups } from './groups.ts';

const countIn = (name: string) => groups.find((one) => one.name === name)?.places.length ?? 0;
const item = (page: Page, name: string) =>
  page.locator('.areas > li').filter({
    has: page.getByRole('heading', { name, level: 2, exact: true, includeHidden: true }),
  });
const placesIn = (page: Page, name: string) => item(page, name).locator('ul').getByRole('link');
const chosen = (page: Page) => page.locator('.chosen');
const search = (page: Page) => page.getByRole('searchbox', { name: 'Search' });
const kinds = (page: Page) => page.getByRole('group', { name: 'Kinds' }).locator('p > *');
const watchClipboard = async (page: Page) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: (text: string) => Promise.resolve(Object.assign(window, { text })) },
    });
  });
  return () => page.evaluate(() => (window as unknown as { text: string }).text);
};

test('a visitor finds a place by its words, and the city it is in', async ({ page }) => {
  await page.goto('/map');
  const status = page.getByRole('status');
  await search(page).fill('quebec chateau');
  await expect(placesIn(page, 'Québec City')).toHaveText(['Hôtel Château Laurier']);
  await expect(status).toHaveText('1 place');
  await search(page).fill('nowhere at all');
  await expect(status).toHaveText('Nothing matches.');
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(item(page, 'Québec City')).toContainText('Canada · 7');
  await expect(placesIn(page, 'Québec City').first()).toBeHidden();
});

test('a city comes first, then only the kinds it has, and back leads out again', async ({
  page,
}) => {
  await page.goto('/map');
  await item(page, 'Paris').getByRole('heading').click();
  await expect(page).toHaveURL('/map/paris');
  await expect(page).toHaveTitle('Paris · Map by Chris Savoia');
  await expect(chosen(page)).toContainText(`France · ${countIn('Paris')} places`);
  await expect(search(page)).toHaveValue('Paris');
  await expect(kinds(page).first()).toHaveText(`All ${countIn('Paris')}`);
  await expect(page.getByRole('button', { name: /^Work/ })).toBeHidden();
  await page.getByRole('button', { name: /^Stays/ }).click();
  await expect(page).toHaveURL('/map/paris?kind=stays');
  const shown = placesIn(page, 'Paris').filter({ visible: true });
  const count = await shown.count();
  await expect(page.getByRole('button', { name: /^Stays/ })).toHaveText(`Stays ${count}`);
  await page.reload();
  await expect(shown).toHaveCount(count);
  await page.goBack();
  await expect(page).toHaveURL('/map');
  await expect(chosen(page)).toBeHidden();
  await expect(item(page, 'Boston')).toBeVisible();
});

test('a country is found by name, lists its cities, and passes the kind on', async ({ page }) => {
  await page.goto('/map');
  await search(page).fill('italy');
  await search(page).press('Enter');
  await expect(page).toHaveURL('/map/italy');
  await expect(chosen(page)).toContainText(`${countIn('Italy')} places`);
  const cities = page.locator('.areas > li').filter({ visible: true });
  await expect(cities).toHaveCount(8);
  await page.getByRole('button', { name: /^Food/ }).click();
  await expect(placesIn(page, 'Sicily').first()).toBeVisible();
  await item(page, 'Sicily').getByRole('heading').click();
  await expect(page).toHaveURL('/map/sicily?kind=food');
  await chosen(page).getByRole('link', { name: 'Italy' }).click();
  await expect(page).toHaveURL(/\/map\/italy/);
});

test('typing over a city searches everywhere', async ({ page }) => {
  await page.goto('/map/providence');
  await expect(search(page)).toHaveValue('Providence');
  await page.keyboard.type('venice');
  await expect(search(page)).toHaveValue('venice');
  await expect(page).toHaveURL('/map');
  await expect(item(page, 'Venice')).toBeVisible();
});

test('a place shows its note, opens in both maps and has its own link', async ({ page }) => {
  await page.goto('/map/providence');
  const place = page.locator('[data-picked]');
  await page.getByRole('link', { name: 'The Hot Club' }).click();
  await expect(place).toContainText('Best summer views');
  await expect(page).toHaveURL('/map/providence#the-hot-club');
  const apple = new URL(
    (await place.getByRole('link', { name: 'Apple Maps' }).getAttribute('href')) ?? '',
  );
  expect(apple.searchParams.get('query')).toBe('The Hot Club');
  expect(apple.searchParams.get('center')).toBe('41.81725,-71.40166');
  const google = place.getByRole('link', { name: 'Google Maps' });
  await expect(google).toHaveAttribute('href', /query=The%20Hot%20Club%2C%20Providence$/);
  await page.reload();
  await expect(place).toContainText('The Hot Club');
  await page.keyboard.press('Escape');
  await expect(place).toHaveCount(0);
  await expect(page).toHaveURL('/map/providence');
});

test('a place says what and where it is, and its street copies the whole address', async ({
  page,
}) => {
  const copied = await watchClipboard(page);
  await page.goto('/map/providence#al-forno-restaurant');
  const place = page.locator('[data-picked]');
  await expect(place.locator('.about')).toHaveText(
    'Italian restaurant, the birthplace of grilled pizza',
  );
  await expect(place.locator('.where')).toHaveText(
    'Fox Point, Providence, Rhode Island, United States',
  );
  await place.getByRole('button', { name: 'Copy address' }).click();
  await expect(place.getByRole('button', { name: /Address copied/ })).toBeVisible();
  expect(await copied()).toBe('577 S Water St, Providence, RI 02903, United States');
});

test('a place without an address has nothing to copy', async ({ page }) => {
  await page.goto('/map/galway-and-clare#cliffs-of-moher');
  const place = page.locator('[data-picked]');
  await expect(place.locator('.where')).toHaveText('Liscannor, County Clare, Ireland');
  await expect(place.getByRole('button', { name: 'Share' })).toBeVisible();
  await expect(place.getByRole('button', { name: 'Copy address' })).toHaveCount(0);
});

test('a long name stays clear of the button that closes its card', async ({ page }) => {
  await page.goto('/map/providence#al-forno-restaurant');
  const place = page.locator('[data-picked]');
  const words = await place.getByRole('link', { name: 'Al Forno' }).evaluate((name) => {
    const range = document.createRange();
    range.selectNodeContents(name);
    return Math.max(...[...range.getClientRects()].map(({ right }) => right));
  });
  const close = await place.locator('.close').boundingBox();
  expect(words).toBeLessThanOrEqual(close?.x ?? 0);
});

test('a city and a place can be shared, and a city exported', async ({ page, request }) => {
  const copied = await watchClipboard(page);
  await page.goto('/map/providence?kind=food');
  await chosen(page).getByText('Share', { exact: true }).click();
  await chosen(page)
    .getByRole('button', { name: /^Share this page/ })
    .click();
  await expect(chosen(page).getByRole('button')).toContainText('Link copied');
  expect(new URL(await copied()).pathname).toBe('/map/providence');
  const file = await chosen(page)
    .getByRole('link', { name: 'Google My Maps' })
    .getAttribute('href');
  const places = await (await request.get(file ?? '')).text();
  expect(places.match(/<Placemark>/g)).toHaveLength(countIn('Providence'));
  expect(places).toContain('<coordinates>-71.40166,41.81725</coordinates>');
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: 'The Hot Club' }).click();
  await page.locator('[data-picked]').getByRole('button', { name: 'Share' }).click();
  await expect.poll(copied).toMatch(/\/map\/providence#the-hot-club$/);
});

test('without graphics, the list still opens and searches', async ({ page }) => {
  await turnOffGraphics(page);
  await page.goto('/map');
  await search(page).fill('taormina cocktail');
  await expect(placesIn(page, 'Sicily')).toHaveText(['Daiquiri', 'Morgana Lounge Bar']);
  await expect(page.locator('.globe')).toBeHidden();
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });

  test('a city still has its page, with its places and its file', async ({ page }) => {
    await page.goto('/map');
    await item(page, 'Venice').getByRole('heading').click();
    await expect(page).toHaveURL('/map/venice');
    await expect(placesIn(page, 'Venice')).toHaveText('Venice');
    await chosen(page).getByText('Share', { exact: true }).click();
    await expect(chosen(page).getByRole('link', { name: 'Google My Maps' })).toBeVisible();
  });
});

test('a city lists its places by neighborhood, which a visitor can search for', async ({
  page,
}) => {
  await page.goto('/map/providence');
  const parts = page.locator('.parts section').filter({ visible: true });
  await expect(parts.first().getByRole('heading')).toHaveText('Federal Hill');
  await expect(parts.filter({ hasText: 'Al Forno' }).getByRole('heading')).toHaveText('Fox Point');
  await page.getByRole('button', { name: /^Drinks/ }).click();
  await expect(parts).toHaveCount(1);
  await page.goto('/map');
  await search(page).fill('federal hill');
  await expect(placesIn(page, 'Providence').filter({ visible: true }).first()).toBeVisible();
});

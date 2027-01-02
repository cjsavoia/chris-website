import { expect, test } from '../../shared/test.ts';
import { places, towns } from './groups.ts';
import { slugOf } from './words.ts';

test('a town is never a place as well', () => {
  const names = new Set(towns.map(({ area, name }) => `${name}, ${area}`));
  expect(places.filter(({ area, name }) => names.has(`${name}, ${area}`))).toEqual([]);
  const wholeTown = /^(city|town|village|port town|capital)( (in|on|of|with|near)\b|$)/i;
  expect(
    places.filter(({ description }) => wholeTown.test(description ?? '')).map(({ name }) => name),
    'Move these to the towns in content.sql.',
  ).toEqual([]);
});

test('every town is a heading with its dot, and a link to it shows it without a card', async ({
  page,
}) => {
  for (const area of new Set(towns.map((one) => one.area))) {
    const inside = towns.filter((one) => one.area === area);
    const text = await (await page.request.get(`/map/${slugOf(area)}`)).text();
    for (const { name } of inside) {
      expect(text, area).toContain(`data-town="${name}"`);
    }
  }
  await page.goto('/map/sicily#trapani');
  await expect(page.getByRole('heading', { name: 'Trapani' })).toBeVisible();
  await expect(page.locator('[data-picked]')).toHaveCount(0);
  await page.goto('/map');
  await page.getByRole('searchbox', { name: 'Search' }).fill('trapani');
  await page.getByRole('link', { name: 'Trapani', exact: true }).click();
  await expect(page).toHaveURL('/map/sicily#trapani');
});

test('a town he went to for work is among the work', async ({ page }) => {
  await page.goto('/map/milwaukee');
  await expect(page.locator('.areas > li:not([hidden]) .spot[data-kind="Work"]')).toHaveCount(3);
  await page.goto('/map/chicago?kind=work');
  await expect(page.locator('.spot[data-kind="Work"]').first()).toBeAttached();
});

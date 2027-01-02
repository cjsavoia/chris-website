import { existsSync, globSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { eq } from 'drizzle-orm';
import { database } from '../../shared/database/database.ts';
import { dot, middleOf, onSphere } from './globe/sphere.ts';
import { groups, towns } from './groups.ts';
import { pictureOf } from './picture.ts';
import { area, place } from './tables.ts';
import { slugOf } from './words.ts';

const kilometersAcrossEarth = 6371;
const farthestFromItsArea = 350;

test('every place is close to the rest of its area, and every area has a place or a town', async () => {
  const places = [...(await database.select().from(place)), ...towns];
  for (const { name } of await database.select().from(area)) {
    const inside = places.filter((one) => one.area === name);
    expect(inside.length, name).toBeGreaterThan(0);
    const middle = middleOf(inside.map(onSphere));
    for (const one of inside) {
      const angle = Math.acos(Math.min(dot(onSphere(one), middle), 1));
      expect(angle * kilometersAcrossEarth, `${one.name}, ${name}`).toBeLessThan(
        farthestFromItsArea,
      );
    }
  }
});

test('a closed place keeps its row, and is nowhere on the site', async () => {
  const closed = await database.select().from(place).where(eq(place.closed, true));
  expect(closed.length).toBeGreaterThan(0);
  const files = globSync(['dist/map.html', 'dist/map/*.html']);
  const site = files.map((file) => readFileSync(file, 'utf8')).join('');
  const shown = closed.filter(({ name, latitude, longitude }) =>
    [`>${name}<`, `"${longitude},${latitude}"`, `>${longitude},${latitude}<`].some((text) =>
      site.includes(text),
    ),
  );
  expect(shown.map(({ name }) => name)).toEqual([]);
});

test('every city, country and place has an address of its own', () => {
  const pages = groups.map(({ name }) => slugOf(name));
  expect(pages.filter((slug, index) => !slug || pages.indexOf(slug) !== index)).toEqual([]);
  for (const { name, places } of groups.filter(({ areas }) => areas.length === 1)) {
    const slugs = places.map((one) => slugOf(one.name));
    expect(
      slugs.filter((slug, index) => !slug || slugs.indexOf(slug) !== index),
      name,
    ).toEqual([]);
  }
});

test('every city and country has a picture for when it is shared', () => {
  const missing = groups.filter(({ name }) => !existsSync(`features/map${pictureOf(name).path}`));
  expect(
    missing.map(({ name }) => name),
    'Run `npm run pictures`.',
  ).toEqual([]);
});

test('no row repeats the name of its page', async ({ page }) => {
  for (const path of ['/map/italy', '/map/slovenia']) {
    await page.goto(path);
    const name = await page.locator('.chosen h2').textContent();
    await expect(
      page.locator('.areas > li > a small span').filter({ visible: true, hasText: name ?? '' }),
    ).toHaveCount(0);
  }
});

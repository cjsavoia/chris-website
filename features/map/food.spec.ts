import { expect, test } from '../../shared/test.ts';
import type { Cuisine } from './cuisines.ts';
import { places } from './groups.ts';

const alsoSaid: Partial<Record<Cuisine, RegExp>> = {
  'Asian fusion': /asian/i,
  Bakery: /pastry|macarons|cakes/i,
  Breakfast: /brunch|biscuit/i,
  Burgers: /burger|slider/i,
  Café: /coffee/i,
  'Cajun and Creole': /cajun|creole/i,
  Canadian: /québ/i,
  Chinese: /hong kong|taiwanese|shanghai|sichuan/i,
  Coffee: /coffee|café/i,
  'Ice cream': /gelato/i,
  International: /italian and mexican/i,
  Italian: /sicilian/i,
  Japanese: /ramen/i,
  Mexican: /taco|taqueria/i,
  Pizza: /pizzeria/i,
  Sandwiches: /sandwich|po’boy|cheesesteak/i,
  Scandinavian: /danish|nordic/i,
  Seafood: /oyster|fish/i,
  Southern: /chicken/i,
};

test('the card of every restaurant says what it serves', () => {
  const silent = places
    .filter(({ kind }) => kind === 'Food')
    .filter(({ cuisine, description }) => {
      const words = description?.toLowerCase() ?? '';
      const isSaid = cuisine && words.includes(cuisine.toLowerCase().replace(/s$/, ''));
      return !(isSaid || (cuisine && alsoSaid[cuisine]?.test(words)));
    })
    .map(({ name, cuisine, description }) => `${name}: ${cuisine}, but "${description}"`);
  expect(silent, 'Name the cuisine in these descriptions.').toEqual([]);
});

test('a card shows what a place serves, and a sight has no food on it', async ({ page }) => {
  await page.goto('/map/boston#shojo');
  const place = page.locator('[data-picked]');
  await expect(place.locator('.about')).toHaveText('Asian fusion gastropub');
  await expect(place.locator('[data-food="noodles"]')).toBeVisible();
  await page.goto('/map/boston#la-famiglia-giorgios');
  await expect(place.locator('[data-food="pasta"]')).toBeVisible();
  await page.goto('/map/boston#old-state-house');
  await expect(place.locator('.about')).toBeVisible();
  await expect(place.locator('[data-food]')).toHaveCount(0);
});

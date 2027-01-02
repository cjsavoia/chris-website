import type { Page } from '@playwright/test';
import { expect, test } from '../../shared/test.ts';
import { places, towns } from './groups.ts';
import { addressOf } from './words.ts';

test('a town is never a place as well', () => {
  const names = new Set(towns.map(({ area, name }) => `${name}, ${area}`));
  expect(places.filter(({ area, name }) => names.has(`${name}, ${area}`))).toEqual([]);
  const wholeTown = /^(city|town|village|port town|capital)( (in|on|of|with|near)\b|$)/i;
  expect(
    places.filter(({ description }) => wholeTown.test(description ?? '')).map(({ name }) => name),
    'Move these to the towns in content.sql.',
  ).toEqual([]);
});

const card = (page: Page) => page.locator('[data-picked]');

test('every dot has a name, says what it is, and has something to copy', async ({ page }) => {
  await page.goto('/map');
  const paths = [...new Set([...places, ...towns].map(({ area }) => addressOf(area)))];
  const silent = await page.evaluate(
    (addresses) =>
      Promise.all(
        addresses.map(async (address) => {
          const text = await (await fetch(address)).text();
          const dots = [
            ...new DOMParser().parseFromString(text, 'text/html').querySelectorAll('[data-at]'),
          ];
          const isSilent = (dot: Element) =>
            !(
              dot.querySelector('a')?.textContent.trim() &&
              dot.querySelector('.about')?.textContent.trim() &&
              dot.getAttribute('data-copied')
            );
          return dots.length === 0 ? [address] : dots.filter(isSilent).map((dot) => dot.outerHTML);
        }),
      ).then((all) => all.flat()),
    paths,
  );
  expect(silent).toEqual([]);
});

test('a town without places opens its card at once, and the arrow leads straight out', async ({
  page,
}) => {
  await page.goto('/map/italy');
  const listed = page.locator('.areas').getByRole('link');
  for (const [name, description] of [
    ['Venice', 'City of canals in a lagoon'],
    ['Piedmont', 'Region around Turin, below the Alps'],
  ] as const) {
    await listed.filter({ hasText: name }).first().click();
    await expect(page).toHaveURL(new RegExp(`/map/${name.toLowerCase()}$`));
    await expect(card(page)).toContainText(name);
    await expect(card(page).locator('.about')).toHaveText(description);
    await expect(card(page).getByRole('button', { name: 'Copy location' })).toBeVisible();
    await page.getByRole('link', { name: 'Back to Italy' }).click();
    await expect(page).toHaveURL('/map/italy');
    await expect(card(page)).toHaveCount(0);
  }
});

test('a tap on the dot of a town opens its card', async ({ page }) => {
  await page.goto('/map/venice');
  const canvas = page.locator('.globe canvas');
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(card(page)).toHaveCount(0);
  await expect(canvas).toHaveAttribute('data-still');
  const { x = 0, y = 0, width = 0, height = 0 } = (await canvas.boundingBox()) ?? {};
  const isOverDot = () => canvas.evaluate((globe) => globe.style.cursor === 'pointer');
  for (let at = 0; at < 400 && !(await isOverDot()); at++) {
    await page.mouse.move(x + width * (((at % 20) + 0.5) / 20), y + (height * (at / 20)) / 20);
  }
  expect(await isOverDot()).toBe(true);
  await page.mouse.down();
  await page.mouse.up();
  await expect(card(page).locator('.about')).toHaveText('City of canals in a lagoon');
});

test('every town is a heading that opens its card, from its list, a link or a search', async ({
  page,
}) => {
  const about = card(page).locator('.about');
  await page.goto('/map/sicily');
  await page.getByRole('heading', { name: 'Trapani' }).getByRole('link').click();
  await expect(page).toHaveURL('/map/sicily#trapani');
  await expect(about).toHaveText('Port city known for its salt pans');
  await page.reload();
  await expect(about).toHaveText('Port city known for its salt pans');
  await page.goto('/map');
  await page.getByRole('searchbox', { name: 'Search' }).fill('trapani');
  await page.getByRole('heading', { name: 'Trapani' }).getByRole('link').click();
  await expect(page).toHaveURL('/map/sicily#trapani');
  await expect(about).toHaveText('Port city known for its salt pans');
});

test('a town he went to for work is among the work', async ({ page }) => {
  await page.goto('/map/milwaukee');
  const work = page.locator('.areas > li:not([hidden]) [data-town][data-kind="Work"]');
  await expect(work).toHaveCount(3);
  await page.goto('/map/chicago?kind=work');
  await expect(work.filter({ hasText: 'skyscrapers' })).toBeVisible();
});

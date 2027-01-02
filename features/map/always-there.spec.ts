import type { Page } from '@playwright/test';
import { expect, test } from '../../shared/test.ts';
import { aimCamera } from './globe/camera.ts';
import { fly } from './globe/flight.ts';
import { onSphere, type Position } from './globe/sphere.ts';
import { standTowers, type Tower } from './globe/towers.ts';
import { areas } from './groups.ts';
import { home } from './tables.ts';

const frame = { width: 390, height: 360, isPhone: true };
const smallestDot = 3;
const smallestPlace = 5;
const boston: Position = { longitude: -71.06, latitude: 42.36 };
const zooms = [1, 2, 8, 40, 300, 2000, 9000, 24_000];

const towerAt = (at: Position, isPlace: boolean): Tower<string> => ({
  at: onSphere(at),
  count: 1,
  isLit: true,
  shade: 'beam',
  isFaint: false,
  isPicked: false,
  isPointed: false,
  isPlace,
  isTown: false,
  isOpen: false,
  text: 'Boston',
  target: 'Boston',
});

const pixelsLike = (page: Page, color: string) =>
  page.locator('.globe canvas').evaluate((canvas, wanted) => {
    const { width, height } = canvas as HTMLCanvasElement;
    const pen = (canvas as HTMLCanvasElement).getContext('2d');
    const { data } = pen?.getImageData(0, 0, width, height) ?? { data: [] };
    const [red, green, blue] = (wanted.match(/\d+/g) ?? []).map(Number);
    let count = 0;
    for (let at = 0; at < data.length; at += 4) {
      count += Number(data[at] === red && data[at + 1] === green && data[at + 2] === blue);
    }
    return count;
  }, color);

const colorOf = (page: Page, kind: string) =>
  page
    .getByRole('button', { includeHidden: true, name: new RegExp(`^${kind}`) })
    .evaluate((pill) => getComputedStyle(pill, '::before').borderTopColor);

test('every city and place has a dot that is easy to see', () => {
  for (const zoom of zooms) {
    const camera = aimCamera({ center: boston, zoom }, frame);
    for (const isPlace of [false, true]) {
      const [dot] = standTowers(camera, [towerAt(boston, isPlace)], 1);
      expect(dot?.radius, `zoomed ${zoom} times`).toBeGreaterThanOrEqual(
        isPlace ? smallestPlace : smallestDot,
      );
    }
  }
});

test('north stays up, however a visitor turns the globe', () => {
  let center = boston;
  const drags = Array.from({ length: 400 }, (_, step) => [
    Math.sin(step * 1.7) * 160,
    Math.cos(step * 0.31) * 190,
  ]);
  for (const [index, [across = 0, down = 0]] of drags.entries()) {
    const zoom = zooms[index % zooms.length] ?? 1;
    center = aimCamera({ center, zoom }, frame).drag(across, down);
    expect(Math.abs(center.latitude)).toBeLessThan(80);
    const camera = aimCamera({ center, zoom }, frame);
    const here = camera.toScreen(onSphere(center));
    const north = { ...center, latitude: center.latitude + 1 / zoom };
    const above = camera.toScreen(onSphere(north));
    expect(above?.x).toBeCloseTo(here?.x ?? 0, 3);
    expect(above?.y ?? 999).toBeLessThan(here?.y ?? 0);
  }
});

test('the globe follows the finger that turns it', () => {
  for (const zoom of zooms) {
    const before = aimCamera({ center: boston, zoom }, frame).toScreen(onSphere(boston));
    const center = aimCamera({ center: boston, zoom }, frame).drag(30, 20);
    const after = aimCamera({ center, zoom }, frame).toScreen(onSphere(boston));
    expect((after?.x ?? 0) - (before?.x ?? 0)).toBeGreaterThan(15);
    expect((after?.y ?? 0) - (before?.y ?? 0)).toBeGreaterThan(10);
  }
});

test('a flight between two cities takes the short way, and never passes over a pole', () => {
  const tokyo = { longitude: 139.7, latitude: 35.7 };
  const flight = fly({ center: boston, radius: 1 }, { center: tokyo, radius: 1 }, 1, 0);
  for (let now = 0; !flight.isOver(now); now += 20) {
    const { longitude, latitude } = flight.at(now).center;
    expect(Math.abs(longitude - boston.longitude)).toBeLessThanOrEqual(180);
    expect(latitude).toBeGreaterThanOrEqual(tokyo.latitude);
    expect(latitude).toBeLessThanOrEqual(boston.latitude);
  }
});

for (const leave of ['clear', 'back'] as const) {
  test(`the cities are on the globe again after a search, a place and ${leave}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/map');
    await page.getByRole('searchbox', { name: 'Search' }).fill('hot club');
    await page.getByRole('link', { name: 'The Hot Club' }).click();
    await page.keyboard.press('Escape');
    await page.getByRole('searchbox', { name: 'Search' }).fill('providence');
    await page.getByRole('searchbox', { name: 'Search' }).press('Enter');
    await expect(page).toHaveURL('/map/providence');
    const red = await colorOf(page, 'Food');
    await page.getByRole('button', { name: 'Zoom in' }).click();
    await page.getByRole('button', { name: 'Zoom in' }).click();
    if (leave === 'clear') {
      await page.getByRole('button', { name: 'Clear search' }).click();
    } else {
      await page.goBack();
      await page.getByRole('searchbox', { name: 'Search' }).fill('');
    }
    await expect(page).toHaveURL('/map');
    await expect.poll(() => pixelsLike(page, red)).toBeGreaterThan(1500);
  });
}

test('a dot has the color of its kind, as the filters do', async ({ page }) => {
  await page.goto('/map/paris');
  await expect(page.locator('.globe canvas')).toHaveAttribute('data-still');
  const colors: string[] = [];
  for (const kind of ['Food', 'Drinks', 'Sights', 'Shops']) {
    await expect
      .poll(async () => pixelsLike(page, await colorOf(page, kind)), kind)
      .toBeGreaterThan(40);
    colors.push(await colorOf(page, kind));
  }
  expect(new Set(colors).size).toBe(colors.length);
});

test('the list goes from a part of the world to its countries or regions, and then to cities', async ({
  page,
}) => {
  await page.goto('/map');
  const rows = page.locator('.areas > li').filter({ visible: true });
  const opener = (name: string) => page.locator('.areas').getByRole('button', { name });
  const shown = async () =>
    (await rows.allInnerTexts()).map((text) => text.replaceAll(/\s+|\d+/g, ' ').trim());
  const world = ['United States', 'Europe', 'Latin America', 'Canada', 'Asia'];
  await expect(page.locator('.areas > [data-heading]')).toHaveText(
    world.map((name) => new RegExp(`^\\s*${name}`)),
  );
  expect((await shown()).slice(0, 5)).toEqual([
    'United States',
    'United States',
    'New England',
    'Massachusetts',
    'Boston',
  ]);

  await opener('Europe').click();
  const lands = areas.filter(({ part }) => part === 'Europe').map(({ country }) => country);
  expect(await shown()).toEqual([...world.slice(0, 2), ...new Set(lands), ...world.slice(2)]);
  await opener('France').click();
  expect((await shown()).slice(2, 5)).toEqual(['France', 'France', 'Paris']);
  await opener('Italy').click();
  await expect(rows.filter({ hasText: 'Paris' })).toHaveCount(0);

  await opener('United States').click();
  await opener('Midwest').click();
  const midwest = await shown();
  expect(midwest[midwest.indexOf('Illinois') + 1]).toBe('Chicago');
});

test('a state is in one region, and a country in one part of the world', () => {
  const homes = new Map<string, Set<string>>();
  for (const { within, country, part } of areas) {
    for (const name of country === home ? [within] : [within, country]) {
      homes.set(name, (homes.get(name) ?? new Set()).add(part));
    }
  }
  expect([...homes].filter(([, all]) => all.size > 1).map(([name]) => name)).toEqual([]);
});

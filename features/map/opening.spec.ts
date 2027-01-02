import type { Page } from '@playwright/test';
import { expect, test } from '../../shared/test.ts';
import { aimCamera } from './globe/camera.ts';
import { fly, type Stop } from './globe/flight.ts';
import { farthest, home, origin } from './globe/home.ts';
import { onSphere } from './globe/sphere.ts';
import { focusAt, standTowers, type Tower } from './globe/towers.ts';

test.use({ isDrawn: true });

const phone = { width: 390, height: 425, isPhone: true, above: 160 };
const cities = {
  Boston: { longitude: -71.06, latitude: 42.36 },
  'San Diego': { longitude: -117.16, latitude: 32.72 },
  Nashville: { longitude: -86.78, latitude: 36.16 },
  Paris: { longitude: 2.35, latitude: 48.86 },
  Singapore: { longitude: 103.85, latitude: 1.29 },
};
const inCity = 800;
const canvas = (page: Page) => page.locator('.globe canvas');

const towerAt = (at: Tower<string>['at'], isPicked = false): Tower<string> => ({
  at,
  count: 1,
  isLit: true,
  shade: 'beam',
  isFaint: false,
  isPicked,
  isPointed: false,
  isPlace: true,
  isTown: false,
  isOpen: false,
  text: '',
  target: '',
});

const redPixels = (page: Page) =>
  canvas(page).evaluate((globe) => {
    const { width, height } = globe as HTMLCanvasElement;
    const pen = (globe as HTMLCanvasElement).getContext('2d');
    const data = pen?.getImageData(0, 0, width, height).data ?? [];
    return Array.from({ length: data.length / 4 }, (_, at) => at * 4).filter(
      (at) => (data[at] ?? 0) > 200 && (data[at + 1] ?? 255) < 110,
    ).length;
  });

const openWithoutRobot = async (page: Page) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.route('**/models/*.bin', () => {});
  await page.addInitScript(() => {
    const { setTimeout: wait } = window;
    const isLong = (delay: number) => delay >= 1000;
    Object.assign(window, {
      setTimeout: (act: () => void, delay = 0) =>
        isLong(delay) ? addEventListener('patience-is-over', act) : wait(act, delay),
    });
  });
  await page.goto('/map');
  await expect(canvas(page)).toHaveAttribute('data-still');
  expect(await redPixels(page)).toBe(0);
};
const dispatch = (page: Page, event: string) =>
  page.evaluate((name) => dispatchEvent(new Event(name)), event);
const expectEveryDot = (page: Page) => expect.poll(() => redPixels(page)).toBeGreaterThan(1000);

test('the globe opens over the East Coast, with Boston in clear view', () => {
  for (const frame of [phone, { width: 1000, height: 900, isPhone: false }]) {
    const boston = aimCamera({ center: home.center, zoom: home.radius }, frame).toScreen(origin);
    expect(boston?.x).toBeGreaterThan(frame.width * 0.3);
    expect(boston?.x).toBeLessThan(frame.width * 0.75);
    expect(boston?.y).toBeGreaterThan(phone.above + 40);
    expect(boston?.y).toBeLessThan(frame.height * 0.8);
  }
});

test('the laser reaches Boston first, and cities far away later', () => {
  const camera = aimCamera({ center: home.center, zoom: home.radius }, phone);
  const standing = (reach: number) =>
    standTowers(
      camera,
      [cities.Boston, cities.Nashville, cities['San Diego']].map((at) => towerAt(onSphere(at))),
      { reach, arrived: 1 },
    ).length;
  expect([0.05, 0.3, 1].map(standing)).toEqual([1, 2, 3]);
});

test('the dots wait for the laser, and are all there if it never comes', async ({ page }) => {
  await openWithoutRobot(page);
  await dispatch(page, 'patience-is-over');
  await expectEveryDot(page);
});

test('a touch on the globe finishes the opening at once', async ({ page }) => {
  await openWithoutRobot(page);
  await dispatch(page, 'pointerdown');
  await expectEveryDot(page);
});

test('with less motion, every dot is there from the start', async ({ page }) => {
  await page.goto('/map');
  await expect(canvas(page)).toHaveAttribute('data-still');
  expect(await redPixels(page)).toBeGreaterThan(1000);
});

for (const [name, center] of Object.entries(cities)) {
  test(`the way to ${name} turns to it first, then keeps it in the middle, and is the same back`, () => {
    const city: Stop = { center, radius: inCity };
    const there = fly(home, city, farthest, 0);
    const middle = (phone.width ** 2 + phone.height ** 2) ** 0.5;
    let nearest = Number.POSITIVE_INFINITY;
    for (let now = 0; !there.isOver(now); now += 20) {
      const { center: over, radius } = there.at(now);
      const camera = aimCamera({ center: over, zoom: radius }, phone);
      const [spot, aim] = [onSphere(center), onSphere(over)].map((at) => camera.toScreen(at));
      const away = spot && aim ? Math.hypot(spot.x - aim.x, spot.y - aim.y) : middle;
      if (radius > 4) {
        expect(away, `after ${now} ms, zoomed ${radius} times`).toBeLessThan(phone.width * 0.3);
        nearest = Math.min(nearest, away);
      }
    }
    expect(nearest).toBeLessThan(1);
    const back = fly(city, home, farthest, 0);
    const time = [there, back].map((flight) => {
      let now = 0;
      while (!flight.isOver(now)) {
        now += 10;
      }
      return now;
    });
    expect(Math.max(...time)).toBeLessThan(2000);
    expect(Math.abs((time[0] ?? 0) - (time[1] ?? 999))).toBeLessThan(400);
  });
}

test('no frame on the way into a city and back is empty', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/map');
  await expect(canvas(page)).toHaveAttribute('data-still');
  await page.evaluate(() => dispatchEvent(new Event('wheel')));
  const emptiest = (act: () => Promise<unknown>) =>
    Promise.all([
      canvas(page).evaluate(async (globe) => {
        const { width, height } = globe as HTMLCanvasElement;
        const pen = (globe as HTMLCanvasElement).getContext('2d');
        let least = 1;
        const end = performance.now() + 2600;
        while (performance.now() < end) {
          await new Promise(requestAnimationFrame);
          const { data = [] } = pen?.getImageData(0, 0, width, height) ?? {};
          const lit = new Set<number>();
          for (let at = 3; at < data.length; at += 4) {
            if ((data[at] ?? 0) > 40) {
              const [x, y] = [((at - 3) / 4) % width, Math.floor(at / 4 / width)];
              lit.add(Math.floor(y / 10) * 100 + Math.floor(x / 10));
            }
          }
          least = Math.min(least, lit.size / ((width * height) / 100));
        }
        return least;
      }),
      act(),
    ]).then(([least]) => least);
  const row = page.locator('.areas > li', { hasText: 'Boston' }).getByRole('link').first();
  expect(await emptiest(() => row.click())).toBeGreaterThan(0.4);
  expect(
    await emptiest(() => page.getByRole('button', { name: 'Clear search' }).click()),
  ).toBeGreaterThan(0.4);
});

test('the marker of a picked place shrinks with the map, and stays bigger than the rest', () => {
  const sizes = [400, 3500, 9000].map((zoom) => {
    const camera = aimCamera({ center: cities.Boston, zoom }, phone);
    const [picked, other] = standTowers(camera, [towerAt(origin, true), towerAt(origin)], {
      reach: Number.POSITIVE_INFINITY,
      arrived: 1,
    });
    expect(picked?.radius).toBeGreaterThan((other?.radius ?? 99) + 1);
    return picked?.radius ?? 0;
  });
  expect(sizes).toEqual(sizes.toSorted((one, other) => one - other));
  expect(sizes[0]).toBeLessThan((sizes[2] ?? 0) * 0.6);
  expect([400, 9000].map(focusAt)).toEqual([0, 1]);
});

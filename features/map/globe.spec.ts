import type { Page } from '@playwright/test';
import { expect, test } from '../../shared/test.ts';
import { type Aim, aimCamera } from './globe/camera.ts';
import { zoomStep } from './globe/close.ts';
import { home } from './globe/home.ts';
import { onSphere, type Position } from './globe/sphere.ts';

const start: Aim = { center: home.center, zoom: home.radius };
const puntaCana: Position = { longitude: -68.372, latitude: 18.555 };

const clear = 40;

const globe = (page: Page) => page.locator('.globe canvas');

const cameraOn = async (page: Page, aim: Aim) => {
  const box = (await globe(page).boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 };
  return { ...box, camera: aimCamera(aim, { ...box, isPhone: false }) };
};

const press = async (page: Page, aim: Aim, at: Position) => {
  const { x, y, camera } = await cameraOn(page, aim);
  const spot = camera.toScreen(onSphere(at));
  expect(spot, 'This place is on the far side of the globe.').toBeDefined();
  await page.mouse.click(x + (spot?.x ?? 0), y + (spot?.y ?? 0));
};

test('a press on the globe opens the city there, also after a turn and a zoom', async ({
  page,
}) => {
  await page.goto('/map');
  await expect(globe(page)).toHaveAttribute('data-still');
  await press(page, start, puntaCana);
  await expect(page).toHaveURL('/map/punta-cana');
  await page.goto('/map');
  await expect(globe(page)).toHaveAttribute('data-still');
  const { x, y, width, height, camera } = await cameraOn(page, start);
  const [middleX, middleY] = [x + width / 3, y + height / 2];
  await page.mouse.move(middleX, middleY);
  await page.mouse.down();
  await page.mouse.move(middleX - 60, middleY - 260);
  await page.mouse.up();
  await expect(page).toHaveURL('/map');
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect(globe(page)).toHaveAttribute('data-still');
  await press(page, { center: camera.drag(-60, -260), zoom: start.zoom * zoomStep }, puntaCana);
  await expect(page).toHaveURL('/map/punta-cana');
});

test('a press on a place on the globe opens its card', async ({ page }) => {
  await page.goto('/map/milford');
  await expect(globe(page)).toHaveAttribute('data-still');
  const at = await page.locator('.areas ul li:visible').first().getAttribute('data-at');
  const [longitude = 0, latitude = 0] = (at ?? '').split(',').map(Number);
  await press(page, { center: { longitude, latitude }, zoom: 3000 }, { longitude, latitude });
  await expect(page.locator('[data-picked]')).toHaveCount(1);
});

test('on a phone, the globe and the start of the list share the screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/map');
  await expect(globe(page)).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.areas').getByRole('heading').first()).toBeInViewport({ ratio: 1 });
});

test('on a phone, a link to a place shows its card over the globe', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/map/providence#the-hot-club');
  await expect(page.locator('[data-picked]')).toBeInViewport({ ratio: 1 });
  await expect(globe(page)).toBeInViewport({ ratio: 0.5 });
});

test.describe(() => {
  test.use({ isDrawn: true });

  test('on a phone, a picked place is between the search and its card', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    const streets = page.waitForResponse(/images\/streets\/near\/.+\.bin/);
    await page.goto('/map/providence');
    expect((await streets).ok()).toBe(true);
    await page.getByRole('link', { name: 'The Hot Club' }).click();
    const card = page.locator('[data-picked]');
    await expect(card).toBeInViewport({ ratio: 1 });
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    await expect(globe(page)).toHaveAttribute('data-still');
    const marker = await page.locator('.globe canvas').evaluate((canvas) => {
      const { width, height } = canvas as HTMLCanvasElement;
      const pen = (canvas as HTMLCanvasElement).getContext('2d');
      const { data } = pen?.getImageData(0, 0, width, height) ?? { data: [] };
      const { top, width: wide } = canvas.getBoundingClientRect();
      const sharpness = width / wide;
      const rows = Array.from({ length: height }, (_, row) => {
        const amber = Array.from({ length: 80 * sharpness }, (__, step) => {
          const at = (row * width + Math.floor(width / 2 - 40 * sharpness) + step) * 4;
          const [red = 0, green = 0, blue = 255] = data.slice(at, at + 3);
          return red > 215 && green > 160 && blue < 90;
        });
        return amber.filter(Boolean).length > 15 * sharpness;
      });
      return {
        first: top + rows.indexOf(true) / sharpness,
        last: top + rows.lastIndexOf(true) / sharpness,
      };
    });
    const bar = await page.locator('.words').boundingBox();
    expect(marker.first).toBeGreaterThan((bar?.y ?? 999) + (bar?.height ?? 0));
    expect(marker.last + clear).toBeLessThan((await card.boundingBox())?.y ?? 0);
    const middle = ((bar?.y ?? 0) + (bar?.height ?? 0) + ((await card.boundingBox())?.y ?? 0)) / 2;
    expect(Math.abs((marker.first + marker.last) / 2 - middle)).toBeLessThan(clear / 2);
  });

  test('a city that stands still looks the same when it is drawn again', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto('/map/boston');
    const look = async () => {
      await expect(globe(page)).toHaveAttribute('data-still');
      return globe(page).evaluate((map: HTMLCanvasElement) => map.toDataURL());
    };
    const sharpness = await page.evaluate(() => devicePixelRatio);
    const first = await look();
    for (const width of [391, 390]) {
      await page.setViewportSize({ width, height: 664 });
      await expect(globe(page)).toHaveJSProperty('width', width * sharpness);
    }
    await expect.poll(async () => (await look()) === first, 'nothing was left over').toBe(true);
  });
});

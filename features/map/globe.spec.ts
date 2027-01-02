import type { Page } from '@playwright/test';
import { expect, test } from '../../shared/test.ts';
import { type Aim, aimCamera } from './globe/camera.ts';
import { onSphere, type Position } from './globe/sphere.ts';

const start: Aim = { center: { longitude: -60, latitude: 45 }, zoom: 1 };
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
  await expect(page.locator('.arm canvas')).toHaveAttribute('data-rest', /\d/);
  await press(page, start, puntaCana);
  await expect(page).toHaveURL('/map/dominican-republic');
  await page.goto('/map');
  await expect(page.locator('.arm canvas')).toHaveAttribute('data-rest', /\d/);
  const { x, y, width, height, camera } = await cameraOn(page, start);
  const [middleX, middleY] = [x + width / 3, y + height / 2];
  await page.mouse.move(middleX, middleY);
  await page.mouse.down();
  await page.mouse.move(middleX - 120, middleY - 90);
  await page.mouse.up();
  await expect(page).toHaveURL('/map');
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await press(page, { center: camera.drag(-120, -90), zoom: 2 }, puntaCana);
  await expect(page).toHaveURL('/map/dominican-republic');
});

test('a press on a place on the globe opens its card', async ({ page }) => {
  await page.goto('/map/venice');
  await expect(page.locator('.arm canvas')).toHaveAttribute('data-rest', /\d/);
  const aim = { center: { longitude: 12.336, latitude: 45.437 }, zoom: 9000 };
  const at = await page.locator('.areas ul li:visible').first().getAttribute('data-at');
  const [longitude = 0, latitude = 0] = (at ?? '').split(',').map(Number);
  await press(page, { ...aim, center: { longitude, latitude } }, { longitude, latitude });
  await expect(page.locator('[data-picked]')).toContainText('Venice');
});

test('on a phone, the globe and the first city share the screen', async ({ page }) => {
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

test('on a phone, a picked place is between the search and its card, and the robot makes room', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  const streets = page.waitForResponse(/images\/streets\/near\/.+\.bin/);
  await page.goto('/map/providence');
  expect((await streets).ok()).toBe(true);
  await page.getByRole('link', { name: 'The Hot Club' }).click();
  const card = page.locator('[data-picked]');
  await expect(card).toBeInViewport({ ratio: 1 });
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator('.arm canvas')).toHaveCSS('opacity', '0');
  const ring = await page.locator('.globe canvas').evaluate((canvas) => {
    const pen = (canvas as HTMLCanvasElement).getContext('2d');
    const { width, height, top } = canvas.getBoundingClientRect();
    const { data } = pen?.getImageData(0, 0, width, height) ?? { data: [] };
    const rows = Array.from({ length: Math.floor(height) }, (_, row) =>
      Array.from({ length: 80 }, (__, step) => {
        const at = (row * Math.floor(width) + Math.floor(width / 2) - 40 + step) * 4;
        return (data[at] ?? 0) > 180 && (data[at + 1] ?? 255) < 120;
      }).some(Boolean),
    );
    return { first: top + rows.indexOf(true), last: top + rows.lastIndexOf(true) };
  });
  expect(ring.first).toBeGreaterThan((await page.locator('.find').boundingBox())?.y ?? 999);
  expect(ring.last + clear).toBeLessThan((await card.boundingBox())?.y ?? 0);
});

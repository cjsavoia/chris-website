import type { Page } from '@playwright/test';
import { expect, test } from '../../shared/test.ts';
import { type Aim, aimCamera } from './globe/camera.ts';
import { onSphere, type Position } from './globe/sphere.ts';

const start: Aim = { center: { longitude: -60, latitude: 45 }, zoom: 1 };
const puntaCana: Position = { longitude: -68.372, latitude: 18.555 };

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
  const aim = { center: { longitude: 12.336, latitude: 45.437 }, zoom: 40 };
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

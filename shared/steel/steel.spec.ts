import { expect, test } from '@playwright/test';

test('moving over the steel marks it, and the name stays readable to a screen reader', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Chris Savoia');
  const steel = page.locator('.steel');
  await expect(steel).toHaveClass(/is-drawn/);

  const heatedPixels = () =>
    steel.locator('canvas').evaluate(
      (canvas: HTMLCanvasElement) =>
        new Promise<number>((resolve) => {
          requestAnimationFrame(() => {
            const copy = new OffscreenCanvas(canvas.width, canvas.height).getContext('2d');
            copy?.drawImage(canvas, 0, 0);
            const top = copy?.getImageData(0, 0, canvas.width, canvas.height / 2).data ?? [];
            const redBelowBlue = (red: number, index: number) => (top[index + 2] ?? 0) - red > 130;
            resolve(
              top.filter((value, index) => index % 4 === 0 && redBelowBlue(value, index)).length,
            );
          });
        }),
    );
  expect(await heatedPixels()).toBeLessThan(50);
  const area = await steel.boundingBox();
  const left = area?.x ?? 0;
  const top = (area?.y ?? 0) + 100;
  await page.mouse.move(left + 200, top);
  await page.mouse.move(left + 500, top + 40, { steps: 12 });
  await expect.poll(heatedPixels).toBeGreaterThan(200);
});

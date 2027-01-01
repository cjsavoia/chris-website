import { expect, test } from '../test.ts';

test('with reduced motion, a new screen size does not draw the robot again and again', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const { clear } = WebGL2RenderingContext.prototype;
    let frames = 0;
    WebGL2RenderingContext.prototype.clear = function (mask) {
      frames += 1;
      document.documentElement.dataset.frames = `${frames}`;
      clear.call(this, mask);
    };
  });
  await page.goto('/contact');
  const canvas = page.locator('.arm canvas');
  await expect(canvas).toHaveAttribute('data-rest', /\d/, { timeout: 15_000 });
  const framesSoFar = () =>
    page.evaluate(async () => {
      for (let frame = 0; frame < 5; frame += 1) {
        await new Promise(requestAnimationFrame);
      }
      return Number(document.documentElement.dataset.frames);
    });
  const before = await framesSoFar();
  await page.setViewportSize({ width: 900, height: 700 });
  await expect.poll(framesSoFar).toBeGreaterThan(before);
  expect((await framesSoFar()) - before).toBeLessThan(3);
});

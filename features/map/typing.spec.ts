import { expect, test } from '../../shared/test.ts';

test('the map waits until a visitor stops typing, and the list does not', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    const { clearRect } = CanvasRenderingContext2D.prototype;
    const counted = Object.assign(window, { drawn: 0 });
    CanvasRenderingContext2D.prototype.clearRect = function (...box) {
      counted.drawn += 1;
      clearRect.apply(this, box);
    };
  });
  await page.goto('/map');
  await expect(page.locator('.globe canvas')).toHaveAttribute('data-still');
  const drawn = () => page.evaluate(() => (window as unknown as { drawn: number }).drawn);
  const before = await drawn();
  const typed = await page.getByRole('searchbox', { name: 'Search' }).evaluate(async (input) => {
    const counts: number[] = [];
    for (const words of ['t', 'ta', 'tao', 'taor', 'taorm']) {
      (input as HTMLInputElement).value = words;
      input.dispatchEvent(new Event('input'));
      counts.push(
        [...document.querySelectorAll<HTMLElement>('.areas > [data-area]')].filter(
          (item) => !item.hidden,
        ).length,
      );
      await new Promise((resolve) => setTimeout(resolve, 30));
    }
    return { counts, drawn: (window as unknown as { drawn: number }).drawn };
  });
  expect(typed.drawn).toBe(before);
  expect(typed.counts.at(-1)).toBe(1);
  expect(typed.counts[0]).toBeGreaterThan(10);
  await expect.poll(drawn).toBeGreaterThan(before);
});

test('on a phone, the globe reaches up behind the search bar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/map');
  const canvas = page.locator('.globe canvas');
  await expect(canvas).toHaveAttribute('data-still');
  const top = await canvas.evaluate((globe) => {
    const { width, height } = globe as HTMLCanvasElement;
    const pen = (globe as HTMLCanvasElement).getContext('2d');
    const { data = [] } = pen?.getImageData(0, 0, width, height) ?? {};
    const first = data.findIndex((part, at) => at % 4 === 3 && part > 60);
    const { top: start, height: tall } = globe.getBoundingClientRect();
    return start + (Math.floor(first / 4 / width) / height) * tall;
  });
  const search = await page.locator('.words').boundingBox();
  expect(top).toBeLessThan(search?.y ?? 0);
  expect(top).toBeGreaterThan(0);
});

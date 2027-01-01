import type { Page } from '@playwright/test';
import { expect, test } from '../test.ts';
import { type Box, readPixels, showOnlyRobot } from './alone.ts';

const leastContrast = 4.5;
const looks = 10;

const brightnessOf = (color: readonly number[]): number => {
  const [red = 0, green = 0, blue = 0] = color.map((value) => {
    const share = value / 255;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const contrastOf = (one: number, other: number): number =>
  (Math.max(one, other) + 0.05) / (Math.min(one, other) + 0.05);

const linksOn = (page: Page): Promise<readonly (Box & { readonly color: readonly number[] })[]> =>
  page.evaluate(() =>
    [...document.querySelectorAll('.contact a:not(.action)')].map((link) => {
      const words = document.createRange();
      words.selectNodeContents(link);
      const { x, y, width, height } = words.getBoundingClientRect();
      const color = getComputedStyle(link).color.match(/[\d.]+/g) ?? [];
      const edge = height * 0.1;
      const box = { x, y: y + edge, width, height: height - 2 * edge };
      return { ...box, color: color.slice(0, 3).map(Number) };
    }),
  );

for (const view of ['dark', 'light']) {
  test(`links stay readable while the robot passes behind them, in ${view}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto(`/contact?view=${view}`);
    const canvas = page.locator('.arm canvas');
    await expect(canvas).toHaveAttribute('data-rest', /\d/, { timeout: 15_000 });
    const links = await linksOn(page);
    await showOnlyRobot(page, true);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.mouse.click(150, 260);
    let worst = Number.POSITIVE_INFINITY;
    for (let count = 0; count < looks; count += 1) {
      for (const { color, ...box } of links) {
        const [contrast = 0] = await readPixels(page, [box], (pixels) => {
          const text = brightnessOf(color);
          let least = Number.POSITIVE_INFINITY;
          for (let index = 0; index < pixels.length; index += 4) {
            const behind = brightnessOf([...pixels.subarray(index, index + 3)]);
            least = Math.min(least, contrastOf(text, behind));
          }
          return least;
        });
        worst = Math.min(worst, contrast);
      }
    }
    expect(worst).toBeGreaterThan(leastContrast);
  });
}

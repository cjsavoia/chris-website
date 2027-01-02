import type { Page } from '@playwright/test';
import { expect, test } from '../test.ts';
import {
  allowMotion,
  type Box,
  makeWordsTransparent,
  passTime,
  readPixels,
  stopTime,
} from './alone.ts';

test.use({ bypassCSP: true, isDrawn: true });

const leastContrast = 4.5;
const betweenLooks = 150;
const tap = { x: 150, y: 260 } as const;
const inTheOpen = { x: 190, y: 225, width: 60, height: 40 } as const;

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

const worstIn = (pixels: Uint8ClampedArray, text: number): number => {
  let least = Number.POSITIVE_INFINITY;
  for (let index = 0; index < pixels.length; index += 4) {
    const behind = brightnessOf([...pixels.subarray(index, index + 3)]);
    least = Math.min(least, contrastOf(text, behind));
  }
  return least;
};

for (const view of ['dark', 'light']) {
  test(`links stay readable while the robot passes behind them, in ${view}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto(`/contact?view=${view}`);
    const canvas = page.locator('.arm canvas');
    await expect(canvas).toHaveAttribute('data-rest', /\d/, { timeout: 15_000 });
    const links = await linksOn(page);
    await makeWordsTransparent(page);
    await allowMotion(page);
    await stopTime(page);
    await page.mouse.click(tap.x, tap.y);
    const colors = links.map(({ color }) => brightnessOf(color));
    const [openColor = 0] = colors;
    let worst = Number.POSITIVE_INFINITY;
    let worstInTheOpen = Number.POSITIVE_INFINITY;
    while ((await canvas.getAttribute('data-rest')) === '') {
      await passTime(page, betweenLooks);
      const [open = 0, ...behindLinks] = await readPixels(
        page,
        [inTheOpen, ...links],
        (pixels, index) => worstIn(pixels, colors[index - 1] ?? openColor),
      );
      worst = Math.min(worst, ...behindLinks);
      worstInTheOpen = Math.min(worstInTheOpen, open);
    }
    expect(worstInTheOpen, 'the robot is there, and not faded').toBeLessThan(2);
    expect(worst).toBeGreaterThan(leastContrast);
  });
}

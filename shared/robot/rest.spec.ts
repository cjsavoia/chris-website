import { globSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import type { Page } from '@playwright/test';
import { expect, test } from '../test.ts';

type Box = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};
type Content = Box & { readonly name: string; readonly isOpaque: boolean };

const paths = globSync('pages/*.ts')
  .filter((file) => readFileSync(file, 'utf8').includes('robot: true'))
  .map((file) => basename(file, '.ts'))
  .map((name) => (name === 'index' ? '/' : `/${name}`));
const screens = [
  { width: 320, height: 568 },
  { width: 390, height: 664 },
  { width: 1440, height: 900 },
] as const;
const mostCovered = 0.01;

const contentOf = (page: Page): Promise<readonly Content[]> =>
  page.evaluate(() => {
    const found = [...document.querySelectorAll('.bar')]
      .filter((bar) => bar.checkVisibility())
      .map((bar) => ({ name: bar.className, isOpaque: true, box: bar.getBoundingClientRect() }));
    const isOnSolid = (element: Element | null): boolean =>
      element !== null &&
      element !== document.body &&
      (element.matches('.bar') ||
        !getComputedStyle(element).backgroundColor.endsWith(', 0)') ||
        isOnSolid(element.parentElement));
    const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (words.nextNode()) {
      const { currentNode: node } = words;
      const name = node.textContent?.trim();
      if (name && node.parentElement?.checkVisibility()) {
        const range = document.createRange();
        range.selectNodeContents(node);
        const isOpaque = isOnSolid(node.parentElement);
        found.push(...[...range.getClientRects()].map((box) => ({ name, isOpaque, box })));
      }
    }
    for (const drawn of document.querySelectorAll<SVGPathElement>('h1 svg path')) {
      const { x, y, width, height } = drawn.getBoundingClientRect();
      const [line, chris] = [height / 2, width * 0.78];
      for (const box of [new DOMRect(x, y, chris, line), new DOMRect(x, y + line, width, line)]) {
        found.push({ name: 'the name', isOpaque: false, box });
      }
    }
    return found
      .map(({ box: { x, y, width, height }, ...rest }) => ({ ...rest, x, y, width, height }))
      .filter(({ y, width, height }) => width > 1 && y >= 0 && y + height <= innerHeight);
  });

const showOnlyRobot = (page: Page, isAlone: boolean) =>
  page.evaluate((alone) => {
    for (const part of document.querySelectorAll<HTMLElement>('body > :not(.arm)')) {
      part.style.visibility = alone ? 'hidden' : '';
    }
  }, isAlone);

const coveredByRobot = async (page: Page, boxes: readonly Box[]): Promise<readonly number[]> => {
  await showOnlyRobot(page, true);
  const picture = (await page.screenshot({ scale: 'css' })).toString('base64');
  await showOnlyRobot(page, false);
  return page.evaluate(
    async ([data, all]) => {
      const bytes = Uint8Array.from(atob(data), (letter) => letter.charCodeAt(0));
      const image = await createImageBitmap(new Blob([bytes]));
      const canvas = new OffscreenCanvas(image.width, image.height);
      const pen = canvas.getContext('2d');
      pen?.drawImage(image, 0, 0);
      return all.map(({ x, y, width, height }) => {
        const pixels = pen?.getImageData(x, y, width, height).data ?? [];
        const lit = pixels.filter((value, index) => index % 4 === 0 && value > 60).length;
        return lit / (pixels.length / 4);
      });
    },
    [picture, boxes] as const,
  );
};

const expectToRestInTheClear = async (page: Page, when: string) => {
  const canvas = page.locator('.arm canvas');
  await expect(canvas, when).toHaveAttribute('data-rest', /\d/, { timeout: 15_000 });
  const rest = (await canvas.getAttribute('data-rest')) ?? '';
  const [x = 0, y = 0] = rest.split(' ').map(Number);
  const { width = 0, height = 0 } = page.viewportSize() ?? {};
  expect(x > 0 && x < width && y > 0 && y < height, `${when}, the tool is in view`).toBe(true);
  const content = await contentOf(page);
  const behind = content.filter(
    (box) => x > box.x && x < box.x + box.width && y > box.y && y < box.y + box.height,
  );
  expect.soft(behind, `${when}, the tool is behind these`).toEqual([]);
  const open = content.filter(({ isOpaque }) => !isOpaque);
  const shares = await coveredByRobot(page, open);
  const covered = open
    .map(({ name }, index) => `${name.slice(0, 30)}: ${((shares[index] ?? 0) * 100).toFixed(1)}%`)
    .filter((_, index) => (shares[index] ?? 0) > mostCovered);
  expect.soft(covered, `${when}, the robot is behind these words`).toEqual([]);
  return rest;
};

for (const path of paths) {
  for (const tool of ['gripper', 'laser']) {
    for (const screen of screens) {
      const where = `${path} keeps its words clear of the ${tool}, ${screen.width} wide`;
      test(where, async ({ page }) => {
        await page.setViewportSize(screen);
        await page.goto(`${path}?tool=${tool}`);
        const rest = await expectToRestInTheClear(page, 'after drawing');
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await page.mouse.click(12, screen.height / 2);
        const after = await expectToRestInTheClear(page, 'after a tap');
        const [from, to] = [rest, after].map((spot) => spot.split(' ').map(Number));
        const away = Math.hypot(...(from ?? []).map((place, axis) => place - (to?.[axis] ?? 0)));
        expect(away, 'pixels from where it rested').toBeLessThan(12);
      });
    }
  }
}

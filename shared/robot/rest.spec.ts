import { globSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import type { Page } from '@playwright/test';
import { expect, test } from '../test.ts';
import { type Box, forgetWords, readPixels, showOnlyRobot } from './alone.ts';

test.use({ bypassCSP: true });

type Content = Box & { readonly name: string; readonly isOpaque: boolean };

const paths = globSync('pages/*.ts')
  .filter((file) => readFileSync(file, 'utf8').includes('robot: true'))
  .map((file) => basename(file, '.ts'))
  .map((name) => (name === 'index' ? '/' : `/${name}`));
const screens = [
  { width: 320, height: 568 },
  { width: 1440, height: 900 },
  { width: 390, height: 664 },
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

const coveredByRobot = async (page: Page, boxes: readonly Box[]): Promise<readonly number[]> => {
  await showOnlyRobot(page, true);
  await forgetWords(page);
  await expect(page.locator('.arm canvas')).toHaveAttribute('data-rest', /\d/);
  const shares = await readPixels(page, boxes, (pixels) => {
    const lit = pixels.filter((value, index) => index % 4 === 0 && value > 60).length;
    return lit / (pixels.length / 4);
  });
  await showOnlyRobot(page, false);
  return shares;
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

const visit = async (page: Page, path: string, tool: string): Promise<string> => {
  let rest = '';
  for (const [index, screen] of screens.entries()) {
    await page.setViewportSize(screen);
    if (index === 0) {
      await page.goto(`${path}?tool=${tool}`);
    }
    const width = await page.evaluate(() => innerWidth * devicePixelRatio);
    await expect(page.locator('.arm canvas')).toHaveAttribute('width', `${width}`);
    rest = await expectToRestInTheClear(page, `${screen.width} wide`);
  }
  return rest;
};

for (const path of paths) {
  test(`${path} keeps its words clear of the laser`, async ({ page }) => {
    await visit(page, path, 'laser');
  });

  test(`${path} keeps its words clear of the gripper, also after a tap`, async ({ page }) => {
    const rest = await visit(page, path, 'gripper');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.mouse.click(12, 300);
    const after = await expectToRestInTheClear(page, 'after a tap');
    const [from, to] = [rest, after].map((spot) => spot.split(' ').map(Number));
    const away = Math.hypot(...(from ?? []).map((place, axis) => place - (to?.[axis] ?? 0)));
    expect(away, 'pixels from where it rested').toBeLessThan(12);
  });
}

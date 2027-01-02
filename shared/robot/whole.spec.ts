import { globSync, readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { expect, test } from '../test.ts';

const lists = globSync('dist/**/*.html')
  .filter((file) => readFileSync(file, 'utf8').split('class="drawing"').length > 2)
  .map((file) => file.replace(/^dist|\.html$/g, ''));
const ways = ['?tool=laser', '?tool=gripper', '?layout=grid&tool=laser'];
const cut = 12;

const moveTo = async (page: Page, index: number, place: 'below' | 'above' | 'middle') => {
  await page.locator('main .drawing').evaluateAll(
    (drawings, [at, wanted, hidden]) => {
      const { top = 0, bottom = 0 } = drawings[at]?.getBoundingClientRect() ?? {};
      const pinned = document.querySelector('.find')?.getBoundingClientRect().height ?? 0;
      const places = {
        below: bottom - innerHeight - hidden,
        above: top - pinned + hidden,
        middle: (top + bottom - innerHeight) / 2,
      };
      scrollBy({ top: places[wanted], behavior: 'instant' });
    },
    [index, place, cut] as const,
  );
  await page.evaluate(() => new Promise(requestAnimationFrame));
  await expect(page.locator('.arm canvas')).toHaveAttribute('data-rest', /\d/, { timeout: 15_000 });
};

const setSpaceBelow = (page: Page, space: string) =>
  page.evaluate((wanted) => {
    document.body.style.paddingBottom = wanted;
  }, space);

test('there are lists for the robot to draw', () => {
  expect(lists).toEqual(expect.arrayContaining(['/bookmarks', '/projects']));
});

for (const path of lists) {
  for (const way of ways) {
    test(`on ${path}${way}, the robot draws only what is fully on the screen`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 664 });
      await page.goto(path + way);
      const drawings = page.locator('main .drawing');
      const isDrawn = (index: number) => drawings.nth(index).locator('path');
      const last = (await drawings.count()) - 1;
      const [near, far] = way.includes('grid') ? [4, last] : [2, 5];
      await moveTo(page, near, 'below');
      await expect(isDrawn(near), 'cut off at the bottom').toHaveCount(0);
      await moveTo(page, near, 'middle');
      await expect(isDrawn(near), 'in the middle').toHaveCount(1);
      await setSpaceBelow(page, '100vh');
      await moveTo(page, far, 'above');
      await expect(isDrawn(far), 'cut off at the top').toHaveCount(0);
      await setSpaceBelow(page, '');
      await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
      await expect(isDrawn(last), 'at the end of the page').toHaveCount(1);
    });
  }
}

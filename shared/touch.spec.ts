import { globSync } from 'node:fs';
import { basename } from 'node:path';
import { expect, test } from './test.ts';

const pages = globSync('pages/*.ts')
  .map((file) => basename(file, '.ts'))
  .map((name) => (name === 'index' ? '/' : `/${name}`));

for (const path of pages) {
  test(`quick taps on a button never zoom ${path}`, async ({ page }) => {
    await page.goto(path);
    const zoomed = await page
      .locator('a, button, summary, input, label')
      .evaluateAll((controls) =>
        controls
          .filter((control) => !/manipulation|none/.test(getComputedStyle(control).touchAction))
          .map(({ outerHTML }) => outerHTML.slice(0, 80)),
      );
    expect(zoomed).toEqual([]);
    const pinched = await page.evaluate(() => getComputedStyle(document.body).touchAction);
    expect(pinched, 'The page itself still zooms with a pinch.').toBe('auto');
  });
}

import { mainPages } from './built.ts';
import { expect, test } from './test.ts';

for (const path of mainPages) {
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

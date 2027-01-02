import AxeBuilder from '@axe-core/playwright';
import { choose } from '../../shared/settings/choose.ts';
import { expect, test } from '../../shared/test.ts';

test('the grid is accessible in both views', async ({ page }) => {
  await page.goto('/bookmarks');
  await choose(page, 'Grid');
  for (const view of ['Scan, dark', 'Drawing, light']) {
    await choose(page, view);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations, view).toEqual([]);
  }
});

import { expect, test } from '../test.ts';

export const expectSettings = (path: string, names: readonly string[]) => {
  test(`${path} offers only the settings that do something there, the view first`, async ({
    page,
  }) => {
    await page.goto(path);
    await page.getByRole('button', { name: 'Settings' }).click();
    const labels = page.locator('.switches > :is(span, label)').filter({ visible: true });
    await expect(labels).toHaveText([...names]);
    await expect(page.getByRole('slider').or(page.getByRole('radiogroup'))).toHaveCount(
      names.length,
    );
  });
};

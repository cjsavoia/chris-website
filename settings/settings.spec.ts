import { expect, test } from '@playwright/test';
import { choice, option, slider, usualOf, type Values, valuesOf } from './settings.ts';
import { switchesFor } from './view.ts';

const madeUp = {
  taste: choice('Taste', option('sweet', 'Sweet'), option('sour', 'Sour & sharp')),
  amount: slider('Amount', { from: 1, to: 9, step: 2, usual: 5 }),
};

test('any site can describe its own settings, and the first option is the usual one', async ({
  page,
}) => {
  const usual: Values<typeof madeUp> = valuesOf(madeUp, usualOf);
  expect(usual).toEqual({ taste: 'sweet', amount: 5 });
  await page.setContent(switchesFor(madeUp, 'The end').markup);
  const taste = page.getByRole('radiogroup', { name: 'Taste' }).getByRole('radio');
  await expect(taste).toHaveCount(2);
  await expect(taste.first()).toBeChecked();
  await expect(page.getByRole('radio', { name: 'Sour & sharp' })).toHaveValue('sour');
  const amount = page.getByRole('slider', { name: 'Amount' });
  await expect(amount).toHaveValue('5');
  await amount.press('End');
  await expect(amount).toHaveValue('9');
  await expect(page.locator('.switches')).toContainText('The end');
});

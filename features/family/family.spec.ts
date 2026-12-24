import { expect, test } from '@playwright/test';

test('every person has a picture and a link to their website', async ({ page }) => {
  await page.goto('/');
  const people = page.getByRole('region', { name: 'for someone I know' }).getByRole('article');
  await expect(people).toHaveCount(4);
  for (const person of await people.all()) {
    await expect(person.getByRole('link').first()).toHaveAttribute('href', /^https:/);
    const picture = person.getByRole('img').first();
    await picture.scrollIntoViewIfNeeded();
    await expect(picture).not.toHaveJSProperty('naturalWidth', 0);
  }
});

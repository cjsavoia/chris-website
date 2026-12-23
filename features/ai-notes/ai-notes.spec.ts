import { expect, test } from '@playwright/test';

test('every AI note links to its source and opens to show the original', async ({ page }) => {
  await page.goto('/');
  const notes = page.getByRole('region', { name: 'The meta on AI' }).getByRole('listitem');
  expect(await notes.count()).toBeGreaterThan(0);
  for (const note of await notes.all()) {
    await expect(note.getByRole('heading').getByRole('link')).toHaveAttribute('href', /^https:/);
    const original = note.getByRole('blockquote');
    if (await note.getByRole('group').count()) {
      await expect(original).toBeHidden();
      await note.getByText('Read the original here').click();
      await expect(original).toBeVisible();
    }
  }
});

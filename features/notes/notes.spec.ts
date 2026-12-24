import { expect, test } from '@playwright/test';

test('a visitor gets from the homepage to every note', async ({ page }) => {
  await page.goto('/');
  const latest = page.getByRole('region', { name: 'Field notes' });
  expect(await latest.getByRole('listitem').count()).toBeGreaterThan(0);
  await latest.getByRole('link', { name: 'See all the notes' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Field notes' })).toBeVisible();
});

test('every link on a note is secure, and every original opens', async ({ page }) => {
  await page.goto('/notes');
  const sources = page.getByRole('main').getByRole('heading', { level: 2 }).getByRole('link');
  expect(await sources.count()).toBeGreaterThan(0);
  for (const source of await sources.all()) {
    await expect(source).toHaveAttribute('href', /^https:/);
  }
  for (const reader of await page.getByRole('main').getByRole('group').all()) {
    if (await reader.getByText('Read the original here').count()) {
      await expect(reader.getByRole('blockquote')).toBeHidden();
      await reader.getByText('Read the original here').click();
      await expect(reader.getByRole('blockquote')).toBeVisible();
    }
  }
});

test('choosing a topic shows only its notes, and All brings the rest back', async ({ page }) => {
  await page.goto('/notes');
  const items = page.locator('.notes-list > li');
  const total = await items.count();
  await page.getByRole('radio', { name: 'AI' }).check();
  const shown = items.filter({ visible: true });
  expect(await shown.count()).toBeLessThan(total);
  for (const item of await shown.all()) {
    await expect(item).toHaveAttribute('data-topic', 'ai');
  }
  await page.getByRole('radio', { name: 'All' }).check();
  await expect(shown).toHaveCount(total);
});

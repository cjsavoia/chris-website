import { expect, test } from '@playwright/test';

test('every project shows its picture and links to its site', async ({ page }) => {
  await page.goto('/');
  const projects = page.getByRole('region', { name: 'Websites' }).getByRole('listitem');
  expect(await projects.count()).toBeGreaterThan(0);
  for (const project of await projects.all()) {
    await project.scrollIntoViewIfNeeded();
    await expect(project.getByRole('link')).toHaveAttribute('href', /^https:/);
    await expect(project.locator('img')).not.toHaveJSProperty('naturalWidth', 0);
  }
});

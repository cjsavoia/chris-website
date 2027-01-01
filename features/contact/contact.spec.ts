import { expect, test } from '../../shared/test.ts';

test('a visitor finds the email address from the front page, and no phone number', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Contact' }).click();
  const email = page.getByRole('link', { name: 'info@chrissavoia.com' });
  await expect(email).toHaveAttribute('href', 'mailto:info@chrissavoia.com');
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
});

test('the profiles open securely in a new tab', async ({ page }) => {
  await page.goto('/contact');
  for (const name of ['LinkedIn', 'GitHub']) {
    const profile = page.getByRole('main').getByRole('link', { name });
    await expect(profile).toHaveAttribute('href', /^https:/);
    await expect(profile).toHaveAttribute('target', '_blank');
    await expect(profile).toHaveAttribute('rel', /noopener/);
    await expect(profile).toHaveAccessibleDescription('Opens in a new tab');
  }
});

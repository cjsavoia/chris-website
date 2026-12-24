import { expect, test } from '@playwright/test';

test('a visitor finds the email address from the homepage, and no phone number', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Contact' })
    .click();
  await expect(page.getByRole('link', { name: 'info@chrissavoia.com' })).toHaveAttribute(
    'href',
    'mailto:info@chrissavoia.com',
  );
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
});

import { readFile } from 'node:fs/promises';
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

test('a visitor saves a contact card with a picture, and no phone number', async ({ page }) => {
  await page.goto('/contact');
  const saving = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Save contact card' }).click();
  const download = await saving;
  expect(download.suggestedFilename()).toBe('chris-savoia.vcf');
  const file = await readFile(await download.path(), 'utf8');
  expect(Math.max(...file.split('\r\n').map(({ length }) => length))).toBeLessThanOrEqual(75);
  const card = file.replaceAll('\r\n ', '').split('\r\n');
  for (const line of [
    'FN:Chris Savoia',
    'EMAIL;TYPE=INTERNET:info@chrissavoia.com',
    'URL:https://chrissavoia.com/',
  ]) {
    expect(card).toContain(line);
  }
  expect(file).not.toMatch(/^(TEL|ADR)/m);
  const [, picture = ''] = card.find((line) => line.startsWith('PHOTO'))?.split(':') ?? [];
  await page.goto('about:blank');
  const size = await page.evaluate((data) => {
    const image = new Image();
    image.src = `data:image/jpeg;base64,${data}`;
    return image.decode().then(
      () => [image.naturalWidth, image.naturalHeight],
      ({ message }) => message,
    );
  }, picture);
  expect(size).toEqual([400, 400]);
  expect(Buffer.from(picture, 'base64').includes('Exif')).toBe(false);
});

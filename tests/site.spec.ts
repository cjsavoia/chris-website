import { readdirSync, readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const missingPage = '/no-such-page';
const publicFiles = readdirSync('public', { recursive: true, encoding: 'utf8' });
const pages = publicFiles
  .filter((file) => file.endsWith('.html') && file !== '404.html')
  .map((file) => `/${file.replace(/(index)?\.html$/, '')}`);
const screenWidths = [320, 390, 768, 1024, 1440, 1920];

for (const path of [...pages, missingPage]) {
  test(`${path} loads every file it uses`, async ({ page, request }) => {
    const blocked: string[] = [];
    page.on('console', (message) => {
      if (message.text().includes('Content Security Policy')) {
        blocked.push(message.text());
      }
    });
    await page.goto(path);
    const files = await page
      .locator('link[href^="/"], a[href^="/"], [src^="/"]')
      .evaluateAll((elements) =>
        elements.map(
          (element) => element.getAttribute('href') ?? element.getAttribute('src') ?? '',
        ),
      );
    expect(files).toContain('/styles.css');
    for (const file of files) {
      await expect(await request.get(file), file).toBeOK();
    }
    expect(blocked).toEqual([]);
  });

  test(`${path} fits every screen`, async ({ page }) => {
    await page.goto(path);
    for (const width of screenWidths) {
      await page.setViewportSize({ width, height: 600 });
      const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(contentWidth, `${width}px screen`).toBeLessThanOrEqual(width);
    }
  });

  test(`${path} is accessible in light and dark mode`, async ({ page }) => {
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations, colorScheme).toEqual([]);
    }
  });

  test(`${path} is sent with security headers`, async ({ request }) => {
    const headers = (await request.get(path)).headers();
    expect(headers['content-security-policy']).toContain("default-src 'none'");
    expect(headers['strict-transport-security']).toContain('max-age=31536000');
    expect(headers['x-content-type-options']).toBe('nosniff');
  });
}

test('the homepage says hello', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Chris Savoia');
  await expect(page.getByRole('main')).toHaveText(/Hello World\s+Peace,\s+-Chris/);
});

test('an unknown address leads back to the homepage', async ({ page }) => {
  const response = await page.goto(missingPage);
  expect(response?.status()).toBe(404);
  await page.getByRole('link', { name: 'homepage' }).click();
  await expect(page).toHaveURL('/');
});

test('pages and styles carry no code comments', () => {
  for (const file of publicFiles.filter((name) => /\.(html|css)$/.test(name))) {
    expect(readFileSync(`public/${file}`, 'utf8'), file).not.toMatch(/<!--|\/\*/);
  }
});

import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import AxeBuilder from '@axe-core/playwright';
import { home, otherHosts } from '../shared/addresses.ts';
import { expect, test } from './test.ts';

const missingPage = '/no-such-page';
const publicFiles = readdirSync('public', { recursive: true, encoding: 'utf8' });
const pages = publicFiles
  .filter((file) => file.endsWith('.html') && file !== '404.html')
  .map((file) => `/${file.replace(/(index)?\.html$/, '')}`);
const phones = [
  [320, 426],
  [360, 555],
  [375, 500],
  [390, 633],
  [430, 699],
] as const;
const screenWidths = [768, 1024, 1440, 1920];
const kilobyteLimit = 30;

const kilobytesOf = (path: string): number => {
  const file = (address: string) => readFileSync(`public/${address}`);
  const page = file(`${path === '/' ? 'index' : path}.html`);
  const parts = page.toString().matchAll(/(?:href|src)="(?<address>\/[^"]+\.(?:css|js))"/g);
  const files = [page, ...[...parts].map(({ groups }) => file(groups?.address ?? ''))];
  return files.reduce((total, content) => total + gzipSync(content).length, 0) / 1000;
};

for (const path of [...pages, missingPage]) {
  test(`${path} loads every file it uses`, async ({ page, request }) => {
    await page.goto(path);
    const files = await page
      .locator('[href], [src], [srcset]')
      .evaluateAll((elements) =>
        elements
          .flatMap((element) => [
            element.getAttribute('href') ?? '',
            element.getAttribute('src') ?? '',
            ...(element.getAttribute('srcset') ?? '').split(/ \d+w,? ?/),
          ])
          .filter((address) => /^\/(?!previews\/)/.test(address)),
      );
    expect(files).toContain('/styles.css');
    for (const file of files) {
      await expect(await request.get(file), file).toBeOK();
    }
  });

  test(`${path} fits every screen`, async ({ page }) => {
    await page.goto(path);
    for (const [width, height] of [
      ...phones,
      ...screenWidths.map((wide) => [wide, 600] as const),
    ]) {
      await page.setViewportSize({ width, height });
      const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(contentWidth, `${width}px screen`).toBeLessThanOrEqual(width);
      await expect(
        page.getByRole('heading', { level: 1 }),
        `${width} by ${height} screen`,
      ).toBeInViewport({ ratio: 1 });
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

for (const path of pages) {
  test(`${path} can be shared and found`, async ({ page, request }) => {
    await page.goto(path);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', home + path);
    const shared = (name: string) =>
      page.locator(`meta[property="og:${name}"]`).getAttribute('content');
    expect(await shared('url')).toBe(home + path);
    expect(await shared('title')).toBe(await page.title());
    expect(await shared('description')).toBe(
      await page.locator('meta[name="description"]').getAttribute('content'),
    );
    const picture = await shared('image');
    expect(picture).toContain(`${home}/`);
    await expect(await request.get(picture?.replace(home, '') ?? '')).toBeOK();
  });

  test(`${path} is a small download`, () => {
    expect(kilobytesOf(path), 'Load less, or raise the limit on purpose.').toBeLessThan(
      kilobyteLimit,
    );
  });
}

test('search engines find every page', async ({ request }) => {
  expect(await (await request.get('/robots.txt')).text()).toContain(`Sitemap: ${home}/sitemap.xml`);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const listed = [...sitemap.matchAll(/<loc>(?<address>.+?)<\/loc>/g)];
  expect(listed.map(({ groups }) => groups?.address).sort()).toEqual(
    pages.map((path) => home + path).sort(),
  );
  expect(await (await request.get(missingPage)).text()).toContain('content="noindex"');
});

for (const host of otherHosts) {
  test(`${host} leads to the same page on the main address`, async ({ request }) => {
    for (const path of ['/', '/notes?x=1', '/no-such-page?x=1']) {
      const response = await request.get(path, { headers: { host }, maxRedirects: 0 });
      expect(response.status(), path).toBe(301);
      expect(response.headers().location).toBe(home + path);
      const page = (await request.get(path)).headers();
      for (const name of Object.keys(page).filter((header) =>
        /policy|security|options/.test(header),
      )) {
        expect(response.headers()[name], name).toBe(page[name]);
      }
    }
  });
}

test('the main address is served without a redirect', async ({ request }) => {
  const { host } = new URL(home);
  const response = await request.get('/', { headers: { host }, maxRedirects: 0 });
  expect(response.status()).toBe(200);
});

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

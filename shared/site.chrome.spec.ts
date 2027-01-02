import AxeBuilder from '@axe-core/playwright';
import { home, otherHosts } from './addresses.ts';
import { everyPage, mainPages, sizedPages } from './built.ts';
import { expect, test } from './test.ts';

const missingPage = '/no-such-page';
const pages = [...new Set([...mainPages, ...sizedPages, missingPage])];

for (const path of pages) {
  test(`${path} is accessible in light and dark mode`, async ({ page }) => {
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto(`${path}?view=${colorScheme}`);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations, colorScheme).toEqual([]);
    }
  });
}

test('every page is sent with security headers', async ({ request }) => {
  for (const path of pages) {
    const headers = (await request.get(path)).headers();
    expect(headers['content-security-policy'], path).toContain("default-src 'none'");
    expect(headers['strict-transport-security'], path).toContain('max-age=31536000');
    expect(headers['x-content-type-options'], path).toBe('nosniff');
    expect(headers['x-frame-options'], path).toBe('DENY');
  }
});

test('search engines find every page', async ({ request }) => {
  expect(await (await request.get('/robots.txt')).text()).toContain(`Sitemap: ${home}/sitemap.xml`);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const listed = [...sitemap.matchAll(/<loc>(?<address>.+?)<\/loc>/g)];
  expect(listed.map(({ groups }) => groups?.address).sort()).toEqual(
    everyPage.map((path) => home + path).sort(),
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

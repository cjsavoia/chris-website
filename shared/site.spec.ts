import { globSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { gzipSync } from 'node:zlib';
import AxeBuilder from '@axe-core/playwright';
import { home, otherHosts } from './addresses.ts';
import { expect, test, turnOffGraphics } from './test.ts';

const missingPage = '/no-such-page';
const everyPage = globSync('dist/**/*.html')
  .map((file) => file.replace(/^dist|\.html$/g, ''))
  .filter((path) => path !== '/404' && !path.startsWith('/downloads/'))
  .map((path) => path.replace(/^\/index$/, '/'));
const samples = ['/map/providence', '/map/italy'];
const pages = globSync('pages/*.ts')
  .map((file) => `/${basename(file, '.ts')}`)
  .filter((path) => path !== '/404')
  .map((path) => path.replace(/^\/index$/, '/'))
  .concat(samples);
const phones = [
  [320, 426],
  [360, 555],
  [375, 500],
  [390, 633],
  [430, 699],
] as const;
const screenWidths = [768, 1024, 1440, 1920];
const edge = 40;
const smallestTap = 36;
const usualLimit = 33;
const kilobyteLimits: Partial<Record<string, number>> = {
  '/map': 130,
  '/map/providence': 55,
  '/map/italy': 55,
};

const kilobytesOf = (path: string): number => {
  const file = (address: string) => readFileSync(`dist/${address}`);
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
          .filter((address) => address.startsWith('/')),
      );
    expect(files).toContain('/site.css');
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
      const isCity = path.startsWith('/map/') && width < 960;
      await expect(
        isCity ? page.locator('.steps') : page.getByRole('heading', { level: 1 }),
        `${width} by ${height} screen`,
      ).toBeInViewport({ ratio: 1 });
    }
  });

  test(`${path} ends with the copyright and a small legal link in the bottom corners`, async ({
    page,
  }) => {
    await turnOffGraphics(page);
    await page.goto(path);
    for (const width of [320, 390, 1440, 1920]) {
      await page.setViewportSize({ width, height: 700 });
      const footer = page.getByRole('contentinfo');
      await footer.scrollIntoViewIfNeeded();
      await expect(footer).toHaveText(/^\s*© Chris Savoia\s*Legal\s*$/);
      const [owner, legal] = [footer.getByText('©'), footer.getByRole('link', { name: 'Legal' })];
      const { x: left = width } = (await owner.boundingBox()) ?? {};
      const box = (await legal.boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 };
      expect(left).toBeLessThan(edge);
      expect(width - box.x - box.width).toBeLessThan(edge);
      expect(700 - box.y - box.height).toBeLessThan(edge);
      expect(box.height, 'easy to tap').toBeGreaterThan(smallestTap);
      await expect(legal).toHaveCSS('font-size', '11px');
    }
  });

  test(`${path} counts each visit once`, async ({ page }) => {
    const visits: string[] = [];
    page.on('request', (request) => {
      if (request.url().startsWith('https://cloudflareinsights.com/')) {
        visits.push(request.url());
      }
    });
    await turnOffGraphics(page);
    await page.goto(path);
    await expect.poll(() => visits.length).toBe(1);
    await expect(page.locator('[data-cf-beacon]')).toHaveCount(1);
  });

  test(`${path} is accessible in light and dark mode`, async ({ page }) => {
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto(`${path}?view=${colorScheme}`);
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
      kilobyteLimits[path] ?? usualLimit,
    );
  });
}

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

test('an unknown address leads back to the homepage', async ({ page }) => {
  const response = await page.goto(missingPage);
  expect(response?.status()).toBe(404);
  await page.getByRole('link', { name: 'homepage' }).click();
  await expect(page).toHaveURL('/');
});

test('styles carry no code comments', () => {
  for (const file of globSync('{shared,shared/*,features/*}/*.css')) {
    expect(readFileSync(file, 'utf8'), file).not.toContain('/*');
  }
});

import { globSync, readFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { expect, test } from '@playwright/test';
import { home } from './addresses.ts';
import { contentOf, everyPage, limits, mainPages, sizedPages } from './built.ts';

const usualLimit = 33;

const isServed = (address: string): boolean => {
  const file = `dist${address.replace(/[?#].*$/, '')}`;
  return [file, `${file}.html`, `${file}index.html`].some((one) =>
    statSync(one, { throwIfNoEntry: false })?.isFile(),
  );
};

const filesIn = (content: string): readonly string[] =>
  [...content.matchAll(/\s(?:href|src|srcset)="(?<addresses>\/[^"]*)"/g)].flatMap(
    ({ groups }) => groups?.addresses?.split(/ \d+w,? ?/).filter(Boolean) ?? [],
  );

const kilobytesOf = (path: string): number => {
  const content = contentOf(path);
  const parts = filesIn(content).filter((address) => /\.(?:css|js)$/.test(address));
  const files = [content, ...parts.map((address) => readFileSync(`dist${address}`))];
  return files.reduce((total, file) => total + gzipSync(file).length, 0) / 1000;
};

test('every file and address that a page uses is there', () => {
  for (const path of [...everyPage, '/404']) {
    const files = filesIn(contentOf(path));
    expect(files, path).toContain('/site.css');
    expect(
      files.filter((file) => !isServed(file)),
      path,
    ).toEqual([]);
  }
});

test('every page can be shared and found', () => {
  for (const path of everyPage) {
    const content = contentOf(path);
    const find = (pattern: RegExp) => content.match(pattern)?.[1];
    const shared = (name: string) =>
      find(new RegExp(`<meta\\s+property="og:${name}"\\s+content="([^"]*)"`));
    expect(find(/<link\s+rel="canonical"\s+href="([^"]*)"/), path).toBe(home + path);
    expect(shared('url'), path).toBe(home + path);
    expect(shared('title'), path).toBe(find(/<title>([^<]+)<\/title>/));
    expect(shared('description'), path).toBe(
      find(/<meta\s+name="description"\s+content="([^"]+)"/),
    );
    expect(shared('image'), path).toMatch(`${home}/`);
    expect(isServed(shared('image')?.replace(home, '') ?? ''), `${path} has a picture`).toBe(true);
  }
});

for (const path of new Set([...mainPages, ...sizedPages])) {
  test(`${path} is a small download`, () => {
    expect(kilobytesOf(path), 'Load less, or raise the limit on purpose.').toBeLessThan(
      limits[path] ?? usualLimit,
    );
  });
}

test('styles carry no code comments', () => {
  for (const file of globSync('{shared,shared/*,features/*}/*.css')) {
    expect(readFileSync(file, 'utf8'), file).not.toContain('/*');
  }
});

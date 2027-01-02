import { globSync, readFileSync } from 'node:fs';

const pathOf = (file: string): string => file.replace(/^dist|(?:\/index)?\.html$/g, '') || '/';
const pathsIn = (files: string): readonly string[] =>
  globSync(files)
    .map(pathOf)
    .filter((path) => path !== '/404' && !path.startsWith('/downloads/'))
    .sort();

export const contentOf = (path: string): string =>
  readFileSync(`dist${path === '/' ? '/index' : path}.html`, 'utf8');
export const everyPage = pathsIn('dist/**/*.html');
export const mainPages = pathsIn('dist/*.html');
export const robotPages = mainPages.filter((path) => contentOf(path).includes('class="arm"'));
export const pagesWithHeading = mainPages.filter((path) =>
  contentOf(path).includes('<small>by <a href="/">'),
);
export const limits: Partial<Record<string, number>> = Object.assign(
  {},
  ...globSync('features/*/limits.json').map((file) => JSON.parse(readFileSync(file, 'utf8'))),
);
export const sizedPages = Object.keys(limits);

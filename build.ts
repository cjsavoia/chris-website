import { cpSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { build, transform } from 'esbuild';
import { type Page, type Pages, renderPage, renderSitemap } from './shared/page.ts';

rmSync('dist', { recursive: true, force: true });
cpSync('public', 'dist', { recursive: true });

for (const folder of globSync('features/*/images')) {
  cpSync(folder, 'dist/images', { recursive: true, force: false, errorOnExist: true });
}

const styles = globSync('{shared,shared/*,features/*}/*.css')
  .sort()
  .reverse()
  .map((file) => readFileSync(file, 'utf8'));
const { code } = await transform(styles.join('\n'), { loader: 'css', minify: true });
writeFileSync('dist/site.css', code);

await build({
  entryPoints: globSync('{shared,features}/*/{browser,start}.ts').map((file) => ({
    in: file,
    out: basename(dirname(file)) + (basename(file) === 'start.ts' ? '-start' : ''),
  })),
  outdir: 'dist/scripts',
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2022',
});

const pages = new Map<string, Page>();
for (const file of globSync('features/*/page.ts').sort()) {
  const found: { pages: Pages } = await import(`./${file}`);
  for (const [path, page] of found.pages) {
    if (pages.has(path)) {
      throw new Error(`${file}: another feature already has a page at ${path}.`);
    }
    pages.set(path, page);
  }
}
for (const [path, page] of pages) {
  const address = `dist${path === '/' ? '/index' : path}.html`;
  mkdirSync(dirname(address), { recursive: true });
  writeFileSync(address, renderPage(path, page, pages));
  if (page.file) {
    const file = `dist${page.file.path}`;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, page.file.content);
  }
}
const listed = [...pages].filter(([, { unlisted }]) => !unlisted).map(([path]) => path);
writeFileSync('dist/sitemap.xml', renderSitemap(listed));

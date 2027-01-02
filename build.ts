import { cpSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { build, transform } from 'esbuild';
import { type Page, renderPage, renderSitemap } from './shared/page.ts';

rmSync('dist', { recursive: true, force: true });
cpSync('public', 'dist', { recursive: true });

for (const folder of globSync('features/*/images')) {
  cpSync(folder, 'dist/images', { recursive: true, force: false, errorOnExist: true });
}

const styles = globSync('{shared,shared/*,features/*}/*.css')
  .sort()
  .reverse()
  .map((file) => readFileSync(file, 'utf8'));
const style = await transform(styles.join('\n'), { loader: 'css', minify: true });
writeFileSync('dist/site.css', style.code);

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
for (const file of globSync('pages/*.ts').sort()) {
  const { page, under }: { page: Page; under?: ReadonlyMap<string, Page> } = await import(
    `./${file}`
  );
  const name = basename(file, '.ts');
  pages.set(name === 'index' ? '/' : `/${name}`, page);
  for (const [path, inside] of under ?? []) {
    pages.set(path, inside);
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

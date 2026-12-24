import { execFileSync } from 'node:child_process';
import { cpSync, globSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { build } from 'esbuild';
import { type Page, renderPage } from './shared/page.ts';

rmSync('dist', { recursive: true, force: true });
cpSync('public', 'dist', { recursive: true });

for (const folder of globSync('features/*/images')) {
  cpSync(folder, 'dist/images', { recursive: true, force: false, errorOnExist: true });
}

const tokens = execFileSync(
  'node_modules/.bin/designmd',
  ['export', '--format', 'css-tailwind', 'DESIGN.md'],
  { encoding: 'utf8' },
).replace('@theme', ':root');
if (!tokens.includes('--color-primary')) {
  throw new Error('DESIGN.md gave no colors. Run `npx designmd lint DESIGN.md` to see why.');
}
const styles = globSync('{shared,shared/*,features/*}/*.css')
  .sort()
  .reverse()
  .map((file) => readFileSync(file, 'utf8'));
writeFileSync('dist/site.css', [tokens, ...styles].join('\n'));

await build({
  entryPoints: globSync('{shared,features}/*/browser.ts').map((file) => ({
    in: file,
    out: basename(dirname(file)),
  })),
  outdir: 'dist/scripts',
  bundle: true,
  splitting: true,
  minify: true,
  format: 'esm',
  target: 'es2022',
});
cpSync(
  'node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs',
  'dist/scripts/maplibre-gl-worker.mjs',
);

for (const file of globSync('pages/*.ts')) {
  const { page }: { page: Page } = await import(`./${file}`);
  writeFileSync(`dist/${basename(file, '.ts')}.html`, renderPage(page));
}

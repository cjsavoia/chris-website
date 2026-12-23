import { cpSync, globSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { type Page, renderPage } from './shared/page.ts';

rmSync('dist', { recursive: true, force: true });
cpSync('public', 'dist', { recursive: true });

for (const folder of globSync('features/*/images')) {
  cpSync(folder, 'dist/images', { recursive: true, force: false, errorOnExist: true });
}

const styles = globSync('{shared,features/*}/*.css').sort().reverse();
writeFileSync('dist/site.css', styles.map((file) => readFileSync(file, 'utf8')).join('\n'));

for (const file of globSync('pages/*.ts')) {
  const { page }: { page: Page } = await import(`./${file}`);
  writeFileSync(`dist/${basename(file, '.ts')}.html`, renderPage(page));
}

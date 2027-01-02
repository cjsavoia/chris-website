import { globSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { expect, test } from './test.ts';

test('a change in any folder of the site rebuilds it', () => {
  const { build } = JSON.parse(readFileSync('wrangler.json', 'utf8'));
  const folders = globSync('*/**/*.ts', { exclude: ['node_modules', 'dist', 'lint'] }).map(
    (file) => dirname(file).split('/')[0],
  );
  expect(build.watch_dir, 'Add the folder to watch_dir in wrangler.json.').toEqual(
    [...new Set(folders), 'public'].sort(),
  );
});

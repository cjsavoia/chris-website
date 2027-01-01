import { globSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { expect, test } from '@playwright/test';
import { database } from '../../shared/database/database.ts';
import { link } from './tables.ts';

const files = globSync('features/links/images/*.svg');

test('every bookmark has its drawing, and every drawing its bookmark', async () => {
  const links = await database.select().from(link);
  const drawn = new Set(files.map((file) => basename(file, '.svg')));
  const wanted = new Set(links.map(({ drawing }) => drawing));
  const missing = links
    .filter(({ drawing }) => !drawn.has(drawing))
    .map(({ title, drawing }) => `${title} needs features/links/images/${drawing}.svg`);
  const unused = [...drawn]
    .filter((name) => !wanted.has(name))
    .map((name) => `features/links/images/${name}.svg belongs to no bookmark`);
  expect([...missing, ...unused]).toEqual([]);
});

test('every drawing is one path of straight lines that the laser can etch', () => {
  for (const file of globSync('features/*/images/*.svg')) {
    const drawing = readFileSync(file, 'utf8');
    expect(drawing, file).toContain('viewBox="0 0 400 300"');
    expect(drawing, file).toMatch(/<title>[^<]+<\/title>/);
    expect(drawing.match(/<path/g), file).toHaveLength(1);
    expect(drawing, file).toMatch(/\sd="(?:M[\d.]+ [\d.]+(?:L[\d.]+ [\d.]+)+)+"/);
  }
});

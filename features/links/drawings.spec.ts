import { globSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { expect, test } from '@playwright/test';
import { database } from '../../shared/database/database.ts';
import { link } from './tables.ts';

const files = globSync('features/links/images/*.svg');

test('every drawing belongs to a link', async () => {
  const links = await database.select().from(link);
  const wanted = links.map(({ drawing }) => `${drawing}.svg`);
  expect(files.map((file) => basename(file)).sort()).toEqual(wanted.sort());
});

test('every drawing is one path of straight lines that the laser can etch', () => {
  for (const file of globSync('features/!(map)/images/*.svg')) {
    const drawing = readFileSync(file, 'utf8');
    expect(drawing, file).toContain('viewBox="0 0 400 300"');
    expect(drawing, file).toMatch(/<title>[^<]+<\/title>/);
    expect(drawing.match(/<path/g), file).toHaveLength(1);
    expect(drawing, file).toMatch(/\sd="(?:M[\d.]+ [\d.]+(?:L[\d.]+ [\d.]+)+)+"/);
  }
});

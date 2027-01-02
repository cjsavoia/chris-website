import { globSync } from 'node:fs';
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

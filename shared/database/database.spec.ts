import { globSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { generateDrizzleJson, generateMigration } from 'drizzle-kit/api';
import { sql } from 'drizzle-orm';
import { createDatabase } from './database.ts';

test('every change to a table has its migration', async () => {
  const tables = await Promise.all(
    globSync('features/*/tables.ts').map((file) => import(`../../${file}`)),
  );
  const latest = globSync('shared/database/migrations/meta/*_snapshot.json').sort().at(-1) ?? '';
  const missing = await generateMigration(
    JSON.parse(readFileSync(latest, 'utf8')),
    generateDrizzleJson(Object.assign({}, ...tables)),
  );
  expect(missing, 'Run `npm run db:migrate` and commit the file it writes.').toEqual([]);
});

const refused = [
  {
    row: 'a link without https',
    insert: sql`insert into website (url, name, made_for, summary) values ('http://example.com', 'A', 'B', 'C')`,
    because: 'website_url_must_start_with_https',
  },
  {
    row: 'a link that says who shared it',
    insert: sql`insert into website (url, name, made_for, summary) values ('https://example.com/?utm_source=me', 'A', 'B', 'C')`,
    because: 'website_url_must_not_carry_a_tracking_code',
  },
  {
    row: 'a job without a year',
    insert: sql`insert into experience (position, title, organization) values (99, 'A', 'B')`,
    because: 'experience_must_have_a_year',
  },
  {
    row: 'a job that ends before it starts',
    insert: sql`insert into experience (position, title, organization, joined, departed) values (99, 'A', 'B', 2020, 2010)`,
    because: 'experience_must_join_before_leaving',
  },
];

test('the database refuses rows the site could not show', async () => {
  const database = await createDatabase();
  for (const { row, insert, because } of refused) {
    await expect(database.execute(insert), row).rejects.toMatchObject({
      cause: { constraint: because },
    });
  }
});

import { globSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { addRows } from './rows.ts';

const postgres = new PGlite();
export const database = drizzle(postgres);

await migrate(database, { migrationsFolder: 'shared/database/migrations' });
for (const file of globSync('features/*/content.sql').sort()) {
  await addRows(postgres, file, readFileSync(file, 'utf8'));
}

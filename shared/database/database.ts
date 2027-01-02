import { globSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { generateDrizzleJson, generateMigration } from 'drizzle-kit/api';
import { drizzle } from 'drizzle-orm/pglite';
import { addRows } from './rows.ts';

const postgres = new PGlite();
export const database = drizzle(postgres);

const tables = await Promise.all(
  globSync('features/*/*tables.ts')
    .sort()
    .map((file) => import(`../../${file}`)),
);
const statements = await generateMigration(
  generateDrizzleJson({}),
  generateDrizzleJson(Object.assign({}, ...tables)),
);
await postgres.exec(statements.join('\n'));
for (const file of globSync('features/*/content.sql').sort()) {
  await addRows(postgres, file, readFileSync(file, 'utf8'));
}

import { globSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { generateDrizzleJson, generateMigration } from 'drizzle-kit/api';
import { drizzle } from 'drizzle-orm/pglite';

const describe = (cause: unknown): string => {
  if (!(cause instanceof Error)) {
    return String(cause);
  }
  const detail = 'detail' in cause ? ` ${String(cause.detail)}` : '';
  return `${cause.message}.${detail}`;
};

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
  await postgres.exec(readFileSync(file, 'utf8')).catch((cause: unknown) => {
    throw new Error(`${file}: Postgres refused a row. ${describe(cause)}`, { cause });
  });
}

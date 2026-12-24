import { globSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';

const describe = (cause: unknown): string => {
  if (!(cause instanceof Error)) {
    return String(cause);
  }
  const detail = 'detail' in cause ? ` ${String(cause.detail)}` : '';
  return `${cause.message}.${detail}`;
};

const postgres = new PGlite();
export const database = drizzle(postgres);

await migrate(database, { migrationsFolder: 'shared/database/migrations' });
for (const file of globSync('features/*/content.sql').sort()) {
  await postgres.exec(readFileSync(file, 'utf8')).catch((cause: unknown) => {
    throw new Error(`${file}: Postgres refused a row. ${describe(cause)}`, { cause });
  });
}

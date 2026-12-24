import { globSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { vector } from '@electric-sql/pglite-pgvector';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';

const describe = (cause: unknown): string => {
  if (!(cause instanceof Error)) {
    return String(cause);
  }
  const detail = 'detail' in cause ? ` ${String(cause.detail)}` : '';
  return `${cause.message}.${detail}`;
};

const postgres = new PGlite({ extensions: { vector } });
export const database = drizzle(postgres);

await migrate(database, { migrationsFolder: 'shared/database/migrations' });
for (const file of globSync('features/*/{content,vectors}.sql').sort()) {
  await postgres.exec(readFileSync(file, 'utf8')).catch((cause: unknown) => {
    throw new Error(`${file}: Postgres refused a row. ${describe(cause)}`, { cause });
  });
}

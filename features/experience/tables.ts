import { sql } from 'drizzle-orm';
import { check, pgTable, primaryKey, smallint, text } from 'drizzle-orm/pg-core';
import { shareableLink } from '../../shared/database/checks.ts';

export const organization = pgTable(
  'organization',
  {
    name: text().primaryKey(),
    position: smallint().notNull().unique(),
    link: text(),
    drawing: text().notNull().unique(),
    joined: smallint(),
    departed: smallint(),
  },
  ({ link, drawing, joined, departed }) => [
    check('organization_drawing_must_be_a_file_name', sql`${drawing} ~ '^[a-z0-9-]+$'`),
    check('organization_must_have_a_year', sql`num_nonnulls(${joined}, ${departed}) > 0`),
    check('organization_must_join_before_leaving', sql`${joined} <= ${departed}`),
    ...shareableLink('organization_link', link),
  ],
);

export const role = pgTable(
  'role',
  {
    organization: text()
      .notNull()
      .references(() => organization.name),
    position: smallint().notNull(),
    title: text().notNull(),
    started: smallint(),
    ended: smallint(),
  },
  (table) => [
    primaryKey({ columns: [table.organization, table.position] }),
    check('role_must_have_a_year', sql`num_nonnulls(${table.started}, ${table.ended}) > 0`),
    check('role_must_start_before_ending', sql`${table.started} <= ${table.ended}`),
  ],
);

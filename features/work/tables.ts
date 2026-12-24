import { sql } from 'drizzle-orm';
import { check, pgTable, smallint, text } from 'drizzle-orm/pg-core';
import { shareableLink } from '../../shared/database/checks.ts';

export const experience = pgTable(
  'experience',
  {
    position: smallint().primaryKey(),
    title: text().notNull(),
    organization: text().notNull(),
    link: text(),
    joined: smallint(),
    departed: smallint(),
  },
  ({ link, joined, departed }) => [
    check('experience_must_have_a_year', sql`num_nonnulls(${joined}, ${departed}) > 0`),
    check('experience_must_join_before_leaving', sql`${joined} <= ${departed}`),
    ...shareableLink('experience_link', link),
  ],
);

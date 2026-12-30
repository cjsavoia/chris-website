import { sql } from 'drizzle-orm';
import { check, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { shareableLink } from '../../shared/database/checks.ts';

export const link = pgTable(
  'link',
  {
    url: text().primaryKey(),
    title: text().notNull(),
    added: timestamp({ withTimezone: true }).notNull(),
  },
  ({ url, title }) => [
    check('link_title_must_not_be_empty', sql`${title} ~ '\\S'`),
    ...shareableLink('link_url', url),
  ],
);

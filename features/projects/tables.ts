import { sql } from 'drizzle-orm';
import { check, integer, pgTable, text } from 'drizzle-orm/pg-core';
import { shareableLink } from '../../shared/database/checks.ts';

export const website = pgTable(
  'website',
  {
    url: text().primaryKey(),
    name: text().notNull().unique(),
    summary: text().notNull(),
    drawing: text().notNull().unique(),
    place: integer().generatedAlwaysAsIdentity(),
  },
  ({ url, summary, drawing }) => [
    check('website_summary_must_be_one_short_sentence', sql`${summary} ~ '^.{10,90}\\.$'`),
    check('website_drawing_must_be_a_file_name', sql`${drawing} ~ '^[a-z0-9-]+$'`),
    ...shareableLink('website_url', url),
  ],
);

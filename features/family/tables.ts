import { pgTable, text } from 'drizzle-orm/pg-core';
import { shareableLink } from '../../shared/database/checks.ts';

export const website = pgTable(
  'website',
  {
    url: text().primaryKey(),
    name: text().notNull().unique(),
    madeFor: text('made_for').notNull(),
    summary: text().notNull(),
    note: text(),
  },
  ({ url }) => shareableLink('website_url', url),
);

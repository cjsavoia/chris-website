import { sql } from 'drizzle-orm';
import { check, integer, pgEnum, pgTable, text } from 'drizzle-orm/pg-core';
import { shareableLink } from '../../shared/database/checks.ts';

export const topics = [
  'AI',
  'Programming',
  'Engineering',
  'Space',
  'Physics',
  'Puzzles',
  'Writing',
  'Stories',
  'Money',
  'Tools',
] as const;
export const topicName = pgEnum('link_topic', topics);

export const link = pgTable(
  'link',
  {
    url: text().primaryKey(),
    title: text().notNull(),
    summary: text().notNull(),
    topic: topicName().notNull(),
    drawing: text().notNull().unique(),
    place: integer().generatedAlwaysAsIdentity(),
  },
  ({ url, title, summary, drawing }) => [
    check('link_title_must_not_be_empty', sql`${title} ~ '\\S'`),
    check('link_summary_must_be_one_short_sentence', sql`${summary} ~ '^.{10,90}\\.$'`),
    check('link_drawing_must_be_a_file_name', sql`${drawing} ~ '^[a-z-]+$'`),
    ...shareableLink('link_url', url),
  ],
);

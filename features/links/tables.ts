import { sql } from 'drizzle-orm';
import { integer, pgEnum, pgTable, text, uniqueIndex } from 'drizzle-orm/pg-core';
import { fileName, shareableLink, shortSentence, tidyText } from '../../shared/database/checks.ts';

export const topics = ['AI', 'Engineering', 'Space', 'Learning', 'Puzzles', 'Stories'] as const;
export const topicName = pgEnum('link_topic', topics);

export const link = pgTable(
  'link',
  {
    url: text().primaryKey(),
    title: text().notNull().unique(),
    summary: text().notNull(),
    topic: topicName().notNull(),
    drawing: text().notNull().unique(),
    place: integer().generatedAlwaysAsIdentity(),
  },
  ({ url, title, summary, drawing }) => [
    ...tidyText('link_title', title),
    ...shortSentence('link_summary', summary),
    fileName('link_drawing', drawing),
    ...shareableLink('link_url', url),
    uniqueIndex('link_url_must_be_new').on(
      sql`lower(regexp_replace(rtrim(${url}, '/'), '^https://(www\\.)?', ''))`,
    ),
  ],
);

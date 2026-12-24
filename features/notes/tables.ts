import { eq, sql } from 'drizzle-orm';
import { check, pgTable, pgView, text, timestamp, vector } from 'drizzle-orm/pg-core';
import { shareableLink } from '../../shared/database/checks.ts';

export const topic = pgTable('topic', {
  id: text().primaryKey(),
  name: text().notNull().unique(),
});

export const link = pgTable(
  'link',
  {
    url: text().primaryKey(),
    title: text().notNull(),
    author: text().notNull(),
    summary: text().notNull(),
    excerpt: text(),
    original: text(),
  },
  ({ url }) => shareableLink('link_url', url),
);

export const note = pgTable(
  'note',
  {
    id: text().primaryKey(),
    added: timestamp({ withTimezone: true }).notNull(),
    topic: text()
      .notNull()
      .references(() => topic.id),
    words: text(),
    link: text()
      .unique()
      .references(() => link.url),
  },
  ({ id, words, link: linked }) => [
    check('note_id_must_be_lowercase_words_and_dashes', sql`${id} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
    check('note_must_have_words_or_a_link', sql`num_nonnulls(${words}, ${linked}) > 0`),
  ],
);

export const noteMeaning = pgView('note_meaning').as((query) =>
  query
    .select({
      note: note.id,
      text: sql<string>`concat_ws(E'\\n', ${link.title}, ${link.summary}, ${note.words})`.as(
        'text',
      ),
    })
    .from(note)
    .leftJoin(link, eq(note.link, link.url)),
);

export const noteVector = pgTable('note_vector', {
  note: text()
    .primaryKey()
    .references(() => note.id),
  measured: text().notNull(),
  direction: vector({ dimensions: 384 }).notNull(),
});

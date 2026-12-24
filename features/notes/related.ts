import { and, asc, eq, lt, ne, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { database } from '../../shared/database/database.ts';
import { link, note, noteVector } from './tables.ts';

const farthest = 0.75;
const shown = 2;

const other = alias(noteVector, 'other');
const distance = sql<number>`${noteVector.direction} <=> ${other.direction}`;

const pairs = await database
  .select({ from: noteVector.note, id: other.note, title: link.title })
  .from(noteVector)
  .innerJoin(other, and(ne(noteVector.note, other.note), lt(distance, farthest)))
  .innerJoin(note, eq(note.id, other.note))
  .innerJoin(link, eq(link.url, note.link))
  .orderBy(asc(distance));

export type Related = Pick<(typeof pairs)[number], 'id' | 'title'>;

export const relatedTo = (id: string): readonly Related[] =>
  pairs.filter(({ from }) => from === id).slice(0, shown);

import { asc, desc, eq } from 'drizzle-orm';
import { database } from '../../shared/database/database.ts';
import { link, note, topic } from './tables.ts';

export const entries = await database
  .select({
    id: note.id,
    added: note.added,
    topic: topic.id,
    topicName: topic.name,
    words: note.words,
    link,
  })
  .from(note)
  .innerJoin(topic, eq(note.topic, topic.id))
  .leftJoin(link, eq(note.link, link.url))
  .orderBy(desc(note.added), desc(note.id));

export type Entry = (typeof entries)[number];

export const usedTopics = await database
  .selectDistinct({ id: topic.id, name: topic.name })
  .from(topic)
  .innerJoin(note, eq(note.topic, topic.id))
  .orderBy(asc(topic.name));

import { asc } from 'drizzle-orm';
import { database } from '../../shared/database/database.ts';
import { experience } from './tables.ts';

export const jobs = await database.select().from(experience).orderBy(asc(experience.position));

export type Job = (typeof jobs)[number];

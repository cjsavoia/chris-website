import { writeFileSync } from 'node:fs';
import { pipeline } from '@huggingface/transformers';
import { asc } from 'drizzle-orm';
import { database } from '../../shared/database/database.ts';
import { noteMeaning } from './tables.ts';

const model = 'Xenova/all-MiniLM-L6-v2';

const quoted = (text: string): string => `'${text.replaceAll("'", "''")}'`;

const meanings = await database.select().from(noteMeaning).orderBy(asc(noteMeaning.note));
const measure = await pipeline('feature-extraction', model, { dtype: 'fp32' });
const directions: number[][] = (
  await measure(
    meanings.map(({ text }) => text),
    { pooling: 'mean', normalize: true },
  )
).tolist();

const rows = meanings.map(({ note, text }, index) => {
  const direction = directions[index]?.map((part) => part.toFixed(4)).join();
  return `  (${quoted(note)}, md5(${quoted(text)}), '[${direction}]')`;
});
writeFileSync(
  'features/notes/vectors.sql',
  `insert into note_vector (note, measured, direction) values\n${rows.join(',\n')};\n`,
);

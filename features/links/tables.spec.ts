import { sql } from 'drizzle-orm';
import { expectRefusal } from '../../shared/database/refusal.ts';

expectRefusal([
  {
    row: 'a link with a long summary',
    insert: sql`insert into link (title, topic, drawing, summary, url) values ('A', 'AI', 'a', ${`${'a'.repeat(100)}.`}, 'https://example.com')`,
    because: 'link_summary_must_be_one_short_sentence',
  },
  {
    row: 'a link whose drawing is not a file name',
    insert: sql`insert into link (title, topic, drawing, summary, url) values ('A', 'AI', '../a.svg', 'A sentence that fits.', 'https://example.com')`,
    because: 'link_drawing_must_be_a_file_name',
  },
]);

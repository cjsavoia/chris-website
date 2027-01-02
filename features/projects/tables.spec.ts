import { sql } from 'drizzle-orm';
import { expectRefusal } from '../../shared/database/refusal.ts';

expectRefusal([
  {
    row: 'a link without https',
    insert: sql`insert into website (url, name, summary, drawing) values ('http://example.com', 'A', 'A sentence that fits.', 'a')`,
    because: 'website_url_must_start_with_https',
  },
  {
    row: 'a link that says who shared it',
    insert: sql`insert into website (url, name, summary, drawing) values ('https://example.com/?utm_source=me', 'A', 'A sentence that fits.', 'a')`,
    because: 'website_url_must_not_carry_a_tracking_code',
  },
  {
    row: 'a website with a long summary',
    insert: sql`insert into website (url, name, summary, drawing) values ('https://example.com', 'A', ${`${'a'.repeat(100)}.`}, 'a')`,
    because: 'website_summary_must_be_one_short_sentence',
  },
  {
    row: 'a website whose drawing is not a file name',
    insert: sql`insert into website (url, name, summary, drawing) values ('https://example.com', 'A', 'A sentence that fits.', '../a.svg')`,
    because: 'website_drawing_must_be_a_file_name',
  },
]);

import { sql } from 'drizzle-orm';
import { check, foreignKey, integer, pgTable, primaryKey, text, unique } from 'drizzle-orm/pg-core';
import { place } from './tables.ts';

export const favorite = pgTable(
  'favorite',
  {
    area: text().notNull(),
    name: text().notNull(),
    top: integer(),
  },
  ({ name, area: within, top }) => [
    primaryKey({ columns: [within, name] }),
    foreignKey({
      name: 'favorite_must_be_a_place',
      columns: [within, name],
      foreignColumns: [place.area, place.name],
    }),
    unique('favorite_must_not_share_its_top_spot').on(within, top),
    check('favorite_must_be_in_the_top_three', sql`${top} between 1 and 3`),
  ],
);

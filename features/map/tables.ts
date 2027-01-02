import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  doublePrecision,
  foreignKey,
  pgEnum,
  pgTable,
  primaryKey,
  text,
} from 'drizzle-orm/pg-core';

export const kinds = [
  'Food',
  'Drinks',
  'Sights',
  'Towns',
  'Stays',
  'Shops',
  'Travel',
  'Work',
] as const;
export const kindName = pgEnum('place_kind', kinds);

export const country = pgTable('country', { name: text().primaryKey() }, ({ name }) => [
  check('country_must_have_a_name', sql`${name} ~ '\\S'`),
]);

export const area = pgTable(
  'area',
  {
    name: text().primaryKey(),
    within: text().notNull(),
    city: text(),
    region: text(),
    country: text()
      .notNull()
      .references(() => country.name),
  },
  ({ name, within }) => [
    check('area_must_have_a_name', sql`${name} ~ '\\S'`),
    check('area_must_be_within_something', sql`${within} ~ '\\S'`),
  ],
);

export const landmarkStreet = pgTable(
  'landmark_street',
  {
    area: text()
      .notNull()
      .references(() => area.name),
    name: text().notNull(),
  },
  ({ name, area: within }) => [
    primaryKey({ columns: [within, name] }),
    check('landmark_street_must_have_a_name', sql`${name} ~ '\\S'`),
  ],
);

export const neighborhood = pgTable(
  'neighborhood',
  {
    area: text()
      .notNull()
      .references(() => area.name),
    name: text().notNull(),
    latitude: doublePrecision().notNull(),
    longitude: doublePrecision().notNull(),
  },
  ({ name, area: within, latitude, longitude }) => [
    primaryKey({ columns: [within, name] }),
    check('neighborhood_must_have_a_name', sql`${name} ~ '\\S'`),
    check(
      'neighborhood_must_be_on_earth',
      sql`${latitude} between -90 and 90 and ${longitude} between -180 and 180`,
    ),
  ],
);

export const place = pgTable(
  'place',
  {
    name: text().notNull(),
    area: text()
      .notNull()
      .references(() => area.name),
    kind: kindName().notNull(),
    latitude: doublePrecision().notNull(),
    longitude: doublePrecision().notNull(),
    neighborhood: text(),
    town: text(),
    region: text(),
    street: text(),
    locality: text(),
    cuisine: text(),
    description: text(),
    note: text(),
    closed: boolean().notNull().default(false),
  },
  ({
    name,
    area: within,
    neighborhood: part,
    latitude,
    longitude,
    street,
    locality,
    description,
    closed,
  }) => [
    primaryKey({ columns: [within, name] }),
    foreignKey({
      name: 'place_must_be_in_a_neighborhood_of_its_area',
      columns: [within, part],
      foreignColumns: [neighborhood.area, neighborhood.name],
    }),
    check('place_must_have_a_name', sql`${name} ~ '\\S'`),
    check('place_must_say_what_it_is', sql`${closed} or ${description} is not null`),
    check(
      'place_description_must_be_one_short_phrase',
      sql`${description} ~ '^[[:upper:][:digit:]].{1,69}[^.!]$'`,
    ),
    check(
      'place_street_must_come_with_its_town',
      sql`num_nonnulls(${street}, ${locality}) in (0, 2)`,
    ),
    check('place_street_must_not_be_empty', sql`${street} ~ '\\S'`),
    check(
      'place_must_be_on_earth',
      sql`${latitude} between -90 and 90 and ${longitude} between -180 and 180`,
    ),
  ],
);

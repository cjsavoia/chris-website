import { sql } from 'drizzle-orm';
import {
  type AnyPgColumn,
  boolean,
  check,
  doublePrecision,
  foreignKey,
  pgEnum,
  pgTable,
  primaryKey,
  text,
} from 'drizzle-orm/pg-core';
import { type Cuisine, cuisines, wordsOf } from './cuisines.ts';

export const kinds = ['Food', 'Drinks', 'Sights', 'Stays', 'Shops', 'Travel', 'Work'] as const;
export type Kind = (typeof kinds)[number];
export const kindName = pgEnum('place_kind', kinds);

const storeTail = String.raw` - |[()]|\m(Inc|LLC|Corp|A/S|S\.R\.L|Autograph Collection)\M`;
const longestName = 36;

export const levelName = pgEnum('area_level', ['City', 'Region', 'Island']);
export const parts = [
  'New England',
  'Mid-Atlantic',
  'South',
  'Midwest',
  'Mountain West',
  'West Coast',
  'Pacific Northwest',
  'Europe',
  'Latin America',
  'Canada',
  'Asia',
] as const;
export const partName = pgEnum('area_part', parts);
export const home = 'United States';
const catchAlls = String.raw`\m(others?|more|misc|miscellaneous|rest|various|elsewhere|small(er)? towns?)\M`;

export const country = pgTable('country', { name: text().primaryKey() }, ({ name }) => [
  check('country_must_have_a_name', sql`${name} ~ '\\S'`),
]);

export const area = pgTable(
  'area',
  {
    name: text().primaryKey(),
    within: text().notNull(),
    region: text(),
    country: text()
      .notNull()
      .references(() => country.name),
    level: levelName().notNull(),
    part: partName().notNull(),
  },
  ({ name, within, country: land }) => [
    check('area_must_have_a_name', sql`${name} ~ '\\S'`),
    check('area_must_not_be_a_catch_all', sql`${name} !~* ${sql.raw(`'${catchAlls}'`)}`),
    check(
      'area_in_the_united_states_must_say_its_state',
      sql`${land} <> ${sql.raw(`'${home}'`)} or ${within} <> ${land}`,
    ),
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

const isShortPhrase = (column: AnyPgColumn) =>
  sql`${column} ~ '^[[:upper:][:digit:]].{1,69}[^.!]$'`;

export const town = pgTable(
  'town',
  {
    area: text()
      .notNull()
      .references(() => area.name),
    name: text().notNull(),
    latitude: doublePrecision().notNull(),
    longitude: doublePrecision().notNull(),
    isWork: boolean('is_work').notNull(),
    description: text().notNull(),
  },
  ({ name, area: within, latitude, longitude, description }) => [
    primaryKey({ columns: [within, name] }),
    check('town_description_must_be_one_short_phrase', isShortPhrase(description)),
    check('town_must_have_a_name', sql`${name} ~ '\\S'`),
    check(
      'town_must_be_on_earth',
      sql`${latitude} between -90 and 90 and ${longitude} between -180 and 180`,
    ),
  ],
);

export const copies = ['Address', 'Name', 'Position'] as const;
export const copiesName = pgEnum('place_copies', copies);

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
    copies: copiesName().notNull(),
    cuisine: text().$type<Cuisine>(),
    description: text(),
    note: text(),
    closed: boolean().notNull().default(false),
  },
  ({
    name,
    area: within,
    kind,
    cuisine,
    neighborhood: part,
    latitude,
    longitude,
    street,
    locality,
    copies: copied,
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
    check(
      'place_name_must_be_what_people_call_it',
      sql`${closed} or (length(${name}) <= ${sql.raw(String(longestName))} and ${name} !~ ${sql.raw(`'${storeTail}'`)})`,
    ),
    check(
      'place_cuisine_must_match_food_or_drinks',
      sql`${closed} or case ${kind}
        when 'Food' then ${cuisine} is not null and ${cuisine} in (${sql.raw(wordsOf(cuisines.Food))})
        when 'Drinks' then ${cuisine} is not null and ${cuisine} in (${sql.raw(wordsOf(cuisines.Drinks))})
        else ${cuisine} is null end`,
    ),
    check('place_must_say_what_it_is', sql`${closed} or ${description} is not null`),
    check('place_description_must_be_one_short_phrase', isShortPhrase(description)),
    check(
      'place_street_must_come_with_its_town',
      sql`num_nonnulls(${street}, ${locality}) in (0, 2)`,
    ),
    check(
      'place_copies_its_address_when_it_has_one',
      sql`(${copied} = 'Address') = (${street} is not null)`,
    ),
    check('place_street_must_not_be_empty', sql`${street} ~ '\\S'`),
    check(
      'place_must_be_on_earth',
      sql`${latitude} between -90 and 90 and ${longitude} between -180 and 180`,
    ),
  ],
);

import { asc, desc, sql } from 'drizzle-orm';
import { database } from '../../shared/database/database.ts';
import { area, landmarkStreet, neighborhood, place } from './tables.ts';

export type Place = typeof place.$inferSelect;
export type Area = typeof area.$inferSelect;
export type Group = {
  readonly name: string;
  readonly around: string | undefined;
  readonly country: string | undefined;
  readonly areas: readonly Area[];
  readonly places: readonly Place[];
};

const count = sql`(select count(*) from ${place} where ${place.area} = ${area.name})`;
export const areas = await database.select().from(area).orderBy(desc(count), asc(area.name));
export const places = await database
  .select()
  .from(place)
  .orderBy(sql`${place.note} is null`, asc(place.kind), asc(place.name));

export const neighborhoods = await database.select().from(neighborhood);
export const landmarkStreets = await database.select().from(landmarkStreet);

const areasIn = (name: string | null): readonly Area[] =>
  areas.filter(({ country }) => country === name);

export const countries: readonly Group[] = [...new Set(areas.map(({ country }) => country))]
  .filter((name) => name !== null)
  .filter((name) => areasIn(name).length > 1)
  .map((name) => ({
    name,
    around: undefined,
    country: undefined,
    areas: areasIn(name),
    places: places.filter((one) => areasIn(name).some((inside) => inside.name === one.area)),
  }));

const cities: readonly Group[] = areas.map((one) => ({
  name: one.name,
  around: one.within,
  country: countries.find(({ name }) => name === one.country)?.name,
  areas: [one],
  places: places.filter((inside) => inside.area === one.name),
}));

export const groups: readonly Group[] = [...countries, ...cities];

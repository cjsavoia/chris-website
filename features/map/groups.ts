import { asc, desc, gt, not, sql } from 'drizzle-orm';
import { database } from '../../shared/database/database.ts';
import { area, country, landmarkStreet, neighborhood, place } from './tables.ts';

export type Place = typeof place.$inferSelect;
export type Area = typeof area.$inferSelect;
export type Group = {
  readonly name: string;
  readonly around: string | undefined;
  readonly country: string | undefined;
  readonly areas: readonly Area[];
  readonly places: readonly Place[];
};

const count = sql`(select count(*) from ${place} where ${place.area} = ${area.name} and not ${place.closed})`;
export const areas = await database
  .select()
  .from(area)
  .where(gt(count, 0))
  .orderBy(desc(count), asc(area.name));
export const places = await database
  .select()
  .from(place)
  .where(not(place.closed))
  .orderBy(sql`${place.note} is null`, asc(place.kind), asc(place.name));

export const neighborhoods = await database.select().from(neighborhood);
export const landmarkStreets = await database.select().from(landmarkStreet);

const areasIn = (name: string): readonly Area[] => areas.filter((one) => one.country === name);
const allCountries = await database.select().from(country);

export const countries: readonly Group[] = allCountries
  .filter(({ name }) => areasIn(name).length > 1)
  .map(({ name }) => ({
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

export type Part = { readonly name: string; readonly places: readonly Place[] };

const elsewhere = 'Elsewhere';
export const partsOf = (inside: readonly Place[]): readonly Part[] => {
  const named = new Set(
    inside.map(({ neighborhood: part, town, name }) => part ?? (town === name ? null : town)),
  );
  const partOf = ({ neighborhood: part, town, name }: Place): string => {
    const own = part ?? town ?? name;
    return part || own !== name || named.has(name) ? own : elsewhere;
  };
  const names = [...new Set(inside.map(partOf))];
  return names
    .map((name) => ({ name, places: inside.filter((one) => partOf(one) === name) }))
    .toSorted(
      (one, other) =>
        Number(one.name === elsewhere) - Number(other.name === elsewhere) ||
        other.places.length - one.places.length ||
        one.name.localeCompare(other.name),
    );
};

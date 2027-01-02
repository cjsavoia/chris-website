import { and, asc, desc, eq, getTableColumns, isNotNull, not, sql } from 'drizzle-orm';
import { database } from '../../shared/database/database.ts';
import { favorite } from './favorite-tables.ts';
import { inOrder } from './order.ts';
import { area, country, landmarkStreet, neighborhood, place, town } from './tables.ts';
import { shortOf } from './words.ts';

export type Place = typeof place.$inferSelect & { readonly isFavorite: boolean };
export type Town = typeof town.$inferSelect;
export type Area = typeof area.$inferSelect;
export type Group = {
  readonly name: string;
  readonly around: string | undefined;
  readonly country: string | undefined;
  readonly areas: readonly Area[];
  readonly places: readonly Place[];
};

const isFavorite = sql<boolean>`${isNotNull(favorite.name)}`;
export const places: readonly Place[] = await database
  .select({ ...getTableColumns(place), isFavorite })
  .from(place)
  .leftJoin(favorite, and(eq(favorite.area, place.area), eq(favorite.name, place.name)))
  .where(not(place.closed))
  .orderBy(
    asc(favorite.top),
    desc(isFavorite),
    sql`${place.note} is null`,
    asc(place.kind),
    asc(place.name),
  );

export const towns = await database.select().from(town);
export const neighborhoods = await database.select().from(neighborhood);
export const landmarkStreets = await database.select().from(landmarkStreet);

const allCountries = await database.select().from(country);
const countIn = ({ name }: Area): number => places.filter((one) => one.area === name).length;
export const areas = inOrder(
  (await database.select().from(area)).filter(
    (one) => countIn(one) > 0 || towns.some(({ area: within }) => within === one.name),
  ),
  countIn,
);

const areasIn = (name: string): readonly Area[] => areas.filter((one) => one.country === name);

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

export type Part = {
  readonly name: string;
  readonly town: Town | undefined;
  readonly places: readonly Place[];
};

export const partsOf = (
  { name: whole }: Area,
  inside: readonly Place[],
  around: readonly Town[],
): readonly Part[] => {
  const rest = shortOf(whole);
  const partOf = ({ neighborhood: part, town: near }: Place): string => part ?? near ?? rest;
  const favorites = inside.filter((one) => one.isFavorite);
  const others = inside.filter((one) => !one.isFavorite);
  const names = [...new Set([...others.map(partOf), ...around.map(({ name }) => name)])];
  const parts = names
    .map((name) => ({
      name,
      town: around.find((one) => one.name === name),
      places: others.filter((one) => partOf(one) === name),
    }))
    .toSorted(
      (one, other) =>
        Number(one.name === rest) - Number(other.name === rest) ||
        other.places.length - one.places.length ||
        one.name.localeCompare(other.name),
    );
  return favorites.length > 0
    ? [{ name: 'Favorites', town: undefined, places: favorites }, ...parts]
    : parts;
};

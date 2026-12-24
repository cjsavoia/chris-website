import { alaskaAndCanada } from './places/alaska-and-canada.ts';
import { asia } from './places/asia.ts';
import { caribbeanAndLatinAmerica } from './places/caribbean-and-latin-america.ts';
import { europe } from './places/europe.ts';
import { newEngland } from './places/new-england.ts';
import type { Place, Region } from './places/place.ts';
import { savedLists } from './places/saved.ts';
import { unitedStates } from './places/united-states.ts';

export type ListedPlace = Place & { readonly region: string; readonly list?: string };

const visited: readonly Region[] = [
  newEngland,
  unitedStates,
  alaskaAndCanada,
  caribbeanAndLatinAmerica,
  europe,
  asia,
];

export const regions: readonly string[] = visited.map(({ name }) => name);

const newEnglandStates = new Set([
  'Connecticut',
  'Maine',
  'Massachusetts',
  'New Hampshire',
  'Rhode Island',
  'Vermont',
]);

const regionOf = ({ state = '', country }: Place): string => {
  if (newEnglandStates.has(state)) {
    return newEngland.name;
  }
  if (state === 'Alaska' || country === 'Canada') {
    return alaskaAndCanada.name;
  }
  if (country === 'United States') {
    return unitedStates.name;
  }
  return country === 'Mexico' ? caribbeanAndLatinAmerica.name : europe.name;
};

export const places: readonly ListedPlace[] = [
  ...visited.flatMap((region) => region.places.map((place) => ({ ...place, region: region.name }))),
  ...savedLists.flatMap((list) =>
    list.places.map((place) => ({ ...place, region: regionOf(place), list: list.name })),
  ),
];

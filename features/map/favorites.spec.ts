import { expect, test } from '@playwright/test';
import { type Area, areas, type Place, partsOf as partsIn } from './groups.ts';

const placeIn = (name: string, neighborhood: string, isFavorite = false): Place => ({
  name,
  neighborhood,
  isFavorite,
  area: 'Providence',
  kind: 'Food',
  latitude: 41.8,
  longitude: -71.4,
  town: null,
  cuisine: null,
  note: null,
  closed: false,
  copies: 'Name',
  description: null,
  locality: null,
  region: null,
  street: null,
});

const providence = (): Area => {
  const found = areas.find(({ name }) => name === 'Providence');
  if (!found) {
    throw new Error('Providence is not on the map');
  }
  return found;
};
const partsOf = (inside: readonly Place[]) => partsIn(providence(), inside, []);

test('favorites come first in a city, and only once', () => {
  const inside = [
    placeIn('A', 'Fox Point', true),
    placeIn('B', 'Fox Point'),
    placeIn('C', 'Federal Hill'),
    placeIn('D', 'Federal Hill'),
  ];
  const parts = partsOf(inside).map(({ name, places }) => [name, places.map((one) => one.name)]);
  expect(parts).toEqual([
    ['Favorites', ['A']],
    ['Federal Hill', ['C', 'D']],
    ['Fox Point', ['B']],
  ]);
});

test('a city without favorites lists only its parts', () => {
  expect(partsOf([placeIn('A', 'Fox Point')]).map(({ name }) => name)).toEqual(['Fox Point']);
});

import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { elsewhere } from './elsewhere.ts';
import { dot, onSphere } from './globe/sphere.ts';
import type { StreetNames } from './globe/street-names.ts';
import { type Index, readLines } from './globe/tiles.ts';
import { landmarkStreets, neighborhoods, places, towns } from './groups.ts';
import { offTheRoad } from './off-the-road.ts';

type Spot = { readonly latitude: number; readonly longitude: number };

const again = 'Run `uv run features/map/streets.py` and commit what it makes.';
const folder = 'features/map/images/streets';
const index: Index = JSON.parse(readFileSync(`${folder}/index.json`, 'utf8'));
const names: StreetNames = JSON.parse(readFileSync(`${folder}/names.json`, 'utf8'));
const streetOf: Readonly<Record<string, string | null>> = JSON.parse(
  readFileSync('features/map/streets.json', 'utf8'),
);
const earth = 6371;
const farthest = { name: 10, neighborhood: 40, part: 8 } as const;
const farFromTowns: readonly string[] = [
  'Alaska Wildlife Conservation Center',
  'Cannon Air Force Base',
  'Cliff House Restaurant',
  'Flattop Mountain',
  'Hazel Mountain Chocolate',
  'Mount Etna',
  'The WhistlePig Pavilion',
];

const kilometersBetween = (one: Spot, other: Spot): number =>
  Math.acos(Math.min(dot(onSphere(one), onSphere(other)), 1)) * earth;
const streetAt = ({ latitude, longitude }: Spot) => streetOf[`${latitude},${longitude}`];

test('every place is on the map with its street', () => {
  const isNew = [...places, ...towns].filter((place) => streetAt(place) === undefined);
  expect(
    isNew.map(({ name }) => name),
    `These places have no streets yet. ${again}`,
  ).toEqual([]);
  const withoutStreet = places.filter((place) => streetAt(place) === null);
  expect(
    withoutStreet.map(({ name }) => name).toSorted(),
    'These places are not on a street. Correct where they are, or add them to off-the-road.ts.',
  ).toEqual(offTheRoad);
});

test('every place has the name of a neighborhood or a town near it', () => {
  const around = index.towns.map(([, longitude, latitude]) => ({ longitude, latitude }));
  const isAlone = (place: Spot): boolean =>
    ![...neighborhoods, ...around].some((one) => kilometersBetween(one, place) < farthest.name);
  expect(
    [...places, ...towns]
      .filter(isAlone)
      .map(({ name }) => name)
      .toSorted(),
    `Add a neighborhood to content.sql, or the place to \`farFromTowns\`. ${again}`,
  ).toEqual(farFromTowns);
});

test('every place is in the neighborhood it says, not one far away', () => {
  const isFar = (one: (typeof places)[number]): boolean => {
    const part = neighborhoods.find(
      ({ area, name }) => area === one.area && name === one.neighborhood,
    );
    return part !== undefined && kilometersBetween(part, one) > farthest.part;
  };
  expect(
    places.filter(isFar).map(({ name, neighborhood }) => `${name}: ${neighborhood}`),
    'Correct the neighborhood of these in content.sql.',
  ).toEqual([]);
});

test('every place in a city of neighborhoods has one, or a town, or is listed', () => {
  const cities = new Set(neighborhoods.map(({ area }) => area));
  const isLost = (one: (typeof places)[number]): boolean =>
    cities.has(one.area) && !one.neighborhood && !one.town && one.name !== one.area;
  expect(
    places
      .filter(isLost)
      .map(({ name }) => name)
      .toSorted(),
    'Give these a neighborhood or a town in content.sql, or add them to elsewhere.ts.',
  ).toEqual(elsewhere);
});

test('every neighborhood is in its city', () => {
  const isLost = (one: (typeof neighborhoods)[number]): boolean =>
    ![...places, ...towns].some(
      (place) => place.area === one.area && kilometersBetween(place, one) < farthest.neighborhood,
    );
  expect(neighborhoods.filter(isLost), 'Correct where these are in content.sql.').toEqual([]);
});

test('a small street is on the map only with a place on it, or when it is well known', () => {
  const reasons = new Set([...Object.values(streetOf), ...landmarkStreets.map(({ name }) => name)]);
  const drawn = new Set(names.map(([name]) => name));
  expect([...drawn].filter((name) => !reasons.has(name))).toEqual([]);
  expect(
    landmarkStreets.filter(({ name }) => !drawn.has(name)),
    `These well-known streets are not drawn. ${again}`,
  ).toEqual([]);
});

test('streets are only highways, main roads and streets with a reason', () => {
  const kinds = new Set(
    ['near', 'main'].flatMap((layer) =>
      readdirSync(`${folder}/${layer}`).flatMap((file) => [
        ...new Set(readLines(readFileSync(`${folder}/${layer}/${file}`)).kinds),
      ]),
    ),
  );
  expect([...kinds].toSorted()).toEqual([0, 1, 2, 3, 4, 5]);
});

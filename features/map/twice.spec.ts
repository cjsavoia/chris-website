import { expect, test } from '@playwright/test';
import { type Place, places } from './groups.ts';
import { slugOf } from './words.ts';

const firstWords = ({ name }: Place): string => slugOf(name).split('-').slice(0, 2).join('-');

test('no place is on the map twice', () => {
  const addresses = places
    .filter(({ street }) => street)
    .map((one) => [firstWords(one), one.street, one.locality].join(', '));
  expect(
    addresses.filter((one, index) => addresses.indexOf(one) !== index),
    'Keep one of these, with the notes of both.',
  ).toEqual([]);
});

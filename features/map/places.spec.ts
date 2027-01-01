import { expect, test } from '@playwright/test';
import { database } from '../../shared/database/database.ts';
import { dot, middleOf, onSphere } from './globe/sphere.ts';
import { area, place } from './tables.ts';

const kilometersAcrossEarth = 6371;
const farthestFromItsArea = 350;

test('every place is close to the rest of its area, and every area has a place', async () => {
  const places = await database.select().from(place);
  for (const { name } of await database.select().from(area)) {
    const inside = places.filter((one) => one.area === name);
    expect(inside.length, name).toBeGreaterThan(0);
    const middle = middleOf(inside.map(onSphere));
    for (const one of inside) {
      const angle = Math.acos(Math.min(dot(onSphere(one), middle), 1));
      expect(angle * kilometersAcrossEarth, `${one.name}, ${name}`).toBeLessThan(
        farthestFromItsArea,
      );
    }
  }
});

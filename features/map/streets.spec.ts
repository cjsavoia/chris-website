import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { aimCamera } from './globe/camera.ts';
import { onSphere } from './globe/sphere.ts';
import { layers, readLines } from './globe/tiles.ts';
import { places } from './groups.ts';
import { openingTiles } from './opening-tiles.ts';

const folder = 'features/map/images/streets';
const fewestLines = 100;
const providence = { longitude: -71.41, latitude: 41.82 };

test('every place is on a map with main roads or water', () => {
  const { name, size } = layers.main;
  const missing = places.filter(({ longitude, latitude }) => {
    const tile = `${Math.floor(longitude / size)}_${Math.floor(latitude / size)}`;
    return !existsSync(`${folder}/${name}/${tile}.bin`);
  });
  expect(
    missing.map((place) => place.name),
    'Run `uv run features/map/streets.py`.',
  ).toEqual([]);
});

test('every city fills the screen to its edges when it opens', () => {
  const { main, empty } = JSON.parse(readFileSync(`${folder}/index.json`, 'utf8'));
  const known = new Set([...main, ...empty]);
  expect(openingTiles.length).toBeGreaterThan(400);
  expect(
    openingTiles.filter((tile) => !known.has(tile)),
    'Run `uv run features/map/streets.py`.',
  ).toEqual([]);
});

test('streets stay inside their tile', () => {
  const { name, size, unit } = layers.near;
  const tile = `${Math.floor(providence.longitude / size)}_${Math.floor(providence.latitude / size)}`;
  const { ends, kinds } = readLines(readFileSync(`${folder}/${name}/${tile}.bin`));
  expect(kinds.length).toBeGreaterThan(fewestLines);
  expect(Math.min(...ends)).toBeGreaterThanOrEqual(0);
  expect(Math.max(...ends)).toBeLessThanOrEqual(Math.round(size / unit));
});

for (const zoom of [20, 900, 20_000]) {
  test(`a spot stays under the finger while a visitor zooms, ${zoom} times`, () => {
    const frame = { width: 390, height: 456, isPhone: true };
    const finger = { x: 90, y: 330 };
    const ground = aimCamera({ center: providence, zoom }, frame).toGround(finger);
    expect(ground).toBeDefined();
    const closer = { center: providence, zoom: zoom * 1.2 };
    const center = aimCamera(closer, frame).hold(ground ?? onSphere(providence), finger);
    const spot = aimCamera({ ...closer, center }, frame).toScreen(ground ?? [0, 0, 1]);
    expect(spot?.x).toBeCloseTo(finger.x, -1);
    expect(spot?.y).toBeCloseTo(finger.y, -1);
  });
}

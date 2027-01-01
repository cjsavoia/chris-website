import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { type Part, readParts } from './mesh.ts';

const edgeWidth = 13;

const partsOf = (model: string) => {
  const { buffer } = Uint8Array.from(readFileSync(`public/models/${model}.bin`));
  return readParts(buffer, 1000);
};
const armParts = () => partsOf('ur10g-1750');

const linesOf = (edges: Float32Array) =>
  Array.from({ length: edges.length / edgeWidth }, (_, index) =>
    edges.subarray(index * edgeWidth, (index + 1) * edgeWidth),
  );

test('every joint of the arm keeps its rubber seal', () => {
  const seals = armParts().map(({ seal }) => seal.length / 3);
  expect(seals).toHaveLength(7);
  expect(
    Math.min(...seals),
    'The model lost its materials, so the seals blend in.',
  ).toBeGreaterThan(0);
});

test('a line is drawn all around every seal', () => {
  for (const { seal, places, seams } of armParts()) {
    const drawn = new Set(
      linesOf(seams).flatMap((line) => [line.subarray(0, 3).join(), line.subarray(3, 6).join()]),
    );
    const corners = new Set(
      Array.from(seal, (index) => places.subarray(index * 3, index * 3 + 3).join()),
    );
    expect([...corners].filter((corner) => !drawn.has(corner))).toEqual([]);
  }
});

const lengthDrawn = ({ edges, seams }: Part) =>
  [...linesOf(edges), ...linesOf(seams)]
    .filter((line) => line.at(-1) === 1)
    .reduce((sum, line) => {
      const [x = 0, y = 0, z = 0, toX = 0, toY = 0, toZ = 0] = line;
      return sum + Math.hypot(toX - x, toY - y, toZ - z);
    }, 0);

test('the laser is drawn as plainly as the arm', () => {
  const busiest = Math.max(...armParts().map(lengthDrawn));
  expect(Math.max(...partsOf('laser').map(lengthDrawn))).toBeLessThan(busiest);
});

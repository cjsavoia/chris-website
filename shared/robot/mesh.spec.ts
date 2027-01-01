import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { readParts } from './mesh.ts';

const edgeWidth = 13;

const armParts = () => {
  const { buffer } = Uint8Array.from(readFileSync('public/models/ur10g-1750.bin'));
  return readParts(buffer, 1000);
};

const linesOf = (edges: Float32Array) =>
  Array.from({ length: edges.length / edgeWidth }, (_, index) =>
    edges.subarray(index * edgeWidth, (index + 1) * edgeWidth),
  );

test('every joint of the arm keeps its rubber seal', () => {
  const seals = armParts().map(({ patches }) => patches.rubber.length / 3);
  expect(seals).toHaveLength(7);
  expect(
    Math.min(...seals),
    'The model lost its materials, so the seals blend in.',
  ).toBeGreaterThan(0);
});

test('a line is drawn all around every seal', () => {
  for (const { patches, places, seams } of armParts()) {
    const drawn = new Set(
      linesOf(seams).flatMap((line) => [line.subarray(0, 3).join(), line.subarray(3, 6).join()]),
    );
    const corners = new Set(
      Array.from(patches.rubber, (index) => places.subarray(index * 3, index * 3 + 3).join()),
    );
    expect([...corners].filter((corner) => !drawn.has(corner))).toEqual([]);
  }
});

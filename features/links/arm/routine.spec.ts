import { expect, test } from '@playwright/test';
import type { Etching } from '../etching.ts';
import { look } from './camera.ts';
import { minus } from './matrix.ts';
import { createRoutine } from './routine.ts';

const view = look({
  width: 1440,
  height: 900,
  sharpness: 1,
  pixelsPerMeter: 790,
  foot: { x: 1240, y: 1026 },
});
const box = { left: 40, top: 200, width: 1000, height: 160 } as DOMRect;
const frame = 1 / 60;
const secondsToArrive = 3;

test('the arm stays calm while the laser etches the grid', () => {
  let side = 0;
  const grid: Etching = {
    focus: () => ({ x: 400, y: 280 }),
    lines: [],
    box: () => box,
    corner: () => ({ x: 0, y: 0 }),
    isDone: () => false,
    finish: () => undefined,
    clear: () => undefined,
    etch: () => {
      side = 1 - side;
      return [{ x: 40 + side * 1000, y: 280 }];
    },
  };
  const scene = {
    view,
    tool: 'laser',
    picked: grid,
    handle: undefined,
    hurry: 1,
    calm: false,
  } as const;
  const move = createRoutine(view, 'laser');
  for (let time = 0; time < secondsToArrive; time += frame) {
    move(scene, frame);
  }
  const before = move(scene, frame);
  const after = move(scene, frame);
  expect(after.etched).toHaveLength(1);
  expect(Math.hypot(...minus(after.hand.tip, before.hand.tip))).toBeLessThan(0.001);
  expect(Math.hypot(...minus(after.hand.direction, before.hand.direction))).toBeLessThan(0.001);
});

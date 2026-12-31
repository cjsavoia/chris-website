import { expect, test } from '@playwright/test';
import type { Etching } from '../etching.ts';
import { look, type Spot } from './camera.ts';
import { minus } from './matrix.ts';
import { createRoutine, type Scene } from './routine.ts';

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

const gridOf = ({ isDone, etch }: Pick<Etching, 'isDone' | 'etch'>): Etching => ({
  focus: () => ({ x: 400, y: 280 }),
  lines: [],
  box: () => box,
  corner: () => ({ x: 0, y: 0 }),
  finish: () => undefined,
  clear: () => undefined,
  isDone,
  etch,
});

const sceneOf = (picked: Etching, handle?: Spot): Scene => ({
  view,
  tool: 'laser',
  picked,
  handle,
  hurry: 1,
  calm: false,
});

const arriveAt = (scene: Scene) => {
  const move = createRoutine(view, 'laser');
  for (let time = 0; time < secondsToArrive; time += frame) {
    move(scene, frame);
  }
  return () => move(scene, frame);
};

test('the arm stays calm while the laser etches the grid', () => {
  let side = 0;
  const etch = () => {
    side = 1 - side;
    return [{ x: 40 + side * 1000, y: 280 }];
  };
  const move = arriveAt(sceneOf(gridOf({ isDone: () => false, etch })));
  const [before, after] = [move(), move()];
  expect(after.etched).toHaveLength(1);
  expect(Math.hypot(...minus(after.hand.tip, before.hand.tip))).toBeLessThan(0.001);
  expect(Math.hypot(...minus(after.hand.direction, before.hand.direction))).toBeLessThan(0.001);
});

test('the laser follows the scroll handle, but only when nothing is left to etch', () => {
  const handle = { x: 1430, y: 500 };
  const card = { x: 400, y: 280 };
  for (const [isDone, target] of [
    [true, handle],
    [false, card],
  ] as const) {
    const move = arriveAt(sceneOf(gridOf({ isDone: () => isDone, etch: () => [card] }), handle));
    expect(move().etched).toEqual([target]);
  }
});

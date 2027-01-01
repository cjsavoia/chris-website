import { expect, test } from '@playwright/test';
import type { Spot } from './camera.ts';
import type { Etching } from './etching.ts';
import { add, hypotenuseOf, minus, originOf } from './matrix.ts';
import { reach, tipOf } from './motion.ts';
import { createRoutine } from './routine.ts';
import { toolLength } from './tools.ts';
import { frameWriting, penLength } from './writing.ts';

const frame = 1 / 60;
const seconds = 12;
const fastestTip = 5;
const rounding = 0.01;
const armWidth = 0.06;
const closeEnough = 0.07;
const betweenLines = 0.02;

const nameIn = (box: DOMRect): Etching => {
  let share = 0;
  const at = (along: number): Spot => {
    const line = along * 2;
    return { x: box.left + (line % 1) * box.width, y: box.top + Math.floor(line) * box.height };
  };
  return {
    lines: [],
    box: () => box,
    corner: () => at(0),
    ahead: (more) => at(Math.min(share + more, 0.999)),
    isDone: () => share >= 1,
    finish: () => undefined,
    clear: () => undefined,
    etch: (more) => {
      share += more;
      return [at(Math.min(share, 0.999))];
    },
  };
};

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [430, 932],
] as const) {
  test(`the pen stays on the line and the whole arm in view, ${width} wide`, () => {
    const box = { left: 18, top: height * 0.25, width: width * 0.68, height: width * 0.5 };
    const edges = { ...box, right: box.left + box.width, bottom: box.top + box.height };
    const name = nameIn(edges as DOMRect);
    const view = frameWriting({ width, height }, { small: true, left: box.left, sharpness: 1 });
    const move = createRoutine(view, 'gripper');
    const scene = { view, tool: 'gripper', picked: name, handle: undefined } as const;
    const moments = Array.from({ length: seconds / frame }, () => {
      const moment = move({ ...scene, writing: true, hurry: 1, calm: false }, frame);
      const chain = reach(moment.hand, toolLength.gripper);
      return { ...moment, chain, tip: tipOf(chain, toolLength.gripper) };
    });

    expect(name.isDone()).toBe(true);
    expect(moments.at(-1)?.resting).toBe(true);
    const misses: number[] = [];
    for (const [index, { hand, chain, tip, etched }] of moments.entries()) {
      const before = moments[index - 1]?.tip ?? tip;
      expect(hypotenuseOf(minus(tip, before)) / frame).toBeLessThan(fastestTip + rounding);
      const [spot] = etched;
      if (spot) {
        const point = add(tip, hand.direction, penLength);
        misses.push(hypotenuseOf(minus(point, view.toWorld(spot))));
        for (const joint of chain.map(originOf).map(view.toScreen)) {
          expect(joint.x).toBeLessThan(width - armWidth * view.pixelsPerMeter);
          expect(joint.y).toBeGreaterThan(0);
          expect(joint.y).toBeLessThan(height);
        }
      }
    }
    const offTheLine = misses.filter((miss) => miss > closeEnough).length;
    expect(offTheLine / misses.length).toBeLessThan(betweenLines);
  });
}

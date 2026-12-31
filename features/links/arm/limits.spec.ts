import { expect, test } from '@playwright/test';
import type { Etching } from '../etching.ts';
import { look, type View } from './camera.ts';
import { lengths } from './kinematics.ts';
import { add, hypotenuseOf, minus, type Vector } from './matrix.ts';
import { type Goal, jointsOf, reach, safely, tipOf } from './motion.ts';
import { createRoutine, type Moment, type Scene } from './routine.ts';
import { type Tool, toolLength } from './tools.ts';

const fastestTip = 5;
const clearBy = 15;
const frame = 1 / 60;
const seconds = 24;
const rounding = 0.01;
const screens = [
  { width: 320, height: 568, small: true, across: 2 },
  { width: 390, height: 844, small: true, across: 2 },
  { width: 1024, height: 1366, small: false, across: 3 },
  { width: 1440, height: 900, small: false, across: 4 },
  { width: 2560, height: 1300, small: false, across: 7 },
] as const;
type Screen = (typeof screens)[number];

const viewOf = ({ width, height, small }: Screen): View =>
  look({
    width,
    height,
    sharpness: 1,
    pixelsPerMeter: height * (small ? 0.8 : 0.88),
    foot: { x: width * (small ? 0.96 : 0.86), y: height * 1.14 },
  });

const cardAt = (left: number, top: number, wide: number): Etching => {
  let share = 0;
  return {
    lines: [],
    box: () => ({ left, top, width: wide, height: wide * 0.75 }) as DOMRect,
    corner: () => ({ x: left + wide, y: top + wide * 0.375 }),
    isDone: () => share >= 1,
    finish: () => {
      share = 1;
    },
    clear: () => {
      share = 0;
    },
    etch: (more) => {
      share += more;
      return [{ x: left + (share % 0.2) * 5 * wide, y: top + share * wide * 0.75 }];
    },
  };
};

const cardsOn = ({ width, height, small, across }: Screen): readonly Etching[] => {
  const each = (width * (small ? 0.95 : 0.75)) / across;
  return [0.2, 0.75, 0.45].flatMap((down) =>
    Array.from({ length: across }, (_, index) => cardAt(index * each, height * down, each * 0.8)),
  );
};

const degrees = (angle: number): number =>
  (Math.asin(Math.min(1, Math.abs(Math.sin(angle)))) * 180) / Math.PI;

const degreesToSingular = (hand: Goal, length: number) => {
  const [x, y] = add(hand.tip, hand.direction, -length - lengths.wrist3);
  const [, , elbow, , wrist2] = jointsOf(hand, length);
  const shoulder = 90 - degrees(Math.asin(Math.min(1, lengths.wrist1 / Math.hypot(x, y))));
  return { shoulder, elbow: degrees(elbow), wrist: degrees(wrist2) };
};

const watch = (screen: Screen, first: Tool) => {
  const view = viewOf(screen);
  const cards = cardsOn(screen);
  const move = createRoutine(view, first);
  const other: Tool = first === 'laser' ? 'gripper' : 'laser';
  return Array.from({ length: seconds / frame }, (_, index): Moment => {
    const time = index * frame;
    const scrolling = time % 6 > 4.5;
    const y = view.height * (0.5 + 0.45 * Math.sin(time * 5));
    const scene: Scene = {
      view,
      tool: time > seconds * 0.75 ? other : first,
      picked: cards.find(({ isDone }) => !isDone()) ?? cards[0],
      handle: scrolling ? { x: view.width - 9, y } : undefined,
      hurry: 1.7,
      calm: false,
    };
    return move(scene, frame);
  });
};

for (const screen of screens) {
  for (const tool of ['gripper', 'laser'] as const) {
    test(`the ${tool} stays under 5 m/s and clear of singularities, ${screen.width} wide`, () => {
      let before: { readonly tool: Tool; readonly tip: ReturnType<typeof tipOf> } | undefined;
      let fastest = 0;
      const closest = { shoulder: 90, elbow: 90, wrist: 90 };
      for (const moment of watch(screen, tool)) {
        const length = toolLength[moment.tool];
        const tip = tipOf(reach(moment.hand, length), length);
        if (before?.tool === moment.tool) {
          fastest = Math.max(fastest, hypotenuseOf(minus(tip, before.tip)) / frame);
        }
        before = { tool: moment.tool, tip };
        const now = degreesToSingular(moment.hand, length);
        closest.shoulder = Math.min(closest.shoulder, now.shoulder);
        closest.elbow = Math.min(closest.elbow, now.elbow);
        closest.wrist = Math.min(closest.wrist, now.wrist);
      }
      expect(fastest, 'tip speed').toBeGreaterThan(1);
      expect(fastest, 'tip speed').toBeLessThan(fastestTip + rounding);
      expect(closest.shoulder, 'shoulder').toBeGreaterThan(clearBy);
      expect(closest.elbow, 'elbow').toBeGreaterThan(clearBy);
      expect(closest.wrist, 'wrist').toBeGreaterThan(clearBy);
    });
  }
}

test('a place that is too far, too close or in line with the wrist is moved clear', () => {
  const places = [-3, -1, -0.3, 0.05, 0.4, 2];
  const directions: readonly Vector[] = [
    [-1, 0, 0],
    [0, -1, 0],
    [0, 0, -1],
    [0.6, -0.8, 0],
  ];
  for (const x of places) {
    for (const y of places) {
      for (const direction of directions) {
        const wanted: Goal = { tip: [x, y, 1], direction, jaws: [0, 0, 1], grip: 0 };
        const { shoulder, elbow, wrist } = degreesToSingular(
          safely(wanted, toolLength.gripper),
          toolLength.gripper,
        );
        const asked = `${x}, ${y} towards ${direction}`;
        expect(shoulder, `shoulder at ${asked}`).toBeGreaterThan(clearBy);
        expect(elbow, `elbow at ${asked}`).toBeGreaterThan(clearBy);
        expect(wrist, `wrist at ${asked}`).toBeGreaterThan(clearBy);
      }
    }
  }
});

test('the gripper still brings every drawing on every screen', () => {
  for (const screen of screens) {
    const cards = cardsOn(screen);
    const view = viewOf(screen);
    const move = createRoutine(view, 'gripper');
    for (let time = 0; time < cards.length * 4; time += frame) {
      const picked = cards.find(({ isDone }) => !isDone());
      move({ view, tool: 'gripper', picked, handle: undefined, hurry: 1.7, calm: false }, frame);
    }
    expect(
      cards.filter(({ isDone }) => !isDone()),
      `${screen.width} wide`,
    ).toHaveLength(0);
  }
});

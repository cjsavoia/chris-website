import { expect, test } from '@playwright/test';
import { createGauge } from '../../robot/gauge.ts';
import { expectWithinLimits } from '../../robot/limits.ts';
import { room } from './alone.ts';
import { look, type View } from './camera.ts';
import type { Etching } from './etching.ts';
import { besideScreen } from './places.ts';
import { createRoutine } from './routine.ts';
import type { Scene } from './scene.ts';
import { type Choosable, tools } from './stand.ts';

const slowest = 0.25;
const frame = 1 / 60;
const seconds = 24;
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
    box: () =>
      ({ left, top, width: wide, height: wide * 0.75, bottom: top + wide * 0.75 }) as DOMRect,
    corner: () => ({ x: left + wide, y: top + wide * 0.375 }),
    isStarted: () => share > 0,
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

const watch = (screen: Screen, first: Choosable, speed: number) => {
  const view = viewOf(screen);
  const cards = cardsOn(screen);
  const { robot, step } = createRoutine(first, besideScreen(view));
  const gauge = createGauge(robot);
  const other = first === 'laser' ? 'gripper' : 'laser';
  for (let time = 0; time < seconds; time += frame) {
    const scrolling = time % 6 > 4.5;
    const y = view.height * (0.5 + 0.45 * Math.sin(time * 5));
    const scene: Scene = {
      view,
      room,
      tool: time > seconds * 0.75 ? other : first,
      speed,
      picked: cards.find(({ isDone }) => !isDone()) ?? cards[0],
      handle: scrolling ? { x: view.width - 9, y } : undefined,
      hurry: 1.7,
      calm: false,
    };
    gauge.read(tools[step(scene, frame).tool], frame);
  }
  return gauge;
};

for (const screen of screens) {
  for (const tool of ['gripper', 'laser'] as const) {
    test(`the ${tool} keeps to UR's limits while it draws and scrolls, ${screen.width} wide`, () => {
      const gauge = watch(screen, tool, 1);
      expect(gauge.peaks.tip).toBeGreaterThan(1);
      expectWithinLimits(gauge);
      expectWithinLimits(watch(screen, tool, 0), slowest);
    });
  }
}

test('the gripper brings every drawing on every screen, at any speed', () => {
  for (const [speed, secondsEach] of [
    [1, 4],
    [0, 30],
  ] as const) {
    for (const screen of screens) {
      const cards = cardsOn(screen);
      const view = viewOf(screen);
      const { step } = createRoutine('gripper', besideScreen(view));
      const scene = { view, room, tool: 'gripper', speed, handle: undefined, hurry: 1.7 } as const;
      const next = () => cards.find(({ isDone }) => !isDone());
      for (let time = 0; next() && time < cards.length * secondsEach; time += frame) {
        step({ ...scene, picked: next(), calm: false }, frame);
      }
      const missing = cards.filter(({ isDone }) => !isDone());
      expect(missing, `${screen.width} wide at speed ${speed}`).toHaveLength(0);
    }
  }
});

import { expect, test } from '@playwright/test';
import { createGauge } from '../../robot/gauge.ts';
import { expectWithinLimits } from '../../robot/limits.ts';
import { hypotenuseOf, minus, originOf, type Vector } from '../../robot/matrix.ts';
import { room } from './alone.ts';
import type { Spot } from './camera.ts';
import type { Etching } from './etching.ts';
import { createRoutine } from './routine.ts';
import { type Choosable, tools } from './stand.ts';
import { frameWriting, restBy } from './writing.ts';

const frame = 1 / 60;
const armWidth = 0.06;
const closeEnough = 0.07;
const betweenLines = 0.02;
const nearTap = 110;
const slowest = 0.25;
const mostSeconds = 120;

const nameIn = (box: DOMRect): Etching => {
  let share = 0;
  const at = (along: number): Spot => {
    const line = along * 2;
    return { x: box.left + (line % 1) * box.width, y: box.top + Math.floor(line) * box.height };
  };
  return {
    length: () => box.width * 11,
    lines: [],
    box: () => box,
    corner: () => at(0),
    ahead: (more) => at(Math.min(share + more, 0.999)),
    isStarted: () => share > 0,
    isDone: () => share >= 1,
    finish: () => undefined,
    clear: () => undefined,
    etch: (more) => {
      share += more;
      return [at(Math.min(share, 0.999))];
    },
  };
};

const stage = (width: number, height: number, tool: Choosable, speed: number) => {
  const small = width < height;
  const box = { left: 18, top: height * 0.25, width: width * 0.4, height: width * 0.25 };
  const wide = { ...box, width: width * 0.68, height: width * 0.5 };
  const { left, top, width: across, height: down } = small ? wide : box;
  const name = nameIn({
    ...box,
    left,
    top,
    width: across,
    height: down,
    right: left + across,
    bottom: top + down,
  } as DOMRect);
  const view = frameWriting({ width, height }, { small, left, sharpness: 1 });
  const { robot, step: move } = createRoutine(tool, restBy(view, name.box(), tool));
  const gauge = createGauge(robot);
  const scene = { view, room, tool, picked: name, handle: undefined, writing: true } as const;
  const step = (tapped?: Spot) => {
    const moment = move({ ...scene, speed, tapped, hurry: 1, calm: false }, frame);
    gauge.read(tools[moment.tool], frame);
    return { ...moment, tip: robot.hand().tip, joints: robot.links().map(originOf) };
  };
  const finish = (tapped?: Spot) => {
    const moments = [step(tapped)];
    while (moments.length < mostSeconds / frame && !moments.at(-1)?.resting) {
      moments.push(step(tapped));
    }
    expect(moments.at(-1)?.resting).toBe(true);
    return moments;
  };
  return { view, name, robot, gauge, step, finish };
};

const write = (width: number, height: number, tool: Choosable, speed: number) => {
  const { view, name, robot, gauge, step, finish } = stage(width, height, tool, speed);
  const moments = finish();
  expect(name.isDone()).toBe(true);
  const atRest = robot.hand();
  for (let time = 0; time < 2; time += frame) {
    step();
  }
  expect(robot.distanceTo(atRest), 'meters it would still go').toBeLessThan(0.05);
  return { view, gauge, moments };
};

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [430, 932],
] as const) {
  test(`the pen stays on the line and the whole arm in view, ${width} wide`, () => {
    const { view, moments } = write(width, height, 'gripper', 1);
    const misses: number[] = [];
    for (const { tip, joints, etched } of moments) {
      const [spot] = etched;
      if (spot) {
        misses.push(hypotenuseOf(minus(tip, view.toWorld(spot))));
        for (const joint of joints.map(view.toScreen)) {
          expect(joint.x).toBeLessThan(width - armWidth * view.pixelsPerMeter);
          expect(joint.y).toBeGreaterThan(0);
          expect(joint.y).toBeLessThan(height);
        }
      }
    }
    const { tip, joints } = moments.at(-1) ?? { tip: [0, 0, 0], joints: [] };
    for (const part of [tip, ...joints].map(view.toScreen)) {
      expect(part.x, 'at rest').toBeGreaterThan(0);
      expect(part.x, 'at rest').toBeLessThan(width);
      expect(part.y, 'at rest').toBeGreaterThan(0);
    }
    const offTheLine = misses.filter((miss) => miss > closeEnough).length;
    expect(offTheLine / misses.length).toBeLessThan(betweenLines);
  });
}

for (const [width, height] of [
  [390, 844],
  [1440, 900],
] as const) {
  test(`the robot keeps to UR's limits while it writes the name, ${width} wide`, () => {
    for (const tool of ['gripper', 'laser'] as const) {
      expectWithinLimits(write(width, height, tool, 1).gauge);
      expectWithinLimits(write(width, height, tool, 0).gauge, slowest);
    }
  });
}

test('the gripper fetches its pen off the screen, and puts it back there', () => {
  const { view, moments } = write(390, 844, 'gripper', 1);
  const changes = moments.filter(({ tool }, index) => tool !== (moments[index - 1]?.tool ?? tool));
  expect(changes.map(({ tool }) => tool)).toEqual(['pen', 'gripper']);
  for (const { tip } of changes) {
    expect(view.toScreen(tip).x).toBeGreaterThan(view.width);
  }
});

test('the robot goes where a visitor taps, and then back to where it rests', () => {
  for (const tool of ['gripper', 'laser'] as const) {
    const { view, name, robot, gauge, step, finish } = stage(390, 844, tool, 1);
    const near = (tip: Vector, { x, y }: Spot) => {
      const at = view.toScreen(tip);
      return Math.hypot(at.x - x, at.y - y) < nearTap;
    };
    for (let time = 0; time < 5; time += frame) {
      step();
    }
    expect(name.isDone()).toBe(false);
    const [first, second] = [
      { x: 120, y: 600 },
      { x: 300, y: 420 },
    ];
    expect(finish(first).some(({ tip }) => near(tip, first))).toBe(true);
    expect(name.isDone()).toBe(true);
    const atRest = robot.hand();
    const visit = finish(second);
    expect(visit.some(({ tip }) => near(tip, second))).toBe(true);
    expect(visit.some(({ etched }) => etched.includes(second))).toBe(tool === 'laser');
    expect(robot.distanceTo(atRest), 'meters from where it rested').toBeLessThan(closeEnough);
    expectWithinLimits(gauge);
  }
});

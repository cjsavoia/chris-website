import { expect, test } from '@playwright/test';
import { createGauge } from './gauge.ts';
import { expectWithinLimits } from './limits.ts';
import type { Vector } from './matrix.ts';
import { type Model, ur10g1750 } from './model.ts';
import type { Target } from './motion.ts';
import { createRobot } from './robot.ts';
import { avoidSingularities, type Rule, stayAboveFloor } from './rules.ts';
import { gripper, laser, pen } from './tools.ts';

const frame = 1 / 60;
const slowest = 0.25;
const rules = [stayAboveFloor, avoidSingularities];
const towards = (tip: Vector, direction: Vector = [-0.6, -0.8, 0]): Target => ({
  tip,
  direction,
  jaws: [0, 0, 1],
  grip: 0,
});
const start = towards([-0.6, -0.9, 0.8]);
const places = [-3, -1, -0.3, 0.05, 0.4, 2];
const directions: readonly Vector[] = [
  [-1, 0, 0],
  [0, -1, 0],
  [0, 0, -1],
  [0.6, -0.8, 0],
];
const everywhere = places.flatMap((x) =>
  places.flatMap((y) => directions.map((direction) => towards([x, y, 1], direction))),
);

for (const [name, tool] of Object.entries({ gripper, laser, pen })) {
  for (const speed of [0, 1]) {
    test(`the ${name} keeps to UR's limits wherever it is sent, at ${speed ? 'full' : 'the lowest'} speed`, () => {
      const robot = createRobot({ model: ur10g1750, tool, speed, rules, start });
      const gauge = createGauge(robot);
      for (const target of everywhere) {
        for (let time = 0; time < 0.7; time += frame) {
          robot.moveTowards(target, frame, { speed: 6 });
          gauge.read(tool, frame);
        }
      }
      expectWithinLimits(gauge, speed ? undefined : slowest);
      expect(gauge.peaks.tip).toBeGreaterThan(slowest * 0.95);
    });
  }
}

test('the tool never passes 5 m/s, even with joints that could go faster', () => {
  const free = Number.POSITIVE_INFINITY;
  const model: Model = { ...ur10g1750, jointSpeeds: [free, free, free, free, free, free] };
  const robot = createRobot({ model, tool: gripper, speed: 1, rules, start });
  const gauge = createGauge(robot);
  for (let time = 0; time < 1; time += frame) {
    robot.moveTowards(towards([0.9, -0.9, 1.4]), frame, { speed: 6 });
    gauge.read(gripper, frame);
  }
  expect(gauge.peaks.tip).toBeCloseTo(5);
});

test('a higher speed gets there sooner, and every speed gets there', () => {
  const target = towards([0.5, -0.8, 1.2]);
  const seconds = [0, 0.25, 0.5, 1].map((speed) => {
    const robot = createRobot({ model: ur10g1750, tool: gripper, speed, rules, start });
    let time = 0;
    while (robot.moveTowards(target, frame) > 0.01 && time < 30) {
      time += frame;
    }
    return time;
  });
  expect(seconds).toEqual([...seconds].sort((one, other) => other - one));
  expect(new Set(seconds).size).toBe(seconds.length);
  expect(seconds[0]).toBeLessThan(15);
});

test('changing the tool moves the tip, not the arm', () => {
  const robot = createRobot({ model: ur10g1750, tool: gripper, speed: 1, rules, start });
  const [joints, { tip }] = [robot.joints(), robot.hand()];
  robot.changeTool(laser);
  expect(robot.joints()).toEqual(joints);
  const moved = Math.hypot(...robot.hand().tip.map((each, index) => each - (tip[index] ?? 0)));
  expect(moved).toBeCloseTo(laser.length - gripper.length);
});

test('another arm and another rule plug in', () => {
  const half = ([...sizes]: readonly [string, number][]) =>
    Object.fromEntries(sizes.map(([name, size]) => [name, size / 2])) as Model['lengths'];
  const model: Model = { ...ur10g1750, lengths: half(Object.entries(ur10g1750.lengths)) };
  const stayLow: Rule = ({ tip: [x, y, z], direction }) => ({
    tip: [x, y, Math.min(z, 0.5)],
    direction,
  });
  const robot = createRobot({
    model,
    tool: gripper,
    speed: 1,
    rules: [...rules, stayLow],
    start: towards([-0.3, -0.5, 0.4]),
  });
  const gauge = createGauge(robot, model);
  for (let time = 0; time < 3; time += frame) {
    robot.moveTowards(towards([0.2, -0.6, 0.9]), frame);
    gauge.read(gripper, frame);
  }
  expectWithinLimits(gauge);
  expect(robot.hand().tip[2]).toBeCloseTo(0.5, 1);
});

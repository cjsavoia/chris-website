import { expect, test } from '@playwright/test';
import { type Goal, poses, solve } from './kinematics.ts';
import { add, axisOf, originOf, type Vector } from './matrix.ts';
import { ur10g1750 } from './model.ts';
import { avoidSingularities } from './rules.ts';

const { lengths } = ur10g1750;
const steps = [-1.4, -1, -0.6, -0.2];
const heights = [0, 0.4, 0.8, 1.2, 1.6];
const directions: readonly Vector[] = [
  [-1, 0, 0],
  [-0.8, -0.6, 0],
  [0, 0, -1],
  [0, -1, 0],
];
const goals = directions.flatMap((direction) =>
  steps.flatMap((x) =>
    heights.map((z): Goal => {
      const aim = avoidSingularities({ tip: [x, x / 2, z], direction }, { lengths, toolLength: 0 });
      return { place: aim.tip, direction: aim.direction };
    }),
  ),
);

test('the arm puts its tool exactly where it is asked to, facing the right way', () => {
  for (const goal of goals) {
    const tool = poses(lengths, solve(lengths, goal)).at(-1) ?? new Float32Array(16);
    const missedBy = Math.hypot(...add(originOf(tool), goal.place, -1));
    const turnedBy = Math.hypot(...add(axisOf(tool), goal.direction, -1));
    expect(missedBy, `place ${goal.place}`).toBeLessThan(0.0005);
    expect(turnedBy, `direction ${goal.direction} at ${goal.place}`).toBeLessThan(0.001);
  }
});

test('the elbow stays above the floor', () => {
  for (const goal of goals) {
    const elbow = poses(lengths, solve(lengths, goal))[3] ?? new Float32Array(16);
    expect(originOf(elbow)[2], `place ${goal.place}`).toBeGreaterThan(0.1);
  }
});

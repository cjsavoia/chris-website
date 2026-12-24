import type { Joint } from './joint.ts';

export type Motion = {
  x: number;
  height: number;
  angle: number;
  feed: number;
  power: number;
};
type Step = Generator<undefined, void, number>;

type Work = {
  readonly motion: Motion;
  readonly speed: () => number;
  readonly jointAt: (index: number) => Joint;
  readonly advance: () => void;
};

export const jointSpacing = 150;
export const jointsPerTube = 3;

const standoff = 9;
const raised = 74;
const turn = Math.PI * 2;
const overlap = 0.12;
const circumference = 157;

const ease = (part: number): number => part * part * (3 - 2 * part);

function* glide(seconds: number, move: (part: number) => void): Step {
  let passed = 0;
  while (passed < seconds) {
    passed += yield;
    move(ease(Math.min(passed / seconds, 1)));
  }
}

function* moveHead(motion: Motion, x: number, height: number): Step {
  const start = { x: motion.x, height: motion.height };
  const far = Math.max(Math.abs(x - start.x) / 260, Math.abs(height - start.height) / 170);
  yield* glide(0.25 + far, (part) => {
    motion.x = start.x + (x - start.x) * part;
    motion.height = start.height + (height - start.height) * part;
  });
}

export const heatSpread = (speed: number): number => 2.5 + 260 / speed;

function* weldAround({ motion, speed }: Work, joint: Joint): Step {
  const start = motion.angle;
  while (motion.angle - start < turn + overlap) {
    const seconds = yield;
    const before = motion.angle;
    motion.power = Math.min(motion.power + seconds * 9, 1);
    motion.angle += (seconds * speed() * turn) / circumference;
    joint.weld(before, motion.angle, heatSpread(speed()));
    joint.glow(motion.angle, 1);
  }
  motion.power = 0;
  let heat = 1;
  while (heat > 0.02) {
    const seconds = yield;
    heat *= Math.exp(-seconds * 2.6);
    motion.height += seconds * 26;
    joint.glow(motion.angle, heat);
  }
  joint.glow(motion.angle, 0);
}

export function* weldTube(work: Work): Step {
  const { motion } = work;
  for (let index = 0; index < jointsPerTube; index += 1) {
    yield* moveHead(motion, (index - 1) * jointSpacing, raised * 0.5);
    yield* moveHead(motion, (index - 1) * jointSpacing, standoff);
    yield* weldAround(work, work.jointAt(index));
  }
  yield* moveHead(motion, motion.x, raised);
  yield* glide(2.4, (part) => {
    motion.feed = part;
    motion.x = jointSpacing * (1 - 2 * part);
  });
  motion.feed = 0;
  work.advance();
}

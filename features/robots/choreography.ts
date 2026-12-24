import { above, type Station } from './cell.ts';
import { type Joints, type Point, reachDown } from './kinematics.ts';
import { masterHeight } from './tool-changer.ts';

export type Step = Generator<undefined, void, number>;

export type Robot = {
  joints: Joints;
  held: number;
  showing: boolean;
};

type Handling = {
  readonly robot: Robot;
  readonly stations: readonly Station[];
  readonly grab: (index: number) => void;
  readonly release: (index: number) => void;
};

const jointSpeed = 1.9;
const lineSpeed = 0.42;
const clearance = 0.29;
const hop = 0.06;
const dock = masterHeight / 1000;
const showcase: Point = [0.36, 0, 0.6];
const tilt = 0.55;
const turn = 2 * Math.PI;

const ease = (part: number): number => part ** 3 * (part * (part * 6 - 15) + 10);

const shortWay = (angle: number): number => angle - turn * Math.round((angle - 0.4) / turn);

const facingFront = (joints: Joints): Joints => {
  const base = shortWay(joints[0]);
  return [base, joints[1], joints[2], joints[3], joints[4], base];
};

export const presenting = (seconds: number): Joints => {
  const [base, shoulder, elbow, wrist1, wrist2, wrist3] = facingFront(above(showcase, 0));
  return [
    base + Math.sin(seconds * 0.5) * 0.05,
    shoulder,
    elbow,
    wrist1 + tilt + Math.sin(seconds * 0.7) * 0.1,
    wrist2,
    wrist3 + 0.5 - Math.sin(seconds * 0.6) * 0.95,
  ];
};

function* over(seconds: number, move: (part: number) => void): Step {
  let passed = 0;
  while (passed < seconds) {
    passed += yield;
    move(Math.min(passed / seconds, 1));
  }
}

function* moveJoints(robot: Robot, target: Joints): Step {
  const start = robot.joints;
  const farthest = Math.max(...target.map((angle, index) => Math.abs(angle - (start[index] ?? 0))));
  yield* over(0.35 + farthest / jointSpeed, (part) => {
    const mix = (index: 0 | 1 | 2 | 3 | 4 | 5) =>
      start[index] + (target[index] - start[index]) * ease(part);
    robot.joints = [mix(0), mix(1), mix(2), mix(3), mix(4), mix(5)];
  });
}

function* moveLine(robot: Robot, [x, y, z]: Point, from: number, to: number): Step {
  yield* over(0.15 + Math.abs(to - from) / lineSpeed, (part) => {
    const joints = reachDown([x, y, z + from + (to - from) * ease(part)]);
    robot.joints = joints ? facingFront(joints) : robot.joints;
  });
}

function* pause(seconds: number): Step {
  yield* over(seconds, () => undefined);
}

function* show(robot: Robot): Step {
  yield* moveJoints(robot, presenting(0));
  robot.showing = true;
}

export function* changeTool({ robot, stations, grab, release }: Handling, wanted: number): Step {
  const from = stations[robot.held];
  const to = stations[wanted];
  if (!from || !to) {
    return;
  }
  robot.showing = false;
  yield* moveJoints(robot, facingFront(above(from.seat, dock + clearance)));
  yield* moveLine(robot, from.seat, dock + clearance, dock);
  release(robot.held);
  yield* pause(0.2);
  yield* moveLine(robot, from.seat, dock, dock + hop);
  yield* moveJoints(robot, facingFront(above(to.seat, dock + hop)));
  yield* moveLine(robot, to.seat, dock + hop, dock);
  grab(wanted);
  robot.held = wanted;
  yield* pause(0.2);
  yield* moveLine(robot, to.seat, dock, dock + clearance);
  yield* show(robot);
}

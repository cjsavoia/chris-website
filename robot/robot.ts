import { poses, solve } from './kinematics.ts';
import {
  add,
  columnOf,
  dot,
  hypotenuseOf,
  type Matrix,
  minus,
  spin,
  type Vector,
} from './matrix.ts';
import type { Joints, Model } from './model.ts';
import {
  distanceBetween,
  ease,
  type Hand,
  type Pace,
  type Position,
  partWay,
  type Target,
} from './motion.ts';
import type { Rule } from './rules.ts';
import type { Tool } from './tools.ts';

export type RobotState = {
  readonly hand: () => Target;
  readonly joints: () => Joints;
  readonly links: () => readonly Matrix[];
  readonly linksAt: (position: Position) => readonly Matrix[];
  readonly tool: () => Tool;
  readonly toolSpeed: () => number;
  readonly distanceTo: (position: Position) => number;
};
export type Robot = RobotState & {
  readonly moveTowards: (target: Target, seconds: number, pace?: Partial<Pace>) => number;
  readonly setSpeed: (share: number) => void;
  readonly changeTool: (tool: Tool) => void;
};
export type Setup = {
  readonly model: Model;
  readonly tool: Tool;
  readonly speed: number;
  readonly rules: readonly Rule[];
  readonly start: Target;
};

const evenness = 1.5;
const rounds = 6;
const guesses = 9;
const shortestStep = 0.001;
const still: Vector = [0, 0, 0];
const atRest = { velocity: still, turning: { direction: still, jaws: still } } as const;

const turnBetween = (from: number, to: number): number =>
  Math.abs(Math.atan2(Math.sin(to - from), Math.cos(to - from)));

export const createRobot = ({ model, tool: first, speed, rules, start }: Setup): Robot => {
  const { lengths, jointSpeeds, toolSpeeds } = model;
  let tool = first;
  let toolSpeed = toolSpeeds.fastest;

  const safely = <Aim extends Position>(target: Aim): Aim => {
    let aim = target;
    for (let round = 0; round < rounds; round += 1) {
      for (const rule of rules) {
        aim = { ...aim, ...rule(aim, { lengths, toolLength: tool.length }) };
      }
    }
    return aim;
  };

  const jointsAt = ({ tip, direction, jaws }: Position): Joints => {
    const place = add(tip, direction, -tool.length);
    const [base, shoulder, elbow, wrist1, wrist2] = solve(lengths, { place, direction });
    const unrolled = poses(lengths, [base, shoulder, elbow, wrist1, wrist2, 0]);
    const flange = unrolled.at(-1) ?? spin(0);
    const roll = Math.atan2(dot(jaws, columnOf(flange, 1)), dot(jaws, columnOf(flange, 0)));
    return [base, shoulder, elbow, wrist1, wrist2, roll];
  };

  let hand: Hand = { ...safely(start), ...atRest };
  let joints = jointsAt(hand);

  const isAllowed = (next: Target, seconds: number): boolean =>
    hypotenuseOf(minus(next.tip, hand.tip)) <= toolSpeed * seconds &&
    jointsAt(next).every(
      (angle, index) =>
        turnBetween(joints[index] ?? angle, angle) <= (jointSpeeds[index] ?? 0) * seconds,
    );

  const furthestAllowed = (wanted: Target, seconds: number): Target => {
    let [most, tooMuch] = [0, 1];
    let furthest: Target = hand;
    for (let guess = 0; guess < guesses; guess += 1) {
      const middle = (most + tooMuch) / 2;
      const next = safely(partWay(hand, wanted, middle));
      if (isAllowed(next, seconds)) {
        [most, furthest] = [middle, next];
      } else {
        tooMuch = middle;
      }
    }
    return furthest;
  };

  const step = (target: Target, seconds: number, pace: Pace): Hand => {
    const wanted = ease(hand, target, seconds, pace);
    const whole = safely(wanted);
    if (isAllowed(whole, seconds)) {
      return { ...whole, velocity: wanted.velocity, turning: wanted.turning };
    }
    const next = furthestAllowed(wanted, seconds);
    const speedTo = (to: Vector, from: Vector): Vector =>
      add(still, minus(to, from), 1 / Math.max(seconds, shortestStep));
    return {
      ...next,
      velocity: speedTo(next.tip, hand.tip),
      turning: {
        direction: speedTo(next.direction, hand.direction),
        jaws: speedTo(next.jaws, hand.jaws),
      },
    };
  };

  const setSpeed = (share: number) => {
    const { slowest, fastest } = toolSpeeds;
    toolSpeed = slowest * (fastest / slowest) ** (Math.min(Math.max(share, 0), 1) ** evenness);
  };
  setSpeed(speed);

  return {
    hand: () => hand,
    joints: () => joints,
    links: () => poses(lengths, joints),
    linksAt: (position) => poses(lengths, jointsAt(safely(position))),
    tool: () => tool,
    toolSpeed: () => toolSpeed,
    distanceTo: (position) => distanceBetween(hand, position),
    moveTowards: (
      target,
      seconds,
      { speed: share = 1, acceleration = Number.POSITIVE_INFINITY } = {},
    ) => {
      const safe = safely(target);
      hand = step(safe, seconds, { speed: share, acceleration });
      joints = jointsAt(hand);
      return distanceBetween(hand, safe);
    },
    setSpeed,
    changeTool: (next) => {
      const tip = add(hand.tip, hand.direction, next.length - tool.length);
      tool = next;
      hand = { ...hand, tip };
    },
  };
};

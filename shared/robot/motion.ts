import { type Joints, poses, solve } from './kinematics.ts';
import {
  add,
  columnOf,
  dot,
  hypotenuseOf,
  type Matrix,
  minus,
  mix,
  originOf,
  spin,
  unit,
  type Vector,
} from './matrix.ts';
import { avoidSingularities } from './singularities.ts';

export type Goal = {
  readonly tip: Vector;
  readonly direction: Vector;
  readonly jaws: Vector;
  readonly grip: number;
};
export type Hand = Goal & { readonly speed: Vector };

const quickness = { place: 8.5, direction: 7, grip: 14 } as const;
const fastest = { tip: 5, joint: 12 } as const;
const guesses = 9;
const shortestFrame = 0.001;
const pullBack = { most: 0.42, share: 0.75, inFrontOfBase: 0.5 } as const;

const travelling = ({ tip }: Goal, goal: Goal): Vector => {
  const aside = Math.hypot(goal.tip[0] - tip[0], goal.tip[2] - tip[2]);
  const room = Math.max(0, -pullBack.inFrontOfBase - goal.tip[1]);
  return add(goal.tip, [0, Math.min(pullBack.most, aside * pullBack.share, room), 0]);
};

export const jointsOf = ({ tip, direction, jaws }: Goal, toolLength: number): Joints => {
  const place = add(tip, direction, -toolLength);
  const [base, shoulder, elbow, wrist1, wrist2] = solve({ place, direction });
  const flange = poses([base, shoulder, elbow, wrist1, wrist2, 0]).at(-1) ?? spin(0);
  const roll = Math.atan2(dot(jaws, columnOf(flange, 1)), dot(jaws, columnOf(flange, 0)));
  return [base, shoulder, elbow, wrist1, wrist2, roll];
};

const turnsBetween = (from: Joints, to: Joints): number =>
  Math.max(
    ...from.map((angle, index) => {
      const turn = (to[index] ?? angle) - angle;
      return Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)));
    }),
  );

export const safely = (goal: Goal, toolLength: number): Goal => ({
  ...goal,
  ...avoidSingularities(goal, toolLength),
});

const spring = (hand: Hand, goal: Goal, seconds: number, pace: number): Hand => {
  const to = travelling(hand, goal);
  const rate = quickness.place * pace;
  const decay = Math.exp(-rate * seconds);
  const gap = minus(hand.tip, to);
  const push = add(hand.speed, gap, rate);
  const share = (each: number) => 1 - Math.exp(-each * pace * seconds);
  return {
    tip: add(to, add(gap, push, seconds), decay),
    speed: add([0, 0, 0], add(hand.speed, push, -rate * seconds), decay),
    direction: unit(mix(hand.direction, goal.direction, share(quickness.direction))),
    jaws: unit(mix(hand.jaws, goal.jaws, share(quickness.direction))),
    grip: hand.grip + (goal.grip - hand.grip) * share(quickness.grip),
  };
};

const partWay = (from: Hand, to: Hand, share: number): Goal => ({
  tip: mix(from.tip, to.tip, share),
  direction: unit(mix(from.direction, to.direction, share)),
  jaws: unit(mix(from.jaws, to.jaws, share)),
  grip: to.grip,
});

export type Move = {
  readonly seconds: number;
  readonly pace: number;
  readonly toolLength: number;
};

export const moveTowards = (hand: Hand, goal: Goal, move: Move): Hand => {
  const { seconds, pace, toolLength } = move;
  const wanted = spring(hand, goal, seconds, pace);
  const before = jointsOf(hand, toolLength);
  const nextAt = (share: number): Goal => safely(partWay(hand, wanted, share), toolLength);
  const isSlowEnough = (next: Goal): boolean =>
    hypotenuseOf(minus(next.tip, hand.tip)) <= fastest.tip * seconds &&
    turnsBetween(before, jointsOf(next, toolLength)) <= fastest.joint * seconds;

  const whole = nextAt(1);
  if (isSlowEnough(whole)) {
    return { ...whole, speed: wanted.speed };
  }
  let [most, tooMuch] = [0, 1];
  let slower: Goal = hand;
  for (let guess = 0; guess < guesses; guess += 1) {
    const middle = (most + tooMuch) / 2;
    const next = nextAt(middle);
    if (isSlowEnough(next)) {
      [most, slower] = [middle, next];
    } else {
      tooMuch = middle;
    }
  }
  const speed = add([0, 0, 0], minus(slower.tip, hand.tip), 1 / Math.max(seconds, shortestFrame));
  return { ...slower, speed };
};

export const distanceTo = (hand: Goal, goal: Goal): number =>
  hypotenuseOf(minus(hand.tip, goal.tip)) + hypotenuseOf(minus(hand.direction, goal.direction)) / 5;

export const reach = (goal: Goal, toolLength: number): readonly Matrix[] =>
  poses(jointsOf(goal, toolLength));

export const tipOf = (chain: readonly Matrix[], toolLength: number): Vector => {
  const flange = chain.at(-1) ?? spin(0);
  return add(originOf(flange), columnOf(flange, 2), toolLength);
};

import { poses, solve, withinReach } from './kinematics.ts';
import {
  add,
  columnOf,
  dot,
  type Matrix,
  minus,
  mix,
  multiply,
  originOf,
  spin,
  unit,
  type Vector,
} from './matrix.ts';

export type Goal = {
  readonly tip: Vector;
  readonly direction: Vector;
  readonly jaws: Vector;
  readonly grip: number;
};
export type Hand = Goal & { readonly speed: Vector };

const quickness = { place: 8.5, direction: 7, grip: 14 } as const;
const pullBack = { most: 0.42, share: 0.75 } as const;

const travelling = ({ tip }: Goal, goal: Goal): Vector => {
  const aside = Math.hypot(goal.tip[0] - tip[0], goal.tip[2] - tip[2]);
  return add(goal.tip, [0, Math.min(pullBack.most, aside * pullBack.share), 0]);
};

export const moveTowards = (hand: Hand, goal: Goal, seconds: number): Hand => {
  const to = travelling(hand, goal);
  const decay = Math.exp(-quickness.place * seconds);
  const gap = minus(hand.tip, to);
  const push = add(hand.speed, gap, quickness.place);
  const share = (rate: number) => 1 - Math.exp(-rate * seconds);
  return {
    tip: add(to, add(gap, push, seconds), decay),
    speed: add([0, 0, 0], add(hand.speed, push, -quickness.place * seconds), decay),
    direction: unit(mix(hand.direction, goal.direction, share(quickness.direction))),
    jaws: unit(mix(hand.jaws, goal.jaws, share(quickness.direction))),
    grip: hand.grip + (goal.grip - hand.grip) * share(quickness.grip),
  };
};

export const distanceTo = (hand: Goal, goal: Goal): number =>
  Math.hypot(...minus(hand.tip, goal.tip)) +
  Math.hypot(...minus(hand.direction, goal.direction)) / 5;

export const reach = ({ tip, direction, jaws }: Goal, toolLength: number): readonly Matrix[] => {
  const place = withinReach(add(tip, direction, -toolLength));
  const chain = poses(solve({ place, direction }));
  const flange = chain.at(-1) ?? spin(0);
  const roll = Math.atan2(dot(jaws, columnOf(flange, 1)), dot(jaws, columnOf(flange, 0)));
  return [...chain.slice(0, -1), multiply(flange, spin(roll))];
};

export const tipOf = (chain: readonly Matrix[], toolLength: number): Vector => {
  const flange = chain.at(-1) ?? spin(0);
  return add(originOf(flange), columnOf(flange, 2), toolLength);
};

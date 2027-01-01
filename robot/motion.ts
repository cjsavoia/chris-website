import { add, hypotenuseOf, minus, mix, unit, type Vector } from './matrix.ts';

export type Position = {
  readonly tip: Vector;
  readonly direction: Vector;
  readonly jaws: Vector;
};
export type Target = Position & { readonly grip: number };
export type Hand = Target & { readonly velocity: Vector };

const quickness = { place: 8.5, direction: 7, grip: 14 } as const;
const pullBack = { most: 0.42, share: 0.75, inFrontOfBase: 0.5 } as const;

const travelling = ({ tip }: Target, target: Target): Vector => {
  const aside = Math.hypot(target.tip[0] - tip[0], target.tip[2] - tip[2]);
  const room = Math.max(0, -pullBack.inFrontOfBase - target.tip[1]);
  return add(target.tip, [0, Math.min(pullBack.most, aside * pullBack.share, room), 0]);
};

export const ease = (hand: Hand, target: Target, seconds: number, pace: number): Hand => {
  const to = travelling(hand, target);
  const rate = quickness.place * pace;
  const decay = Math.exp(-rate * seconds);
  const gap = minus(hand.tip, to);
  const push = add(hand.velocity, gap, rate);
  const share = (each: number) => 1 - Math.exp(-each * pace * seconds);
  return {
    tip: add(to, add(gap, push, seconds), decay),
    velocity: add([0, 0, 0], add(hand.velocity, push, -rate * seconds), decay),
    direction: unit(mix(hand.direction, target.direction, share(quickness.direction))),
    jaws: unit(mix(hand.jaws, target.jaws, share(quickness.direction))),
    grip: hand.grip + (target.grip - hand.grip) * share(quickness.grip),
  };
};

export const partWay = (from: Target, to: Target, share: number): Target => ({
  tip: mix(from.tip, to.tip, share),
  direction: unit(mix(from.direction, to.direction, share)),
  jaws: unit(mix(from.jaws, to.jaws, share)),
  grip: to.grip,
});

export const distanceBetween = (one: Position, other: Position): number =>
  hypotenuseOf(minus(one.tip, other.tip)) + hypotenuseOf(minus(one.direction, other.direction)) / 5;

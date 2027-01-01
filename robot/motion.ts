import { add, hypotenuseOf, minus, mix, unit, type Vector } from './matrix.ts';

export type Position = {
  readonly tip: Vector;
  readonly direction: Vector;
  readonly jaws: Vector;
};
export type Target = Position & { readonly grip: number };
export type Pace = { readonly speed: number; readonly acceleration: number };
type Turning = Pick<Position, 'direction' | 'jaws'>;
export type Hand = Target & { readonly velocity: Vector; readonly turning: Turning };

const quickness = { place: 8.5, direction: 10, grip: 14 } as const;
const turnPerMeter = 3;
const pullBack = { most: 0.42, share: 0.75, inFrontOfBase: 0.5 } as const;

const travelling = ({ tip }: Target, target: Target): Vector => {
  const aside = Math.hypot(target.tip[0] - tip[0], target.tip[2] - tip[2]);
  const room = Math.max(0, -pullBack.inFrontOfBase - target.tip[1]);
  return add(target.tip, [0, Math.min(pullBack.most, aside * pullBack.share, room), 0]);
};

const glide = (from: Vector, to: Vector, velocity: Vector, rate: number, seconds: number) => {
  const decay = Math.exp(-rate * seconds);
  const gap = minus(from, to);
  const push = add(velocity, gap, rate);
  return {
    at: add(to, add(gap, push, seconds), decay),
    velocity: add([0, 0, 0], add(velocity, push, -rate * seconds), decay),
  };
};

const within = (reach: number, from: Vector, to: Vector): Vector => {
  const gap = minus(to, from);
  const away = hypotenuseOf(gap);
  return away > reach ? add(from, gap, reach / away) : to;
};

const reachOf = (acceleration: number, rate: number, seconds: number): number =>
  (acceleration / rate) * Math.max(1 / rate, seconds);

export const ease = (
  hand: Hand,
  target: Target,
  seconds: number,
  { speed, acceleration }: Pace,
): Hand => {
  const rate = quickness.place * speed;
  const to = within(reachOf(acceleration, rate, seconds), hand.tip, travelling(hand, target));
  const turn = quickness.direction * speed;
  const tip = glide(hand.tip, to, hand.velocity, rate, seconds);
  const { turning } = hand;
  const ahead = (from: Vector, aim: Vector) =>
    within(reachOf(acceleration * turnPerMeter, turn, seconds), from, aim);
  const direction = glide(
    hand.direction,
    ahead(hand.direction, target.direction),
    turning.direction,
    turn,
    seconds,
  );
  const jaws = glide(hand.jaws, ahead(hand.jaws, target.jaws), turning.jaws, turn, seconds);
  const closing = 1 - Math.exp(-quickness.grip * speed * seconds);
  return {
    tip: tip.at,
    velocity: tip.velocity,
    direction: unit(direction.at),
    jaws: unit(jaws.at),
    turning: { direction: direction.velocity, jaws: jaws.velocity },
    grip: hand.grip + (target.grip - hand.grip) * closing,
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

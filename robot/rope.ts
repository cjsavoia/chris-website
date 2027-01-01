import {
  type Bend,
  type Knot,
  type Obstacle,
  pushOut,
  straighten,
  stretch,
  type Tie,
} from './knot.ts';
import { add, mix, type Vector } from './matrix.ts';

export type End = { readonly place: Vector; readonly direction: Vector };
export type Rope = {
  readonly places: () => readonly Vector[];
  readonly speed: () => number;
  readonly pull: (ends: Ends, obstacles: readonly Obstacle[], seconds: number) => void;
};
type Ends = { readonly from: End; readonly to: End; readonly length: number };
type Shape = {
  readonly pieces: number;
  readonly radius: number;
};
const sagging = 1;
const step = 1 / 120;
const mostSteps = 6;
const rounds = 12;
const roundsPerPush = 3;
const spans = [
  { span: 10, pull: 0.1 },
  { span: 7, pull: 0.15 },
  { span: 4, pull: 0.3 },
  { span: 2, pull: 0.5 },
  { span: 1, pull: 1 },
] as const;
const evenness = { nearEnd: 0.5, between: 0.2 } as const;
const nearEnd = 3;
const sticking = 0.1;
const calming = 6;
const jump = 0.5;
const settling = 400;
const longestSwing = 1;
const fixed = 2;
const overshoot = 0.5;

export const createRope = ({ pieces, radius }: Shape): Rope => {
  const knots = Array.from(
    { length: pieces + 1 },
    (_, index): Knot => ({
      x: 0,
      y: 0,
      z: 0,
      before: { x: 0, y: 0, z: 0 },
      weight: index < fixed || index > pieces - fixed ? 0 : 1,
    }),
  );
  const free = knots.filter(({ weight }) => weight === 1);
  const ties = spans.flatMap(({ span, pull }) =>
    knots.slice(span).flatMap((other, index): Tie[] => {
      const one = knots[index];
      return one ? [{ one, other, span, pull }] : [];
    }),
  );
  const evennessAt = (index: number): number =>
    Math.min(index, pieces - 2 - index) < nearEnd ? evenness.nearEnd : evenness.between;
  const bends = knots.slice(2).flatMap((other, index): Bend[] => {
    const [one, middle] = [knots[index], knots[index + 1]];
    return one && middle ? [{ one, middle, other, evenness: evennessAt(index) }] : [];
  });
  let isHung = false;
  let fastest = 0;

  const put = (knot: Knot | undefined, { place, direction }: End, along: number) => {
    if (knot) {
      knot.x = place[0] + direction[0] * along;
      knot.y = place[1] + direction[1] * along;
      knot.z = place[2] + direction[2] * along;
    }
  };

  const hold = ({ from, to, length }: Ends) => {
    const piece = length / pieces;
    for (let index = 0; index < fixed; index += 1) {
      put(knots[index], from, piece * index);
      put(knots[pieces - index], to, piece * index);
    }
  };

  const hang = ({ from, to, length }: Ends) => {
    const beyond = ({ place, direction }: End) => add(place, direction, length * overshoot);
    const [after, ahead] = [beyond(from), beyond(to)];
    for (const [index, knot] of knots.entries()) {
      const share = index / pieces;
      const [first, last] = [mix(from.place, after, share), mix(ahead, to.place, share)];
      const middle = mix(after, ahead, share);
      const place = mix(mix(first, middle, share), mix(middle, last, share), share);
      put(knot, { place, direction: place }, 0);
      Object.assign(knot.before, { x: knot.x, y: knot.y, z: knot.z });
    }
    isHung = true;
  };

  const clear = (obstacles: readonly Obstacle[]) => {
    for (const knot of free) {
      for (const obstacle of obstacles) {
        pushOut(knot, obstacle, radius);
      }
      knot.z = Math.max(knot.z, radius);
    }
  };

  const stop = () => {
    for (const knot of free) {
      Object.assign(knot, knot.before);
    }
    fastest = 0;
  };

  const drift = () => {
    const kept = Math.exp(-calming * step);
    for (const knot of free) {
      const { x, y, z, before } = knot;
      knot.x += (x - before.x) * kept;
      knot.y += (y - before.y) * kept;
      knot.z += (z - before.z) * kept - sagging * step ** 2;
      Object.assign(before, { x, y, z });
    }
  };

  const swing = (obstacles: readonly Obstacle[], piece: number) => {
    drift();
    for (let round = 0; round < rounds; round += 1) {
      for (const bend of bends) {
        straighten(bend);
      }
      for (const tie of ties) {
        stretch(tie, piece);
      }
      if ((round + 1) % roundsPerPush === 0) {
        clear(obstacles);
      }
    }
    fastest = 0;
    for (const { x, y, z, before } of free) {
      fastest = Math.max(fastest, Math.hypot(x - before.x, y - before.y, z - before.z) / step);
    }
    if (fastest < sticking) {
      stop();
    }
  };

  const hasJumped = ({ place }: End): boolean => {
    const [first] = knots;
    return (
      !(isHung && first) ||
      Math.hypot(first.x - place[0], first.y - place[1], first.z - place[2]) > jump
    );
  };

  return {
    places: () => knots.map(({ x, y, z }) => [x, y, z]),
    speed: () => fastest,
    pull: (ends, obstacles, seconds) => {
      const isNew = hasJumped(ends.from);
      if (isNew) {
        hang(ends);
      }
      hold(ends);
      const settles = isNew || seconds > longestSwing;
      const steps = settles
        ? settling
        : Math.min(Math.max(1, Math.round(seconds / step)), mostSteps);
      for (let count = 0; count < steps; count += 1) {
        swing(obstacles, ends.length / pieces);
        if (fastest === 0) {
          break;
        }
      }
    },
  };
};

import type { Vector } from './matrix.ts';

export type Obstacle = { readonly from: Vector; readonly to: Vector; readonly radius: number };
export type Knot = {
  x: number;
  y: number;
  z: number;
  readonly before: { x: number; y: number; z: number };
  readonly weight: 0 | 1;
};
export type Tie = {
  readonly one: Knot;
  readonly other: Knot;
  readonly span: number;
  readonly pull: number;
};
export type Bend = {
  readonly one: Knot;
  readonly middle: Knot;
  readonly other: Knot;
  readonly evenness: number;
};

const shift = (knot: Knot, x: number, y: number, z: number, share: number): void => {
  const amount = share * knot.weight;
  knot.x += x * amount;
  knot.y += y * amount;
  knot.z += z * amount;
};

export const stretch = ({ one, other, span, pull }: Tie, piece: number): void => {
  const movable = one.weight + other.weight;
  const [x, y, z] = [other.x - one.x, other.y - one.y, other.z - one.z];
  const now = Math.sqrt(x * x + y * y + z * z);
  if (movable > 0 && now > 0) {
    const share = ((span * piece - now) * pull) / now / movable;
    shift(one, x, y, z, -share);
    shift(other, x, y, z, share);
  }
};

export const straighten = ({ one, middle, other, evenness }: Bend): void => {
  const x = (one.x + other.x) / 2 - middle.x;
  const y = (one.y + other.y) / 2 - middle.y;
  const z = (one.z + other.z) / 2 - middle.z;
  const movable = middle.weight + (one.weight + other.weight) / 4;
  if (movable > 0) {
    const share = evenness / movable;
    shift(middle, x, y, z, share);
    shift(one, x, y, z, -share / 2);
    shift(other, x, y, z, -share / 2);
  }
};

export const pushOut = (knot: Knot, { from, to, radius }: Obstacle, thickness: number): void => {
  const [alongX, alongY, alongZ] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const [x, y, z] = [knot.x - from[0], knot.y - from[1], knot.z - from[2]];
  const length = alongX ** 2 + alongY ** 2 + alongZ ** 2;
  const share = Math.min(Math.max((x * alongX + y * alongY + z * alongZ) / length, 0), 1);
  const [awayX, awayY, awayZ] = [x - alongX * share, y - alongY * share, z - alongZ * share];
  const away = Math.sqrt(awayX * awayX + awayY * awayY + awayZ * awayZ);
  const missing = radius + thickness - away;
  if (missing > 0 && away > 0) {
    knot.x += (awayX / away) * missing;
    knot.y += (awayY / away) * missing;
    knot.z += (awayZ / away) * missing;
  }
};

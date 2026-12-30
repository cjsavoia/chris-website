import {
  add,
  cross,
  dot,
  frame,
  type Matrix,
  multiply,
  spin,
  unit,
  type Vector,
} from './matrix.ts';

export type Joints = readonly [number, number, number, number, number, number];
export type Goal = { readonly place: Vector; readonly direction: Vector };

const quarter = Math.PI / 2;
const wholeTurn = Math.PI * 2;

export const lengths = {
  base: 0.2186,
  upperArm: 0.8989,
  forearm: 0.7149,
  wrist1: 0.1824,
  wrist2: 0.1361,
  wrist3: 0.1434,
} as const;

const frames: readonly Matrix[] = [
  frame([0, 0, lengths.base], 0),
  frame([0, 0, 0], quarter),
  frame([-lengths.upperArm, 0, 0], 0),
  frame([-lengths.forearm, 0, lengths.wrist1], 0),
  frame([0, -lengths.wrist2, 0], quarter),
  frame([0, lengths.wrist3, 0], -quarter),
];

export const poses = (joints: Joints): readonly Matrix[] => {
  const found = [frame([0, 0, 0], 0)];
  for (const [index, joint] of joints.entries()) {
    const [before, next] = [found[index], frames[index]];
    if (before && next) {
      found.push(multiply(before, multiply(next, spin(joint))));
    }
  }
  return found;
};

const between = (value: number, low: number, high: number): number =>
  Math.min(Math.max(value, low), high);

const nearest = 0.5;
const farthest = 1.45;
const highest = lengths.base + Math.sqrt(farthest ** 2 - nearest ** 2);

export const withinReach = ([x, y, z]: Vector): Vector => {
  const height = between(z, 0, highest);
  const along = Math.hypot(x, y);
  const limit = Math.sqrt(farthest ** 2 - (height - lengths.base) ** 2);
  const share = between(along, nearest, limit) / along;
  return [x * share, y * share, height];
};

const negative = (angle: number): number => ((angle % wholeTurn) - wholeTurn) % wholeTurn;

export const solve = ({ place, direction }: Goal): Joints => {
  const wrist3 = add(place, direction, -lengths.wrist3);
  const offset = lengths.wrist1 / Math.hypot(wrist3[0], wrist3[1]);
  const base = Math.atan2(wrist3[1], wrist3[0]) + Math.PI - Math.asin(between(offset, -1, 1));

  const forward: Vector = [Math.cos(base), Math.sin(base), 0];
  const sideways: Vector = [Math.sin(base), -Math.cos(base), 0];
  const wristAxis = unit(cross(direction, sideways));
  const wrist2 = add(wrist3, wristAxis, -lengths.wrist2);

  const { upperArm, forearm } = lengths;
  const [along, above] = [-dot(wrist2, forward), lengths.base - wrist2[2]];
  const bend = (along ** 2 + above ** 2 - upperArm ** 2 - forearm ** 2) / (2 * upperArm * forearm);
  const elbow = Math.acos(between(bend, -1, 1));
  const shoulder =
    Math.atan2(above, along) -
    Math.atan2(forearm * Math.sin(elbow), upperArm + forearm * Math.cos(elbow));

  const tilt = Math.atan2(dot(wristAxis, forward), -wristAxis[2]);
  const hand: Vector = [Math.cos(tilt) * forward[0], Math.cos(tilt) * forward[1], Math.sin(tilt)];
  return [
    base,
    shoulder,
    elbow,
    negative(tilt - shoulder - elbow),
    Math.atan2(-dot(direction, hand), dot(direction, sideways)),
    0,
  ];
};

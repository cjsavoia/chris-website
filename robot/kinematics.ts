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
import type { Joints, Model } from './model.ts';

export type Goal = { readonly place: Vector; readonly direction: Vector };
type Lengths = Model['lengths'];

const quarter = Math.PI / 2;
const wholeTurn = Math.PI * 2;

const framesOf = (lengths: Lengths): readonly Matrix[] => [
  frame([0, 0, lengths.base], 0),
  frame([0, 0, 0], quarter),
  frame([-lengths.upperArm, 0, 0], 0),
  frame([-lengths.forearm, 0, lengths.wrist1], 0),
  frame([0, -lengths.wrist2, 0], quarter),
  frame([0, lengths.wrist3, 0], -quarter),
];

export const poses = (lengths: Lengths, joints: Joints): readonly Matrix[] => {
  const frames = framesOf(lengths);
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

export const planeOf = (lengths: Lengths, wrist3: Vector) => {
  const offset = lengths.wrist1 / Math.hypot(wrist3[0], wrist3[1]);
  const base = Math.atan2(wrist3[1], wrist3[0]) + Math.PI - Math.asin(between(offset, -1, 1));
  const forward: Vector = [Math.cos(base), Math.sin(base), 0];
  const sideways: Vector = [Math.sin(base), -Math.cos(base), 0];
  return { base, forward, sideways };
};

export const wrist2Of = (lengths: Lengths, { place, direction }: Goal): Vector => {
  const wrist3 = add(place, direction, -lengths.wrist3);
  const wristAxis = unit(cross(direction, planeOf(lengths, wrist3).sideways));
  return add(wrist3, wristAxis, -lengths.wrist2);
};

const negative = (angle: number): number => ((angle % wholeTurn) - wholeTurn) % wholeTurn;

export const solve = (lengths: Lengths, { place, direction }: Goal): Joints => {
  const wrist3 = add(place, direction, -lengths.wrist3);
  const { base, forward, sideways } = planeOf(lengths, wrist3);
  const wristAxis = unit(cross(direction, sideways));
  const wrist2 = wrist2Of(lengths, { place, direction });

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

import { type Goal, planeOf, wrist2Of } from './kinematics.ts';
import { add, dot, hypotenuseOf, unit, type Vector } from './matrix.ts';
import type { Model } from './model.ts';

type Aim = { readonly tip: Vector; readonly direction: Vector };
type Arm = { readonly lengths: Model['lengths']; readonly toolLength: number };
export type Rule = (aim: Aim, arm: Arm) => Aim;

const radians = (degrees: number): number => (degrees * Math.PI) / 180;

const margin = { shoulder: 60, elbow: 20, wrist: 20 } as const;

const stretch = ({ upperArm, forearm }: Model['lengths'], elbow: number): number =>
  Math.sqrt(upperArm ** 2 + forearm ** 2 + 2 * upperArm * forearm * Math.cos(radians(elbow)));
const straightest = Math.cos(radians(margin.wrist));
const mostAside = Math.sin(radians(margin.wrist));

const between = (value: number, low: number, high: number): number =>
  Math.min(Math.max(value, low), high);

const placeOf = ({ tip, direction }: Aim, { toolLength }: Arm): Goal => ({
  place: add(tip, direction, -toolLength),
  direction,
});
const wrist3Of = (aim: Aim, arm: Arm): Vector => {
  const { place, direction } = placeOf(aim, arm);
  return add(place, direction, -arm.lengths.wrist3);
};

export const stayAboveFloor: Rule = (aim, arm) => {
  const [, , height] = placeOf(aim, arm).place;
  return { ...aim, tip: add(aim.tip, [0, 0, Math.max(0, -height)]) };
};

const clearShoulder: Rule = (aim, arm) => {
  const [x, y] = wrist3Of(aim, arm);
  const nearestToBase = arm.lengths.wrist1 / Math.sin(radians(90 - margin.shoulder));
  const away = Math.hypot(x, y);
  const missing = Math.max(0, nearestToBase - away);
  return { ...aim, tip: add(aim.tip, unit([x, y, 0]), missing) };
};

const clearWrist: Rule = (aim, arm) => {
  const { sideways } = planeOf(arm.lengths, wrist3Of(aim, arm));
  const lean = dot(aim.direction, sideways);
  if (Math.abs(lean) <= straightest) {
    return aim;
  }
  const across = unit(add(aim.direction, sideways, -lean));
  const direction = add([0, 0, 0], sideways, Math.sign(lean) * straightest);
  return { ...aim, direction: unit(add(direction, across, mostAside)) };
};

const clearElbow: Rule = (aim, arm) => {
  const shoulder: Vector = [0, 0, arm.lengths.base];
  const { forward } = planeOf(arm.lengths, wrist3Of(aim, arm));
  const wrist2 = add(wrist2Of(arm.lengths, placeOf(aim, arm)), shoulder, -1);
  const inPlane = add([0, 0, wrist2[2]], forward, dot(wrist2, forward));
  const length = hypotenuseOf(inPlane);
  const wanted = between(
    length,
    stretch(arm.lengths, 180 - margin.elbow),
    stretch(arm.lengths, margin.elbow),
  );
  return { ...aim, tip: add(aim.tip, unit(inPlane), wanted - length) };
};

export const avoidSingularities: Rule = (aim, arm) =>
  clearElbow(clearWrist(clearShoulder(aim, arm), arm), arm);

import { type Goal, lengths, planeOf, wrist2Of } from './kinematics.ts';
import { add, dot, hypotenuseOf, unit, type Vector } from './matrix.ts';

export type Aim = { readonly tip: Vector; readonly direction: Vector };

const radians = (degrees: number): number => (degrees * Math.PI) / 180;

const margin = { shoulder: 60, elbow: 20, wrist: 20 } as const;
const rounds = 6;

const nearestToBase = lengths.wrist1 / Math.sin(radians(90 - margin.shoulder));
const { upperArm, forearm } = lengths;
const stretch = (elbow: number): number =>
  Math.sqrt(upperArm ** 2 + forearm ** 2 + 2 * upperArm * forearm * Math.cos(radians(elbow)));
const [longest, shortest] = [stretch(margin.elbow), stretch(180 - margin.elbow)];
const straightest = Math.cos(radians(margin.wrist));
const mostAside = Math.sin(radians(margin.wrist));

const between = (value: number, low: number, high: number): number =>
  Math.min(Math.max(value, low), high);

const placeOf = ({ tip, direction }: Aim, toolLength: number): Goal => ({
  place: add(tip, direction, -toolLength),
  direction,
});
const wrist3Of = ({ place, direction }: Goal): Vector => add(place, direction, -lengths.wrist3);

const clearFloor = (aim: Aim, toolLength: number): Aim => {
  const [, , height] = placeOf(aim, toolLength).place;
  return { ...aim, tip: add(aim.tip, [0, 0, Math.max(0, -height)]) };
};

const clearShoulder = (aim: Aim, toolLength: number): Aim => {
  const [x, y] = wrist3Of(placeOf(aim, toolLength));
  const away = Math.hypot(x, y);
  const missing = Math.max(0, nearestToBase - away);
  return { ...aim, tip: add(aim.tip, unit([x, y, 0]), missing) };
};

const clearWrist = (aim: Aim, toolLength: number): Aim => {
  const { sideways } = planeOf(wrist3Of(placeOf(aim, toolLength)));
  const lean = dot(aim.direction, sideways);
  if (Math.abs(lean) <= straightest) {
    return aim;
  }
  const across = unit(add(aim.direction, sideways, -lean));
  const direction = add([0, 0, 0], sideways, Math.sign(lean) * straightest);
  return { ...aim, direction: unit(add(direction, across, mostAside)) };
};

const clearElbow = (aim: Aim, toolLength: number): Aim => {
  const shoulder: Vector = [0, 0, lengths.base];
  const goal = placeOf(aim, toolLength);
  const { forward } = planeOf(wrist3Of(goal));
  const wrist2 = add(wrist2Of(goal), shoulder, -1);
  const inPlane = add([0, 0, wrist2[2]], forward, dot(wrist2, forward));
  const length = hypotenuseOf(inPlane);
  const wanted = between(length, shortest, longest);
  return { ...aim, tip: add(aim.tip, unit(inPlane), wanted - length) };
};

export const avoidSingularities = (wanted: Aim, toolLength: number): Aim => {
  let aim = wanted;
  for (let round = 0; round < rounds; round += 1) {
    for (const clear of [clearFloor, clearShoulder, clearWrist, clearElbow]) {
      aim = clear(aim, toolLength);
    }
  }
  return aim;
};

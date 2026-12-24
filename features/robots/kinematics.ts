export type Point = readonly [x: number, y: number, z: number];
export type Joints = readonly [
  base: number,
  shoulder: number,
  elbow: number,
  wrist1: number,
  wrist2: number,
  wrist3: number,
];
export const ur5e = {
  shoulderHeight: 0.1625,
  upperArm: 0.425,
  forearm: 0.3922,
  wristOffset: 0.1333,
  wristLength: 0.0997,
  flangeLength: 0.0996,
} as const;

const wristDown = -1.5 * Math.PI;

export const reachDown = ([x, y, z]: Point): Joints | undefined => {
  const { shoulderHeight, upperArm, forearm, wristOffset, wristLength, flangeLength } = ur5e;
  const distance = Math.hypot(x, y);
  if (distance <= wristOffset) {
    return;
  }
  const base = Math.atan2(y, x) + Math.asin(wristOffset / distance);
  const reach = Math.sqrt(distance ** 2 - wristOffset ** 2) - wristLength;
  const height = z + flangeLength - shoulderHeight;
  const bend = (reach ** 2 + height ** 2 - upperArm ** 2 - forearm ** 2) / (2 * upperArm * forearm);
  if (Math.abs(bend) > 1) {
    return;
  }
  const elbow = -Math.acos(bend);
  const shoulder =
    Math.atan2(height, reach) +
    Math.atan2(-forearm * Math.sin(elbow), upperArm + forearm * bend) -
    Math.PI;
  return [base, shoulder, elbow, wristDown - shoulder - elbow, Math.PI / 2, base];
};

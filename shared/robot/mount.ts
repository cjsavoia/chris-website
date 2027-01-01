import { frame, type Matrix, multiply, spin, type Vector } from '../../robot/matrix.ts';
import type { Part } from './mesh.ts';
import type { Shape } from './renderer.ts';
import type { Choosable } from './stand.ts';

export type Parts = Readonly<Record<'arm' | Choosable, readonly Part[]>>;

const quarter = Math.PI / 2;
const adapterHeight = 0.011;
const closed = 0.8;
const laserLinks = [6, 3, 2];
const outerKnuckle: Vector = [0.0306, 0, 0.0549 + adapterHeight];
const innerKnuckle: Vector = [0.0127, 0, 0.0614 + adapterHeight];
const fingertip: Vector = [0.0372, 0, 0.0434];

const turn = (angle: number): Matrix =>
  multiply(multiply(frame([0, 0, 0], quarter), spin(angle)), frame([0, 0, 0], -quarter));

const hinge = (place: Vector, angle: number): Matrix => multiply(frame(place, 0), turn(angle));

export const mount = (
  tool: Choosable,
  parts: readonly Part[],
  links: readonly Matrix[],
  grip: number,
): readonly Shape[] => {
  const flange = links.at(-1) ?? spin(0);
  if (tool === 'laser') {
    return laserLinks.flatMap((link, index) => {
      const [part, pose] = [parts[index], links[link]];
      return part && pose ? [{ part, pose }] : [];
    });
  }
  const [adapter, base, finger, inner, tip] = parts;
  const angle = grip * closed;
  const knuckle = hinge(outerKnuckle, angle);
  const jaw = [
    [finger, knuckle],
    [inner, hinge(innerKnuckle, angle)],
    [tip, multiply(knuckle, hinge(fingertip, -angle))],
  ] as const;
  return [
    ...[adapter, base].flatMap((part) => (part ? [{ part, pose: flange }] : [])),
    ...[spin(0), spin(Math.PI)].flatMap((side) =>
      jaw.flatMap(([part, pose]) =>
        part ? [{ part, pose: multiply(flange, multiply(side, pose)) }] : [],
      ),
    ),
  ];
};

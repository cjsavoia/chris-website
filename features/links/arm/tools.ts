import { frame, type Matrix, multiply, spin, type Vector } from './matrix.ts';
import type { Part } from './mesh.ts';
import type { Shape } from './renderer.ts';

export type Tool = 'gripper' | 'laser';
export type Parts = Readonly<Record<'arm' | Tool, readonly Part[]>>;

export const toolLength = { gripper: 0.155, laser: 0.196 } as const;

const quarter = Math.PI / 2;
const adapterHeight = 0.011;
const closed = 0.8;
const outerKnuckle: Vector = [0.0306, 0, 0.0549 + adapterHeight];
const innerKnuckle: Vector = [0.0127, 0, 0.0614 + adapterHeight];
const fingertip: Vector = [0.0372, 0, 0.0434];

const turn = (angle: number): Matrix =>
  multiply(multiply(frame([0, 0, 0], quarter), spin(angle)), frame([0, 0, 0], -quarter));

const hinge = (place: Vector, angle: number): Matrix => multiply(frame(place, 0), turn(angle));

export const mount = (
  tool: Tool,
  parts: readonly Part[],
  flange: Matrix,
  grip: number,
): readonly Shape[] => {
  if (tool === 'laser') {
    return parts.map((part) => ({ part, pose: flange }));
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

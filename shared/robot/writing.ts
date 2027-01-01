import { look, type Spot, type View } from './camera.ts';
import { add, type Matrix, unit, type Vector } from './matrix.ts';
import { wireOf } from './mesh.ts';
import type { Goal } from './motion.ts';
import type { Wire } from './renderer.ts';
import { type Tool, toolLength } from './tools.ts';

export const penLength = 0.15;
const pen = { radius: 0.011, point: 0.035, held: 0.05, sides: 6 } as const;
const beamLength = 0.2;
const slant = unit([-0.42, -0.5, -0.66]);
const gripOnPen = 0.74;
const clearOfGlass = 0.07;
const parked = {
  small: { aside: -0.05, down: -0.12 },
  large: { aside: 0.12, down: 0.55 },
} as const;
const framing = {
  small: { metersTall: 0.54, across: 0.64, down: 0.95 },
  large: { metersTall: 0.8, across: 0.86, down: 1.14 },
} as const;
const furthestReach = 1.35;

type Near = { readonly small: boolean; readonly left: number; readonly sharpness: number };

export const frameWriting = (
  { width, height }: { readonly width: number; readonly height: number },
  { small, left, sharpness }: Near,
): View => {
  const { metersTall, across, down } = small ? framing.small : framing.large;
  const pixelsPerMeter = height * metersTall;
  const x = Math.min(width * across, left + furthestReach * pixelsPerMeter);
  return look({ width, height, sharpness, pixelsPerMeter, foot: { x, y: height * down } });
};

export const writeAt = (place: Vector, tool: Tool): Goal => ({
  tip: add(place, slant, tool === 'laser' ? -beamLength : -penLength),
  direction: slant,
  jaws: [0, 0, 1],
  grip: gripOnPen,
});

export const parkBeside = (view: View, { right, top, height }: DOMRect, tool: Tool): Goal => {
  const { aside, down } = parked[view.width < view.height ? 'small' : 'large'];
  const corner: Spot = { x: right + aside * view.pixelsPerMeter, y: top + down * height };
  return writeAt(view.toWorld(corner, clearOfGlass), tool);
};

const around = (radius: number, along: number): readonly Vector[] =>
  Array.from({ length: pen.sides + 1 }, (_, side): Vector => {
    const angle = (side / pen.sides) * Math.PI * 2;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius, along];
  });

const end = toolLength.gripper + penLength;
const [back, shoulder] = [
  around(pen.radius, toolLength.gripper - pen.held),
  around(pen.radius, end - pen.point),
];
const edges = wireOf([
  back,
  shoulder,
  ...shoulder.map((corner, side) => [back[side] ?? corner, corner, [0, 0, end] as const]),
]);

export const penIn = (flange: Matrix): Wire => ({
  weight: 1.4,
  edges,
  pose: flange,
});

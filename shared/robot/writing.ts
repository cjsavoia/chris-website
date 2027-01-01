import { add, type Matrix, unit, type Vector } from '../../robot/matrix.ts';
import type { Target } from '../../robot/motion.ts';
import { gripper, pen } from '../../robot/tools.ts';
import { look, type Spot, type View } from './camera.ts';
import { wireOf } from './mesh.ts';
import type { Wire } from './renderer.ts';
import { type ToolName, tools } from './stand.ts';

const shape = { radius: 0.011, point: 0.035, length: 0.2, sides: 6 } as const;
const beamLength = 0.2;
const slant = unit([-0.42, -0.5, -0.66]);
const clearOfGlass = 0.07;
const resting = {
  small: { across: 0.345, above: 0.23, behind: 0.317, direction: unit([-0.68, 0.42, -0.42]) },
  large: { across: 1.12, above: -0.3, behind: 0.07, direction: unit([-0.62, -0.25, -0.74]) },
} as const;
const grips = { open: 0.12, closed: 0.74 } as const;
const framing = {
  small: { metersTall: 0.635, metersWide: 1.18, across: 0.768, down: 0.95 },
  large: { metersTall: 0.8, metersWide: Number.POSITIVE_INFINITY, across: 0.86, down: 1.14 },
} as const;
const furthestReach = 1.35;

type Near = { readonly small: boolean; readonly left: number; readonly sharpness: number };

export const frameWriting = (
  { width, height }: { readonly width: number; readonly height: number },
  { small, left, sharpness }: Near,
): View => {
  const { metersTall, metersWide, across, down } = small ? framing.small : framing.large;
  const pixelsPerMeter = Math.min(height * metersTall, width * metersWide);
  const x = Math.min(width * across, left + furthestReach * pixelsPerMeter);
  return look({ width, height, sharpness, pixelsPerMeter, foot: { x, y: height * down } });
};

export const writeAt = (place: Vector, tool: ToolName): Target => ({
  tip: tool === 'laser' ? add(place, slant, -beamLength) : place,
  direction: slant,
  jaws: [0, 0, 1],
  grip: grips.closed,
});

export const pointAt = (view: View, spot: Spot, tool: ToolName, isThere: boolean): Target => {
  const target = writeAt(view.toWorld(spot, tool === 'gripper' ? clearOfGlass : 0), tool);
  return tool === 'gripper' && !isThere ? { ...target, grip: grips.open } : target;
};

export const restBy = (
  view: View,
  { left, top, width, height }: DOMRect,
  tool: ToolName,
): Target => {
  const { across, above, behind, direction } =
    resting[view.width < view.height ? 'small' : 'large'];
  const spot: Spot = { x: left + across * width, y: top - above * height };
  return {
    tip: add(view.toWorld(spot, behind), direction, tools[tool].length - gripper.length),
    direction,
    jaws: unit([direction[2], 0, -direction[0]]),
    grip: grips.open,
  };
};

const around = (radius: number, along: number): readonly Vector[] =>
  Array.from({ length: shape.sides + 1 }, (_, side): Vector => {
    const angle = (side / shape.sides) * Math.PI * 2;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius, along];
  });

const [back, shoulder] = [
  around(shape.radius, pen.length - shape.length),
  around(shape.radius, pen.length - shape.point),
];
const edges = wireOf([
  back,
  shoulder,
  ...shoulder.map((corner, side) => [back[side] ?? corner, corner, [0, 0, pen.length] as const]),
]);

export const penIn = (flange: Matrix): Wire => ({
  weight: 1.4,
  edges,
  pose: flange,
});

import type { Vector } from '../../../robot/matrix.ts';
import { positionOf, radians } from './sphere.ts';

export type Span = {
  readonly row: number;
  readonly rows: number;
  readonly column: number;
  readonly columns: number;
};

const peaksBeyond = 12;
const peaksFromFar = 300;

export const spanSeenFrom = (eye: Vector, columns: number, rows: number): Span => {
  const { longitude, latitude } = positionOf(eye);
  const reach =
    Math.acos(1 / Math.hypot(...eye)) / radians +
    Math.min(peaksBeyond, peaksFromFar * (Math.hypot(...eye) - 1));
  const [south, north] = [Math.max(latitude - reach, -90), Math.min(latitude + reach, 90)];
  const narrowing = Math.sin(Math.min(reach, 90) * radians) / Math.cos(latitude * radians);
  const isRoundThePole = Math.abs(latitude) + reach >= 90 || narrowing >= 1;
  const beside = isRoundThePole ? 180 : Math.asin(narrowing) / radians;
  const row = Math.floor(((south + 90) / 180) * rows);
  return {
    row,
    rows: Math.min(Math.ceil(((north + 90) / 180) * rows), rows) - row,
    column: Math.floor(((longitude - beside + 180) / 360) * columns),
    columns: Math.ceil((beside / 180) * columns),
  };
};

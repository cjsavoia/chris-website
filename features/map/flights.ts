import type { Position } from './listing.ts';

type Vector = [x: number, y: number, z: number];

const steps = 64;
const radians = Math.PI / 180;

const toVector = ([longitude, latitude]: Position): Vector => {
  const ring = Math.cos(latitude * radians);
  return [
    ring * Math.cos(longitude * radians),
    ring * Math.sin(longitude * radians),
    Math.sin(latitude * radians),
  ];
};

const toPosition = ([x, y, z]: Vector): Position => [
  Math.atan2(y, x) / radians,
  Math.atan2(z, Math.hypot(x, y)) / radians,
];

const besideLast = (longitude: number, last: number): number =>
  longitude - Math.round((longitude - last) / 360) * 360;

export const shortestFlight = (from: Position, to: Position): Position[] => {
  const [a, b] = [toVector(from), toVector(to)];
  const angle = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const path: Position[] = [from];
  for (let step = 1; step <= steps; step++) {
    const start = Math.sin((1 - step / steps) * angle);
    const end = Math.sin((step / steps) * angle);
    const [longitude, latitude] = toPosition([
      a[0] * start + b[0] * end,
      a[1] * start + b[1] * end,
      a[2] * start + b[2] * end,
    ]);
    path.push([besideLast(longitude, path.at(-1)?.[0] ?? longitude), latitude]);
  }
  return path;
};

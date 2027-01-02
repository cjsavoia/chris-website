import type { Vector } from '../../../robot/matrix.ts';
import type { Stop } from './flight.ts';
import { lensAt, mix, onSphere } from './sphere.ts';

const boston = { longitude: -71.06, latitude: 42.36 } as const;

export const farthest = 1;
export const home: Stop = { center: { longitude: -76, latitude: 36 }, radius: 1.3 };
export const origin = onSphere(boston);

export const around = (reach: number, way: number): Vector => {
  const { right, up, towards } = lensAt(boston);
  const aside = Math.sin(reach);
  return mix(
    [towards, Math.cos(reach)],
    [right, aside * Math.sin(way)],
    [up, aside * Math.cos(way)],
  );
};

import type { Vector } from '../../../robot/matrix.ts';

export type Position = { readonly longitude: number; readonly latitude: number };
export type Lens = {
  readonly right: Vector;
  readonly up: Vector;
  readonly towards: Vector;
};

export const radians = Math.PI / 180;
const mostOfThem = 0.75;
const farOut = 2.5;

export const onSphere = ({ longitude, latitude }: Position): Vector => {
  const [east, north] = [longitude * radians, latitude * radians];
  return [Math.cos(north) * Math.cos(east), Math.cos(north) * Math.sin(east), Math.sin(north)];
};

export const positionOf = ([x, y, z]: Vector): Position => ({
  longitude: Math.atan2(y, x) / radians,
  latitude: Math.atan2(z, Math.hypot(x, y)) / radians,
});

const northernmost = 72;

export const upright = ({ longitude, latitude }: Position): Position => ({
  longitude,
  latitude: Math.min(Math.max(latitude, -northernmost), northernmost),
});

export const dot = (one: Vector, other: Vector): number =>
  one[0] * other[0] + one[1] * other[1] + one[2] * other[2];

export const lensAt = ({ longitude, latitude }: Position): Lens => {
  const [east, north] = [longitude * radians, latitude * radians];
  return {
    right: [-Math.sin(east), Math.cos(east), 0],
    up: [-Math.sin(north) * Math.cos(east), -Math.sin(north) * Math.sin(east), Math.cos(north)],
    towards: onSphere({ longitude, latitude }),
  };
};

export const cross = (one: Vector, other: Vector): Vector => [
  one[1] * other[2] - one[2] * other[1],
  one[2] * other[0] - one[0] * other[2],
  one[0] * other[1] - one[1] * other[0],
];

export const mix = (...parts: readonly (readonly [Vector, number])[]): Vector =>
  parts.reduce<Vector>(
    ([x, y, z], [part, amount]) => [
      x + part[0] * amount,
      y + part[1] * amount,
      z + part[2] * amount,
    ],
    [0, 0, 0],
  );

export const middleOf = (places: readonly Vector[]): Vector => {
  const sum = places.reduce<Vector>(
    ([x, y, z], [east, north, up]) => [x + east, y + north, z + up],
    [0, 0, 0],
  );
  const length = Math.hypot(...sum);
  return [sum[0] / length, sum[1] / length, sum[2] / length];
};

const sineBetween = (one: Vector, other: Vector): number => {
  const nearness = dot(one, other);
  return nearness < 0 ? 1 : Math.sqrt(1 - Math.min(nearness, 1) ** 2);
};

export const reachOf = (places: readonly Vector[], middle: Vector): number =>
  Math.max(...places.map((at) => sineBetween(at, middle)));

export const crowdOf = (places: readonly Vector[]): readonly Vector[] => {
  const middle = middleOf(places);
  const distances = places.map((at) => sineBetween(at, middle)).sort((one, other) => one - other);
  const usual = distances[Math.floor(distances.length * mostOfThem)] ?? 0;
  return places.filter((at) => sineBetween(at, middle) <= usual * farOut);
};

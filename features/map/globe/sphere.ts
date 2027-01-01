import type { Vector } from '../../../robot/matrix.ts';
import type { Spot } from '../../../shared/robot/camera.ts';

export type Position = { readonly longitude: number; readonly latitude: number };
export type View = {
  readonly center: Position;
  readonly radius: number;
  readonly porthole: number;
  readonly middle: Spot;
};
export type Lens = {
  readonly right: Vector;
  readonly up: Vector;
  readonly towards: Vector;
};

export const radians = Math.PI / 180;
const highest = 85;
const mostOfThem = 0.75;
const farOut = 2.5;
const fullCircle = 360;

export const onSphere = ({ longitude, latitude }: Position): Vector => {
  const [east, north] = [longitude * radians, latitude * radians];
  return [Math.cos(north) * Math.cos(east), Math.cos(north) * Math.sin(east), Math.sin(north)];
};

export const positionOf = ([x, y, z]: Vector): Position => ({
  longitude: Math.atan2(y, x) / radians,
  latitude: Math.atan2(z, Math.hypot(x, y)) / radians,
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

export const project = (view: View, lens: Lens, at: Vector): Spot | undefined => {
  const x = dot(at, lens.right) * view.radius;
  const y = -dot(at, lens.up) * view.radius;
  const isShown = dot(at, lens.towards) > 0 && Math.hypot(x, y) < view.porthole;
  return isShown ? { x: view.middle.x + x, y: view.middle.y + y } : undefined;
};

export const turn = ({ center, radius }: View, x: number, y: number): Position => {
  const latitude = center.latitude + y / radius / radians;
  const narrowing = Math.max(Math.cos(center.latitude * radians), 0.2);
  const longitude = center.longitude - x / radius / narrowing / radians;
  return {
    longitude: longitude - fullCircle * Math.round(longitude / fullCircle),
    latitude: Math.min(Math.max(latitude, -highest), highest),
  };
};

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

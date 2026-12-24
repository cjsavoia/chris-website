export type Position = [longitude: number, latitude: number];
export type Vector = readonly [x: number, y: number, z: number];

export const radians = Math.PI / 180;

export const toVector = ([longitude, latitude]: Position): Vector => {
  const ring = Math.cos(latitude * radians);
  return [
    ring * Math.sin(longitude * radians),
    Math.sin(latitude * radians),
    ring * Math.cos(longitude * radians),
  ];
};

export const angleBetween = (from: Vector, to: Vector): number =>
  Math.acos(Math.max(-1, Math.min(1, from[0] * to[0] + from[1] * to[1] + from[2] * to[2])));

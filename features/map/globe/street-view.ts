import type { Vector } from '../../../robot/matrix.ts';
import type { Camera } from './camera.ts';
import { shareOf } from './ridges.ts';
import { dot, lensAt, radians } from './sphere.ts';
import type { Layer, Tile } from './tiles.ts';

const earth = 6_371_000;
const shownFrom = {
  main: { none: 100_000, all: 82_000 },
  near: { none: 17_000, all: 11_000 },
} as const;

export const metersTo = ({ away }: Camera): number => away * earth;

export const clearnessOf = (camera: Camera, { name }: Layer): number =>
  shareOf(metersTo(camera), shownFrom[name].none, shownFrom[name].all);

export const isHalfway = (camera: Camera): boolean => {
  const meters = metersTo(camera);
  return meters > shownFrom.main.all && meters < shownFrom.main.none;
};

export const cameraOver = (matrix: readonly number[], tile: Tile) => {
  const { size } = tile.layer;
  const [longitude, latitude] = [(tile.column + 0.5) * size, (tile.row + 0.5) * size];
  const { right, up, towards } = lensAt({ longitude, latitude });
  const rows = [0, 1, 2, 3].map(
    (row): Vector => [matrix[row] ?? 0, matrix[row + 4] ?? 0, matrix[row + 8] ?? 0],
  );
  const column = (way: Vector) => rows.map((row) => dot(row, way));
  const middle = column(towards).map((value, row) => value + (matrix[row + 12] ?? 0));
  return {
    latitude: latitude * radians,
    matrix: [...column(right), ...column(up), ...column(towards), ...middle],
  };
};

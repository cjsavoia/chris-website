import type { Vector } from '../../../robot/matrix.ts';
import type { Camera } from './camera.ts';
import type { Pen } from './names.ts';
import { dot, positionOf, radians } from './sphere.ts';
import type { Ring, World } from './world.ts';

type Flat = readonly [x: number, y: number];
type Row = { readonly y: number; readonly from: number; readonly to: number };
type Field = { readonly beside: number; readonly south: number; readonly north: number };

export const closeUpFrom = 14;
const coastsEndAt = 120;
const steps = [5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.002, 0.001] as const;
const rowsPerView = 26;
const fade = { from: 1.5, over: 7 } as const;
const strengths = { city: 0.42, sea: 0.14, land: 0.36, coast: 0.95 } as const;
const almost = 1e-9;

const fieldOf = ({ away }: Camera): Field => ({
  beside: away * 4,
  south: -away * 1.05,
  north: away * 7,
});

const cut = (line: readonly Flat[], inside: (place: Flat) => number): readonly Flat[] =>
  line.flatMap((to, index): readonly Flat[] => {
    const from = line.at(index - 1) ?? to;
    const [before, now] = [inside(from), inside(to)];
    const share = before / (before - now);
    const edge: Flat = [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share];
    return [...(before > 0 === now > 0 ? [] : [edge]), ...(now > 0 ? [to] : [])];
  });

const flatten = (ring: Ring, { axes }: Camera): readonly Flat[] => {
  const line: Flat[] = [];
  for (let index = 0; index < ring.length; index += 3) {
    const at: Vector = [ring[index] ?? 0, ring[index + 1] ?? 0, ring[index + 2] ?? 0];
    if (dot(at, axes.towards) > 0.2) {
      line.push([dot(at, axes.aside), dot(at, axes.ahead)]);
    }
  }
  return line;
};

const coastsIn = (camera: Camera, { rings }: World, field: Field): readonly (readonly Flat[])[] =>
  rings
    .map((ring) =>
      [
        ([x]: Flat) => field.beside - x,
        ([x]: Flat) => field.beside + x,
        ([, y]: Flat) => y - field.south,
        ([, y]: Flat) => field.north - y,
      ].reduce(cut, flatten(ring, camera)),
    )
    .filter(({ length }) => length > 2);

const isCut = ([x, y]: Flat, [nextX, nextY]: Flat, { beside, south, north }: Field): boolean =>
  [
    [x, nextX, beside],
    [x, nextX, -beside],
    [y, nextY, south],
    [y, nextY, north],
  ].every(
    ([one = 0, other = 0, edge = 0]) =>
      Math.abs(one - edge) > almost || Math.abs(other - edge) > almost,
  ) === false;

const rowsIn = (camera: Camera, field: Field): readonly Row[] => {
  const { latitude } = positionOf(camera.axes.towards);
  const step = steps.find((one) => camera.away / radians / one > rowsPerView) ?? steps[11];
  const first = Math.ceil((latitude + field.south / radians) / step);
  const last = Math.floor((latitude + field.north / radians) / step);
  return Array.from({ length: last - first + 1 }, (_, index) => {
    const y = ((first + index) * step - latitude) * radians;
    const from = camera.toScreen(camera.onGround(-field.beside, y));
    const to = camera.toScreen(camera.onGround(field.beside, y));
    return from && to && { y: from.y, from: from.x, to: to.x };
  }).filter((row) => row !== undefined);
};

const drawRows = (pen: Pen, rows: readonly Row[], strength: number): void => {
  for (const [index, { y, from, to }] of rows.entries()) {
    const gap = Math.abs(y - (rows[index + 1]?.y ?? y));
    const clear = Math.min(Math.max((gap - fade.from) / fade.over, 0), 1);
    if (clear > 0) {
      pen.globalAlpha = strength * clear;
      pen.beginPath();
      pen.moveTo(from, y);
      pen.lineTo(to, y);
      pen.stroke();
    }
  }
};

const tracesOf = (camera: Camera, coasts: readonly (readonly Flat[])[], field: Field) => {
  const [land, coast] = [new Path2D(), new Path2D()];
  for (const line of coasts) {
    for (const [index, place] of [...line, ...line.slice(0, 1)].entries()) {
      const spot = camera.toScreen(camera.onGround(...place));
      if (spot) {
        const before = line[index - 1];
        land[before ? 'lineTo' : 'moveTo'](spot.x, spot.y);
        coast[before && !isCut(before, place, field) ? 'lineTo' : 'moveTo'](spot.x, spot.y);
      }
    }
  }
  return { land, coast };
};

export const drawCloseUp = (pen: Pen, camera: Camera, world: World, ink: string): void => {
  const field = fieldOf(camera);
  const rows = rowsIn(camera, field);
  pen.strokeStyle = ink;
  pen.lineWidth = 0.9;
  if (camera.zoom > coastsEndAt) {
    drawRows(pen, rows, strengths.city);
  } else {
    const { land, coast } = tracesOf(camera, coastsIn(camera, world, field), field);
    drawRows(pen, rows, strengths.sea);
    pen.save();
    pen.clip(land, 'evenodd');
    drawRows(pen, rows, strengths.land);
    pen.restore();
    pen.globalAlpha = strengths.coast;
    pen.lineWidth = 1.2;
    pen.lineJoin = 'round';
    pen.stroke(coast);
  }
  pen.globalAlpha = 1;
};

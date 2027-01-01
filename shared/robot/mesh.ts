import { cross, dot, minus, unit, type Vector } from '../../robot/matrix.ts';

const unitsPerMeter = 16_384;
const creaseLimit = Math.cos(0.5);
const finishes = ['rubber', 'dark', 'metal', 'blue'] as const;
const headerSize = (1 + finishes.length) * 2;

type Finish = (typeof finishes)[number];

type Edge = {
  readonly from: number;
  readonly to: number;
  readonly normals: Vector[];
  readonly sides: Finish[];
};

export type Part = {
  readonly places: Float32Array;
  readonly faces: Uint16Array;
  readonly points: Float32Array;
  readonly edges: Float32Array;
  readonly seal: Uint16Array;
  readonly seams: Float32Array;
};

const placeOf = (places: Float32Array, index: number): Vector => [
  places[index * 3] ?? 0,
  places[index * 3 + 1] ?? 0,
  places[index * 3 + 2] ?? 0,
];

const seeded = (): (() => number) => {
  let seed = 7;
  return () => {
    seed = (seed * 16_807) % 2_147_483_647;
    return seed / 2_147_483_647;
  };
};

const scatter = (
  [a, b, c]: readonly [Vector, Vector, Vector],
  normal: Vector,
  random: () => number,
): readonly number[] => {
  const [u, v] = [random(), random()];
  const [along, across] = u + v > 1 ? [1 - u, 1 - v] : [u, v];
  const between = (axis: 0 | 1 | 2) =>
    a[axis] + (b[axis] - a[axis]) * along + (c[axis] - a[axis]) * across;
  return [between(0), between(1), between(2), ...normal, random()];
};

const areaOf = (places: Float32Array, faces: Uint16Array): number => {
  let area = 0;
  for (let index = 0; index < faces.length; index += 3) {
    const [i = 0, j = 0, k = 0] = faces.subarray(index, index + 3);
    const corner = placeOf(places, i);
    area +=
      Math.hypot(...cross(minus(placeOf(places, j), corner), minus(placeOf(places, k), corner))) /
      2;
  }
  return area;
};

const trace = (
  places: Float32Array,
  faces: Uint16Array,
  finishOf: readonly Finish[],
  density: number,
) => {
  const random = seeded();
  const edges = new Map<number, Edge>();
  const points = new Float32Array(Math.ceil(areaOf(places, faces) * density) * 7);
  let owed = 0;
  let filled = 0;
  for (let index = 0; index < faces.length; index += 3) {
    const [i = 0, j = 0, k = 0] = faces.subarray(index, index + 3);
    const corners = [placeOf(places, i), placeOf(places, j), placeOf(places, k)] as const;
    const across = cross(minus(corners[1], corners[0]), minus(corners[2], corners[0]));
    const normal = unit(across);
    if (Math.hypot(...across) === 0) {
      continue;
    }
    owed += (Math.hypot(...across) / 2) * density;
    for (; owed > 1; owed -= 1) {
      points.set(scatter(corners, normal, random), filled);
      filled += 7;
    }
    const finish = finishOf[index / 3] ?? 'metal';
    for (const [from, to] of [
      [i, j],
      [j, k],
      [k, i],
    ] as const) {
      const key = Math.min(from, to) * 65_536 + Math.max(from, to);
      const edge = edges.get(key) ?? { from, to, normals: [], sides: [] };
      edge.normals.push(normal);
      edge.sides.push(finish);
      edges.set(key, edge);
    }
  }
  return { edges, points: points.subarray(0, filled) };
};

const isSeam = ({ sides }: Edge): boolean =>
  (sides.includes('rubber') || sides.includes('blue')) &&
  (sides.length === 1 || new Set(sides).size > 1);

const outlineOf = (places: Float32Array, edges: readonly Edge[]): readonly number[] =>
  edges.flatMap((edge) => {
    const { from, to, normals } = edge;
    const [one = [0, 0, 1], two = one, ...more] = normals;
    const always = isSeam(edge) || more.length > 0 || dot(one, two) < creaseLimit;
    return [...placeOf(places, from), ...placeOf(places, to), ...one, ...two, Number(always)];
  });

export const readParts = (file: ArrayBuffer, density: number): readonly Part[] => {
  const parts: Part[] = [];
  for (let start = 0; start < file.byteLength; ) {
    const [placeCount = 0, ...counts] = new Uint16Array(file, start, 1 + finishes.length);
    const finishOf = finishes.flatMap((finish, index) =>
      Array.from({ length: counts[index] ?? 0 }, () => finish),
    );
    const faceCount = finishOf.length;
    const whole = new Int16Array(file, start + headerSize, placeCount * 3);
    const places = Float32Array.from(whole, (value) => value / unitsPerMeter);
    const faces = new Uint16Array(file, start + headerSize + placeCount * 6, faceCount * 3);
    start += headerSize + placeCount * 6 + faceCount * 6;
    const { edges, points } = trace(places, faces, finishOf, density);
    const every = [...edges.values()];
    parts.push({
      places,
      faces,
      points,
      edges: new Float32Array(
        outlineOf(
          places,
          every.filter((edge) => !isSeam(edge)),
        ),
      ),
      seal: faces.subarray(0, (counts[0] ?? 0) * 3),
      seams: new Float32Array(outlineOf(places, every.filter(isSeam))),
    });
  }
  return parts;
};

export const wireOf = (corners: readonly (readonly Vector[])[]): Float32Array =>
  new Float32Array(
    corners.flatMap((line) =>
      line.slice(1).flatMap((to, index) => [...(line[index] ?? to), ...to, 0, 0, 1, 0, 0, 1, 1]),
    ),
  );

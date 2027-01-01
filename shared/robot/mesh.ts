import { cross, dot, minus, unit, type Vector } from '../../robot/matrix.ts';

const unitsPerMeter = 16_384;
const creaseLimit = Math.cos(0.5);
const pointWidth = 8;

const finishes = ['rubber', 'dark', 'metal', 'blue'] as const;
export type Finish = (typeof finishes)[number];
const headerSize = (1 + finishes.length) * 2;

type Edge = {
  readonly from: number;
  readonly to: number;
  readonly normals: Vector[];
  readonly finishes: Set<number>;
};

export type Part = {
  readonly places: Float32Array;
  readonly faces: Uint16Array;
  readonly patches: Readonly<Record<Finish, Uint16Array>>;
  readonly points: Float32Array;
  readonly edges: Float32Array;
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
  finish: number,
  random: () => number,
): readonly number[] => {
  const [u, v] = [random(), random()];
  const [along, across] = u + v > 1 ? [1 - u, 1 - v] : [u, v];
  const between = (axis: 0 | 1 | 2) =>
    a[axis] + (b[axis] - a[axis]) * along + (c[axis] - a[axis]) * across;
  return [between(0), between(1), between(2), ...normal, random(), finish];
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

const patchesOf = (faces: Uint16Array, [rubber = 0, dark = 0, metal = 0]: readonly number[]) => ({
  rubber: faces.subarray(0, rubber * 3),
  dark: faces.subarray(rubber * 3, (rubber + dark) * 3),
  metal: faces.subarray((rubber + dark) * 3, (rubber + dark + metal) * 3),
  blue: faces.subarray((rubber + dark + metal) * 3),
});

const finishAt = (face: number, counts: readonly number[]): number => {
  let end = 0;
  return counts.findIndex((count) => {
    end += count;
    return face < end;
  });
};

const trace = (
  places: Float32Array,
  faces: Uint16Array,
  counts: readonly number[],
  density: number,
) => {
  const random = seeded();
  const edges = new Map<number, Edge>();
  const points = new Float32Array(Math.ceil(areaOf(places, faces) * density) * pointWidth);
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
    const finish = finishAt(index / 3, counts);
    owed += (Math.hypot(...across) / 2) * density;
    for (; owed > 1; owed -= 1) {
      points.set(scatter(corners, normal, finish, random), filled);
      filled += pointWidth;
    }
    for (const [from, to] of [
      [i, j],
      [j, k],
      [k, i],
    ] as const) {
      const key = Math.min(from, to) * 65_536 + Math.max(from, to);
      const edge = edges.get(key) ?? { from, to, normals: [], finishes: new Set() };
      edge.normals.push(normal);
      edge.finishes.add(finish);
      edges.set(key, edge);
    }
  }
  return { edges, points: points.subarray(0, filled) };
};

const isSeam = (edge: readonly number[]): boolean => edge.at(-1) === 1;

const outlineOf = (places: Float32Array, edges: Iterable<Edge>): readonly (readonly number[])[] =>
  [...edges].map(({ from, to, normals, finishes: sides }) => {
    const [one = [0, 0, 1], two = one] = normals;
    const always = sides.size > 1 || normals.length !== 2 || dot(one, two) < creaseLimit;
    return [...placeOf(places, from), ...placeOf(places, to), ...one, ...two, Number(always)];
  });

export const readParts = (file: ArrayBuffer, density: number): readonly Part[] => {
  const parts: Part[] = [];
  for (let start = 0; start < file.byteLength; ) {
    const [placeCount = 0, ...counts] = new Uint16Array(file, start, 1 + finishes.length);
    const faceCount = counts.reduce((sum, count) => sum + count, 0);
    const whole = new Int16Array(file, start + headerSize, placeCount * 3);
    const places = Float32Array.from(whole, (value) => value / unitsPerMeter);
    const faces = new Uint16Array(file, start + headerSize + placeCount * 6, faceCount * 3);
    start += headerSize + placeCount * 6 + faceCount * 6;
    const { edges, points } = trace(places, faces, counts, density);
    const outline = outlineOf(places, edges.values());
    parts.push({
      places,
      faces,
      patches: patchesOf(faces, counts),
      points,
      edges: new Float32Array(outline.flat()),
      seams: new Float32Array(outline.filter(isSeam).flat()),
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

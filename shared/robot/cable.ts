import type { Obstacle } from '../../robot/knot.ts';
import {
  add,
  axisOf,
  basis,
  columnOf,
  cross,
  hypotenuseOf,
  type Matrix,
  minus,
  originOf,
  spin,
  unit,
  type Vector,
} from '../../robot/matrix.ts';
import { createRope, type End } from '../../robot/rope.ts';
import type { Part } from './mesh.ts';
import type { Shape } from './renderer.ts';

const radius = 0.008;
const slidingPart = 1.54;
const baseLoop = 1.15;
const wristLoop = { shortest: 0.48, longest: 0.82, stretch: 1.06, spare: 0.1 } as const;
const pieceLength = 0.025;
const goldenAngle = 2.4;
const still = 0.015;
const [upperArm, forearm, flange] = [2, 3, 6];

const spots = {
  port: { link: flange, place: [0.126, 0, 0.002], direction: [0, 0, -1] },
  forearmFront: { link: forearm, place: [-0.42, 0.108, 0.046], direction: [-0.819, 0.574, 0] },
  forearmBack: { link: forearm, place: [-0.28, 0.098, 0.046], direction: [0.809, 0.588, 0] },
  upperArmTop: { link: upperArm, place: [-0.64, 0.112, 0.2215], direction: [-0.999, 0.052, 0] },
  upperArmBottom: { link: upperArm, place: [-0.24, 0.1, 0.2215], direction: [0.998, 0.07, 0] },
  floor: { link: 0, place: [0, 0.75, 0.01], direction: [0, -1, 0] },
} as const;

const bodies = [
  { link: 1, from: [0, 0, -0.1], to: [0, 0, 0.03], radius: 0.08 },
  { link: upperArm, from: [0, 0, 0.12], to: [0, 0, 0.28], radius: 0.075 },
  { link: upperArm, from: [0, 0, 0.2215], to: [-0.9, 0, 0.2215], radius: 0.061 },
  { link: upperArm, from: [-0.8989, 0, 0.15], to: [-0.8989, 0, 0.27], radius: 0.061 },
  { link: forearm, from: [0, 0, 0], to: [0, 0, 0.12], radius: 0.061 },
  { link: forearm, from: [0, 0, 0.046], to: [-0.7149, 0, 0.046], radius: 0.048 },
  { link: forearm, from: [-0.7149, 0, 0.02], to: [-0.7149, 0, 0.13], radius: 0.046 },
  { link: 4, from: [0, -0.07, 0], to: [0, 0.03, 0], radius: 0.046 },
  { link: 5, from: [0, -0.03, 0], to: [0, 0.08, 0], radius: 0.046 },
  { link: flange, from: [0, 0, -0.06], to: [0, 0, 0.12], radius: 0.052 },
] as const;

const loops = [
  { name: 'atWrist', from: 'port', to: 'forearmFront', pieces: 26 },
  { name: 'atElbow', from: 'forearmBack', to: 'upperArmTop', pieces: 40 },
  { name: 'atBase', from: 'upperArmBottom', to: 'floor', pieces: 36 },
] as const;

type Spot = (typeof spots)[keyof typeof spots];
type Fiber = { readonly shapes: readonly Shape[]; readonly isStill: boolean };

const turned = (pose: Matrix, [x, y, z]: Vector): Vector =>
  add(add(add([0, 0, 0], columnOf(pose, 0), x), columnOf(pose, 1), y), axisOf(pose), z);

const placed = (pose: Matrix, place: Vector): Vector => add(originOf(pose), turned(pose, place));

const pieceBetween = (from: Vector, to: Vector, turn: number): Matrix => {
  const along = minus(to, from);
  const forward = unit(along);
  const aside = unit(cross(forward, Math.abs(forward[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]));
  const x = add(add([0, 0, 0], aside, Math.cos(turn)), cross(forward, aside), Math.sin(turn));
  return basis(x, cross(forward, x), add([0, 0, 0], along, 1 / pieceLength), from);
};

const endAt = (links: readonly Matrix[], { link, place, direction }: Spot): End => {
  const pose = links[link] ?? spin(0);
  return { place: placed(pose, place), direction: turned(pose, direction) };
};

export const obstaclesAt = (links: readonly Matrix[]): readonly Obstacle[] =>
  bodies.map(({ link, from, to, radius: thick }) => {
    const pose = links[link] ?? spin(0);
    return { from: placed(pose, from), to: placed(pose, to), radius: thick };
  });

const between = (value: number, low: number, high: number): number =>
  Math.min(Math.max(value, low), high);

const lengthsFor = (wrist: readonly [End, End]) => {
  const gap = hypotenuseOf(minus(wrist[1].place, wrist[0].place));
  const { shortest, longest, stretch, spare } = wristLoop;
  const atWrist = between(gap * stretch + spare, shortest, longest);
  return { atWrist, atElbow: slidingPart - atWrist, atBase: baseLoop };
};

export const createCable = ([, , , piece]: readonly Part[]) => {
  const ropes = loops.map((loop) => ({ ...loop, rope: createRope({ ...loop, radius }) }));

  const shapesOf = (places: readonly Vector[]): readonly Shape[] =>
    places.slice(1).flatMap((to, index) => {
      const from = places[index];
      return piece && from
        ? [{ part: piece, pose: pieceBetween(from, to, index * goldenAngle) }]
        : [];
    });

  return {
    places: () => ropes.map(({ rope }) => rope.places()),
    pull: (links: readonly Matrix[], seconds: number): Fiber => {
      const obstacles = obstaclesAt(links);
      const lengths = lengthsFor([endAt(links, spots.port), endAt(links, spots.forearmFront)]);
      for (const { rope, name, from, to } of ropes) {
        const ends = { from: endAt(links, spots[from]), to: endAt(links, spots[to]) };
        rope.pull({ ...ends, length: lengths[name] }, obstacles, seconds);
      }
      return {
        shapes: ropes.flatMap(({ rope }) => shapesOf(rope.places())),
        isStill: ropes.every(({ rope }) => rope.speed() < still),
      };
    },
  };
};

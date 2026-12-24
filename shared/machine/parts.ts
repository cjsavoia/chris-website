import {
  type BufferGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  type Material,
  Mesh,
  type Object3D,
  Path,
  Shape,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { materials } from './materials.ts';

export type Triple = readonly [x: number, y: number, z: number];
type Pair = readonly [number, number];

const round = 48;

export const part = (
  geometry: BufferGeometry,
  material: Material,
  at: Triple = [0, 0, 0],
): Mesh => {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
};

export const assembly = (...parts: readonly Object3D[]): Group => new Group().add(...parts);

export const block = (size: Triple, material: Material, at: Triple, corner = 1.2): Mesh =>
  part(new RoundedBoxGeometry(...size, 3, corner), material, at);

export const turned = (
  profile: readonly Pair[],
  material: Material,
  at: Triple = [0, 0, 0],
): Mesh => {
  const points = profile.map(([radius, height]) => new Vector2(radius, height));
  const geometry = new LatheGeometry(points, round).rotateX(Math.PI / 2);
  return part(geometry, material, at);
};

export const rod = (
  radius: number,
  from: number,
  to: number,
  material: Material,
  at: Pair = [0, 0],
): Mesh => {
  const bevel = Math.min(radius, Math.abs(to - from)) * 0.08;
  return turned(
    [
      [0, from],
      [radius - bevel, from],
      [radius, from + bevel],
      [radius, to - bevel],
      [radius - bevel, to],
      [0, to],
    ].map(([across = 0, along = 0]) => [across, along] as const),
    material,
    [at[0], at[1], 0],
  );
};

export const plate = (
  outline: readonly Pair[],
  thickness: number,
  material: Material,
  holes: readonly { readonly at: Pair; readonly radius: number }[] = [],
): Mesh => {
  const shape = new Shape(outline.map(([x, y]) => new Vector2(x, y)));
  shape.holes.push(
    ...holes.map(({ at, radius }) => new Path().absarc(at[0], at[1], radius, 0, Math.PI * 2, true)),
  );
  const geometry = new ExtrudeGeometry(shape, {
    depth: thickness,
    bevelSize: 0.6,
    bevelThickness: 0.6,
    bevelSegments: 2,
    curveSegments: 24,
  });
  return part(geometry, material);
};

export const hose = (points: readonly Triple[], radius: number, material: Material): Mesh => {
  const curve = new CatmullRomCurve3(points.map((point) => new Vector3(...point)));
  return part(new TubeGeometry(curve, points.length * 14, radius, 14), material);
};

export const capScrew = (radius: number, at: Triple): Group => {
  const head = rod(radius, 0, radius * 1.5, materials.oxide);
  const socket = part(
    new CylinderGeometry(radius * 0.52, radius * 0.52, radius, 6),
    materials.trim,
  );
  socket.rotation.x = Math.PI / 2;
  socket.position.z = radius * 1.03;
  const screw = assembly(head, socket);
  screw.position.set(...at);
  return screw;
};

export const around = (
  count: number,
  radius: number,
  make: (index: number) => Object3D,
  start = 0,
): Group => {
  const ring = new Group();
  for (let index = 0; index < count; index += 1) {
    const angle = start + (index / count) * Math.PI * 2;
    const item = make(index);
    item.position.x += radius;
    const arm = assembly(item);
    arm.rotation.z = angle;
    ring.add(arm);
  }
  return ring;
};

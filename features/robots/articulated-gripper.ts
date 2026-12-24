import type { Group } from 'three';
import { materials } from '../../shared/machine/materials.ts';
import { assembly, block, capScrew, part, plate, rod, turned } from '../../shared/machine/parts.ts';
import type { Tool } from './tool-changer.ts';

const outerPivot = { x: 30, z: 74 };
const innerPivot = { x: 13, z: 88 };
const linkLength = 56;
const open = 0.86;
const closed = -0.02;

const link = (length: number, width: number, thickness: number): Group => {
  const half = width / 2;
  const shape = plate(
    [
      [-half, -half * 0.5],
      [-half * 0.5, -half],
      [half * 0.5, -half],
      [half, -half * 0.5],
      [half * 0.8, length * 0.4],
      [half, length + half * 0.5],
      [half * 0.5, length + half],
      [-half * 0.5, length + half],
      [-half, length + half * 0.5],
      [-half * 0.8, length * 0.4],
    ],
    thickness,
    materials.anodized,
    [{ at: [0, length * 0.5], radius: width * 0.18 }],
  );
  shape.rotation.x = Math.PI / 2;
  shape.position.y = thickness / 2;
  return assembly(shape);
};

const pin = (radius: number, length: number): Group => {
  const shaft = rod(radius, -length / 2, length / 2, materials.stainless);
  shaft.rotation.x = Math.PI / 2;
  return assembly(shaft);
};

const paired = (make: () => Group, spread: number): Group => {
  const near = make();
  const far = make();
  near.position.y = spread;
  far.position.y = -spread;
  return assembly(near, far);
};

const fingertip = (): Group => {
  const ribs = Array.from({ length: 9 }, (_, index) =>
    block([1.6, 21, 1.8], materials.rubber, [-20.6, 0, 9 + index * 4], 0.5),
  );
  const web = plate(
    [
      [-7, -9],
      [7, -7],
      [8, 5],
      [-9, 49],
      [-16, 49],
      [-17, 4],
      [-22, 12],
      [-24, 8],
    ],
    20,
    materials.aluminum,
    [{ at: [-7, 18], radius: 4.4 }],
  );
  web.rotation.x = Math.PI / 2;
  web.position.y = 10;
  return assembly(
    web,
    block([4, 23, 42], materials.rubber, [-18, 0, 26], 1.4),
    ...ribs,
    capScrew(2.4, [-12, 6, 48]),
    capScrew(2.4, [-12, -6, 48]),
  );
};

const finger = () => {
  const outer = paired(() => link(linkLength, 15, 5), 15);
  const inner = paired(() => link(linkLength, 11, 4), 8);
  outer.position.set(outerPivot.x, 0, outerPivot.z);
  inner.position.set(innerPivot.x, 0, innerPivot.z);
  const tip = fingertip();
  const tipPin = pin(3.4, 38);
  const joints = assembly(outer, inner, tip, tipPin, pin(4.2, 42), pin(3.2, 26));
  joints.children[4]?.position.set(outerPivot.x, 0, outerPivot.z);
  joints.children[5]?.position.set(innerPivot.x, 0, innerPivot.z);
  const swing = (angle: number): void => {
    outer.rotation.y = angle;
    inner.rotation.y = angle;
    tip.position.set(
      outerPivot.x + Math.sin(angle) * linkLength,
      0,
      outerPivot.z + Math.cos(angle) * linkLength,
    );
    tipPin.position.copy(tip.position);
  };
  return { joints, swing };
};

const shell = () => {
  const middle = turned(
    [
      [0, 0],
      [36, 0],
      [37.5, 2],
      [37.5, 34],
      [35, 44],
      [33, 50],
      [0, 50],
    ],
    materials.anodized,
  );
  const shoulder = block([74, 29, 40], materials.anodized, [0, 0, 66], 6);
  const face = block([40, 31, 22], materials.aluminum, [0, 0, 79], 3);
  const lamp = part(rod(2.4, 0, 2, materials.led).geometry, materials.led, [0, 37, 20]);
  lamp.rotation.x = -Math.PI / 2;
  const screws = [-28, 28].flatMap((x) => [-9, 9].map((y) => capScrew(2.8, [x, y, 85])));
  return [middle, shoulder, face, lamp, ...screws];
};

export const articulatedGripper = (): Tool => {
  const right = finger();
  const left = finger();
  left.joints.rotation.z = Math.PI;
  return {
    name: 'Two-finger articulated gripper',
    body: assembly(...shell(), right.joints, left.joints),
    length: 180,
    work: (amount) => {
      const angle = open + (closed - open) * amount;
      right.swing(angle);
      left.swing(angle);
    },
  };
};

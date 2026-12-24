import { materials } from '../../shared/machine/materials.ts';
import { assembly, block, capScrew, plate, rod } from '../../shared/machine/parts.ts';
import type { Tool } from './tool-changer.ts';

const travel = 25;

const jaw = () => {
  const finger = plate(
    [
      [2, 0],
      [22, 0],
      [22, 9],
      [13, 14],
      [11, 60],
      [2, 60],
    ],
    20,
    materials.aluminum,
    [{ at: [8, 30], radius: 2.6 }],
  );
  finger.rotation.x = Math.PI / 2;
  finger.position.set(0, 10, 104);
  const grooves = Array.from({ length: 11 }, (_, index) =>
    block([1.8, 19, 2], materials.rubber, [0.9, 0, 130 + index * 3], 0.5),
  );
  return assembly(
    block([30, 26, 13], materials.stainless, [15, 0, 98], 1.4),
    finger,
    block([3, 20, 37], materials.rubber, [2.4, 0, 145], 0.8),
    ...grooves,
    capScrew(2.8, [18, 6, 104]),
    capScrew(2.8, [18, -6, 104]),
  );
};

const rail = (side: number) => [
  block([112, 5, 7], materials.stainless, [0, side * 17, 95], 0.8),
  ...[-44, -22, 0, 22, 44].map((x) => capScrew(1.7, [x, side * 17, 97.4])),
];

export const parallelGripper = (): Tool => {
  const right = jaw();
  const left = jaw();
  left.rotation.z = Math.PI;
  const rack = [-1, 1].flatMap((side) =>
    Array.from({ length: 22 }, (_, index) =>
      block([1.8, 3, 4], materials.steel, [-46 + index * 4.4, side * 6, 90], 0.3),
    ),
  );
  const body = assembly(
    rod(37, 0, 10, materials.anodized),
    block([84, 62, 62], materials.anodized, [0, 0, 40], 7),
    block([116, 50, 24], materials.anodized, [0, 0, 80], 4),
    block([104, 28, 4], materials.oxide, [0, 0, 92], 0.6),
    block([50, 1.4, 20], materials.aluminum, [0, 31.2, 42], 0.6),
    block([18, 1, 2.6], materials.led, [0, 32.2, 57], 0.4),
    ...rail(1),
    ...rail(-1),
    ...rack,
    ...[-50, 50].flatMap((x) => [-19, 19].map((y) => capScrew(2.6, [x, y, 91]))),
    right,
    left,
  );
  return {
    name: 'Two-finger parallel gripper',
    body,
    length: 165,
    work: (amount) => {
      right.position.x = 1 + travel * (1 - amount);
      left.position.x = -right.position.x;
    },
  };
};

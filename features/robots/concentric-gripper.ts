import { materials } from '../../shared/machine/materials.ts';
import { around, assembly, block, capScrew, rod, turned } from '../../shared/machine/parts.ts';
import type { Tool } from './tool-changer.ts';

const jawTravel = 15;

const jaw = () => {
  const teeth = Array.from({ length: 7 }, (_, index) =>
    block([1.6, 20, 1.6], materials.steel, [-13 + index * 4.4, 0, 101], 0.3),
  );
  const pad = turned(
    [
      [0, 118],
      [6.4, 118],
      [6.4, 121],
      [5.6, 122],
      [5.6, 124],
      [6.4, 125],
      [6.4, 128],
      [5.6, 129],
      [5.6, 131],
      [6.4, 132],
      [6.4, 135],
      [5.6, 136],
      [5.6, 138],
      [6.4, 139],
      [6.4, 146],
      [4.6, 149],
      [0, 149],
    ],
    materials.rubber,
    [-9, 0, 0],
  );
  return assembly(
    block([36, 22, 12], materials.stainless, [0, 0, 94], 1.2),
    ...teeth,
    block([30, 20, 15], materials.aluminum, [-2, 0, 109], 1.6),
    rod(4.4, 114, 144, materials.stainless, [-9, 0]),
    pad,
    capScrew(3, [6, 0, 116]),
  );
};

const slotCover = () =>
  assembly(
    block([28, 7, 9], materials.aluminum, [0, 15, 92], 1),
    block([28, 7, 9], materials.aluminum, [0, -15, 92], 1),
    capScrew(1.9, [-8, 15, 96]),
    capScrew(1.9, [8, 15, 96]),
    capScrew(1.9, [-8, -15, 96]),
    capScrew(1.9, [8, -15, 96]),
  );

export const concentricGripper = (): Tool => {
  const jaws = [jaw(), jaw(), jaw()];
  const jawRing = around(3, 0, (index) => assembly(jaws[index] ?? jaw()));
  const body = assembly(
    turned(
      [
        [0, 0],
        [37, 0],
        [37, 12],
        [48, 22],
        [52, 26],
        [52, 58],
        [50.5, 59],
        [50.5, 63],
        [52, 64],
        [52, 86],
        [50, 88],
        [0, 88],
      ],
      materials.anodized,
    ),
    rod(14, 88, 96, materials.brass),
    rod(9, 96, 99, materials.stainless),
    around(3, 34, slotCover),
    around(6, 45, () => capScrew(2.4, [0, 0, 87]), Math.PI / 6),
    block([24, 5, 15], materials.aluminum, [0, 52, 42], 1),
    rod(4, 36, 52, materials.brass, [-24, 48]),
    jawRing,
  );
  return {
    name: 'Three-finger concentric gripper',
    body,
    length: 150,
    work: (amount) => {
      for (const item of jaws) {
        item.position.x = 22 + jawTravel * (1 - amount);
      }
    },
  };
};

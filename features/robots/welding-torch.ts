import type { Group } from 'three';
import { materials } from '../../shared/machine/materials.ts';
import {
  around,
  assembly,
  block,
  capScrew,
  hose,
  rod,
  turned,
} from '../../shared/machine/parts.ts';
import type { Tool } from './tool-changer.ts';

const neckAngle = Math.PI / 4;

const nozzle = (): Group =>
  assembly(
    rod(12.5, -30, -8, materials.anodized),
    turned(
      [
        [9, -8],
        [12, -8],
        [12, 34],
        [9.6, 46],
        [9.6, 58],
        [8, 58],
        [8, 44],
        [9.4, 32],
        [9, -8],
      ],
      materials.copper,
    ),
    turned(
      [
        [0, 20],
        [4.2, 20],
        [4.2, 44],
        [2.8, 53],
        [0.9, 53],
      ],
      materials.brass,
    ),
    rod(0.7, 50, 72, materials.copper),
    around(8, 12.6, () => block([1, 1.6, 14], materials.housing, [0, 0, -19], 0.3)),
  );

const clamp = (): Group =>
  assembly(
    block([42, 40, 20], materials.anodized, [0, 6, 52], 3),
    block([42, 8, 20], materials.machined, [0, 29, 52], 2),
    ...[-16, 16].map((x) => {
      const screw = capScrew(3.4, [x, 33, 52]);
      screw.rotation.x = -Math.PI / 2;
      return screw;
    }),
  );

export const weldingTorch = (): Tool => {
  const tip = nozzle();
  tip.position.set(0, -34, 190);
  tip.rotation.x = neckAngle;
  const arc = rod(1.6, -1.6, 1.6, materials.led);
  arc.position.z = 73;
  tip.add(arc);
  const body = assembly(
    rod(37, 0, 10, materials.anodized),
    block([56, 14, 62], materials.aluminum, [0, -28, 36], 3),
    block([56, 40, 12], materials.aluminum, [0, -12, 14], 2),
    clamp(),
    rod(15, 26, 104, materials.housing, [0, 8]),
    around(3, 0, (index) => rod(15.6, 74 + index * 8, 78 + index * 8, materials.trim, [0, 0])),
    hose(
      [
        [0, 8, 100],
        [0, 8, 128],
        [0, 2, 150],
        [0, -14, 170],
        [0, -30, 186],
      ],
      8.6,
      materials.brass,
    ),
    hose(
      [
        [0, 8, 30],
        [0, 22, 12],
        [0, 62, -10],
        [0, 92, -60],
        [0, 84, -130],
      ],
      11,
      materials.cable,
    ),
    tip,
  );
  body.children[5]?.position.set(0, 8, 0);
  return {
    name: 'Welding torch',
    body,
    length: 235,
    work: (amount) => {
      arc.scale.setScalar(0.4 + amount * 1.6);
    },
  };
};

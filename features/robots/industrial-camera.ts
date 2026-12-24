import { materials } from '../../shared/machine/materials.ts';
import {
  around,
  assembly,
  block,
  capScrew,
  hose,
  part,
  rod,
  turned,
} from '../../shared/machine/parts.ts';
import type { Tool } from './tool-changer.ts';

const knurledRing = (radius: number, from: number, to: number) =>
  assembly(
    rod(radius, from, to, materials.oxide),
    around(48, radius, () =>
      block([1.2, 1.4, to - from - 2], materials.oxide, [0, 0, (from + to) / 2], 0.3),
    ),
  );

const lens = () =>
  assembly(
    rod(17, 82, 90, materials.machined),
    knurledRing(21, 90, 104),
    rod(19, 104, 110, materials.oxide),
    knurledRing(22, 110, 126),
    turned(
      [
        [15, 124],
        [22, 126],
        [23, 134],
        [21.5, 134],
        [17, 127],
      ],
      materials.oxide,
    ),
    part(
      turned(
        [
          [17, 126],
          [12, 129],
          [6, 130.6],
          [0, 131],
        ],
        materials.glass,
      ).geometry,
      materials.glass,
    ),
  );

const ringLight = () => {
  const glow = materials.led.clone();
  const lights = around(24, 41, () => rod(3.1, 124, 127.5, glow));
  const housing = turned(
    [
      [31, 108],
      [51, 108],
      [53, 110],
      [53, 124],
      [51, 126],
      [31, 126],
      [31, 108],
    ],
    materials.anodized,
  );
  return { glow, ring: assembly(housing, lights) };
};

export const industrialCamera = (): Tool => {
  const { glow, ring } = ringLight();
  const fins = Array.from({ length: 7 }, (_, index) =>
    block([2.4, 60, 38], materials.anodized, [-24 + index * 8, 0, 56], 0.5),
  );
  const connector = rod(6.4, 0, 16, materials.machined);
  connector.rotation.x = Math.PI / -2;
  connector.position.set(14, 25, 40);
  const body = assembly(
    rod(37, 0, 9, materials.anodized),
    block([70, 58, 10], materials.aluminum, [0, 0, 13], 2),
    block([54, 50, 66], materials.anodized, [0, 0, 50], 3),
    ...fins,
    lens(),
    ring,
    ...[-46, 46].map((x) => block([5, 22, 112], materials.aluminum, [x, 0, 64], 1)),
    ...[-39, 39].map((x) => block([14, 22, 5], materials.aluminum, [x, 0, 12], 1)),
    ...[-28, 28].flatMap((x) => [-22, 22].map((y) => capScrew(2.8, [x, y, 18]))),
    connector,
    hose(
      [
        [14, 40, 40],
        [14, 56, 38],
        [10, 70, 14],
        [4, 62, -30],
        [0, 50, -70],
      ],
      3.6,
      materials.cable,
    ),
  );
  return {
    name: 'Industrial camera',
    body,
    length: 135,
    work: (amount) => {
      glow.emissiveIntensity = 0.5 + amount * 5;
    },
  };
};

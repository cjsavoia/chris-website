import type { Group } from 'three';
import { materials } from '../../shared/machine/materials.ts';
import type { Triple } from '../../shared/machine/parts.ts';
import { assembly, block, capScrew, hose, plate, rod, turned } from '../../shared/machine/parts.ts';
import type { Tool } from './tool-changer.ts';

const columns = [-90, -30, 30, 90];
const rows = [-48, 0, 48];
const squash = 7;

const bellows = () =>
  turned(
    [
      [3.4, 0],
      [7.5, 0],
      [9, 2],
      [14, 5.4],
      [16, 8],
      [15.6, 10.6],
      [12, 12.6],
      [11.4, 14],
      [14.6, 16.4],
      [16.8, 19],
      [16.4, 21.6],
      [12.8, 23.6],
      [12.2, 25],
      [16, 28],
      [19.6, 32.6],
      [20, 34],
      [18.8, 34],
      [11, 27.4],
      [5, 25],
      [0, 25],
    ],
    materials.silicone,
  );

const spring = (turns: number, radius: number, from: number, to: number) => {
  const steps = turns * 10;
  const points = Array.from({ length: steps + 1 }, (_, index): Triple => {
    const angle = (index / 10) * Math.PI * 2;
    return [
      Math.cos(angle) * radius,
      Math.sin(angle) * radius,
      from + ((to - from) * index) / steps,
    ];
  });
  return hose(points, 0.9, materials.stainless);
};

const suspendedCup = () => {
  const moving = assembly(
    rod(4, -30, 34, materials.stainless),
    rod(6.4, -36, -28, materials.brass),
    rod(9, 32, 40, materials.aluminum),
    bellows(),
  );
  moving.children[3]?.position.set(0, 0, 38);
  const cup = assembly(rod(8.5, -11, 11, materials.brass), spring(6, 7, 12, 32), moving);
  return { cup, moving };
};

const manifold = (): Group =>
  assembly(
    block([92, 34, 26], materials.anodized, [0, 0, 41], 2),
    block([34, 38, 20], materials.aluminum, [-22, 0, 64], 1.6),
    ...columns.map((x) => {
      const fitting = rod(5, 0, 11, materials.brass, [x * 0.36, 17]);
      fitting.rotation.x = -Math.PI / 2;
      fitting.position.set(x * 0.36, 16, 42);
      return fitting;
    }),
  );

const frame = (): Group => {
  const deck = plate(
    [
      [-112, -66],
      [-104, -72],
      [104, -72],
      [112, -66],
      [112, 66],
      [104, 72],
      [-104, 72],
      [-112, 66],
    ],
    7,
    materials.aluminum,
    columns
      .slice(0, 3)
      .flatMap((x) => [-24, 24].map((y) => ({ at: [x + 30, y] as const, radius: 14 }))),
  );
  deck.position.z = 74;
  return assembly(
    deck,
    block([18, 132, 12], materials.machined, [-104, 0, 67], 1),
    block([18, 132, 12], materials.machined, [104, 0, 67], 1),
    ...[-26, 26].flatMap((x) =>
      [-22, 22].flatMap((y) => [
        rod(6, 8, 74, materials.stainless, [x, y]),
        capScrew(4, [x, y, 81]),
      ]),
    ),
  );
};

export const vacuumGripper = (): Tool => {
  const cups = columns.flatMap((x) =>
    rows.map((y) => {
      const { cup, moving } = suspendedCup();
      cup.position.set(x, y, 78);
      return { cup, moving };
    }),
  );
  const lines = columns.flatMap((x) =>
    rows.map((y) =>
      hose(
        [
          [x * 0.36, 27, 42],
          [x * 0.5, 38 + y * 0.1, 40],
          [x * 0.92, y * 0.6 + 14, 24],
          [x, y, 30],
          [x, y, 44],
        ],
        2.6,
        materials.hose,
      ),
    ),
  );
  return {
    name: 'Area vacuum gripper',
    body: assembly(
      rod(37, 0, 9, materials.anodized),
      frame(),
      manifold(),
      ...lines,
      ...cups.map(({ cup }) => cup),
    ),
    length: 150,
    work: (amount) => {
      for (const { moving } of cups) {
        moving.position.z = -squash * amount;
      }
    },
  };
};

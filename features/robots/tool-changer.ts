import type { Group } from 'three';
import { materials } from '../../shared/machine/materials.ts';
import { around, assembly, block, capScrew, rod, turned } from '../../shared/machine/parts.ts';

export type Tool = {
  readonly name: string;
  readonly body: Group;
  readonly length: number;
  readonly work: (amount: number) => void;
};

export const masterHeight = 22;
export const toolPlateHeight = 16;

export const masterPlate = (): Group =>
  assembly(
    rod(31.5, 0, 6, materials.aluminum),
    rod(37, 6, masterHeight, materials.anodized),
    turned(
      [
        [37.2, 11],
        [38.6, 11.6],
        [38.6, 16.4],
        [37.2, 17],
      ],
      materials.machined,
    ),
    block([16, 13, 12], materials.anodized, [0, 43, 13]),
    rod(4.6, 7, 21, materials.brass, [0, 46]),
    around(4, 25, () => capScrew(4.6, [0, 0, 5]), Math.PI / 4),
  );

export const toolPlate = (): Group =>
  assembly(
    rod(37, 0, 5.4, materials.aluminum),
    rod(33.5, 5.4, 10.4, materials.machined),
    rod(37, 10.4, toolPlateHeight, materials.aluminum),
    block([15, 12, 12], materials.anodized, [0, 42, 8]),
  );

import { CatmullRomCurve3, Group, type Material, Vector3 } from 'three';
import { materials } from '../../shared/machine/materials.ts';
import {
  around,
  assembly,
  block,
  capScrew,
  hose,
  rod,
  type Triple,
  turned,
} from '../../shared/machine/parts.ts';

const nozzle = (): Group =>
  assembly(
    turned(
      [
        [1.6, 0],
        [4, 0],
        [6, 8],
        [15, 30],
        [17, 32],
        [17, 40],
        [0, 40],
      ],
      materials.copper,
    ),
    rod(21, 40, 46, materials.stainless),
    around(16, 21, () => block([1.4, 2, 5], materials.steel, [0, 0, 43], 0.3)),
  );

const optics = (): Group =>
  assembly(
    rod(24, 46, 58, materials.anodized),
    block([66, 58, 16], materials.machined, [0, 0, 66], 2),
    block([30, 8, 10], materials.anodized, [0, -31, 66], 1.5),
    rod(27, 74, 118, materials.anodized),
    around(3, 27, (index) => rod(1.2, 82 + index * 6, 84 + index * 6, materials.brass)),
    rod(29, 118, 124, materials.stainless),
    block([64, 60, 62], materials.anodized, [0, 0, 155], 4),
    ...[-26, 26].flatMap((x) =>
      [-20, 20].map((z) => {
        const screw = capScrew(2.6, [x, -30, 155 + z]);
        screw.rotation.x = Math.PI / 2;
        return screw;
      }),
    ),
    rod(29, 186, 192, materials.stainless),
    rod(26, 192, 238, materials.anodized),
    rod(28, 238, 244, materials.stainless),
    rod(17, 244, 272, materials.stainless),
    rod(13, 272, 300, materials.brass),
    around(20, 17, () => block([1.4, 1.8, 20], materials.steel, [0, 0, 258], 0.3)),
  );

const watchingCamera = (): Group => {
  const barrel = assembly(
    rod(15, 0, 22, materials.stainless),
    block([36, 36, 48], materials.housing, [0, 0, 46], 2),
    rod(5, 70, 82, materials.machined),
  );
  barrel.rotation.y = Math.PI / 2;
  barrel.position.set(32, 0, 155);
  return barrel;
};

const segmentedHose = (points: readonly Triple[], shell: Material, tip: Material): Group => {
  const curve = new CatmullRomCurve3(points.map((point) => new Vector3(...point)));
  const beads = Math.round(curve.getLength() / 8.5);
  const line = new Group();
  for (let index = 0; index <= beads; index += 1) {
    const along = index / beads;
    const bead = turned(
      [
        [0, -4.8],
        [4.2, -4.8],
        [5.6, -2.6],
        [5.9, 0.4],
        [5, 3.2],
        [6.4, 4.4],
        [6.4, 5.4],
        [0, 5.4],
      ],
      shell,
    );
    bead.position.copy(curve.getPointAt(along));
    bead.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), curve.getTangentAt(along));
    line.add(bead);
  }
  const tipCone = turned(
    [
      [5.4, 0],
      [5, 6],
      [2.2, 24],
      [1.4, 24],
      [3.6, 2],
    ],
    tip,
  );
  tipCone.position.copy(curve.getPointAt(1));
  tipCone.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), curve.getTangentAt(1));
  return line.add(tipCone);
};

const shieldingGas = (): Group =>
  segmentedHose(
    [
      [-34, 20, 128],
      [-62, 4, 122],
      [-74, -12, 84],
      [-60, -14, 40],
      [-34, -8, 16],
    ],
    materials.hose,
    materials.orange,
  );

const airKnife = (): Group =>
  segmentedHose(
    [
      [34, 24, 100],
      [66, 14, 96],
      [78, 0, 66],
      [64, -6, 36],
      [40, -4, 22],
    ],
    materials.lime,
    materials.orange,
  );

export const laserHead = (): Group =>
  assembly(
    nozzle(),
    optics(),
    watchingCamera(),
    shieldingGas(),
    airKnife(),
    hose(
      [
        [0, 0, 296],
        [0, 0, 340],
        [10, 30, 400],
        [30, 130, 440],
        [40, 260, 400],
      ],
      7,
      materials.fiber,
    ),
    block([54, 14, 120], materials.aluminum, [0, 37, 140], 2),
  );

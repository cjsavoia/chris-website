import { Group } from 'three';
import { materials } from '../../shared/machine/materials.ts';
import { around, assembly, block, capScrew, rod } from '../../shared/machine/parts.ts';
import { createChain } from './chain.ts';
import { laserHead } from './head.ts';

export const tube = { radius: 25, height: 215 } as const;

const beam = { y: 215, z: 560 };

const lying = (group: Group): Group => {
  group.rotation.y = Math.PI / 2;
  return group;
};

const bed = (): Group =>
  assembly(
    block([1160, 520, 60], materials.anodized, [0, 60, 30], 5),
    ...[-140, -70, 0, 70].map((y) => block([1140, 12, 3], materials.oxide, [0, y, 60.4], 0.6)),
  );

const rail = (length: number, holes: number): Group =>
  assembly(
    block([length, 16, 13], materials.stainless, [0, 0, 0], 1.6),
    ...Array.from({ length: holes }, (_, index) =>
      rod(3, 5.8, 6.9, materials.oxide, [(index + 0.5) * (length / holes) - length / 2, 0]),
    ),
  );

const facing = (group: Group): Group => {
  group.rotation.x = Math.PI / 2;
  return group;
};

const portal = (): Group => {
  const upper = facing(rail(980, 16));
  const lower = facing(rail(980, 16));
  upper.position.set(0, beam.y - 46, beam.z + 38);
  lower.position.set(0, beam.y - 46, beam.z - 38);
  const screw = lying(assembly(rod(8, -480, 480, materials.stainless)));
  screw.position.set(0, beam.y - 46, beam.z);
  return assembly(
    block([1040, 80, 124], materials.aluminum, [0, beam.y, beam.z], 5),
    ...[-470, 470].flatMap((x) => [
      block([92, 96, 450], materials.aluminum, [x, beam.y, 280], 6),
      block([130, 130, 18], materials.machined, [x, beam.y, 68], 2),
      block([34, 40, 34], materials.anodized, [x * 1.03, beam.y - 48, beam.z], 3),
    ]),
    block([110, 74, 74], materials.anodized, [578, beam.y - 40, beam.z], 6),
    upper,
    lower,
    screw,
  );
};

const chuck = (): Group => {
  const jaws = around(3, 0, () =>
    assembly(
      block([34, 20, 30], materials.steel, [tube.radius + 17, 0, 14], 2),
      block([14, 18, 20], materials.stainless, [tube.radius + 7, 0, 36], 1.6),
    ),
  );
  const face = assembly(
    rod(74, -44, 0, materials.steel),
    rod(70, 0, 3, materials.machined),
    around(6, 58, () => capScrew(4, [0, 0, 2]), 0.4),
    jaws,
  );
  return lying(face);
};

const drive = (): Group =>
  assembly(
    block([120, 190, 200], materials.anodized, [-404, 0, 160], 8),
    block([70, 90, 90], materials.housing, [-404, 130, 190], 6),
    block([140, 210, 16], materials.machined, [-404, 0, 68], 2),
    block([2, 40, 5], materials.led, [-343.4, -70, 238], 0.8),
  );

const steady = (): Group => {
  const rollers = [-0.7, 0.7, Math.PI].map((angle) => {
    const roller = lying(
      assembly(rod(15, -11, 11, materials.rubber), rod(6, -15, 15, materials.stainless)),
    );
    roller.position.set(
      340,
      Math.sin(angle) * (tube.radius + 15),
      tube.height - Math.cos(angle) * (tube.radius + 15),
    );
    return roller;
  });
  return assembly(
    block([26, 130, 118], materials.aluminum, [366, 0, 119], 4),
    block([26, 24, 100], materials.aluminum, [366, 60, 220], 3),
    block([26, 80, 20], materials.aluminum, [366, 30, 268], 3),
    ...rollers,
  );
};

export type Machine = {
  readonly body: Group;
  readonly chuck: Group;
  readonly moveTo: (x: number, height: number) => void;
};

export const createMachine = (): Machine => {
  const turningChuck = chuck();
  turningChuck.position.set(-336, 0, tube.height);

  const head = laserHead();
  const arm = assembly(
    block([132, 26, 150], materials.machined, [0, beam.y - 68, beam.z], 3),
    block([96, 120, 86], materials.anodized, [0, beam.y - 138, beam.z], 5),
    block([84, 20, 330], materials.aluminum, [0, 62, beam.z - 20], 3),
    ...[-26, 26].map((x) => block([13, 10, 316], materials.stainless, [x, 50, beam.z - 20], 1.4)),
    block([62, 62, 74], materials.anodized, [0, 66, beam.z + 184], 5),
    ...[-52, 52].flatMap((x) =>
      [-58, 58].map((z) => {
        const screw = capScrew(5, [x, beam.y - 81, beam.z + z]);
        screw.rotation.x = Math.PI / 2;
        return screw;
      }),
    ),
  );
  const carriage = new Group().add(arm, head);
  const chain = createChain(beam.y + 6, beam.z + 66);
  return {
    body: assembly(bed(), portal(), drive(), turningChuck, steady(), carriage, chain.body),
    chuck: turningChuck,
    moveTo: (x, height) => {
      carriage.position.x = x;
      head.position.z = tube.height + tube.radius + height;
      chain.follow(x);
    },
  };
};

import { CylinderGeometry, Group, Vector3 } from 'three';
import { stage } from '../../shared/light/stage.ts';
import { isStill } from '../../shared/light/still.ts';
import { materials } from '../../shared/machine/materials.ts';
import { part } from '../../shared/machine/parts.ts';
import { createStudio } from '../../shared/machine/studio.ts';
import { heatSpread, jointSpacing, jointsPerTube, type Motion, weldTube } from './cycle.ts';
import { createJoint } from './joint.ts';
import { createMachine, tube } from './machine.ts';
import { createSpark } from './spark.ts';

const batch = jointSpacing * jointsPerTube;
const roomForWords = 900;

type Controls = {
  readonly speed: () => number;
  readonly orbit: () => number;
  readonly report: (motion: Motion) => void;
};

const createTube = () => {
  const joints = Array.from({ length: jointsPerTube * 2 }, createJoint);
  const plain = part(
    new CylinderGeometry(tube.radius, tube.radius, 1500, 96, 1, true),
    materials.stainless,
  );
  plain.receiveShadow = false;
  plain.rotation.z = Math.PI / 2;
  const turning = new Group().add(plain, ...joints.map(({ body }) => body));
  turning.position.z = tube.height;
  let first = 0;
  const jointAt = (index: number) => {
    const joint = joints[(first + index) % joints.length];
    if (!joint) {
      throw new Error('The tube has no joint there.');
    }
    return joint;
  };
  return {
    turning,
    jointAt,
    arrange: (feed: number): void => {
      for (let index = 0; index < joints.length; index += 1) {
        jointAt(index).body.position.x = (index - 1) * jointSpacing - feed * batch;
      }
    },
    advance: (): void => {
      for (let index = 0; index < jointsPerTube; index += 1) {
        jointAt(index).reset();
      }
      first = (first + jointsPerTube) % joints.length;
    },
  };
};

export const startWelding = (canvas: HTMLCanvasElement, controls: Controls): void => {
  const studio = createStudio(canvas, {
    ground: '#071019',
    floor: '#0e1a23',
    surroundings: 0.95,
    key: 1.5,
  });
  const world = new Group();
  world.rotation.x = -Math.PI / 2;
  world.scale.setScalar(0.001);
  studio.scene.add(world);

  const machine = createMachine();
  const { turning, jointAt, arrange, advance } = createTube();
  const spark = createSpark();
  world.add(machine.body, turning, spark.body);

  const motion: Motion = { x: -jointSpacing, height: 9, angle: 0, feed: 0, power: 0 };
  const startTube = () => {
    const tubeCycle = weldTube({ motion, speed: controls.speed, jointAt, advance });
    tubeCycle.next();
    return tubeCycle;
  };
  let cycle = startTube();
  if (isStill.matches) {
    jointAt(0).weld(0, Math.PI * 2, heatSpread(controls.speed()));
    jointAt(1).weld(0, Math.PI, heatSpread(controls.speed()));
    motion.x = 0;
  }

  const target = new Vector3();
  const frame = (seconds: number): void => {
    const { camera } = studio;
    const slope = Math.tan((camera.fov * Math.PI) / 360);
    const distance = Math.max(0.21 / slope, 0.15 / (slope * camera.aspect));
    const swing = controls.orbit();
    const x = motion.x * 0.00085;
    target.lerp(new Vector3(x, 0.3, 0), seconds === 0 ? 1 : 1 - Math.exp(-seconds * 2));
    camera.position.set(
      target.x + Math.sin(swing - 0.42) * distance,
      target.y + distance * 0.24,
      Math.cos(swing - 0.42) * distance,
    );
    camera.lookAt(target);
  };

  stage(canvas, {
    resize: (size) => {
      studio.resize(size);
      const { width, height } = size;
      if (width >= roomForWords) {
        studio.camera.setViewOffset(width, height, width * 0.17, 0, width, height);
      } else {
        studio.camera.clearViewOffset();
      }
    },
    draw: (seconds) => {
      if (!isStill.matches) {
        cycle = cycle.next(seconds).done ? startTube() : cycle;
      }
      arrange(motion.feed);
      machine.moveTo(motion.x, motion.height);
      turning.rotation.x = -motion.angle;
      machine.chuck.rotation.set(-motion.angle, Math.PI / 2, 0, 'XYZ');
      spark.body.position.set(motion.x, 0, tube.height + tube.radius + 1.5);
      spark.burn(motion.power, seconds);
      controls.report(motion);
      frame(seconds);
      studio.render();
    },
  });
};

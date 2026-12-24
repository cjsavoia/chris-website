import { Group, Vector3 } from 'three';
import { stage } from '../../shared/light/stage.ts';
import { isStill } from '../../shared/light/still.ts';
import { createStudio } from '../../shared/machine/studio.ts';
import { loadArm } from './arm.ts';
import { createMaster, createRack, createStations } from './cell.ts';
import { changeTool, presenting, type Robot, type Step } from './choreography.ts';
import { createShot, leaveRoomForWords } from './shot.ts';
import { masterHeight } from './tool-changer.ts';

const showingTime = 5.5;
const millimeter = 0.001;

type Controls = {
  readonly wanted: () => number;
  readonly orbit: () => number;
  readonly advance: () => void;
  readonly mark: (index: number) => void;
};

export const startRobot = async (canvas: HTMLCanvasElement, controls: Controls): Promise<void> => {
  const arm = await loadArm();
  const studio = createStudio(canvas, {
    ground: '#071019',
    floor: '#14232d',
    surroundings: 1.4,
    key: 2.8,
  });
  const world = new Group();
  world.rotation.x = -Math.PI / 2;
  studio.scene.add(world);

  const stations = createStations();
  arm.flange.add(createMaster());
  world.add(arm.body, createRack(stations));

  const grab = (index: number): void => {
    const holder = stations[index]?.holder;
    if (holder) {
      holder.position.set(0, 0, masterHeight * millimeter);
      holder.rotation.set(0, 0, 0);
      arm.flange.add(holder);
    }
  };
  const release = (index: number): void => {
    const station = stations[index];
    if (station) {
      station.holder.position.set(...station.seat);
      station.holder.rotation.set(Math.PI, 0, Math.atan2(station.seat[1], station.seat[0]));
      world.add(station.holder);
    }
  };
  stations.forEach((_, index) => {
    release(index);
  });

  const robot: Robot = { joints: presenting(0), held: controls.wanted(), showing: true };
  grab(robot.held);
  controls.mark(robot.held);
  const shoot = createShot(studio.camera);
  const toolCenter = new Vector3();
  let step: Step | undefined;
  let shown = 0;
  let working = 0;

  const present = (seconds: number): void => {
    shown += seconds;
    working += seconds;
    robot.joints = presenting(shown);
    if (shown > showingTime) {
      controls.advance();
    }
  };

  const swap = (): void => {
    const wanted = controls.wanted();
    if (step || wanted === robot.held) {
      return;
    }
    controls.mark(wanted);
    shown = 0;
    if (isStill.matches) {
      release(robot.held);
      grab(wanted);
      robot.held = wanted;
      return;
    }
    step = changeTool({ robot, stations, grab, release }, wanted);
    step.next();
  };

  const move = (seconds: number): void => {
    swap();
    if (step) {
      step = step.next(seconds).done ? undefined : step;
    } else if (!isStill.matches) {
      present(seconds);
    }
    const tool = stations[robot.held]?.tool;
    tool?.work(robot.showing ? 0.5 - Math.cos(working * 2.1) * 0.5 : 0.7);
    arm.pose(robot.joints);
    studio.scene.updateMatrixWorld(true);
    toolCenter.set(0, 0, (tool?.length ?? 0) * millimeter * 0.45);
    arm.flange.localToWorld(toolCenter);
  };

  stage(canvas, {
    resize: (size) => {
      studio.resize(size);
      leaveRoomForWords(studio.camera, size);
    },
    draw: (seconds) => {
      move(seconds);
      shoot(toolCenter, robot.showing, controls.orbit(), isStill.matches ? 10 : seconds);
      studio.render();
    },
  });
};

import type { Position } from '../../robot/motion.ts';
import { createController } from '../../robot/program.ts';
import type { Spot } from './camera.ts';
import { type Cell, type Outputs, toolInHand } from './cell.ts';
import { logic, rest } from './program.ts';
import { canFinish, isOnScreen } from './room.ts';
import type { Moment, Scene } from './scene.ts';
import { type Choosable, standWith } from './stand.ts';

const settled = { metersPerSecond: 0.02, after: 0.2 } as const;

const withStarted = (scene: Scene, { carried, etched }: Cell): Scene => {
  if (carried) {
    return !carried.isDone() && isOnScreen(scene.room, carried.box())
      ? { ...scene, picked: carried }
      : scene;
  }
  const drawing = etched?.drawing;
  const isHalfway = drawing && !drawing.focus && canFinish(scene.room, drawing);
  return isHalfway ? { ...scene, picked: drawing } : scene;
};

const placeAt = (spot: Spot | undefined, before: Cell['scrollBar']): Cell['scrollBar'] =>
  spot && Object.assign(before ?? { spot }, { spot });

const aimOf = ({ tap, scrollBar }: Cell): readonly Spot[] => {
  const place = tap ?? scrollBar;
  return place ? [place.spot] : [];
};

const beamOn = (cell: Cell): readonly Spot[] => {
  if (cell.drawn.length > 0) {
    return cell.drawn;
  }
  return cell.isLaserOn && toolInHand(cell) === 'laser' ? aimOf(cell) : [];
};

export const createRoutine = (first: Choosable, start: Position) => {
  const turnLaserOff = (stopped: Outputs) => {
    stopped.isLaserOn = false;
  };
  const { robot, run, setSpeed } = createController(standWith(first, start), logic, turnLaserOff);
  let cell: Outputs | undefined;
  let noticed: Spot | undefined;
  let running: unknown;
  let still = 0;

  const look = (scene: Scene, seconds: number): Outputs => {
    const now: Outputs = cell ?? {
      robot,
      scene,
      age: 0,
      tap: undefined,
      scrollBar: undefined,
      carried: undefined,
      etched: undefined,
      drawn: [],
      grip: robot.hand().grip,
      isLaserOn: false,
    };
    now.age += seconds;
    now.scene = withStarted(scene, now);
    now.scrollBar = placeAt(scene.handle, now.scrollBar);
    now.drawn = [];
    if (scene.tapped !== noticed) {
      noticed = scene.tapped;
      now.tap = noticed && !scene.calm ? { spot: noticed } : undefined;
    }
    return now;
  };

  const step = (scene: Scene, seconds: number): Moment => {
    cell = look(scene, seconds);
    setSpeed(scene.calm ? 1 : scene.speed);
    const before = robot.hand();
    const ran = run(cell, seconds);
    const isSettled =
      ran === rest &&
      ran === running &&
      !scene.handle &&
      robot.distanceTo(before) <= settled.metersPerSecond * Math.min(seconds, 1);
    running = ran;
    still = isSettled ? still + seconds : 0;
    return {
      tool: toolInHand(cell),
      carried: cell.carried,
      etched: beamOn(cell),
      resting: still > settled.after,
    };
  };
  return { robot, step };
};

import { hypotenuseOf, minus, type Vector } from '../../robot/matrix.ts';
import type { Target } from '../../robot/motion.ts';
import type { Robot } from '../../robot/robot.ts';
import type { Spot, View } from './camera.ts';
import type { Etching } from './etching.ts';
import {
  besideScreen,
  centerOf,
  edgeOf,
  letGo,
  lookingAt,
  onHandle,
  pointingAtHandle,
} from './places.ts';
import { type Choosable, type ToolName, tools } from './stand.ts';
import { parkBeside, writeAt } from './writing.ts';

export type Scene = {
  readonly view: View;
  readonly tool: Choosable;
  readonly speed: number;
  readonly picked: Etching | undefined;
  readonly handle: Spot | undefined;
  readonly writing?: boolean;
  readonly hurry: number;
  readonly calm: boolean;
};
export type Moment = {
  readonly tool: ToolName;
  readonly carried: Etching | undefined;
  readonly etched: readonly Spot[];
  readonly resting: boolean;
};

const etchSeconds = { quickest: 2.4, slowest: 10 } as const;
const writing = { seconds: 6.5, share: 0.8, pace: 6, lead: 0.006, touching: 0.06, ready: 1.5 };
const arrived = 0.035;
const inRange = 0.6;
const calmly = 0.55;
const settled = { metersPerSecond: 0.02, after: 0.2 } as const;
const closeToHandle = { gripper: 0.12, laser: 0.4 } as const;

export const toolFor = ({ tool, writing: isWriting }: Pick<Scene, 'tool' | 'writing'>): ToolName =>
  isWriting && tool === 'gripper' ? 'pen' : tool;

const secondsToEtch = (speed: number): number =>
  etchSeconds.slowest * (etchSeconds.quickest / etchSeconds.slowest) ** speed;

export const createRoutine = (robot: Robot, first: ToolName) => {
  let tool = first;
  let built = 0;
  let still = 0;
  let carried: Etching | undefined;
  let lastSpot: { readonly etching: Etching; readonly place: Vector } | undefined;

  const approach = (target: Target, seconds: number, within = arrived, pace = 1): boolean =>
    robot.moveTowards(target, seconds, pace) < within;

  const etch = (scene: Scene, etching: Etching, seconds: number): readonly Spot[] => {
    const { focus } = etching;
    const spot = lastSpot?.etching === etching ? lastSpot.place : centerOf(scene.view, etching);
    const target = lookingAt(scene.view, etching, focus ? scene.view.toWorld(focus()) : spot);
    const ready = approach(target, seconds, focus ? inRange : arrived, focus ? calmly : 1);
    if (etching.isDone() || !(ready || lastSpot?.etching === etching)) {
      return [];
    }
    const spots = etching.etch(seconds / secondsToEtch(scene.speed));
    const last = spots.at(-1);
    lastSpot = etching.isDone() || !last ? undefined : { etching, place: scene.view.toWorld(last) };
    return spots;
  };

  const write = ({ view }: Scene, etching: Etching, seconds: number): readonly Spot[] => {
    const next = etching.ahead?.(writing.lead);
    built += seconds;
    if (!next || etching.isDone() || built < writing.ready) {
      approach(parkBeside(view, etching.box(), tool), seconds, arrived, calmly);
      return [];
    }
    const target = writeAt(view.toWorld(next), tool);
    const isTouching = approach(target, seconds, writing.touching, writing.pace);
    const meters = (etching.length?.() ?? 0) / view.pixelsPerMeter;
    const needed = Math.max(writing.seconds, meters / (robot.toolSpeed() * writing.share));
    return isTouching ? etching.etch(seconds / needed) : [];
  };

  const place = ({ view, hurry }: Scene, etching: Etching, seconds: number) => {
    const target = edgeOf(view, etching);
    if (carried === etching) {
      if (approach(target, seconds, arrived, hurry)) {
        etching.finish();
        carried = undefined;
      }
    } else if (etching.isDone()) {
      approach(letGo(target), seconds, arrived, hurry);
    } else if (approach(besideScreen(view), seconds, arrived, hurry)) {
      carried = etching;
    }
  };

  const changeOver = (scene: Scene, seconds: number) => {
    if (approach(besideScreen(scene.view), seconds)) {
      tool = toolFor(scene);
      robot.changeTool(tools[tool]);
      carried = undefined;
    }
  };

  const hold = ({ view }: Scene, handle: Spot, seconds: number) => {
    const { tip } = onHandle(view, handle, true);
    const isNear = hypotenuseOf(minus(robot.hand().tip, tip)) < closeToHandle.gripper;
    approach(onHandle(view, handle, isNear), seconds);
  };

  const guide = ({ view }: Scene, handle: Spot, seconds: number): readonly Spot[] =>
    approach(pointingAtHandle(view, handle), seconds, closeToHandle.laser, calmly) ? [handle] : [];

  const follow = (scene: Scene, handle: Spot, seconds: number): readonly Spot[] => {
    if (tool === 'laser') {
      return guide(scene, handle, seconds);
    }
    hold(scene, handle, seconds);
    return [];
  };

  const draw = (scene: Scene, picked: Etching, seconds: number): readonly Spot[] => {
    if (scene.writing) {
      return write(scene, picked, seconds);
    }
    if (tool === 'laser') {
      return etch(scene, picked, seconds);
    }
    place(scene, picked, seconds);
    return [];
  };

  const act = (scene: Scene, seconds: number): readonly Spot[] => {
    const { picked, handle } = scene;
    if (tool !== toolFor(scene) || (carried && carried !== picked)) {
      changeOver(scene, seconds);
      return [];
    }
    if (handle && !carried && (tool === 'gripper' || picked?.isDone())) {
      return follow(scene, handle, seconds);
    }
    return picked ? draw(scene, picked, seconds) : [];
  };

  return (scene: Scene, seconds: number): Moment => {
    const before = robot.hand();
    robot.setSpeed(scene.calm ? 1 : scene.speed);
    const etched = act(scene, seconds);
    const busy = carried ?? scene.handle ?? (tool !== toolFor(scene) || !scene.picked?.isDone());
    const isStill = robot.distanceTo(before) <= settled.metersPerSecond * seconds;
    still = isStill && !busy ? still + seconds : 0;
    return { tool, carried, etched, resting: still > settled.after };
  };
};

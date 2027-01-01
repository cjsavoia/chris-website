import { hypotenuseOf, minus, type Vector } from '../../robot/matrix.ts';
import type { Target } from '../../robot/motion.ts';
import type { Robot } from '../../robot/robot.ts';
import type { Spot } from './camera.ts';
import type { Etching } from './etching.ts';
import {
  besideScreen,
  centerOf,
  edgeOf,
  letGo,
  lookingAt,
  onHandle,
  pointingAtHandle,
  standBack,
} from './places.ts';
import { isOnScreen, type Moment, type Scene, toolFor } from './scene.ts';
import { type Choosable, type ToolName, tools } from './stand.ts';
import { pointAt, restBy, writeAt } from './writing.ts';

const etchSeconds = { quickest: 2.4, slowest: 10 } as const;
const writing = { seconds: 6.5, share: 0.8, pace: 6, lead: 0.006, touching: 0.06, ready: 1.7 };
const visiting = { seconds: 1, pace: 1.5, inRange: 0.3 } as const;
const arrived = 0.035;
const inRange = 0.6;
const calmly = 0.55;
const settled = { metersPerSecond: 0.02, after: 0.2 } as const;
const closeToHandle = { gripper: 0.12, laser: 0.4 } as const;
const secondsToHandle = 0.45;

const secondsToEtch = (speed: number): number =>
  etchSeconds.slowest * (etchSeconds.quickest / etchSeconds.slowest) ** speed;

export const createRoutine = (robot: Robot, first: Choosable) => {
  let tool: ToolName = first;
  let visit: { readonly spot: Spot; stayed: number } | undefined;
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

  const admire = ({ view }: Scene, etching: Etching, seconds: number): readonly Spot[] => {
    approach(standBack(lookingAt(view, etching, centerOf(view, etching))), seconds);
    return [];
  };

  const write = ({ view }: Scene, etching: Etching, seconds: number): readonly Spot[] => {
    const next = etching.ahead?.(writing.lead);
    if (!next || etching.isDone()) {
      approach(restBy(view, etching.box(), tool), seconds, arrived, calmly);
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

  const isInReach = ({ view }: Scene, handle: Spot): boolean => {
    const { tip } =
      tool === 'laser' ? pointingAtHandle(view, handle) : onHandle(view, handle, true);
    return hypotenuseOf(minus(robot.hand().tip, tip)) < robot.toolSpeed() * secondsToHandle;
  };

  const canFollow = (scene: Scene, handle: Spot): boolean =>
    !carried && (tool === 'gripper' || scene.picked?.isDone() === true) && isInReach(scene, handle);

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
      return picked.isDone() && !picked.focus
        ? admire(scene, picked, seconds)
        : etch(scene, picked, seconds);
    }
    place(scene, picked, seconds);
    return [];
  };

  const noticeTap = ({ tapped, calm }: Scene) => {
    if (tapped !== visit?.spot) {
      visit = tapped && { spot: tapped, stayed: calm ? visiting.seconds : 0 };
    }
  };

  const isVisiting = (): boolean => visit !== undefined && visit.stayed < visiting.seconds;

  const goTo = ({ view }: Scene, seconds: number): readonly Spot[] => {
    const to = visit;
    if (!to) {
      return [];
    }
    const target = pointAt(view, to.spot, tool, to.stayed > 0);
    const isThere = approach(target, seconds, arrived, visiting.pace);
    to.stayed += isThere ? seconds : 0;
    const isLit = tool === 'laser' && robot.distanceTo(target) < visiting.inRange;
    return isLit ? [to.spot] : [];
  };

  const withStarted = (scene: Scene): Scene => {
    const etching = carried ?? lastSpot?.etching;
    const canFinish = etching && !etching.focus && !etching.isDone() && isOnScreen(scene, etching);
    return canFinish ? { ...scene, picked: etching } : scene;
  };

  const act = (scene: Scene, seconds: number): readonly Spot[] => {
    const { picked, handle } = scene;
    if (tool !== toolFor(scene) || (carried && carried !== picked)) {
      changeOver(scene, seconds);
      return [];
    }
    if (isVisiting() && !carried) {
      return goTo(scene, seconds);
    }
    if (handle && canFollow(scene, handle)) {
      return follow(scene, handle, seconds);
    }
    return picked ? draw(scene, picked, seconds) : [];
  };

  return (asked: Scene, seconds: number): Moment => {
    const scene = withStarted(asked);
    const before = { hand: robot.hand(), tool, isDone: scene.picked?.isDone() };
    robot.setSpeed(scene.calm ? 1 : scene.speed);
    noticeTap(scene);
    built += seconds;
    const isBuilding = scene.writing && built < writing.ready;
    const etched = isBuilding ? [] : act(scene, seconds);
    const busy =
      isVisiting() ||
      (carried ?? scene.handle ?? (tool !== toolFor(scene) || !scene.picked?.isDone()));
    const isNext = tool !== before.tool || scene.picked?.isDone() !== before.isDone;
    const isStill = robot.distanceTo(before.hand) <= settled.metersPerSecond * Math.min(seconds, 1);
    still = isStill && !busy && !isNext ? still + seconds : 0;
    return { tool, carried, etched, resting: still > settled.after };
  };
};

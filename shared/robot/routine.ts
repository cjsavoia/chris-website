import type { Spot, View } from './camera.ts';
import type { Etching } from './etching.ts';
import { add, minus, mix, unit, type Vector } from './matrix.ts';
import { distanceTo, type Goal, type Hand, moveTowards, safely } from './motion.ts';
import { type Tool, toolLength } from './tools.ts';
import { parkBeside, writeAt } from './writing.ts';

export type Scene = {
  readonly view: View;
  readonly tool: Tool;
  readonly picked: Etching | undefined;
  readonly handle: Spot | undefined;
  readonly writing?: boolean;
  readonly hurry: number;
  readonly calm: boolean;
};
export type Moment = {
  readonly hand: Hand;
  readonly tool: Tool;
  readonly carried: Etching | undefined;
  readonly etched: readonly Spot[];
  readonly resting: boolean;
};

const etchSeconds = 2.4;
const writeSeconds = 6.5;
const writing = { pace: 6, lead: 0.04, touching: 0.06, ready: 1.5 } as const;
const arrived = 0.035;
const inRange = 0.6;
const calmly = 0.55;
const settled = 0.02;
const biteDepth = 6;
const closeToHandle = { gripper: 0.12, laser: 0.4 } as const;
const besideHandle: Vector = [-0.13, 0.12, -0.05];
const upward: Vector = [0, 0, 1];
const towardsVisitor: Vector = [0, -1, 0];
const grips = { open: 0.12, sheet: 0.72, handle: 0.62 } as const;

const centerOf = (view: View, etching: Etching): Vector => {
  const { left, top, width, height } = etching.box();
  return view.toWorld({ x: left + width / 2, y: top + height / 2 });
};

export const edgeOf = (view: View, etching: Etching): Goal => {
  const { x, y } = etching.corner();
  const edge: Goal = {
    tip: view.toWorld({ x: x - biteDepth, y }),
    direction: [-1, 0, 0],
    jaws: towardsVisitor,
    grip: grips.sheet,
  };
  return safely(edge, toolLength.gripper);
};

const storage = (view: View): Goal => ({
  tip: view.toWorld({ x: view.width + view.pixelsPerMeter * 0.3, y: view.height * 0.7 }, 0.2),
  direction: unit([0.5, -0.8, -0.3]),
  jaws: upward,
  grip: grips.open,
});

const aim = (view: View, etching: Etching, at: Vector): Goal => {
  const center = centerOf(view, etching);
  const tip = add(mix(center, at, 0.3), [0.21, 0.26, 0.06]);
  return { tip, direction: unit(minus(mix(center, at, 0.6), tip)), jaws: upward, grip: 0 };
};

const letGo = (goal: Goal): Goal => ({
  ...goal,
  tip: add(goal.tip, [0.13, 0.1, 0.02]),
  direction: unit([-0.8, -0.6, 0]),
  grip: grips.open,
});

export const createRoutine = (view: View, first: Tool) => {
  let hand: Hand = { ...storage(view), speed: [0, 0, 0] };
  let tool = first;
  let built = 0;
  let carried: Etching | undefined;
  let lastSpot: { readonly etching: Etching; readonly place: Vector } | undefined;

  const approach = (wanted: Goal, seconds: number, within = arrived, pace = 1): boolean => {
    const goal = safely(wanted, toolLength[tool]);
    hand = moveTowards(hand, goal, { seconds, pace, toolLength: toolLength[tool] });
    return distanceTo(hand, goal) < within;
  };

  const etch = (scene: Scene, etching: Etching, seconds: number): readonly Spot[] => {
    const { focus } = etching;
    const spot = lastSpot?.etching === etching ? lastSpot.place : centerOf(scene.view, etching);
    const goal = aim(scene.view, etching, focus ? scene.view.toWorld(focus()) : spot);
    const ready = approach(goal, seconds, focus ? inRange : arrived, focus ? calmly : 1);
    if (etching.isDone() || !(ready || lastSpot?.etching === etching)) {
      return [];
    }
    const spots = etching.etch(seconds / etchSeconds);
    const last = spots.at(-1);
    lastSpot = etching.isDone() || !last ? undefined : { etching, place: scene.view.toWorld(last) };
    return spots;
  };

  const write = (scene: Scene, etching: Etching, seconds: number): readonly Spot[] => {
    const { view: now } = scene;
    const next = etching.ahead?.(writing.lead / writeSeconds);
    built += seconds;
    if (!next || etching.isDone() || built < writing.ready) {
      approach(parkBeside(now, etching.box(), tool), seconds, arrived, calmly);
      return [];
    }
    const goal = writeAt(now.toWorld(next), tool);
    const isTouching = approach(goal, seconds, writing.touching, writing.pace);
    return isTouching ? etching.etch(seconds / writeSeconds) : [];
  };

  const place = (scene: Scene, etching: Etching, seconds: number) => {
    const { hurry } = scene;
    const goal = edgeOf(scene.view, etching);
    if (carried === etching) {
      if (approach(goal, seconds, arrived, hurry)) {
        etching.finish();
        carried = undefined;
      }
    } else if (etching.isDone()) {
      approach(letGo(goal), seconds, arrived, hurry);
    } else if (approach(storage(scene.view), seconds, arrived, hurry)) {
      carried = etching;
    }
  };

  const changeOver = (scene: Scene, seconds: number) => {
    if (approach(storage(scene.view), seconds)) {
      const longer = toolLength[scene.tool] - toolLength[tool];
      hand = { ...hand, tip: add(hand.tip, hand.direction, longer) };
      tool = scene.tool;
      carried = undefined;
    }
  };

  const hold = ({ view: now }: Scene, handle: Spot, seconds: number) => {
    const tip = now.toWorld(handle, -0.01);
    const near = distanceTo(hand, { ...hand, tip }) < closeToHandle.gripper;
    const grip = near ? grips.handle : grips.open;
    approach({ tip, direction: towardsVisitor, jaws: [1, 0, 0], grip }, seconds);
  };

  const guide = ({ view: now }: Scene, handle: Spot, seconds: number): readonly Spot[] => {
    const dot = now.toWorld(handle);
    const tip = add(dot, besideHandle);
    const goal = { tip, direction: unit(minus(dot, tip)), jaws: upward, grip: 0 };
    return approach(goal, seconds, closeToHandle.laser, calmly) ? [handle] : [];
  };

  const act = (scene: Scene, seconds: number): readonly Spot[] => {
    const { picked, handle } = scene;
    if (tool !== scene.tool || (carried && carried !== picked)) {
      changeOver(scene, seconds);
    } else if (handle && tool === 'gripper' && !carried) {
      hold(scene, handle, seconds);
    } else if (handle && tool === 'laser' && picked?.isDone()) {
      return guide(scene, handle, seconds);
    } else if (picked && tool === 'laser') {
      return etch(scene, picked, seconds);
    } else if (picked) {
      place(scene, picked, seconds);
    }
    return [];
  };

  return (scene: Scene, seconds: number): Moment => {
    const before = hand;
    const isWriting = scene.writing && tool === scene.tool && scene.picked;
    const etched = isWriting ? write(scene, scene.picked, seconds) : act(scene, seconds);
    const still = distanceTo(hand, before) < settled * Math.max(seconds, 0.001);
    const busy = carried ?? scene.handle ?? (tool !== scene.tool || !scene.picked?.isDone());
    return { hand, tool, carried, etched, resting: still && !busy };
  };
};

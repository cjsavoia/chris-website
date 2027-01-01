import { add, minus, mix, unit, type Vector } from '../../robot/matrix.ts';
import type { Target } from '../../robot/motion.ts';
import type { Spot, View } from './camera.ts';
import type { Etching } from './etching.ts';

const biteDepth = 6;
const besideHandle: Vector = [-0.13, 0.12, -0.05];
const upward: Vector = [0, 0, 1];
const towardsVisitor: Vector = [0, -1, 0];
const grips = { open: 0.12, sheet: 0.72, handle: 0.62 } as const;

export const centerOf = (view: View, etching: Etching): Vector => {
  const { left, top, width, height } = etching.box();
  return view.toWorld({ x: left + width / 2, y: top + height / 2 });
};

export const edgeOf = (view: View, etching: Etching): Target => {
  const { x, y } = etching.corner();
  return {
    tip: view.toWorld({ x: x - biteDepth, y }),
    direction: [-1, 0, 0],
    jaws: towardsVisitor,
    grip: grips.sheet,
  };
};

export const besideScreen = (view: View): Target => ({
  tip: view.toWorld({ x: view.width + view.pixelsPerMeter * 0.3, y: view.height * 0.7 }, 0.2),
  direction: unit([0.5, -0.8, -0.3]),
  jaws: upward,
  grip: grips.open,
});

export const lookingAt = (view: View, etching: Etching, at: Vector): Target => {
  const center = centerOf(view, etching);
  const tip = add(mix(center, at, 0.3), [0.21, 0.26, 0.06]);
  return { tip, direction: unit(minus(mix(center, at, 0.6), tip)), jaws: upward, grip: 0 };
};

export const standBack = (target: Target): Target => ({
  ...target,
  tip: add(target.tip, [0.09, 0, -0.04]),
});

export const letGo = (target: Target): Target => ({
  ...target,
  tip: add(target.tip, [0.13, 0.1, 0.02]),
  direction: unit([-0.8, -0.6, 0]),
  grip: grips.open,
});

export const onHandle = (view: View, handle: Spot, isNear: boolean): Target => ({
  tip: view.toWorld(handle, -0.01),
  direction: towardsVisitor,
  jaws: [1, 0, 0],
  grip: isNear ? grips.handle : grips.open,
});

export const pointingAtHandle = (view: View, handle: Spot): Target => {
  const dot = view.toWorld(handle);
  const tip = add(dot, besideHandle);
  return { tip, direction: unit(minus(dot, tip)), jaws: upward, grip: 0 };
};

import { add, axisOf, hypotenuseOf, minus, originOf, spin, type Vector } from './matrix.ts';
import { type Joints, type Model, ur10g1750 } from './model.ts';
import type { RobotState } from './robot.ts';
import type { Tool } from './tools.ts';

const inDegrees = (angle: number): number => (angle * 180) / Math.PI;
const turnBetween = (from: number, to: number): number =>
  Math.abs(Math.atan2(Math.sin(to - from), Math.cos(to - from)));
const fromStraight = (angle: number): number =>
  inDegrees(Math.asin(Math.min(1, Math.abs(Math.sin(angle)))));

export const createGauge = (robot: RobotState, { lengths }: Model = ur10g1750) => {
  let before: { readonly tool: Tool; readonly tip: Vector; readonly joints: Joints } | undefined;
  const joints = [0, 0, 0, 0, 0, 0];
  const peaks = { tip: 0, joints };
  const closest = { shoulder: 90, elbow: 90, wrist: 90 };

  const read = (tool: Tool, seconds: number): void => {
    const flange = robot.links().at(-1) ?? spin(0);
    const now = {
      tool,
      tip: add(originOf(flange), axisOf(flange), tool.length),
      joints: robot.joints(),
    };
    for (const [index, angle] of now.joints.entries()) {
      const turned = before ? turnBetween(before.joints[index] ?? angle, angle) : 0;
      joints[index] = Math.max(joints[index] ?? 0, inDegrees(turned) / seconds);
    }
    if (before?.tool === tool) {
      peaks.tip = Math.max(peaks.tip, hypotenuseOf(minus(now.tip, before.tip)) / seconds);
    }
    before = now;
    const [x, y] = add(originOf(flange), axisOf(flange), -lengths.wrist3);
    const aside = Math.asin(Math.min(1, lengths.wrist1 / Math.hypot(x, y)));
    const [, , elbow, , wrist2] = now.joints;
    closest.shoulder = Math.min(closest.shoulder, 90 - inDegrees(aside));
    closest.elbow = Math.min(closest.elbow, fromStraight(elbow));
    closest.wrist = Math.min(closest.wrist, fromStraight(wrist2));
  };

  return { read, peaks, closest };
};

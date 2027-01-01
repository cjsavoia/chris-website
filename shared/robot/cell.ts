import type { Vector } from '../../robot/matrix.ts';
import type { RobotState } from '../../robot/robot.ts';
import type { Spot } from './camera.ts';
import type { Etching } from './etching.ts';
import type { Scene } from './scene.ts';
import { type ToolName, tools } from './stand.ts';

export type Place = { readonly spot: Spot };
export type Cell = {
  readonly robot: RobotState;
  readonly scene: Scene;
  readonly age: number;
  readonly tap: Place | undefined;
  readonly scrollBar: Place | undefined;
  readonly carried: Etching | undefined;
  readonly etched: { readonly drawing: Etching; readonly upTo: Vector } | undefined;
  readonly drawn: readonly Spot[];
  readonly grip: number;
  readonly isLaserOn: boolean;
};
export type Outputs = { -readonly [Name in keyof Cell]: Cell[Name] };

export const toolInHand = ({ robot }: Cell): ToolName => {
  const inHand = robot.tool();
  if (inHand === tools.pen) {
    return 'pen';
  }
  return inHand === tools.laser ? 'laser' : 'gripper';
};

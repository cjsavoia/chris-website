import { ur10g1750 } from '../../robot/model.ts';
import { createRobot, type Robot } from '../../robot/robot.ts';
import { avoidSingularities, stayAboveFloor } from '../../robot/rules.ts';
import { gripper, laser, pen, type Tool } from '../../robot/tools.ts';
import type { View } from './camera.ts';
import { besideScreen } from './places.ts';

export type Choosable = 'gripper' | 'laser';
export type ToolName = Choosable | 'pen';

export const tools: Readonly<Record<ToolName, Tool>> = { gripper, laser, pen };

export const standRobot = (view: View, tool: ToolName): Robot =>
  createRobot({
    model: ur10g1750,
    tool: tools[tool],
    speed: 1,
    rules: [stayAboveFloor, avoidSingularities],
    start: besideScreen(view),
  });

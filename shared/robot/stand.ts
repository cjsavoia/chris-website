import { ur10g1750 } from '../../robot/model.ts';
import type { Target } from '../../robot/motion.ts';
import { createRobot, type Robot } from '../../robot/robot.ts';
import { avoidSingularities, stayAboveFloor } from '../../robot/rules.ts';
import { gripper, laser, pen, type Tool } from '../../robot/tools.ts';

export type Choosable = 'gripper' | 'laser';
export type ToolName = Choosable | 'pen';

export const tools: Readonly<Record<ToolName, Tool>> = { gripper, laser, pen };

export const standRobot = (tool: Choosable, start: Target): Robot =>
  createRobot({
    model: ur10g1750,
    tool: tools[tool],
    speed: 1,
    rules: [stayAboveFloor, avoidSingularities],
    start,
  });

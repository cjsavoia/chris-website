import { hypotenuseOf, minus } from '../../robot/matrix.ts';
import { type Cell, type Place, toolInHand } from './cell.ts';
import type { Etching } from './etching.ts';
import { onHandle, pointingAtHandle } from './places.ts';
import { toolFor } from './scene.ts';
import type { ToolName } from './stand.ts';

const secondsToAppear = 1.7;
const secondsToScrollBar = 0.45;

export const appearing = ({ scene, age }: Cell): true | undefined =>
  (scene.writing && age < secondsToAppear) || undefined;

export const wrongTool = (cell: Cell): ToolName | undefined => {
  const wanted = toolFor(cell.scene);
  return toolInHand(cell) === wanted ? undefined : wanted;
};

export const wrongDrawing = ({ carried, scene }: Cell): Etching | undefined =>
  carried === scene.picked ? undefined : carried;

export const tapped = ({ tap, carried }: Cell): Place | undefined => (carried ? undefined : tap);

const isInReach = ({ robot, scene: { view } }: Cell, { spot }: Place, isLaser: boolean) => {
  const { tip } = isLaser ? pointingAtHandle(view, spot) : onHandle(view, spot);
  const away = hypotenuseOf(minus(robot.hand().tip, tip));
  return away < robot.toolSpeed() * secondsToScrollBar;
};

export const scrolling = (cell: Cell): Place | undefined => {
  const { scrollBar, carried, scene } = cell;
  const isLaser = toolInHand(cell) === 'laser';
  const isFree = !carried && (!isLaser || scene.picked?.isDone());
  return scrollBar && isFree && isInReach(cell, scrollBar, isLaser) ? scrollBar : undefined;
};

const unfinished = ({ picked }: Cell['scene']): Etching | undefined =>
  picked?.isDone() ? undefined : picked;

export const nameToWrite = (cell: Cell): Etching | undefined =>
  toolInHand(cell) === 'pen' ? unfinished(cell.scene) : undefined;

export const nameToEtch = (cell: Cell): Etching | undefined =>
  cell.scene.writing && toolInHand(cell) === 'laser' ? unfinished(cell.scene) : undefined;

export const drawingToEtch = (cell: Cell): Etching | undefined =>
  toolInHand(cell) === 'laser' ? unfinished(cell.scene) : undefined;

export const drawingToBring = ({ carried, scene }: Cell): Etching | undefined =>
  carried ?? unfinished(scene);

export const allDrawn = ({ scene }: Cell): Etching | undefined =>
  scene.picked?.isDone() ? scene.picked : undefined;

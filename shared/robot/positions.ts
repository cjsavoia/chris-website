import type { Vector } from '../../robot/matrix.ts';
import type { Position } from '../../robot/motion.ts';
import { type Cell, type Place, toolInHand } from './cell.ts';
import type { Etching } from './etching.ts';
import {
  besideScreen,
  centerOf,
  edgeOf,
  hoveringOver,
  letGo,
  lookingAt,
  onHandle,
  pointingAtHandle,
  standBack,
} from './places.ts';
import { pointAt, restBy, writeAt } from './writing.ts';

const aheadOfPen = 0.006;

export const storage = (_: unknown, { scene }: Cell): Position => besideScreen(scene.view);

export const card = (drawing: Etching, { scene }: Cell): Position => edgeOf(scene.view, drawing);

export const tap = ({ spot }: Place, cell: Cell): Position =>
  pointAt(cell.scene.view, spot, toolInHand(cell));

export const scrollBar = ({ spot }: Place, cell: Cell): Position =>
  toolInHand(cell) === 'laser'
    ? pointingAtHandle(cell.scene.view, spot)
    : onHandle(cell.scene.view, spot);

const letterIn = (name: Etching, { scene }: Cell): Vector =>
  scene.view.toWorld(name.ahead?.(aheadOfPen) ?? name.corner());

export const nextLetter = (name: Etching, cell: Cell): Position => writeAt(letterIn(name, cell));

export const overNextLetter = (name: Etching, cell: Cell): Position =>
  hoveringOver(cell.scene.view, name, letterIn(name, cell));

export const nextLine = (drawing: Etching, { scene: { view }, etched }: Cell): Position => {
  const upTo = etched?.drawing === drawing ? etched.upTo : centerOf(view, drawing);
  return lookingAt(view, drawing, drawing.focus ? view.toWorld(drawing.focus()) : upTo);
};

export const restingPlace = (drawing: Etching, cell: Cell): Position => {
  const { view, writing } = cell.scene;
  const inHand = toolInHand(cell);
  if (writing) {
    return restBy(view, drawing.box(), inHand);
  }
  if (inHand !== 'laser') {
    return letGo(edgeOf(view, drawing));
  }
  const inFront = lookingAt(view, drawing, centerOf(view, drawing));
  return drawing.focus ? nextLine(drawing, cell) : standBack(inFront);
};

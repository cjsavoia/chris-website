import { type Cell, type Outputs, toolInHand } from './cell.ts';
import type { Etching } from './etching.ts';

const etchSeconds = { quickest: 2.4, slowest: 10 } as const;
const writing = { seconds: 6.5, share: 0.8 } as const;

export const gripper = (cell: Outputs, grip: number): void => {
  cell.grip = grip;
};
export const open = (_: unknown, cell: Cell): number => (toolInHand(cell) === 'pen' ? 0.74 : 0.12);
export const closed = (): number => 0.74;
export const closedOnDrawing = (): number => 0.72;
export const closedOnScrollBar = (): number => 0.62;

export const laser = (cell: Outputs, isOn: boolean): void => {
  cell.isLaserOn = isOn;
};
export const on = (): boolean => true;
export const off = (): boolean => false;

export const hand = (cell: Outputs, drawing: Etching | undefined): void => {
  cell.carried = drawing;
};
export const holding = (drawing: Etching): Etching => drawing;
export const empty = (): undefined => undefined;

export const page = (_: unknown, drawing: Etching): void => drawing.finish();
export const showing = (drawing: Etching): Etching => drawing;

export const lastTap = (cell: Outputs, tap: undefined): void => {
  cell.tap = tap;
};
export const answered = (): undefined => undefined;

export const write = (name: Etching, cell: Outputs, seconds: number): void => {
  const meters = (name.length?.() ?? 0) / cell.scene.view.pixelsPerMeter;
  const needed = Math.max(writing.seconds, meters / (cell.robot.toolSpeed() * writing.share));
  cell.drawn = name.etch(seconds / needed);
};

const secondsToEtch = (speed: number): number =>
  etchSeconds.slowest * (etchSeconds.quickest / etchSeconds.slowest) ** speed;

export const etch = (drawing: Etching, cell: Outputs, seconds: number): void => {
  const { view, speed } = cell.scene;
  cell.drawn = drawing.etch(seconds / secondsToEtch(speed));
  const last = cell.drawn.at(-1);
  cell.etched = drawing.isDone() || !last ? undefined : { drawing, upTo: view.toWorld(last) };
};

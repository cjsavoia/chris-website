import type { Etching } from './etching.ts';

type Edges = Pick<DOMRect, 'left' | 'top' | 'bottom' | 'height'>;
export type Room = {
  readonly height: number;
  readonly bottom: number;
  readonly pinned?: Pick<DOMRect, 'right' | 'bottom'> | undefined;
};

const clearOfBottom = 0.88;

export const roomOnScreen = (): Room => {
  const { scrollHeight } = document.documentElement;
  const isBetweenEnds = scrollY > 0 && scrollY + innerHeight < scrollHeight - 1;
  return {
    height: innerHeight,
    bottom: isBetweenEnds ? innerHeight * clearOfBottom : innerHeight,
    pinned: document.querySelector('.find')?.getBoundingClientRect(),
  };
};

const isWhole = ({ bottom: lowest, pinned }: Room, { left, top, bottom, height }: Edges) => {
  const highest = pinned && left < pinned.right ? Math.max(pinned.bottom, 0) : 0;
  if (height > lowest - highest) {
    const middle = top + height / 2;
    return middle > highest && middle < lowest;
  }
  return top >= highest && bottom <= lowest;
};

export const isOnScreen = (room: Room, { top, bottom, height }: Edges): boolean =>
  height > 0 && bottom > 0 && top < room.height;

export const canStart = (room: Room, { box }: Etching): boolean =>
  isOnScreen(room, box()) && isWhole(room, box());

export const canFinish = (room: Room, { box, isStarted, isDone }: Etching): boolean =>
  isStarted() && !isDone() && isOnScreen(room, box());

export const canDraw = (room: Room, drawing: Etching): boolean =>
  !drawing.isDone() && (canStart(room, drawing) || canFinish(room, drawing));

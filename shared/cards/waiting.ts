import type { Etching } from '../robot/etching.ts';

const clearOfBottom = 0.88;

export const isInView = ({ top, bottom }: DOMRect): boolean => bottom > 0 && top < innerHeight;

const isClear = ({ top, bottom }: DOMRect): boolean =>
  top + (bottom - top) / 2 > 0 && bottom < innerHeight * clearOfBottom;

export const waitingIn = (shown: readonly Etching[]): readonly Etching[] =>
  shown.filter(({ isDone, box }) => !isDone() && isClear(box()));

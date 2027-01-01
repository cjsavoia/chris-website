import type { Etching } from '../../shared/robot/etching.ts';

const clearOfBottom = 0.88;

const isClear = ({ top, bottom }: DOMRect): boolean =>
  top + (bottom - top) / 2 > 0 && bottom < innerHeight * clearOfBottom;

export const waitingIn = (shown: readonly Etching[]): readonly Etching[] =>
  shown.filter(({ isDone, box }) => !isDone() && isClear(box()));

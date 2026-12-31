import type { Etching } from './etching.ts';

const isInView = ({ top, bottom }: DOMRect): boolean => bottom > 0 && top < innerHeight;

export const waitingIn = (shown: readonly Etching[]): readonly Etching[] =>
  shown.filter(({ isDone, box }) => !isDone() && isInView(box()));

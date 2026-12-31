import type { Etching } from '../../shared/robot/etching.ts';
import { waitingIn } from './waiting.ts';

const hurry = { perDrawing: 0.35, most: 1.7 } as const;

export type Delivery = { readonly next: Etching | undefined; readonly hurry: number };

export const createDelivery = (
  shown: () => readonly Etching[],
  wanted: () => Etching | undefined,
): (() => Delivery) => {
  let carrying: Etching | undefined;

  return () => {
    const waiting = waitingIn(shown());
    if (!(carrying && waiting.includes(carrying))) {
      const first = wanted();
      carrying = first && waiting.includes(first) ? first : waiting[0];
    }
    return {
      next: carrying,
      hurry: Math.min(1 + waiting.length * hurry.perDrawing, hurry.most),
    };
  };
};

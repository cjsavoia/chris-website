import type { Etching } from '../../shared/robot/etching.ts';
import { waitingIn } from './waiting.ts';

const hurry = { perDrawing: 0.35, most: 1.7 } as const;

export type Delivery = { readonly next: Etching | undefined; readonly hurry: number };

export const createDelivery =
  (shown: () => readonly Etching[], pointedAt: () => Etching | undefined) => (): Delivery => {
    const waiting = waitingIn(shown());
    return {
      next: waiting.find((etching) => etching === pointedAt()) ?? waiting[0],
      hurry: Math.min(1 + waiting.length * hurry.perDrawing, hurry.most),
    };
  };

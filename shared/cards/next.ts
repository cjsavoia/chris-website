import type { Etching } from '../robot/etching.ts';
import type { Delivery } from './delivery.ts';
import { isInView } from './waiting.ts';

export const createNext = (
  deliver: () => Delivery,
  shown: () => readonly Etching[],
  picked: () => Etching | undefined,
): (() => Delivery) => {
  let before: Etching | undefined;
  let latest: Etching | undefined;

  return () => {
    const { next, hurry } = deliver();
    const now = picked();
    const isShown = latest && shown().includes(latest) && isInView(latest.box());
    const canStay = now === before && now?.isDone() && isShown;
    if (next || !canStay) {
      latest = next ?? now;
    }
    before = now;
    return { next: latest, hurry };
  };
};

import type { Etching } from '../../shared/robot/etching.ts';
import type { Delivery } from './delivery.ts';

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
    const canStay = now === before && now?.isDone() && latest && shown().includes(latest);
    if (next || !canStay) {
      latest = next ?? now;
    }
    before = now;
    return { next: latest, hurry };
  };
};

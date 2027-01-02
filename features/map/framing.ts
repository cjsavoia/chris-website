import type { Globe } from './globe/globe.ts';
import { type Area, isShown, type Place } from './listing.ts';

export const aimAt = (
  globe: Globe | undefined,
  areas: readonly Area[],
  picked: Place | undefined,
): void => {
  const shown = areas.flatMap(({ places }) => places.filter(isShown));
  globe?.show(
    shown.map(({ at }) => at),
    areas.length !== 1,
  );
  if (picked) {
    globe?.focus(picked.at);
  }
};

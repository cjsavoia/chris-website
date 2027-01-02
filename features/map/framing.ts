import type { Wanted } from '../../shared/find/finder.ts';
import type { Globe } from './globe/globe.ts';
import { type Area, isShown, type Listing, type Place } from './listing.ts';

export const namedIn = ({ areas }: Listing, { words }: Wanted): readonly Area[] => {
  const named = areas.filter(
    ({ item, heading }) => !item.hidden && words.every((word) => heading.includes(word)),
  );
  return named.length > 0 ? named : areas;
};

const townSize = 1500;
const regionSize = 20;

export const focusOn = (globe: Globe | undefined, { at, isTown, isLone }: Place): void => {
  if (!isLone) {
    globe?.focus(at, isTown ? townSize : undefined);
  }
};

export const aimAt = (
  globe: Globe | undefined,
  areas: readonly Area[],
  picked: Place | undefined,
): void => {
  const shown = areas.flatMap(({ places }) => places.filter(isShown));
  globe?.show(
    shown.map(({ at }) => at),
    areas.length !== 1,
    shown.some(({ isLone, isRegion }) => isLone && isRegion) ? regionSize : undefined,
  );
  if (picked) {
    focusOn(globe, picked);
  }
};

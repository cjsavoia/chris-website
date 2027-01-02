import type { Wanted } from '../../shared/find/finder.ts';
import type { Choice } from './choice.ts';
import type { Globe } from './globe/globe.ts';
import type { Place } from './listing.ts';
import { everywhere } from './visits.ts';

export const now: {
  wanted: Wanted;
  choice: Choice | undefined;
  picked: Place | undefined;
  pointed: Place | undefined;
  globe: Globe | undefined;
  from: string;
} = {
  wanted: { words: [], topic: undefined },
  choice: undefined,
  picked: undefined,
  pointed: undefined,
  globe: undefined,
  from: everywhere,
};

import { alaskaAndCanada } from './places/alaska-and-canada.ts';
import { asia } from './places/asia.ts';
import { caribbeanAndLatinAmerica } from './places/caribbean-and-latin-america.ts';
import { europe } from './places/europe.ts';
import { newEngland } from './places/new-england.ts';
import type { Region } from './places/place.ts';
import { unitedStates } from './places/united-states.ts';

export const regions: readonly Region[] = [
  newEngland,
  unitedStates,
  alaskaAndCanada,
  caribbeanAndLatinAmerica,
  europe,
  asia,
];

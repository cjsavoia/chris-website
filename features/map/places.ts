import { boston } from './places/boston.ts';
import { copenhagen } from './places/copenhagen.ts';
import { odense } from './places/odense.ts';
import { paris } from './places/paris.ts';
import type { City } from './places/place.ts';

export const cities: readonly City[] = [boston, copenhagen, odense, paris];

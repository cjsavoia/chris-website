import type { Values } from '../../settings/settings.ts';
import { createSwitches } from '../../settings/switches.ts';
import { must } from '../must.ts';
import { settings } from './settings.ts';

export type Choice = Values<typeof settings>;

export const { usual, chosen, whenChosen } = createSwitches(
  settings,
  must(document, '.switches', HTMLElement),
);

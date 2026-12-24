import { placesMap } from '../features/map/view.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Map · Chris Savoia',
  description: 'Places Chris Savoia has been, on a map, with ratings, notes and booking links.',
  main: placesMap,
  scripts: ['map'],
};

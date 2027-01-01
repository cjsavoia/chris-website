import { map } from '../features/map/view.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Map · Chris Savoia',
  description: 'A map of the places work and curiosity have taken Chris Savoia.',
  main: map,
  menu: { name: 'Map', place: 4 },
  robot: true,
  hasOwnHeading: true,
  scripts: ['map'],
};

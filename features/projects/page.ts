import type { Pages } from '../../shared/page.ts';
import { projects } from './view.ts';

export const pages: Pages = new Map([
  [
    '/projects',
    {
      title: 'Projects · Chris Savoia',
      description: 'Websites that Chris Savoia built for family and friends.',
      main: projects,
      menu: { name: 'Projects', place: 3 },
      robot: true,
      hasOwnHeading: true,
      scripts: ['cards'],
    },
  ],
]);

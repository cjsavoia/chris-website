import type { Pages } from '../../shared/page.ts';
import { bookmarks, exported } from './view.ts';

export const pages: Pages = new Map([
  [
    '/bookmarks',
    {
      title: 'Bookmarks · Chris Savoia',
      description: 'Links from Chris Savoia.',
      main: bookmarks,
      menu: { name: 'Bookmarks', place: 1 },
      robot: true,
      hasOwnHeading: true,
      scripts: ['cards'],
      file: exported,
    },
  ],
]);

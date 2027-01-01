import { bookmarks, exported } from '../features/links/view.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Bookmarks · Chris Savoia',
  description: 'Links from Chris Savoia.',
  main: bookmarks,
  menu: { name: 'Bookmarks', place: 1 },
  robot: true,
  hasOwnHeading: true,
  scripts: ['cards'],
  file: exported,
};

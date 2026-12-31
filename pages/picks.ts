import { picks } from '../features/links/view.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Link Picks · Chris Savoia',
  description: 'Links from Chris Savoia.',
  main: picks,
  menu: { name: 'Link Picks', place: 1 },
  robot: true,
  hasOwnHeading: true,
  scripts: ['links'],
};

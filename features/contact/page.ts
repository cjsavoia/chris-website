import type { Pages } from '../../shared/page.ts';
import { contact, savedCard } from './view.ts';

export const pages: Pages = new Map([
  [
    '/contact',
    {
      title: 'Contact · Chris Savoia',
      description: 'How to reach Chris Savoia.',
      main: contact,
      menu: { name: 'Contact', place: 5 },
      robot: true,
      scripts: ['robot'],
      file: savedCard,
    },
  ],
]);

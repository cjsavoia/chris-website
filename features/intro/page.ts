import type { Pages } from '../../shared/page.ts';
import { intro } from './view.ts';

export const pages: Pages = new Map([
  [
    '/',
    {
      title: 'Chris Savoia',
      description: 'Chris Savoia is a builder and traveler, always learning how things work.',
      main: intro,
      robot: true,
      scripts: ['robot'],
    },
  ],
]);

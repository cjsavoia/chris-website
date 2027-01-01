import { intro } from '../features/intro/view.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Chris Savoia',
  description: 'Chris Savoia is a builder and traveler, always learning how things work.',
  main: intro,
  robot: true,
  scripts: ['robot'],
};

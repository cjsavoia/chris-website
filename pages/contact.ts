import { contact, savedCard } from '../features/contact/view.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Contact · Chris Savoia',
  description: 'How to reach Chris Savoia.',
  main: contact,
  menu: { name: 'Contact', place: 5 },
  robot: true,
  scripts: ['robot'],
  file: savedCard,
};

import { contact } from '../features/contact/view.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Contact · Chris Savoia',
  description: 'How to reach Chris Savoia.',
  scripts: ['steel'],
  main: contact,
};

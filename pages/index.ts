import { links } from '../features/links/view.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Chris Savoia',
  description: 'Links from Chris Savoia.',
  main: links,
  scripts: ['links'],
};

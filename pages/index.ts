import { picks } from '../features/links/view.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Link Picks · Chris Savoia',
  description: 'Links from Chris Savoia.',
  main: picks,
  startScripts: ['links'],
  scripts: ['links'],
};

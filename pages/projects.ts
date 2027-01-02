import { projects } from '../features/projects/view.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Projects · Chris Savoia',
  description: 'Websites that Chris Savoia built for family and friends.',
  main: projects,
  menu: { name: 'Projects', place: 3 },
  robot: true,
  hasOwnHeading: true,
  scripts: ['cards'],
};

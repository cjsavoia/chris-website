import { experience } from '../features/experience/view.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Experience · Chris Savoia',
  description: 'Where Chris Savoia has worked and studied, and when.',
  main: experience,
  menu: { name: 'Experience', place: 2 },
  robot: true,
  scripts: ['experience'],
};

import { about } from '../features/about/view.ts';
import { intro } from '../features/intro/view.ts';
import { html } from '../shared/html.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Chris Savoia',
  description:
    'The personal site of Chris Savoia, a techie and space enthusiast into robotics, travel and food.',
  scripts: ['steel'],
  main: html`${intro}${about}`,
};

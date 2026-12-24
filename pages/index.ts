import { about } from '../features/about/view.ts';
import { intro } from '../features/intro/view.ts';
import { pan } from '../features/pan/view.ts';
import { html } from '../shared/html.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Chris Savoia',
  description: 'Chris Savoia is a builder and traveler, always learning how things work.',
  scripts: ['steel', 'pan'],
  main: html`${intro}${pan}${about}`,
};

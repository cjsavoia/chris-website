import { about } from '../features/about/view.ts';
import { intro } from '../features/intro/view.ts';
import { latestNotes } from '../features/notes/view.ts';
import { html } from '../shared/html.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Chris Savoia',
  description:
    'Robots. Space. Food. Chris Savoia is a builder, tinkerer and traveler, always learning how things work.',
  scripts: ['steel'],
  main: html`${intro}${about}${latestNotes}`,
};

import { about } from '../features/about/view.ts';
import { family } from '../features/family/view.ts';
import { intro } from '../features/intro/view.ts';
import { latestNotes } from '../features/notes/view.ts';
import { robots } from '../features/robots/view.ts';
import { tubeWelding } from '../features/tube-welding/view.ts';
import { html } from '../shared/html.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Chris Savoia',
  description:
    'Robots, lasers and the people behind the websites: the personal site of Chris Savoia.',
  scripts: ['steel', 'robots', 'tube-welding'],
  main: html`${intro}${robots}${tubeWelding}${about}${latestNotes}${family}`,
};

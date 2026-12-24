import { about } from '../features/about/view.ts';
import { experience } from '../features/experience/view.ts';
import { family } from '../features/family/view.ts';
import { intro } from '../features/intro/view.ts';
import { pan } from '../features/pan/view.ts';
import { robots } from '../features/robots/view.ts';
import { tubeWelding } from '../features/tube-welding/view.ts';
import { html } from '../shared/html.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Chris Savoia',
  description: 'Chris Savoia is a builder and traveler, always learning how things work.',
  scripts: ['steel', 'pan', 'robots', 'tube-welding'],
  main: html`${intro}${pan}${about}${experience}${robots}${tubeWelding}${family}`,
};

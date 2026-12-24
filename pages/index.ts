import { intro } from '../features/intro/view.ts';
import { latestNotes } from '../features/notes/view.ts';
import { projectList } from '../features/projects/view.ts';
import { space } from '../features/space/view.ts';
import { work } from '../features/work/view.ts';
import { html } from '../shared/html.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Chris Savoia, Global Head of UR+ Ecosystem',
  description:
    'Chris Savoia runs the UR+ ecosystem at Universal Robots, the collaborative robot company.',
  scripts: ['steel'],
  main: html`${intro}${work}${projectList}${latestNotes}${space}`,
};

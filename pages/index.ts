import { aiNotes } from '../features/ai-notes/view.ts';
import { intro } from '../features/intro/view.ts';
import { projectList } from '../features/projects/view.ts';
import { html } from '../shared/html.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Chris Savoia, robotics engineer',
  description: 'Chris Savoia is a robotics engineer at Universal Robots.',
  main: html`${intro}${projectList}${aiNotes}`,
};

import { html } from '../shared/html.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Chris Savoia',
  description: 'The personal website of Chris Savoia.',
  main: html`
      <h1>Hello World</h1>
      <p>Peace,</p>
      <p class="cursor">-Chris</p>
      <p><a href="/notes">Field notes</a></p>
    `,
};

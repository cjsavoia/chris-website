import { html } from '../shared/html.ts';
import type { Page } from '../shared/page.ts';
import { steelTitle } from '../shared/steel/view.ts';

export const page: Page = {
  title: 'Page not found · Chris Savoia',
  description: 'There is nothing at this address.',
  scripts: ['steel'],
  main: html`<section class="message">
  ${steelTitle('Not', 'found')}
  <p>There is nothing at this address.</p>
  <p><a href="/">Go to the homepage</a></p>
</section>`,
};

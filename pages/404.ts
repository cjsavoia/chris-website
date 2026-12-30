import { html } from '../shared/html.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Page not found · Chris Savoia',
  description: 'There is nothing at this address.',
  main: html`
      <div class="message">
        <h1>Page not found</h1>
        <p><a href="/">Go to the homepage</a></p>
      </div>
    `,
  unlisted: true,
};

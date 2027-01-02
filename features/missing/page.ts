import { html } from '../../shared/html.ts';
import type { Pages } from '../../shared/page.ts';

export const pages: Pages = new Map([
  [
    '/404',
    {
      title: 'Page not found · Chris Savoia',
      description: 'There is nothing at this address.',
      main: html`
      <h1>Page not found</h1>
      <p><a href="/">Go to the homepage</a></p>
    `,
      unlisted: true,
    },
  ],
]);

import { type Html, html } from '../../shared/html.ts';
import { card } from './card.ts';
import { email, profiles } from './details.ts';

export const savedCard = { path: '/downloads/chris-savoia.vcf', content: card } as const;

export const contact: Html = html`
      <h1>Contact</h1>
      <div class="contact">
        <div>
          <a class="email" href="mailto:${email}">${email}</a>
          <p>${profiles.map(
            ({ name, url }) => html`
            <a href="${url}" target="_blank" rel="noopener me" aria-describedby="new-tab">${name}</a>`,
          )}
          </p>
          <a class="action bar" href="${savedCard.path}" download="chris-savoia.vcf">Save contact card</a>
          <p id="new-tab" hidden>Opens in a new tab</p>
        </div>
        <div class="drawing"><img src="/images/envelope.svg" alt="" width="400" height="300"></div>
      </div>
    `;

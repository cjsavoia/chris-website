import { type Html, html } from '../../shared/html.ts';

const email = 'info@chrissavoia.com';
const profiles = [
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/cjsavoia/' },
  { name: 'GitHub', url: 'https://github.com/cjsavoia' },
];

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
          <p id="new-tab" hidden>Opens in a new tab</p>
        </div>
        <div class="drawing"><img src="/images/envelope.svg" alt="" width="400" height="300"></div>
      </div>
    `;

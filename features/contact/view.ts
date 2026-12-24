import { type Html, html } from '../../shared/html.ts';
import { github, linkedin } from '../../shared/links.ts';
import { steelTitle } from '../../shared/steel/view.ts';

const email = 'info@chrissavoia.com';

export const contact: Html = html`<section class="message">
  ${steelTitle('Say', 'hello')}
  <a class="contact-email" href="mailto:${email}">${email}</a>
  <p><a href="${linkedin}">LinkedIn</a> <a href="${github}">GitHub</a></p>
</section>`;

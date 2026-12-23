import { type Html, html } from '../../shared/html.ts';
import { github, linkedin } from '../../shared/links.ts';

export const intro: Html = html`<section class="intro">
  <h1>Chris Savoia</h1>
  <p class="intro-line">I'm a robotics engineer at Universal Robots.</p>
  <p class="intro-links"><a href="${linkedin}">LinkedIn</a> <a href="${github}">GitHub</a></p>
</section>`;

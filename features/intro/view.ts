import { type Html, html } from '../../shared/html.ts';
import { github, linkedin } from '../../shared/links.ts';
import { steelTitle } from '../../shared/steel/view.ts';

export const intro: Html = html`<section class="intro" data-theme="robots">
  ${steelTitle('Chris', 'Savoia')}
  <div class="intro-text">
    <p class="intro-line">I run the UR+ ecosystem at Universal Robots, the collaborative robot company.</p>
    <p>I want a future where people learn to work with robots, not like robots.</p>
    <p class="intro-links"><a href="${linkedin}">LinkedIn</a> <a href="${github}">GitHub</a></p>
  </div>
  <figure>
    <img src="/images/chris-savoia-1200.webp" srcset="/images/chris-savoia-600.webp 600w, /images/chris-savoia-1200.webp 1200w" sizes="(min-width: 48rem) 30vw, 90vw" width="1200" height="1288" alt="Chris Savoia, smiling, in a navy jacket and white shirt">
    <figcaption>Photo by Christine Semmler, Visual Folklore</figcaption>
  </figure>
</section>`;

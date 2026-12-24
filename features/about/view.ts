import { type Html, html } from '../../shared/html.ts';
import { github, linkedin } from '../../shared/links.ts';

export const about: Html = html`<section class="about" id="about" aria-labelledby="about-title">
  <figure>
    <img src="/images/chris-savoia-1200.webp" srcset="/images/chris-savoia-600.webp 600w, /images/chris-savoia-1200.webp 1200w" sizes="(min-width: 56rem) 38vw, 100vw" width="1200" height="1288" loading="lazy" alt="Chris Savoia, smiling, in a navy jacket and white shirt">
    <figcaption class="caption">Photo by Christine Semmler, Visual Folklore</figcaption>
  </figure>
  <div class="about-words">
    <h2 id="about-title">Builder, traveler, and always learning how things work</h2>
    <p class="about-links"><a href="${linkedin}">LinkedIn</a> <a href="${github}">GitHub</a> <a href="/contact">Contact</a></p>
  </div>
</section>`;

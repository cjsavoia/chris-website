import { type Html, html } from '../../shared/html.ts';
import { github, linkedin } from '../../shared/links.ts';

const podcast =
  'https://podcasts.apple.com/us/podcast/reautomated-a-podcast-by-universal-robots/id1689103395';

export const about: Html = html`<section class="about" id="about" aria-labelledby="about-title">
  <figure>
    <img src="/images/chris-savoia-1200.webp" srcset="/images/chris-savoia-600.webp 600w, /images/chris-savoia-1200.webp 1200w" sizes="(min-width: 56rem) 38vw, 100vw" width="1200" height="1288" loading="lazy" alt="Chris Savoia, smiling, in a navy jacket and white shirt">
    <figcaption class="caption">Photo by Christine Semmler, Visual Folklore</figcaption>
  </figure>
  <div class="about-words">
    <h2 id="about-title">Hi, I'm Chris</h2>
    <p class="about-lead">I want a future where people learn to work with robots, not like robots.</p>
    <dl>
      <div>
        <dt>Global Head of UR+ Ecosystem</dt>
        <dd>At Universal Robots since 2018</dd>
      </div>
      <div>
        <dt>Host, <a href="${podcast}">ReAutomated podcast</a></dt>
        <dd>Since 2023</dd>
      </div>
      <div>
        <dt>Lead System Engineer</dt>
        <dd>LNA Laser Technology, 2014 to 2018</dd>
      </div>
      <div>
        <dt>Editorial assistant on the sidelines</dt>
        <dd>Associated Press, 2007 to 2019</dd>
      </div>
      <div>
        <dt>Biomedical engineering</dt>
        <dd>Worcester Polytechnic Institute, 2014</dd>
      </div>
    </dl>
    <p class="about-links"><a href="${linkedin}">LinkedIn</a> <a href="${github}">GitHub</a> <a href="/contact">Contact</a></p>
  </div>
</section>`;

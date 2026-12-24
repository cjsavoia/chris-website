import { type Html, html } from '../../shared/html.ts';

const podcast =
  'https://podcasts.apple.com/us/podcast/reautomated-a-podcast-by-universal-robots/id1689103395';

export const experience: Html = html`<section class="experience" id="experience" aria-labelledby="experience-title">
  <div class="experience-opening">
    <h2 id="experience-title">Work</h2>
    <p>I want a future where people learn to work with robots, not like robots.</p>
  </div>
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
</section>`;

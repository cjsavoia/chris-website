import { type Html, html } from '../../shared/html.ts';

const podcast =
  'https://podcasts.apple.com/us/podcast/reautomated-a-podcast-by-universal-robots/id1689103395';

export const work: Html = html`<section class="work" id="work" data-theme="robots" aria-labelledby="work-title">
  <h2 id="work-title">Work</h2>
  <ol>
    <li>
      <p class="work-years">Since 2025</p>
      <h3>Global Head of UR+ Ecosystem, Universal Robots</h3>
      <p>UR+ is essentially an app store for robots. I've launched more than 200 products on it.</p>
    </li>
    <li>
      <p class="work-years">Since 2023</p>
      <h3>Host of the <a href="${podcast}">ReAutomated podcast</a></h3>
      <p>I talk with the people working on where automation goes next.</p>
    </li>
    <li>
      <p class="work-years">Since 2019</p>
      <h3>Robot safety standards</h3>
      <p>I'm a member of the R15.06 and R15.08 committees, which shape the safety guidelines for industrial robots.</p>
    </li>
    <li>
      <p class="work-years">2014 to 2018</p>
      <h3>Lead System Engineer, LNA Laser Technology</h3>
      <p>I built laser welding, marking and cutting systems with industrial robots.</p>
    </li>
    <li>
      <p class="work-years">2013</p>
      <h3><a href="https://vimeo.com/108607393">EuroTrip, a thesis film</a></h3>
      <p>I spent two months in Slovenia writing my engineering thesis, and took a camera to a different European city each week.</p>
    </li>
  </ol>
</section>`;

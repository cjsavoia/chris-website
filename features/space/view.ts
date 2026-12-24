import { type Html, html } from '../../shared/html.ts';

export const space: Html = html`<section class="space" id="space" data-theme="space" aria-labelledby="space-title">
  <div>
    <h2 id="space-title">I love space.</h2>
    <p>Especially Starship.</p>
  </div>
  <figure>
    <img src="/images/starship-2400.webp" srcset="/images/starship-1000.webp 1000w, /images/starship-2400.webp 2400w" sizes="100vw" width="2400" height="1350" loading="lazy" alt="Starship stacked on its booster beside the launch tower, with low fog over the coast">
    <figcaption>Photo by <a href="https://www.flickr.com/photos/spacex/">SpaceX</a>, <a href="https://creativecommons.org/licenses/by-nc/2.0/">CC BY-NC 2.0</a></figcaption>
  </figure>
</section>`;

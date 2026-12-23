import { type Html, html } from '../../shared/html.ts';
import { projects } from './projects.ts';

export const projectList: Html = html`<section class="projects" aria-labelledby="projects">
  <h2 id="projects">Websites I've built</h2>
  <ul>${projects.map(
    ({ name, about, link, image }) => html`
    <li>
      <a href="${link}">
        <img src="/images/${image}-1600.webp" srcset="/images/${image}-800.webp 800w, /images/${image}-1600.webp 1600w" sizes="(min-width: 48rem) 45vw, 90vw" width="1600" height="1000" loading="lazy" alt="">
        <h3>${name}</h3>
      </a>
      <p>${about}</p>
    </li>`,
  )}
  </ul>
</section>`;

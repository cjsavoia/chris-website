import { database } from '../../shared/database/database.ts';
import { type Html, html } from '../../shared/html.ts';
import { link, topics } from './tables.ts';

const links = await database.select().from(link).orderBy(link.place);

const choice = (name: string, options: readonly string[]): Html => html`
        <fieldset>
          <legend>${name}</legend>${options.map(
            (option, index) => html`
          <label><input type="radio" name="${name.toLowerCase()}" value="${option.toLowerCase()}"${index === 0 ? { markup: ' checked' } : ''}>${option}</label>`,
          )}
        </fieldset>`;

const siteName = (url: string): string => new URL(url).hostname.replace(/^www\./, '');

export const picks: Html = html`
      <div class="arm" hidden>
        <canvas aria-hidden="true"></canvas>
        <svg class="beam" aria-hidden="true" hidden><path/><g><circle r="9"/><circle r="4"/><circle r="1.6"/></g></svg>
      </div>
      <header class="top">
        <h1>Picks</h1>
        <search class="find" hidden>
          <input type="search" aria-label="Search" placeholder="Search" autocomplete="off">
          <p>${['All', ...topics].map(
            (topic) => html`
            <button type="button" data-topic="${topic}" aria-pressed="${String(topic === 'All')}">${topic}</button>`,
          )}
          </p>
        </search>
      </header>
      <ol class="picks">${links.map(
        ({ title, url, summary, topic, drawing }) => html`
        <li data-topic="${topic}">
          <div>
            <a href="${url}">${title}</a>
            <p>${summary}</p>
            <small>${siteName(url)}</small>
          </div>
          <button type="button" class="drawing" aria-label="Draw ${title} again" disabled><img src="/images/${drawing}.svg" alt="" width="400" height="300"></button>
        </li>`,
      )}
      </ol>
      <p class="nothing" role="status" hidden>Nothing matches.</p>
      <div class="switches" hidden>
        <button type="button" aria-label="Tool and view" aria-expanded="false" aria-controls="choices"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 6h9m5 0h2M2 14h2m5 0h9"/><circle cx="13.5" cy="6" r="2.25"/><circle cx="6.5" cy="14" r="2.25"/></svg></button>
        <div id="choices">${choice('Tool', ['Gripper', 'Laser'])}${choice('View', ['Scan', 'Drawing'])}
        </div>
      </div>
      <div class="handle" aria-hidden="true" hidden></div>
      <footer class="foot">
        <small>Robot © Universal Robots A/S. <a href="/legal">Legal</a></small>
      </footer>
    `;

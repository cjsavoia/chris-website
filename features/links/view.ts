import { desc } from 'drizzle-orm';
import { database } from '../../shared/database/database.ts';
import { type Html, html } from '../../shared/html.ts';
import { link, topics } from './tables.ts';

const newestFirst = await database.select().from(link).orderBy(desc(link.added));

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
          <button type="button" data-switch="order">Sort A–Z</button>
        </search>
      </header>
      <ol class="picks">${newestFirst.map(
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
      <div class="switches" hidden>${choice('Tool', ['Gripper', 'Laser'])}${choice('View', ['Drawing', 'Scan'])}
      </div>
      <div class="handle" aria-hidden="true" hidden></div>
      <footer class="foot">
        <small>Robot © Universal Robots A/S. <a href="/legal">Legal</a></small>
      </footer>
    `;

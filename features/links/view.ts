import { desc } from 'drizzle-orm';
import { database } from '../../shared/database/database.ts';
import { type Html, html } from '../../shared/html.ts';
import { link, topics } from './tables.ts';

const newestFirst = await database.select().from(link).orderBy(desc(link.added));

const siteName = (url: string): string => new URL(url).hostname.replace(/^www\./, '');

export const picks: Html = html`
      <div class="arm" hidden>
        <canvas aria-hidden="true"></canvas>
        <canvas aria-hidden="true"></canvas>
      </div>
      <header class="top">
        <h1>Picks</h1>
        <p class="switches" hidden>
          <button type="button" data-switch="tool">Laser</button>
          <button type="button" data-switch="style">Drawing</button>
        </p>
        <search class="find" hidden>
          <input type="search" aria-label="Search" placeholder="Search" autocomplete="off">
          <p>${['All', ...topics].map(
            (topic) => html`
            <button type="button" data-topic="${topic}" aria-pressed="${String(topic === 'All')}">${topic}</button>`,
          )}
          </p>
          <button type="button" data-switch="order">A–Z</button>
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
          <span class="drawing"><img src="/images/${drawing}.svg" alt="" width="400" height="300"></span>
        </li>`,
      )}
      </ol>
      <p class="nothing" role="status" hidden>Nothing matches.</p>
      <div class="handle" aria-hidden="true" hidden></div>
      <footer class="foot">
        <small>Robot © Universal Robots A/S. <a href="/legal">Legal</a></small>
      </footer>
    `;

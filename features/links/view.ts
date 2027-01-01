import { database } from '../../shared/database/database.ts';
import { type Html, html } from '../../shared/html.ts';
import { opener, switchesWith } from '../../shared/settings/view.ts';
import { bookmarksFile } from './export.ts';
import { link, topics } from './tables.ts';

const links = await database.select().from(link).orderBy(link.place);

export const exported = {
  path: '/downloads/chris-savoia-bookmarks.html',
  content: bookmarksFile(links).markup,
} as const;

const exporter: Html = html`
            <a class="action bar" href="${exported.path.replace('.html', '')}" download="chris-savoia-bookmarks.html">Export bookmarks</a>`;

const siteName = (url: string): string => new URL(url).hostname.replace(/^www\./, '');

export const bookmarks: Html = html`
      <header class="top">
        <h1>Bookmarks <small>by <a href="/">Chris Savoia</a></small></h1>
        <p>Links from old and new corners of the internet that are worth your time.</p>
        <search class="find" hidden>
          <div class="words">
            <input class="bar" type="search" aria-label="Search" placeholder="Search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
            <button type="button" aria-label="Clear search" hidden><svg viewBox="0 0 14 14" aria-hidden="true"><path d="m2 2 10 10M12 2 2 12"/></svg></button>
            ${opener}
          </div>
          <div class="settings" id="settings">
          <div class="topics bar" role="group" aria-label="Topics">
            <p>${['All', ...topics].map(
              (topic) => html`
              <button type="button" class="pill" data-topic="${topic}" aria-pressed="${String(topic === 'All')}">${topic}</button>`,
            )}
            </p>
            <button type="button" class="before" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 8 14"><path d="M7 1 1 7l6 6"/></svg></button>
            <button type="button" class="after" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 8 14"><path d="m1 1 6 6-6 6"/></svg></button>
          </div>${switchesWith(exporter)}
          </div>
        </search>
      </header>
      <ol class="bookmarks" data-layouts>${links.map(
        ({ title, url, summary, topic, drawing }) => html`
        <li data-topic="${topic}">
          <div>
            <a href="${url}" target="_blank" rel="noopener" aria-describedby="new-tab">${title}</a>
            <p>${summary}</p>
            <small><button type="button" class="topic" aria-label="Show ${topic} only" disabled>${topic}</button><span class="site"><span> · </span>${siteName(url)}</span></small>
          </div>
          <button type="button" class="drawing" aria-label="Draw ${title} again" disabled><img src="/images/${drawing}.svg" alt="" width="400" height="300"></button>
        </li>`,
      )}
      </ol>
      <p id="new-tab" hidden>Opens in a new tab</p>
      <p class="found" role="status"></p>
      <p class="export">${exporter}</p>
      <div class="handle" aria-hidden="true" hidden></div>
    `;

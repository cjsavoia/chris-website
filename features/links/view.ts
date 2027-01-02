import { database } from '../../shared/database/database.ts';
import { heading } from '../../shared/find/heading.ts';
import { finder } from '../../shared/find/view.ts';
import { type Html, html } from '../../shared/html.ts';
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
      <header class="top">${heading('Bookmarks', 'Links from old and new corners of the internet that are worth your time.')}${finder('Topics', topics, exporter)}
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

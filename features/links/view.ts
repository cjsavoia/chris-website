import { cardsPage } from '../../shared/cards/view.ts';
import { database } from '../../shared/database/database.ts';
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

export const bookmarks: Html = cardsPage({
  name: 'Bookmarks',
  subtitle: 'Links from old and new corners of the internet that are worth your time.',
  noun: 'link',
  cards: links,
  topics: { label: 'Topics', names: topics },
  exporter,
});

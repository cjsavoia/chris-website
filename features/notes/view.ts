import { marked } from 'marked';
import { type Html, html } from '../../shared/html.ts';
import { type Entry, entries, usedTopics } from './entries.ts';
import { pictures } from './pictures.ts';
import { type Related, relatedTo } from './related.ts';

type Link = NonNullable<Entry['link']>;

const shownOnHomepage = 4;
const shortDate = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'America/New_York',
});

const siteName = (url: string): string => new URL(url).hostname.replace(/^www\./, '');

const dateOf = ({ added }: Entry): Html =>
  html`<time datetime="${added.toISOString()}">${shortDate.format(added)}</time>`;

const markdown = (text: string): Html => ({ markup: marked.parse(text, { async: false }) });

const picture = (id: string, url: string): Html | '' => {
  const found = pictures.get(id);
  return found
    ? html`<a class="notes-picture" href="${url}" tabindex="-1" aria-hidden="true"><img src="${found.address}" width="${String(found.width)}" height="${String(found.height)}" loading="lazy" alt=""></a>`
    : '';
};

const thoughtBody = (words: string): Html =>
  html`<div class="notes-thought">${markdown(words)}</div>`;

const noteLine = (words: string | null): Html | '' =>
  words ? html`<p class="notes-note">${words}</p>` : '';

const originalReader = (url: string, original: string): Html => html`
      <details>
        <summary>Read the original here</summary>
        <blockquote cite="${url}">${markdown(original)}</blockquote>
      </details>`;

const quote = ({ url, excerpt }: Link): Html | '' =>
  excerpt
    ? html`<blockquote class="notes-excerpt" cite="${url}"><p>${excerpt}</p></blockquote>`
    : '';

const relatedLine = (related: readonly Related[]): Html | '' =>
  related.length > 0
    ? html`<p class="notes-related caption">Related: ${related.map(({ id, title }) => html`<a href="#${id}">${title}</a> `)}</p>`
    : '';

const metaLine = (entry: Entry): Html =>
  html`<p class="notes-meta caption"><span class="notes-topic">${entry.topicName}</span> <a href="#${entry.id}">${dateOf(entry)}</a></p>`;

const linkItem = (entry: Entry, link: Link): Html => {
  const { url, title, author, original } = link;
  const shown = picture(entry.id, url);
  return html`${shown || quote(link)}
      <div class="notes-body">${metaLine(entry)}
        <h2><a href="${url}">${title}</a></h2>
        <p class="notes-source caption">${author}, ${siteName(url)}</p>${noteLine(entry.words)}${shown && quote(link)}${
          original ? originalReader(url, original) : ''
        }${relatedLine(relatedTo(entry.id))}
      </div>`;
};

const thoughtItem = (entry: Entry): Html =>
  html`<div class="notes-body">${metaLine(entry)}${thoughtBody(entry.words ?? '')}${relatedLine(relatedTo(entry.id))}</div>`;

const noteItem = (entry: Entry): Html => html`
    <li id="${entry.id}" data-topic="${entry.topic}">${entry.link ? linkItem(entry, entry.link) : thoughtItem(entry)}</li>`;

const choice = (value: string, name: string): Html =>
  html`<label><input type="radio" name="topic" value="${value}"${value ? '' : html` checked`}>${name}</label>`;

export const notes: Html = html`<div class="notes">
  <header class="notes-opening">
    <h1>Field notes</h1>
    <p>Short thoughts, links and excerpts.</p>
    <fieldset class="notes-filter" hidden>
      <legend class="caption">Topic</legend>
      ${choice('', 'All')}${usedTopics.map(({ id, name }) => choice(id, name))}
    </fieldset>
  </header>
  <ol class="notes-list">${entries.map(noteItem)}
  </ol>
</div>`;

const latestItem = (entry: Entry): Html => {
  const { id, link, words } = entry;
  const body = link
    ? html`${picture(id, link.url)}<h3><a href="${link.url}">${link.title}</a></h3><p class="notes-source caption">${link.author}</p>${noteLine(words)}`
    : thoughtBody(words ?? '');
  return html`
    <li>${body}</li>`;
};

export const latestNotes: Html = html`<section class="latest-notes night" id="notes" aria-labelledby="notes-title">
  <div>
    <h2 id="notes-title">Field notes</h2>
    <p>Short thoughts, links and excerpts.</p>
    <p><a href="/notes">See all the notes</a></p>
  </div>
  <ol>${entries.slice(0, shownOnHomepage).map(latestItem)}
  </ol>
</section>`;

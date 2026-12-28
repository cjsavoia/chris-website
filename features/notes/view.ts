import { marked } from 'marked';
import { type Html, html } from '../../shared/html.ts';
import { type Entry, entries, usedTopics } from './entries.ts';
import { pictures } from './pictures.ts';
import { type Related, relatedTo } from './related.ts';

type Link = NonNullable<Entry['link']>;

const siteName = (url: string): string => new URL(url).hostname.replace(/^www\./, '');

const markdown = (text: string): Html => ({ markup: marked.parse(text, { async: false }) });

const picture = (id: string, url: string): Html | '' => {
  const found = pictures.get(id);
  return found
    ? html`<a class="notes-picture" href="${url}" tabindex="-1" aria-hidden="true"><img src="${found.address}" width="${String(found.width)}" height="${String(found.height)}" loading="lazy" alt=""></a>`
    : '';
};

const thoughtBody = (words: string): Html => html`<div class="notes-note">${markdown(words)}</div>`;

const noteLine = (words: string | null): Html | '' =>
  words ? html`<p class="notes-note">${words}</p>` : '';

const quote = ({ url, author, excerpt }: Link): Html | '' =>
  excerpt
    ? html`<blockquote class="notes-excerpt" cite="${url}"><p>${excerpt}</p><cite>${author}</cite></blockquote>`
    : '';

const originalReader = ({ url, author, original }: Link): Html | '' =>
  original
    ? html`
      <details>
        <summary>Read the original here</summary>
        <blockquote cite="${url}">${markdown(original)}<cite>${author}</cite></blockquote>
      </details>`
    : '';

const relatedLine = (related: readonly Related[]): Html | '' =>
  related.length > 0
    ? html`<p class="notes-related">Related: ${related.map(({ id, title }) => html`<a href="#${id}">${title}</a> `)}</p>`
    : '';

const linkItem = ({ id, words }: Entry, link: Link): Html => html`
      <h2>${link.title}</h2>
      <p><a class="notes-link" href="${link.url}">${siteName(link.url)}</a></p>${noteLine(words)}${quote(link)}${originalReader(link)}${picture(id, link.url)}`;

const searchText = ({ link, words, topicName }: Entry): string =>
  [link?.title, link?.author, link?.url, words, link?.summary, link?.excerpt, topicName]
    .join(' ')
    .toLowerCase();

const noteItem = (entry: Entry): Html => html`
    <li id="${entry.id}" data-topic="${entry.topic}" data-text="${searchText(entry)}">${
      entry.link ? linkItem(entry, entry.link) : thoughtBody(entry.words ?? '')
    }${relatedLine(relatedTo(entry.id))}</li>`;

const choice = (value: string, name: string): Html =>
  html`<label><input type="radio" name="topic" value="${value}"${value ? '' : html` checked`}>${name}</label>`;

export const notes: Html = html`
  <header>
    <p><a href="/">Chris Savoia</a></p>
    <h1>Field notes</h1>
    <p>Short thoughts, links and excerpts.</p>
    <search class="notes-finder" hidden>
      <label>Search <input type="search" name="words" autocomplete="off"></label>
      <fieldset>
        <legend>Topic</legend>
        ${choice('', 'All')}${usedTopics.map(({ id, name }) => choice(id, name))}
      </fieldset>
      <p role="status"></p>
    </search>
  </header>
  <ol class="notes-list">${entries.map(noteItem)}
  </ol>`;

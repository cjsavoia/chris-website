import { type Html, html } from '../../shared/html.ts';
import { type Entry, entries, type Find, type Thought } from './entries.ts';
import { pictures } from './pictures.ts';
import { topics } from './topics.ts';

const shownOnHomepage = 4;
const shortDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

const siteName = (link: string): string => new URL(link).hostname.replace(/^www\./, '');

const dateOf = ({ added }: Entry): Html =>
  html`<time datetime="${added}">${shortDate.format(new Date(added))}</time>`;

const picture = (id: string, link: string): Html | '' => {
  const found = pictures.get(id);
  return found
    ? html`<a class="notes-picture" href="${link}" tabindex="-1" aria-hidden="true"><img src="${found.address}" width="${String(found.width)}" height="${String(found.height)}" loading="lazy" alt=""></a>`
    : '';
};

const thoughtBody = ({ thought }: Thought): Html =>
  html`<div class="notes-thought">${thought}</div>`;

const noteLine = (note?: string): Html | '' =>
  note ? html`<p class="notes-note">${note}</p>` : '';

const originalReader = (link: string, original: Html): Html => html`
      <details>
        <summary>Read the original here</summary>
        <blockquote cite="${link}">${original}</blockquote>
      </details>`;

const quote = ({ link, excerpt }: Find): Html | '' =>
  excerpt
    ? html`<blockquote class="notes-excerpt" cite="${link}"><p>${excerpt}</p></blockquote>`
    : '';

const findItem = (entry: Find, meta: Html): Html => {
  const { id, title, author, link, note, original } = entry;
  const shown = picture(id, link);
  return html`${shown || quote(entry)}
      <div class="notes-body">${meta}
        <h2><a href="${link}">${title}</a></h2>
        <p class="notes-source caption">${author}, ${siteName(link)}</p>${noteLine(note)}${shown && quote(entry)}${
          original ? originalReader(link, original) : ''
        }
      </div>`;
};

const noteItem = (entry: Entry): Html => {
  const { id, topic } = entry;
  const meta = html`<p class="notes-meta caption"><span class="notes-topic">${topics[topic]}</span> <a href="#${id}">${dateOf(entry)}</a></p>`;
  return html`
    <li id="${id}" data-topic="${topic}">${
      'thought' in entry
        ? html`<div class="notes-body">${meta}${thoughtBody(entry)}</div>`
        : findItem(entry, meta)
    }</li>`;
};

const choice = (value: string, name: string): Html =>
  html`<label><input type="radio" name="topic" value="${value}"${value ? '' : html` checked`}>${name}</label>`;

const usedTopics = Object.entries(topics).filter(([topic]) =>
  entries.some((entry) => entry.topic === topic),
);

export const notes: Html = html`<div class="notes">
  <header class="notes-opening">
    <h1>Field notes</h1>
    <p>Short thoughts, links and excerpts.</p>
    <fieldset class="notes-filter" hidden>
      <legend class="caption">Topic</legend>
      ${choice('', 'All')}${usedTopics.map(([topic, name]) => choice(topic, name))}
    </fieldset>
  </header>
  <ol class="notes-list">${entries.map(noteItem)}
  </ol>
</div>`;

const latestItem = (entry: Entry): Html => {
  const body =
    'thought' in entry
      ? thoughtBody(entry)
      : html`${picture(entry.id, entry.link)}<h3><a href="${entry.link}">${entry.title}</a></h3><p class="notes-source caption">${entry.author}</p>${noteLine(entry.note)}`;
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

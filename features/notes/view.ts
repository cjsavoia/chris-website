import { type Html, html } from '../../shared/html.ts';
import { type Entry, entries, type Find, type Thought } from './entries.ts';
import { topics } from './topics.ts';

const shownOnHomepage = 4;
const shortDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

const siteName = (link: string): string => new URL(link).hostname.replace(/^www\./, '');

const dateOf = ({ added }: Entry): Html =>
  html`<time datetime="${added}">${shortDate.format(new Date(added))}</time>`;

const thoughtBody = ({ thought }: Thought): Html =>
  html`<div class="notes-thought">${thought}</div>`;

const noteLine = (note?: string): Html | '' =>
  note ? html`<p class="notes-note">${note}</p>` : '';

const originalReader = (link: string, original: Html): Html => html`
      <details>
        <summary>Read the original here</summary>
        <blockquote cite="${link}">${original}</blockquote>
      </details>`;

const findBody = ({ title, author, link, note, excerpt, original }: Find): Html => html`
      <h2><a href="${link}">${title}</a></h2>
      <p class="notes-source caption">${author}, ${siteName(link)}</p>${noteLine(note)}${
        excerpt
          ? html`<blockquote class="notes-excerpt" cite="${link}"><p>${excerpt}</p></blockquote>`
          : ''
      }${original ? originalReader(link, original) : ''}`;

const noteItem = (entry: Entry): Html => {
  return html`
    <li id="${entry.id}" data-topic="${entry.topic}">
      <p class="notes-meta caption"><span class="notes-topic">${topics[entry.topic]}</span> <a href="#${entry.id}">${dateOf(entry)}</a></p>
      <div class="notes-body">${'thought' in entry ? thoughtBody(entry) : findBody(entry)}</div>
    </li>`;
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
      : html`<h3><a href="${entry.link}">${entry.title}</a></h3><p class="notes-source caption">${entry.author}</p>${noteLine(entry.note)}`;
  return html`
    <li><p class="notes-topic caption">${topics[entry.topic]}</p>${body}</li>`;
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

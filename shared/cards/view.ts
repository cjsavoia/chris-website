import { heading } from '../find/heading.ts';
import { finder, type Topics } from '../find/view.ts';
import { type Html, html } from '../html.ts';

type Card = {
  readonly title: string;
  readonly url: string;
  readonly summary: string;
  readonly drawing: string;
  readonly topic?: string;
};
type Cards = {
  readonly name: string;
  readonly subtitle: string;
  readonly noun: string;
  readonly cards: readonly Card[];
  readonly topics?: Topics;
  readonly exporter?: Html;
};

const siteName = (url: string): string => new URL(url).hostname.replace(/^www\./, '');

const topicButton = (topic: string): Html =>
  html`<button type="button" class="topic" aria-label="Show ${topic} only" disabled>${topic}</button>`;

const card = ({ title, url, summary, topic, drawing }: Card): Html => html`
        <li${topic ? html` data-topic="${topic}"` : ''}>
          <div>
            <a href="${url}" target="_blank" rel="noopener" aria-describedby="new-tab">${title}</a>
            <p>${summary}</p>
            <small>${topic ? topicButton(topic) : ''}<span class="site">${topic ? html`<span> · </span>` : ''}${siteName(url)}</span></small>
          </div>
          <button type="button" class="drawing" aria-label="Draw ${title} again" disabled><img src="/images/${drawing}.svg" alt="" width="400" height="300"></button>
        </li>`;

export const cardsPage = ({ name, subtitle, noun, cards, topics, exporter }: Cards): Html => html`
      <header class="top">${heading(name, subtitle)}${finder({ topics, last: exporter })}
      </header>
      <ol class="cards" data-layouts>${cards.map(card)}
      </ol>
      <p id="new-tab" hidden>Opens in a new tab</p>
      <p class="found" role="status" data-noun="${noun}"></p>${
        exporter
          ? html`
      <p class="export">${exporter}</p>`
          : ''
      }
      <div class="handle" aria-hidden="true" hidden></div>
    `;

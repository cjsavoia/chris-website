import { type Html, html } from '../html.ts';
import { wordmark } from './wordmark.ts';

export const steelTitle = (
  words: string,
  artwork: Html = html``,
): Html => html`<div class="steel">${artwork}
    <h1><span class="visually-hidden">${words}</span>${words.split(' ').map(wordmark)}</h1>
    <canvas aria-hidden="true"></canvas>
  </div>`;

import { type Html, html } from '../html.ts';

export const steelTitle = (first: string, second: string): Html => html`<div class="steel">
    <h1><span>${first}</span> <span>${second}</span></h1>
    <canvas aria-hidden="true"></canvas>
  </div>`;

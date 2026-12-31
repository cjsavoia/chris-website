import { type Html, html } from '../html.ts';

export const robot: Html = html`
    <div class="arm" hidden>
      <canvas aria-hidden="true"></canvas>
      <svg class="beam" aria-hidden="true" hidden><path/><g><circle r="9"/><circle r="4"/><circle r="1.6"/></g></svg>
    </div>`;

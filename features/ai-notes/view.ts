import { type Html, html } from '../../shared/html.ts';
import { type Entry, entries } from './entries.ts';

const longDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });

const noteItem = ({ added, title, author, link, note, original }: Entry): Html => {
  const comment = note ? html`<p class="ai-notes-note">${note}</p>` : '';
  const reader = original
    ? html`<details>
        <summary>Read the original here</summary>
        <blockquote cite="${link}">${original}</blockquote>
      </details>`
    : '';
  return html`<li>
      <h3><a href="${link}">${title}</a></h3>
      <p class="ai-notes-source">${author}, added <time datetime="${added}">${longDate.format(new Date(added))}</time></p>${comment}${reader}
    </li>`;
};

export const aiNotes: Html = html`<section class="ai-notes" id="ai" data-theme="ai" aria-labelledby="ai-title">
  <div class="ai-notes-heading">
    <h2 id="ai-title">The meta on AI is changing quickly.</h2>
    <p>Here are a few things I incorporate into my builds that have helped me.</p>
  </div>
  <ol>${entries.map(noteItem)}</ol>
</section>`;

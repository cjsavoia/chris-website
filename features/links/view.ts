import { database } from '../../shared/database/database.ts';
import { type Html, html } from '../../shared/html.ts';
import { link, topics } from './tables.ts';

const links = await database.select().from(link).orderBy(link.place);

type Option = { readonly value: string; readonly name: string; readonly face: string | Html };

const icon = (shape: string): Html => ({
  markup: `<svg viewBox="0 0 20 20" aria-hidden="true">${shape}</svg>`,
});
const moon = icon('<path d="M16.5 12A7 7 0 0 1 8 3.5a7 7 0 1 0 8.5 8.5Z"/>');
const sun = icon(
  '<circle cx="10" cy="10" r="3.25"/><path d="M10 2v1.5m0 13V18M2 10h1.5m13 0H18M4.3 4.3l1.1 1.1m9.2 9.2 1.1 1.1m0-11.4-1.1 1.1m-9.2 9.2-1.1 1.1"/>',
);
const sliders = icon(
  '<path d="M2 6h9m5 0h2M2 14h2m5 0h9"/><circle cx="13.5" cy="6" r="2.25"/><circle cx="6.5" cy="14" r="2.25"/>',
);
const tools: readonly Option[] = [
  { value: 'gripper', name: 'Gripper', face: 'Gripper' },
  { value: 'laser', name: 'Laser', face: 'Laser' },
];
const views: readonly Option[] = [
  { value: 'dark', name: 'Scan, dark', face: moon },
  { value: 'light', name: 'Drawing, light', face: sun },
];

const listed = icon('<path d="M7 5h10M7 10h10M7 15h10M3 5h.01M3 10h.01M3 15h.01"/>');
const tiled = icon(
  '<rect x="3" y="3" width="5.5" height="5.5" rx="1"/><rect x="11.5" y="3" width="5.5" height="5.5" rx="1"/><rect x="3" y="11.5" width="5.5" height="5.5" rx="1"/><rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1"/>',
);
const layouts: readonly Option[] = [
  { value: 'list', name: 'List', face: listed },
  { value: 'grid', name: 'Grid', face: tiled },
];

const choice = (name: string, options: readonly Option[]): Html => html`
          <span id="${name.toLowerCase()}">${name}</span>
          <div class="bar" role="radiogroup" aria-labelledby="${name.toLowerCase()}">${options.map(
            (option, index) => html`
          <label class="pill" title="${option.name}"><input type="radio" name="${name.toLowerCase()}" value="${option.value}" aria-label="${option.name}"${index === 0 ? { markup: ' checked' } : ''}>${option.face}</label>`,
          )}
          </div>`;

const siteName = (url: string): string => new URL(url).hostname.replace(/^www\./, '');

export const picks: Html = html`
      <div class="arm" hidden>
        <canvas aria-hidden="true"></canvas>
        <svg class="beam" aria-hidden="true" hidden><path/><g><circle r="9"/><circle r="4"/><circle r="1.6"/></g></svg>
      </div>
      <header class="top">
        <h1>Link Picks <small>by <span>Chris Savoia</span></small></h1>
        <p>Old and new corners of the internet that are worth your time.</p>
        <search class="find" hidden>
          <div class="words">
            <input class="bar" type="search" aria-label="Search" placeholder="Search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
            <button type="button" aria-label="Clear search" hidden><svg viewBox="0 0 14 14" aria-hidden="true"><path d="m2 2 10 10M12 2 2 12"/></svg></button>
            <button type="button" class="opener" aria-label="Settings" aria-expanded="false" aria-controls="settings">${sliders}</button>
          </div>
          <div class="settings" id="settings">
          <div class="topics bar" role="group" aria-label="Topics">
            <p>${['All', ...topics].map(
              (topic) => html`
              <button type="button" class="pill" data-topic="${topic}" aria-pressed="${String(topic === 'All')}">${topic}</button>`,
            )}
            </p>
            <button type="button" class="before" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 8 14"><path d="M7 1 1 7l6 6"/></svg></button>
            <button type="button" class="after" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 8 14"><path d="m1 1 6 6-6 6"/></svg></button>
          </div>
          <div class="switches" hidden>${choice('Layout', layouts)}${choice('Tool', tools)}${choice('View', views)}
          </div>
          </div>
        </search>
      </header>
      <ol class="picks">${links.map(
        ({ title, url, summary, topic, drawing }) => html`
        <li data-topic="${topic}">
          <div>
            <a href="${url}" target="_blank" rel="noopener" aria-describedby="new-tab">${title}</a>
            <p>${summary}</p>
            <small><button type="button" class="topic" aria-label="Show ${topic} only" disabled>${topic}</button><span class="site"><span> · </span>${siteName(url)}</span></small>
          </div>
          <button type="button" class="drawing" aria-label="Draw ${title} again" disabled><img src="/images/${drawing}.svg" alt="" width="400" height="300"></button>
        </li>`,
      )}
      </ol>
      <p id="new-tab" hidden>Opens in a new tab</p>
      <p class="found" role="status"></p>
      <div class="handle" aria-hidden="true" hidden></div>
      <footer class="foot">
        <small>Robot © Universal Robots A/S. <a href="/legal">Legal</a></small>
      </footer>
    `;

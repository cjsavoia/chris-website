import { heading } from '../../shared/find/heading.ts';
import { finder } from '../../shared/find/view.ts';
import { type Html, html } from '../../shared/html.ts';
import type { Group } from './groups.ts';
import { allItems, itemsOf } from './list-view.ts';
import { kinds } from './tables.ts';
import { addressOf, countOf, shortOf } from './words.ts';

const shareIcon = html`<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M6 9V1M3 4l3-3 3 3M1 7v6h10V7"/></svg>`;

const linkTo = (name: string): Html => html`<a href="${addressOf(name)}">${name}</a>`;

const aroundOf = ({ around, country, places }: Group): Html =>
  html`${around && around !== country ? html`${around}${country ? ', ' : ''}` : ''}${country ? linkTo(country) : ''}${(around ?? country) && places.length > 0 ? ' · ' : ''}`;

const chosen = (group: Group, isShown: boolean): Html => html`
          <header class="chosen"${isShown ? '' : { markup: ' hidden' }}>
            <div>
              <h2>${shortOf(group.name)}</h2>
              <p><small><span>${aroundOf(group)}</span><span>${countOf(group.places.length)}</span></small></p>
            </div>
            <button type="button" class="action bar" hidden>${shareIcon}<span>Share</span></button>
          </header>`;

const shown = (group: Group | undefined): string => {
  if (!group) {
    return 'everywhere';
  }
  return group.areas.length === 1 ? 'city' : 'country';
};

const path = html`
        <nav class="steps" aria-label="Where you are" hidden></nav>`;

const card = html`
        <template>
          <button type="button" class="copy" aria-label="Copy address"><span></span><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M5 5h8v8H5zM9 5V1H1v8h4"/></svg></button>
          <div class="card">
            <a class="action bar" href="https://maps.apple.com/" target="_blank" rel="noopener">Apple Maps</a>
            <a class="action bar" href="https://www.google.com/maps" target="_blank" rel="noopener">Google Maps</a>
            <button type="button" class="action bar">${shareIcon}<span>Share</span></button>
            <button type="button" class="close" aria-label="Close"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="m2 2 10 10M12 2 2 12"/></svg></button>
          </div>
        </template>`;

export const mapOf = (first: Group, group?: Group): Html => html`
      <header class="top">${heading('Map', 'Places work and curiosity have taken me.')}${finder('Kinds', kinds, '', path)}
      </header>
      <div class="map">
        <div class="globe" hidden>
          <canvas aria-hidden="true"></canvas>
          <div class="bar" role="group" aria-label="Zoom">
            <button type="button" class="pill" aria-label="Zoom out"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h10"/></svg></button>
            <button type="button" class="pill" aria-label="Zoom in"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h10M7 2v10"/></svg></button>
          </div>
        </div>
        <div class="places">${chosen(group ?? first, Boolean(group))}
          <ol class="areas" data-shows="${shown(group)}"${group ? '' : { markup: ' data-parted' }}>${group ? itemsOf(group.areas) : allItems()}
          </ol>
          <p class="found" role="status"></p>
        </div>${card}
      </div>
      <p class="credit"><small>Streets, water and kinds of food © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> and <a href="https://docs.overturemaps.org/attribution/">Overture Maps</a>.</small></p>
    `;

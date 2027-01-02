import { heading } from '../../shared/find/heading.ts';
import { finder } from '../../shared/find/view.ts';
import { type Html, html } from '../../shared/html.ts';
import { filePath } from './file-path.ts';
import {
  type Area,
  areas,
  countries,
  type Group,
  type Part,
  type Place,
  partsOf,
  places,
} from './groups.ts';
import { kinds } from './tables.ts';
import { addressOfPlace, whereOf } from './where.ts';
import { addressOf, countOf } from './words.ts';

const oneOf: Record<Place['kind'], string> = {
  Food: 'Food',
  Drinks: 'Drinks',
  Sights: 'Sight',
  Towns: 'Town',
  Stays: 'Stay',
  Shops: 'Shop',
  Travel: 'Travel',
  Work: 'Work',
};
const shareIcon = html`<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M6 9V1M3 4l3-3 3 3M1 7v6h10V7"/></svg>`;

const onGoogleMaps = ({ name, area: within, town }: Place): string => {
  const words = [...new Set([name, town ?? within])].join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(words)}`;
};

const placeItem = (one: Place): Html => {
  const { name, kind, town, cuisine, description, note, street, latitude, longitude } = one;
  return html`
              <li data-kind="${kind}" data-at="${`${longitude},${latitude}`}"${street ? html` data-street="${street}" data-address="${addressOfPlace(one)}"` : ''}>
                <a href="${onGoogleMaps(one)}" target="_blank" rel="noopener">${name}</a>
                <span class="where">${whereOf(one).join(', ')}</span>
                <small><span class="brief">${cuisine ?? oneOf[kind]}${town ? html`<span class="town"> · ${town}</span>` : ''}</span><span class="about">${description ?? ''}</span></small>${
                  note
                    ? html`
                <p>${note}</p>`
                    : ''
                }
              </li>`;
};

const title = (name: string, around: string, count: number, isSame = false): Html => html`
            <a href="${addressOf(name)}">
              <h2>${name}</h2>
              <small><span${isSame ? { markup: ' class="same"' } : ''}>${around} · </span><span>${String(count)}</span></small>
            </a>`;

const partItem = ({ name, places: inside }: Part, isNamed: boolean): Html => html`
              <section>${isNamed ? html`<h3>${name}</h3>` : ''}
                <ul>${inside.map(placeItem)}
                </ul>
              </section>`;

const areaItem = (one: Area, isOpen: boolean): Html => {
  const inside = places.filter((place) => place.area === one.name);
  const parts = partsOf(inside);
  const country = countries.find(({ name }) => name === one.country)?.name;
  return html`
          <li data-area${country ? html`="${country}"` : ''}>${title(one.name, one.within, inside.length, one.within === country)}
            <div class="parts"${isOpen ? '' : { markup: ' hidden' }}>${parts.map((part) => partItem(part, parts.length > 1))}
            </div>
          </li>`;
};

const countryItem = (one: Group): Html => html`
          <li hidden>${title(one.name, `${one.areas.length} cities and regions`, one.places.length)}
          </li>`;

const linkTo = (name: string): Html => html`<a href="${addressOf(name)}">${name}</a>`;

const aroundOf = ({ around, country }: Group): Html =>
  html`${around && around !== country ? html`${around}${country ? ', ' : ''}` : ''}${country ? linkTo(country) : ''}${(around ?? country) ? ' · ' : ''}`;

const chosen = (group: Group, isShown: boolean): Html => html`
          <header class="chosen"${isShown ? '' : { markup: ' hidden' }}>
            <div>
              <h2>${group.name}</h2>
              <p><small><span>${aroundOf(group)}</span><span>${countOf(group.places.length)}</span></small></p>
            </div>
            <details class="share">
              <summary class="action bar">${shareIcon}Share</summary>
              <div class="sheet">
                <button type="button" hidden>Share this page<small>Always up to date</small></button>
                <a href="${filePath(group.name)}" download>Download for Google My Maps<small>A file to import on a computer</small></a>
              </div>
            </details>
          </header>`;

const shown = (group: Group | undefined): Html | '' =>
  group ? { markup: ` data-shows="${group.areas.length === 1 ? 'city' : 'country'}"` } : '';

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
      <header class="top">${heading('Map', 'Places work and curiosity have taken me.')}${finder('Kinds', kinds)}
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
          <ol class="areas"${shown(group)}>${group ? '' : countries.map(countryItem)}${(group?.areas ?? areas).map((one) => areaItem(one, group?.areas.length === 1))}
          </ol>
          <p class="found" role="status"></p>
        </div>${card}
      </div>
      <p class="credit"><small>Streets, water and kinds of food © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> and <a href="https://docs.overturemaps.org/attribution/">Overture Maps</a>.</small></p>
    `;

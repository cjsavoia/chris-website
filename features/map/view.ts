import { type Html, html } from '../../shared/html.ts';
import { idOf, kinds, type Place, type Region } from './places/place.ts';
import { regions } from './places.ts';

const bookingSystems: Record<string, string> = {
  'exploretock.com': 'Tock',
  'opentable.com': 'OpenTable',
  'resy.com': 'Resy',
  'sevenrooms.com': 'SevenRooms',
  'thefork.com': 'TheFork',
  'zenchef.com': 'Zenchef',
};

const bookingLabel = (address: string): string => {
  const { hostname } = new URL(address);
  const system = Object.keys(bookingSystems).find((domain) => hostname.endsWith(domain));
  return system ? `Book on ${bookingSystems[system]}` : 'Book';
};

const googleMaps = ({ name, at }: Place): string =>
  `https://www.google.com/maps/search/${encodeURIComponent(name)}/@${at.join()},13z`;

const stars = (rating?: number): Html =>
  html`<span class="map-stars" role="img" aria-label="${rating ? `${rating} out of 5 stars` : 'Not rated yet'}" data-rating="${String(rating ?? 0)}"></span>`;

const link = (address: string, text: string, name: string): Html =>
  html`<a href="${address}">${text}<span class="map-hidden"> for ${name}</span></a>`;

export const placeItem = (region: Region, place: Place): Html => {
  const { name, kind, at, city, site, book, rating, note } = place;
  const links = [
    ...(book ? [link(book, bookingLabel(book), name)] : []),
    ...(site ? [link(site, 'Website', name)] : []),
    link(googleMaps(place), 'Google Maps', name),
  ];
  return html`
    <li id="${idOf(place)}" class="map-place" data-kind="${kind}" data-region="${idOf(region)}" data-rating="${String(rating ?? 0)}" data-at="${at.join()}">
      <details name="place">
        <summary>
          <h2>${name}</h2>
          ${stars(rating)}
          <span class="map-kind">${kinds[kind]} · ${city ?? region.name}</span>${
            note
              ? html`
          <span class="map-note">${note}</span>`
              : ''
          }
        </summary>
        <div class="map-detail">${
          site
            ? html`
          <div class="map-picture"></div>`
            : ''
        }
          <p class="map-sky"></p>
          <p class="map-links">${links}</p>
        </div>
      </details>
    </li>`;
};

const select = (name: string, label: string, options: readonly (readonly string[])[]): Html =>
  html`
      <label><span class="map-hidden">${label}</span><select name="${name}">${options.map(
        ([value = '', text = '']) => html`<option value="${value}">${text}</option>`,
      )}</select></label>`;

const count = regions.flatMap(({ places }) => places).length;

export const placesMap: Html = html`<link rel="stylesheet" href="/scripts/map.css">
<div class="map">
  <div class="map-stage">
    <div class="map-canvas"></div>
    <p class="map-status" role="status"></p>
    <button type="button" class="map-button map-back">Back to the globe</button>
  </div>
  <div class="map-list">
    <h1>Places I've been</h1>
    <p>${String(count)} so far, for work and for fun. The globe shows where the sun is shining right now.</p>
    <button type="button" class="map-button map-surprise">Take me somewhere</button>
    <div class="map-controls" role="search" hidden>
      <label><span class="map-hidden">Search</span><input type="search" name="search" placeholder="Search places and notes" autocomplete="off"></label>${select(
        'stars',
        'Stars',
        [
          ['0', 'Any stars'],
          ['5', '★★★★★'],
          ...[4, 3, 2, 1].map((least) => [String(least), `${'★'.repeat(least)} and up`]),
        ],
      )}${select('order', 'Order', [
        ['best', 'Best first'],
        ['name', 'A to Z'],
        ['north', 'North to south'],
      ])}${select('region', 'Region', [['', 'Everywhere'], ...regions.map((region) => [idOf(region), region.name])])}${select(
        'kind',
        'Type',
        [['', 'Everything'], ...Object.entries(kinds)],
      )}
    </div>
    <p class="map-count" role="status">${String(count)} places</p>
    <ol>${regions.flatMap((region) => region.places.map((place) => placeItem(region, place)))}
    </ol>
    <p class="map-credit">Earth pictures by NASA (Blue Marble and Black Marble, from NASA's Global Imagery Browse Services).</p>
  </div>
</div>`;

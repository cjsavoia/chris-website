import { type Html, html } from '../../shared/html.ts';
import { idOf, kinds, type Place, slug } from './places/place.ts';
import { type ListedPlace, places, regions } from './places.ts';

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

const googleMaps = ({ name, at, google }: Place): string =>
  google
    ? `https://www.google.com/maps?cid=${google}`
    : `https://www.google.com/maps/search/${encodeURIComponent(name)}/@${at.join()},13z`;

const whereabouts = ({ city, state, country, region }: ListedPlace): string => {
  const wider = country === 'United States' ? state : country;
  return [...new Set([city, wider])].filter(Boolean).join(', ') || region;
};

const stars = (rating?: number): Html =>
  html`<span class="map-stars" role="img" aria-label="${rating ? `${rating} out of 5 stars` : 'Not rated yet'}" data-rating="${String(rating ?? 0)}"></span>`;

const link = (address: string, text: string, name: string): Html =>
  html`<a href="${address}">${text}<span class="visually-hidden"> for ${name}</span></a>`;

export const placeItem = (place: ListedPlace): Html => {
  const { name, kind, at, site, book, rating, note, cuisine, address, closed, region } = place;
  const { list = '', state = '' } = place;
  const links = [
    ...(book ? [link(book, bookingLabel(book), name)] : []),
    ...(site ? [link(site, 'Website', name)] : []),
    link(googleMaps(place), 'Google Maps', name),
  ];
  return html`
    <li id="${idOf(place)}" class="map-place" data-kind="${kind}" data-region="${slug(region)}" data-find="${`${kinds[kind]} ${list} ${state} ${region}`}"${list ? html` data-saved` : ''} data-rating="${String(rating ?? 0)}" data-at="${at.join()}">
      <details name="place">
        <summary>${site ? html`\n          <span class="map-picture"></span>` : ''}
          <h2>${name}</h2>
          ${stars(rating)}
          <span class="map-kind">${cuisine ?? kinds[kind]} · ${whereabouts(place)}</span>${closed ? html`\n          <span class="map-closed">Permanently closed</span>` : ''}${
            note
              ? html`
          <span class="map-note">${note}</span>`
              : ''
          }
        </summary>
        <div class="map-detail">${address ? html`\n          <p>${address}</p>` : ''}${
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
      <label><span class="visually-hidden">${label}</span><select name="${name}">${options.map(
        ([value = '', text = '']) => html`<option value="${value}">${text}</option>`,
      )}</select></label>`;

const foodFirst = ['eat', 'drink', 'see', 'stay', 'shop', 'travel', 'other', 'company', 'work'];
const interest = ({ kind, note }: Place): number =>
  foodFirst.indexOf(kind) + (note ? 0 : foodFirst.length);

const saved = places.filter(({ list }) => list).length;
const count = places.length;

export const placesMap: Html = html`<link rel="stylesheet" href="/scripts/map.css">
<div class="map night">
  <label class="map-search" hidden><span class="visually-hidden">Search</span><input type="search" name="search" placeholder="Restaurant, food, city or state" autocomplete="off" enterkeyhint="search"></label>
  <div class="map-stage">
    <div class="map-canvas"></div>
    <p class="map-status" role="status"></p>
    <button type="button" class="map-button map-back">Back to the globe</button>
  </div>
  <div class="map-list">
    <h1>My map</h1>
    <p>${String(count - saved)} places I've been and ${String(saved)} I've saved, mostly to eat. The globe shows where the sun is shining right now.</p>
    <button type="button" class="map-button map-surprise">Take me somewhere</button>
    <div class="map-controls" hidden>${select('stars', 'Stars', [
      ['0', 'Any stars'],
      ['5', '★★★★★'],
      ...[4, 3, 2, 1].map((least) => [String(least), `${'★'.repeat(least)} and up`]),
    ])}${select('order', 'Order', [
      ['best', 'Best first'],
      ['name', 'A to Z'],
      ['north', 'North to south'],
    ])}${select('region', 'Region', [['', 'Everywhere'], ...regions.map((region) => [slug(region), region])])}${select(
      'kind',
      'Type',
      [['', 'Everything'], ...Object.entries(kinds)],
    )}
    </div>
    <p class="map-count" role="status">${String(count)} places</p>
    <ol>${places.toSorted((a, b) => interest(a) - interest(b)).map(placeItem)}
    </ol>
    <p class="map-credit">Earth pictures by NASA (Blue Marble and Black Marble, from NASA's Global Imagery Browse Services). Addresses, websites and types of food from <a href="https://docs.overturemaps.org/attribution/">Overture Maps</a> and © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>.</p>
  </div>
</div>`;

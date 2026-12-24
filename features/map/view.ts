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

const ratingMeter = (rating: number): Html => html`<p class="map-rating">
        <meter min="0" max="5" value="${String(rating)}" aria-label="Rating">${String(rating)}</meter>
        ${String(rating)} out of 5
      </p>`;

const link = (address: string, text: string, name: string): Html =>
  html`<a href="${address}">${text}<span class="map-hidden"> for ${name}</span></a>`;

const picture = (id: string, at: string): Html =>
  html`<div class="map-picture" data-preview="/previews/${id}" aria-hidden="true">${at}</div>`;

export const placeItem = (region: string, place: Place): Html => {
  const { name, kind, at, site, book, rating, note } = place;
  const id = idOf(place);
  const links = [
    ...(book ? [link(book, bookingLabel(book), name)] : []),
    ...(site ? [link(site, 'Website', name)] : []),
    link(googleMaps(place), 'Google Maps', name),
  ];
  return html`
    <li id="${id}" class="map-place" data-kind="${kind}" data-region="${region}" data-at="${at.join()}">${site ? picture(id, at.join(' ')) : ''}
      <p class="map-kind">${kinds[kind]}</p>
      <h3><a href="#${id}">${name}</a></h3>${rating ? ratingMeter(rating) : ''}${note ? html`<p>${note}</p>` : ''}
      <p class="map-links">${links}</p>
    </li>`;
};

const regionSection = (region: Region): Html => {
  const id = idOf(region);
  return html`
  <section aria-labelledby="${id}">
    <h2 id="${id}">${region.name}</h2>
    <ul>${region.places.map((place) => placeItem(id, place))}
    </ul>
  </section>`;
};

const choice = (group: string, value: string, text: string): Html =>
  html`<label><input type="radio" name="${group}" value="${value}"${value ? '' : html` checked`}>${text}</label>`;

const places = regions.flatMap((region) => region.places);
const usedKinds = Object.entries(kinds).filter(([kind]) =>
  places.some((place) => place.kind === kind),
);

export const placesMap: Html = html`<link rel="stylesheet" href="/scripts/map.css">
<div class="map" data-theme="places">
  <div class="map-stage">
    <div class="map-canvas"></div>
    <p class="map-status" role="status"></p>
  </div>
  <div class="map-list">
    <h1>Places I've been</h1>
    <p>${String(places.length)} stops so far, for work and for fun.</p>
    <div class="map-filters" hidden>
      <fieldset>
        <legend>Where</legend>
        ${choice('region', '', 'Everywhere')}${regions.map((region) => choice('region', idOf(region), region.name))}
      </fieldset>
      <fieldset>
        <legend>What</legend>
        ${choice('kind', '', 'Everything')}${usedKinds.map(([kind, name]) => choice('kind', kind, name))}
      </fieldset>
    </div>${regions.map(regionSection)}
  </div>
</div>`;

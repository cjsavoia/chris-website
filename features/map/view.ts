import { type Html, html } from '../../shared/html.ts';
import { type City, idOf, type Kind, kinds, type Place } from './places/place.ts';
import { cities } from './places.ts';

const bookingSystems: Record<string, string> = {
  'exploretock.com': 'Tock',
  'opentable.com': 'OpenTable',
  'resy.com': 'Resy',
  'sevenrooms.com': 'SevenRooms',
  'thefork.com': 'TheFork',
  'zenchef.com': 'Zenchef',
};

const bookingLabel = (address: string, kind: Kind): string => {
  const { hostname } = new URL(address);
  const system = Object.keys(bookingSystems).find((domain) => hostname.endsWith(domain));
  if (system) {
    return `Book on ${bookingSystems[system]}`;
  }
  return kind === 'see' ? 'Get tickets' : 'Book';
};

const directions = ({ name, at }: Place): string =>
  `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query: `${name}, ${at.join()}` })}`;

const ratingMeter = (rating: number): Html => html`<p class="map-rating">
        <meter min="0" max="5" value="${String(rating)}" aria-label="Rating">${String(rating)}</meter>
        ${String(rating)} out of 5
      </p>`;

const link = (address: string, text: string, name: string): Html =>
  html`<a href="${address}">${text}<span class="map-hidden"> for ${name}</span></a>`;

const picture = (id: string): Html =>
  html`<div class="map-picture" data-preview="/previews/${id}"></div>`;

const sampleTag = html` <span class="map-sample">Sample</span>`;

const placeItem =
  (city: City) =>
  (place: Place): Html => {
    const { name, kind, at, site, book, rating, note, sample } = place;
    const id = idOf(place);
    const links = [
      ...(book ? [link(book, bookingLabel(book, kind), name)] : []),
      ...(site ? [link(site, 'Website', name)] : []),
      link(directions(place), 'Directions', name),
    ];
    return html`
    <li id="${id}" class="map-place" data-kind="${kind}" data-city="${idOf(city)}" data-at="${at.join()}">${site ? picture(id) : ''}
      <p class="map-kind">${kinds[kind]}${sample ? sampleTag : ''}</p>
      <h3><a href="#${id}">${name}</a></h3>${rating ? ratingMeter(rating) : ''}${note ? html`<p>${note}</p>` : ''}
      <p class="map-links">${links}</p>
    </li>`;
  };

const citySection = (city: City): Html => html`
  <section aria-labelledby="${idOf(city)}" data-at="${city.at.join()}"${city.home ? html` data-home` : ''}>
    <h2 id="${idOf(city)}">${city.name}</h2>
    <ul>${city.places.map(placeItem(city))}
    </ul>
  </section>`;

const choice = (group: string, value: string, text: string): Html =>
  html`<label><input type="radio" name="${group}" value="${value}"${value ? '' : html` checked`}>${text}</label>`;

const places = cities.flatMap((city) => city.places);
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
    ${places.some(({ sample }) => sample) ? html`<p>These are sample places. My own list will replace them.</p>` : ''}
    <div class="map-filters" hidden>
      <fieldset>
        <legend>Where</legend>
        ${choice('city', '', 'Everywhere')}${cities.map((city) => choice('city', idOf(city), city.name))}
      </fieldset>
      <fieldset>
        <legend>What</legend>
        ${choice('kind', '', 'Everything')}${usedKinds.map(([kind, name]) => choice('kind', kind, name))}
      </fieldset>
    </div>${cities.map(citySection)}
  </div>
</div>`;

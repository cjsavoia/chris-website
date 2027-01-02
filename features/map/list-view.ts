import { type Html, html } from '../../shared/html.ts';
import { foodIcon } from './food-icons.ts';
import {
  type Area,
  areas,
  countries,
  type Part,
  type Place,
  partsOf,
  places,
  type Town,
  towns,
} from './groups.ts';
import { hasCountries } from './order.ts';
import { shadeOf } from './shades.ts';
import { home, parts as worldParts } from './tables.ts';
import { copiedFrom, whereOf, whereOfTown } from './where.ts';
import { addressOf, shortOf, slugOf } from './words.ts';

const oneOf: Record<Place['kind'], string> = {
  Food: 'Food',
  Drinks: 'Drinks',
  Sights: 'Sight',
  Stays: 'Stay',
  Shops: 'Shop',
  Travel: 'Travel',
  Work: 'Work',
};
const big = 15;

const dot = html`<span class="dot"></span>`;
const star = html` <svg class="star" viewBox="0 0 12 12" role="img" aria-label="Favorite"><path d="m6 .8 1.6 3.4 3.7.5-2.7 2.5.7 3.7L6 9.1l-3.3 1.8.7-3.7L.7 4.7l3.7-.5z"/></svg>`;

const partBeside = ({ neighborhood, town, isFavorite }: Place): Html | string => {
  const part = isFavorite ? (neighborhood ?? town) : town;
  return part
    ? html`
                <small${isFavorite ? '' : { markup: ' class="town"' }}>${part}</small>`
    : '';
};

const fromHome = (where: readonly string[]): string =>
  where.filter((part) => part !== home).join(', ');

const googleMaps = (words: readonly string[]): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([...new Set(words)].join(', '))}`;

const onGoogleMaps = ({ name, area: within, town, street, locality }: Place): string => {
  const around = street ? [street, locality] : [town ?? within];
  return googleMaps([name, ...around.filter((part) => part !== null)]);
};

const placeItem = (one: Place): Html => {
  const { name, kind, cuisine, note, latitude, longitude } = one;
  const description = one.description ?? oneOf[kind];
  const { shown, text } = copiedFrom(one);
  return html`
              <li data-kind="${kind}" data-shade="${shadeOf[kind]}" data-at="${`${longitude},${latitude}`}" data-copies="${one.copies}" data-shown="${shown}" data-copied="${text}" data-cuisine="${cuisine ?? ''}">
                <a href="${onGoogleMaps(one)}" target="_blank" rel="noopener">${name}${one.isFavorite ? star : ''}</a>
                <span class="where">${fromHome(whereOf(one))}</span>${partBeside(one)}
                <p class="about">${cuisine ? foodIcon(cuisine) : dot}${description}</p>${
                  note
                    ? html`
                <p class="note">${note}</p>`
                    : ''
                }
              </li>`;
};

const countOf = (inside: readonly Area[]): number =>
  places.filter(({ area }) => inside.some(({ name }) => name === area)).length;

const title = ({ name, within, country }: Area, count: number): Html => html`
            <a href="${addressOf(name)}">
              <h2>${shortOf(name)}</h2>
              <small><span${within === name ? { markup: ' class="same"' } : within === country ? { markup: ' class="land"' } : ''}>${within}${count > 0 ? ' · ' : ''}</span><span>${count > 0 ? String(count) : ''}</span></small>
            </a>`;

const marked = (names: Record<string, boolean>): Html => ({
  markup: Object.entries(names)
    .filter(([, isOn]) => isOn)
    .map(([name]) => ` data-${name}`)
    .join(''),
});

const regions = new Set(areas.filter(({ level }) => level === 'Region').map(({ name }) => name));

const townItem = (one: Town): Html => {
  const { name, latitude, longitude, isWork, description } = one;
  const where = whereOfTown(one);
  return html`
              <li data-town${marked({ region: regions.has(name) })} data-kind="${isWork ? 'Work' : ''}" data-shade="${isWork ? shadeOf.Work : 'stone'}" data-at="${`${longitude},${latitude}`}" data-copies="Name" data-copied="${[name, ...where].join(', ')}">
                <a href="${googleMaps([name, ...where])}" target="_blank" rel="noopener">${name}</a>
                <span class="where">${fromHome(where)}</span>
                <p class="about">${dot}${description}</p>
              </li>`;
};

const partTitle = ({ name, town }: Part): Html =>
  town ? html`<a href="${addressOf(town.area)}#${slugOf(name)}">${name}</a>` : html`${name}`;

const partItem = (part: Part, isNamed: boolean): Html => html`
              <section><h3${isNamed ? (part.town ? { markup: ' class="of-town"' } : '') : { markup: ' class="alone"' }}>${partTitle(part)}</h3>
                <ul>${part.town ? townItem(part.town) : ''}${part.places.map(placeItem)}
                </ul>
              </section>`;

type Setting = {
  readonly isOpen?: boolean;
  readonly isInner?: boolean;
  readonly isFolded?: boolean;
};

const areaItem = (
  one: Area,
  { isOpen = false, isInner = false, isFolded = false }: Setting = {},
): Html => {
  const inside = places.filter((place) => place.area === one.name);
  const parts = partsOf(
    one,
    inside,
    towns.filter(({ area }) => area === one.name),
  );
  return html`
          <li data-area="${one.country}" data-part="${one.part}"${marked({ big: inside.length >= big, inner: isInner, folded: isFolded })}>${title(one, inside.length)}
            <div class="parts"${isOpen ? '' : { markup: ' hidden' }}>${parts.map((part) => partItem(part, parts.length > 1))}
            </div>
          </li>`;
};

const countryItem = (name: string, part: string, isFolded: boolean, isUnlisted = false): Html => {
  const page = countries.find((one) => one.name === name);
  return html`
          <li data-country data-part="${part}"${marked({ folded: isFolded, unlisted: isUnlisted })}>
            <a href="${addressOf(name)}">
              <h2>${name}</h2>
              <small><span></span><span>${String(page?.places.length ?? 0)}</span></small>
            </a>
          </li>`;
};

const headingItem = (name: string, inside: readonly Area[], isFolded: boolean): Html => html`
          <li data-heading>
            <button type="button" aria-expanded="${String(!isFolded)}" data-opens="${name}">
              <span>${name}</span>
              <small>${String(countOf(inside))} <svg viewBox="0 0 14 8" aria-hidden="true"><path d="m1 1 6 6 6-6"/></svg></small>
            </button>
          </li>`;

const worldPart = (name: Area['part'], isFolded: boolean): readonly Html[] => {
  const inside = areas.filter(({ part }) => part === name);
  const lands = [...new Set(inside.map(({ country }) => country))];
  const rows = hasCountries(name)
    ? lands.flatMap((land) => {
        const own = inside.filter(({ country }) => country === land);
        return own.length > 1
          ? [
              countryItem(land, name, isFolded),
              ...own.map((one) => areaItem(one, { isFolded, isInner: true })),
            ]
          : own.map((one) => areaItem(one, { isFolded }));
      })
    : inside.map((one) => areaItem(one, { isFolded }));
  return [headingItem(name, inside, isFolded), ...rows];
};

export const allItems = (): readonly Html[] => [
  countryItem(home, '', false, true),
  ...worldParts.flatMap((name, index) => worldPart(name, index > 0)),
];

export const itemsOf = (inside: readonly Area[]): readonly Html[] =>
  inside.map((one) => areaItem(one, { isOpen: inside.length === 1 }));

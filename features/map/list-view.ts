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
import { groupOf, topOf } from './order.ts';
import { shadeOf } from './shades.ts';
import { home } from './tables.ts';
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

const regions = new Set(areas.filter(({ level }) => level !== 'City').map(({ name }) => name));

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

type Spot = {
  readonly top: string;
  readonly group?: string;
  readonly isShut: boolean;
  readonly isFolded?: boolean;
  readonly isInner?: boolean;
};

const marksOf = ({ top, group, isShut, isFolded = false, isInner = false }: Spot): Html =>
  html` data-top="${top}"${group ? html` data-group="${group}"` : ''}${marked({ shut: isShut, folded: isFolded, inner: isInner })}`;

const areaItem = (one: Area, isOpen: boolean, spot?: Spot): Html => {
  const inside = places.filter((place) => place.area === one.name);
  const parts = partsOf(
    one,
    inside,
    towns.filter(({ area }) => area === one.name),
  );
  return html`
          <li data-area="${one.country}"${spot ? marksOf(spot) : ''}${marked({ big: inside.length >= big })}>${title(one, inside.length)}
            <div class="parts"${isOpen ? '' : { markup: ' hidden' }}>${parts.map((part) => partItem(part, parts.length > 1))}
            </div>
          </li>`;
};

const countryItem = (name: string, spot: Spot): readonly Html[] =>
  countries
    .filter((one) => one.name === name)
    .map(
      (page) => html`
          <li data-country${marksOf(spot)}>
            <a href="${addressOf(name)}">
              <h2 data-all="All of ${name === home ? 'the ' : ''}">${name}</h2>
              <small><span></span><span>${String(page.places.length)}</span></small>
            </a>
          </li>`,
    );

const opener = (name: string, inside: readonly Area[], isOpen: boolean): Html => html`
            <button type="button" aria-expanded="${String(isOpen)}" data-opens="${name}">
              <span>${name}</span>
              <small>${String(countOf(inside) || '')} <svg viewBox="0 0 14 8" aria-hidden="true"><path d="m1 1 6 6 6-6"/></svg></small>
            </button>`;

const groupItems = (top: string, group: string, isShut: boolean, isOpen: boolean) => {
  const inside = areas.filter((one) => topOf(one) === top && groupOf(one) === group);
  const isPlain = group === top || inside.some(({ name }) => name === group);
  const spot = { top, group, isShut, isFolded: !(isPlain || isOpen), isInner: !isPlain };
  const states = [...new Set(inside.map(({ within }) => within))];
  return [
    ...(isPlain
      ? []
      : [
          html`
          <li data-opener${marksOf({ top, group, isShut })}>${opener(group, inside, isOpen)}
          </li>`,
        ]),
    ...countryItem(group, spot),
    ...states.flatMap((state) => [
      ...(top === home
        ? [
            html`
          <li data-state${marksOf(spot)}>${state}</li>`,
          ]
        : []),
      ...inside.filter(({ within }) => within === state).map((one) => areaItem(one, false, spot)),
    ]),
  ];
};

export const allItems = (): readonly Html[] =>
  [...new Set(areas.map(topOf))].flatMap((top, index) => {
    const inside = areas.filter((one) => topOf(one) === top);
    const isOpen = index === 0;
    return [
      html`
          <li data-heading>${opener(top, inside, isOpen)}
          </li>`,
      ...(top === home ? countryItem(home, { top, isShut: !isOpen }) : []),
      ...[...new Set(inside.map(groupOf))].flatMap((group, place) =>
        groupItems(top, group, !isOpen, isOpen && place === 0),
      ),
    ];
  });

export const itemsOf = (inside: readonly Area[]): readonly Html[] =>
  inside.map((one) => areaItem(one, inside.length === 1));

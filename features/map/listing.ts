import type { Vector } from '../../robot/matrix.ts';
import { plain, type Wanted } from '../../shared/find/finder.ts';
import { must } from '../../shared/must.ts';
import { hide, write } from './dom.ts';
import { dot, middleOf, onSphere, reachOf } from './globe/sphere.ts';
import { type Shade, shades } from './shades.ts';

export type Place = {
  readonly item: HTMLElement;
  readonly name: string;
  readonly isTown: boolean;
  readonly isLone: boolean;
  readonly isRegion: boolean;
  readonly shade: Shade;
  readonly at: Vector;
  readonly longitude: number;
  readonly latitude: number;
  readonly words: string;
  readonly copied: { readonly noun: string; readonly shown: string; readonly text: string };
  readonly area: Area;
};
type Section = { readonly item: HTMLElement; readonly places: readonly Place[] };
export type Area = {
  readonly item: HTMLElement;
  readonly name: string;
  readonly around: string;
  readonly country: string | undefined;
  readonly path: string;
  readonly heading: string;
  readonly counter: HTMLElement;
  readonly sections: readonly Section[];
  readonly list: HTMLElement;
  readonly places: readonly Place[];
  readonly at: Vector;
  readonly reach: number;
};
export type Country = {
  readonly item: HTMLElement;
  readonly name: string;
  readonly path: string;
  readonly heading: string;
  readonly areas: readonly Area[];
};
export type Listing = { readonly areas: readonly Area[]; readonly countries: readonly Country[] };

const fewEnoughToOpen = 60;

export const countIn = (places: readonly Place[]): number =>
  places.filter(({ isTown }) => !isTown).length;

const wantedNow = new Set<Place>();

export const isShown = (place: Place): boolean => wantedNow.has(place);

const readTitle = (item: HTMLElement) => {
  const around = must(item, 'small span', HTMLElement).textContent;
  return {
    item,
    name: must(item, 'h2', HTMLElement).textContent,
    around: around.replace(/ · $/, ''),
    path: must(item, 'a', HTMLAnchorElement).pathname,
  };
};

const readArea = (item: HTMLElement): Area => {
  const title = readTitle(item);
  const heading = plain(`${title.name} ${title.around} ${item.dataset.area}`);
  const items = [...item.querySelectorAll<HTMLElement>('[data-at]')];
  const spots = items.map(({ dataset }) => {
    const [longitude = 0, latitude = 0] = (dataset.at ?? '').split(',').map(Number);
    return { longitude, latitude, at: onSphere({ longitude, latitude }) };
  });
  const middle = middleOf(spots.map(({ at }) => at));
  const nearest = spots.toSorted((one, other) => dot(other.at, middle) - dot(one.at, middle))[0];
  const places: Place[] = [];
  const area: Area = {
    ...title,
    country: item.dataset.area,
    heading,
    places,
    counter: must(item, 'small :last-child', HTMLElement),
    sections: [],
    list: must(item, '.parts', HTMLElement),
    at: nearest?.at ?? middle,
    reach: reachOf(
      spots.map(({ at }) => at),
      middle,
    ),
  };
  for (const [index, spot] of spots.entries()) {
    const one = items[index];
    if (one) {
      const part = one.closest('section')?.querySelector('h3')?.textContent ?? '';
      const { kind, cuisine } = one.dataset;
      const words = plain(`${one.textContent} ${kind} ${cuisine ?? ''} ${part} ${heading}`);
      places.push({
        ...spot,
        item: one,
        area,
        shade: shades.find((shade) => shade === one.dataset.shade) ?? 'beam',
        words,
        copied: {
          noun: one.dataset.copies === 'Address' ? 'address' : 'location',
          shown: one.dataset.shown ?? '',
          text: one.dataset.copied ?? '',
        },
        name: must(one, 'a', HTMLElement).textContent.trim(),
        isTown: one.dataset.town !== undefined,
        isRegion: one.dataset.region !== undefined,
        isLone: items.length === 1 && one.dataset.town !== undefined,
      });
    }
  }
  for (const place of places) {
    wantedNow.add(place);
  }
  const sections = [...item.querySelectorAll<HTMLElement>('section')].map((section) => ({
    item: section,
    places: places.filter((place) => section.contains(place.item)),
  }));
  return Object.assign(area, { sections });
};

export const readListing = (list: HTMLElement): Listing => {
  const items = [...list.children].filter((item) => item instanceof HTMLElement);
  const areas = items.filter(({ dataset }) => dataset.area !== undefined).map(readArea);
  const countries = items.filter(({ dataset }) => dataset.country !== undefined).map(readTitle);
  return {
    areas,
    countries: countries.map((one) => ({
      ...one,
      heading: plain(one.name),
      areas: areas.filter(({ country }) => country === one.name),
    })),
  };
};

const countOf = (places: readonly Place[]): number => {
  const shown = places.filter(isShown);
  return countIn(shown) || (places.every(({ isTown }) => isTown) ? 0 : shown.length);
};

const matches = ({ item, words }: Place, wanted: Wanted): boolean =>
  (!wanted.topic || item.dataset.kind === wanted.topic) &&
  wanted.words.every((word) => words.includes(word));

const isLone = ({ places }: Area): boolean => places.some((place) => place.isLone);

const showArea = (
  { item, places, list, counter, sections }: Area,
  isHere: boolean,
  isOpen: boolean,
): void => {
  const count = countOf(places);
  hide(item, !isHere);
  write(counter, count > 0 ? String(count) : '');
  hide(list, !isOpen);
  for (const section of isHere && isOpen ? sections : []) {
    hide(section.item, !section.places.some(isShown));
    for (const place of section.places) {
      hide(place.item, !isShown(place));
    }
  }
};

export const showMatches = (
  { areas, countries }: Listing,
  inside: readonly Area[] | undefined,
  wanted: Wanted,
): readonly Place[] => {
  const isNamed = (heading: string) =>
    wanted.words.length > 0 && wanted.words.every((word) => heading.includes(word));
  wantedNow.clear();
  for (const place of areas.flatMap(({ places }) => places)) {
    if (matches(place, wanted)) {
      wantedNow.add(place);
    }
  }
  const isHere = (area: Area) => inside?.includes(area) !== false && area.places.some(isShown);
  const found = areas.filter(isHere).flatMap(({ places }) => places.filter(isShown));
  const isNarrow = wanted.words.length > 0 || wanted.topic !== undefined;
  for (const area of areas) {
    const isSearch =
      isNarrow && found.length <= fewEnoughToOpen && (!isNamed(area.heading) || isLone(area));
    showArea(area, isHere(area), inside?.length === 1 || isSearch);
  }
  for (const { item, heading } of countries) {
    item.toggleAttribute('data-named', isNamed(heading));
  }
  return found;
};

export const firstIn = (list: HTMLElement): HTMLElement | null =>
  list.querySelector<HTMLElement>('[data-named] > a') ??
  list.querySelector<HTMLElement>('[data-area]:not([hidden]) > a');

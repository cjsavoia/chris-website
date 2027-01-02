import type { Vector } from '../../robot/matrix.ts';
import { plain, type Wanted } from '../../shared/find/finder.ts';
import { must } from '../../shared/must.ts';
import { dot, middleOf, onSphere, reachOf } from './globe/sphere.ts';

export type Place = {
  readonly item: HTMLElement;
  readonly name: string;
  readonly at: Vector;
  readonly longitude: number;
  readonly latitude: number;
  readonly words: string;
  readonly street: string | undefined;
  readonly address: string | undefined;
  readonly area: Area;
};
export type Area = {
  readonly item: HTMLElement;
  readonly name: string;
  readonly around: string;
  readonly country: string | undefined;
  readonly path: string;
  readonly heading: string;
  readonly list: HTMLElement;
  readonly places: readonly Place[];
  readonly at: Vector;
  readonly reach: number;
};
export type Country = {
  readonly item: HTMLElement;
  readonly name: string;
  readonly path: string;
  readonly areas: readonly Area[];
};
export type Listing = { readonly areas: readonly Area[]; readonly countries: readonly Country[] };

const fewEnoughToOpen = 60;

export const isShown = ({ item }: { readonly item: HTMLElement }): boolean => !item.hidden;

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
      const words = plain(`${one.textContent} ${one.dataset.kind} ${part} ${heading}`);
      places.push({
        ...spot,
        item: one,
        area,
        words,
        street: one.dataset.street,
        address: one.dataset.address,
        name: must(one, 'a', HTMLElement).textContent,
      });
    }
  }
  return area;
};

export const readListing = (list: HTMLElement): Listing => {
  const items = [...list.children].filter((item) => item instanceof HTMLElement);
  const areas = items.filter(({ dataset }) => dataset.area !== undefined).map(readArea);
  const countries = items.filter(({ dataset }) => dataset.area === undefined).map(readTitle);
  return {
    areas,
    countries: countries.map((one) => ({
      ...one,
      areas: areas.filter(({ country }) => country === one.name),
    })),
  };
};

const matches = ({ item, words }: Place, wanted: Wanted): boolean =>
  (!wanted.topic || item.dataset.kind === wanted.topic) &&
  wanted.words.every((word) => words.includes(word));

export const showMatches = (
  { areas, countries }: Listing,
  inside: readonly Area[] | undefined,
  wanted: Wanted,
): readonly Place[] => {
  const isNamed = (heading: string) =>
    wanted.words.length > 0 && wanted.words.every((word) => heading.includes(word));
  for (const area of areas) {
    for (const place of area.places) {
      place.item.hidden = !matches(place, wanted);
    }
    const count = area.places.filter(isShown).length;
    area.item.hidden = count === 0 || inside?.includes(area) === false;
    must(area.item, 'small :last-child', HTMLElement).textContent = String(count);
  }
  for (const { item, name } of countries) {
    item.hidden = !isNamed(plain(name));
  }
  const found = areas.filter(isShown).flatMap(({ places }) => places.filter(isShown));
  const isNarrow = wanted.words.length > 0 || wanted.topic !== undefined;
  for (const { list, heading } of areas) {
    const isSearch = isNarrow && found.length <= fewEnoughToOpen && !isNamed(heading);
    list.hidden = !(inside?.length === 1 || isSearch);
  }
  return found;
};

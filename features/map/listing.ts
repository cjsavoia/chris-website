import { angleBetween, type Position, toVector } from './globe/sphere.ts';
import { showRows } from './rows.ts';

const all = (selector: string): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>(selector),
];

const position = (coordinates = ''): Position => {
  const [latitude = 0, longitude = 0] = coordinates.split(',').map(Number);
  return [longitude, latitude];
};

const plain = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

export const placeItems = all('.map-place').map((element) => ({
  element,
  details: element.querySelector('details'),
  id: element.id,
  name: element.querySelector('h2')?.textContent ?? '',
  kind: element.dataset.kind ?? '',
  region: element.dataset.region ?? '',
  rating: Number(element.dataset.rating),
  at: position(element.dataset.at),
  saved: 'saved' in element.dataset,
  words: ` ${plain(`${element.querySelector('summary')?.textContent} ${element.dataset.find}`)}`,
}));

export type PlaceItem = (typeof placeItems)[number];

export const linkedPlace = (): PlaceItem | undefined => {
  const id = decodeURIComponent(location.hash.slice(1));
  return placeItems.find((place) => place.id === id);
};

const orders: Record<string, (a: PlaceItem, b: PlaceItem) => number> = {
  best: (a, b) => b.rating - a.rating,
  name: (a, b) => a.name.localeCompare(b.name),
  north: (a, b) => b.at[1] - a.at[1],
};

type Results = { readonly found: readonly PlaceItem[]; readonly nearby: readonly PlaceItem[] };

const fewEnough = 12;
const nearbyInRadians = 5 / 3959;

const aroundThem = (found: readonly PlaceItem[], others: readonly PlaceItem[]): PlaceItem[] => {
  const spots = found.map(({ at }) => toVector(at));
  const distance = (place: PlaceItem) =>
    Math.min(...spots.map((spot) => angleBetween(spot, toVector(place.at))));
  return others
    .map((place) => ({ place, away: distance(place) }))
    .filter(({ away }) => away < nearbyInRadians)
    .toSorted((a, b) => a.away - b.away)
    .map(({ place }) => place);
};

const countOf = ({ found, nearby }: Results): string => {
  const places = found.length === 1 ? '1 place' : `${found.length} places`;
  return nearby.length > 0 ? `${places}, then ${nearby.length} more nearby` : places;
};

export const startControls = (onChange: (results: Results) => void): void => {
  const search = document.querySelector<HTMLElement>('.map-search');
  const controls = document.querySelector<HTMLElement>('.map-controls');
  const list = document.querySelector('.map-list ol');
  const count = document.querySelector('.map-count');
  if (!(search && controls && list && count)) {
    return;
  }
  const chosen = (name: string): string =>
    document.querySelector<HTMLInputElement | HTMLSelectElement>(`.map [name="${name}"]`)?.value ??
    '';

  const update = (): Results => {
    const words = plain(chosen('search'))
      .split(/[\s,]+/)
      .filter(Boolean);
    const [region, kind, stars] = [chosen('region'), chosen('kind'), Number(chosen('stars'))];
    const allowed = placeItems.filter(
      (place) =>
        (!region || place.region === region) &&
        (!kind || place.kind === kind) &&
        place.rating >= stars,
    );
    const found = allowed
      .filter((place) => words.every((word) => place.words.includes(` ${word}`)))
      .toSorted(orders[chosen('order')]);
    const nearby =
      words.length > 0 && found.length <= fewEnough
        ? aroundThem(
            found,
            allowed.filter((place) => !found.includes(place)),
          )
        : [];
    for (const { element } of placeItems) {
      element.hidden = true;
    }
    const rows = [...found, ...nearby].map(({ element }) => element);
    list.append(...rows);
    showRows(rows);
    count.textContent = countOf({ found, nearby });
    return { found, nearby };
  };

  const showResults = ({ target }: Event) => {
    const results = update();
    if (!(target instanceof HTMLSelectElement && target.name === 'order')) {
      onChange(results);
    }
  };
  for (const part of [search, controls]) {
    part.hidden = false;
    part.addEventListener('input', showResults);
  }
  update();
};

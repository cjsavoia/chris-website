import type { Position } from './globe/sphere.ts';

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
  words: plain(element.querySelector('summary')?.textContent ?? ''),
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

export const startControls = (onChange: (shown: readonly PlaceItem[]) => void): void => {
  const controls = document.querySelector<HTMLElement>('.map-controls');
  const list = document.querySelector('.map-list ol');
  const count = document.querySelector('.map-count');
  if (!(controls && list && count)) {
    return;
  }
  const chosen = (name: string): string =>
    controls.querySelector<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`)?.value ?? '';

  const update = (): readonly PlaceItem[] => {
    const words = plain(chosen('search')).split(/\s+/);
    const [region, kind, stars] = [chosen('region'), chosen('kind'), Number(chosen('stars'))];
    const matches = (place: PlaceItem) =>
      (!region || place.region === region) &&
      (!kind || place.kind === kind) &&
      place.rating >= stars &&
      words.every((word) => place.words.includes(word));
    const shown = placeItems.filter(matches);
    for (const place of placeItems) {
      place.element.hidden = !shown.includes(place);
    }
    list.append(...placeItems.toSorted(orders[chosen('order')]).map(({ element }) => element));
    count.textContent = shown.length === 1 ? '1 place' : `${shown.length} places`;
    return shown;
  };

  controls.hidden = false;
  controls.addEventListener('input', ({ target }) => {
    const shown = update();
    if (!(target instanceof HTMLSelectElement && target.name === 'order')) {
      onChange(shown);
    }
  });
  update();
};

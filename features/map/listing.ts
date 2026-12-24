export type Position = [longitude: number, latitude: number];

const position = (element: HTMLElement): Position => {
  const [latitude = 0, longitude = 0] = (element.dataset.at ?? '').split(',').map(Number);
  return [longitude, latitude];
};

const all = (selector: string): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>(selector),
];

export const placeItems = all('.map-place').map((element) => ({
  element,
  id: element.id,
  kind: element.dataset.kind ?? '',
  city: element.dataset.city ?? '',
  at: position(element),
}));

export type PlaceItem = (typeof placeItems)[number];

export const cityCenters = all('.map-list section').map((element) => ({
  element,
  home: 'home' in element.dataset,
  at: position(element),
}));

export const linkedPlace = (): PlaceItem | undefined => {
  const id = decodeURIComponent(location.hash.slice(1));
  return placeItems.find((place) => place.id === id);
};

const chosen = (filters: HTMLElement, name: string): string =>
  filters.querySelector<HTMLInputElement>(`[name="${name}"]:checked`)?.value ?? '';

export const startFilters = (onChange: (shown: readonly PlaceItem[]) => void): void => {
  const filters = document.querySelector<HTMLElement>('.map-filters');
  if (!filters) {
    return;
  }
  filters.hidden = false;
  filters.addEventListener('change', () => {
    const [city, kind] = [chosen(filters, 'city'), chosen(filters, 'kind')];
    const matches = (place: PlaceItem) =>
      (!city || place.city === city) && (!kind || place.kind === kind);
    for (const place of placeItems) {
      place.element.hidden = !matches(place);
    }
    for (const { element } of cityCenters) {
      element.hidden = !element.querySelector('.map-place:not([hidden])');
    }
    onChange(placeItems.filter(matches));
  });
};

import type { Vector } from '../../robot/matrix.ts';
import { plain, type Wanted } from '../../shared/find/finder.ts';
import { must } from '../../shared/must.ts';
import { dot, middleOf, onSphere, reachOf } from './globe/sphere.ts';

export type Place = {
  readonly item: HTMLElement;
  readonly name: string;
  readonly at: Vector;
  readonly words: string;
  readonly area: Area;
};
export type Area = {
  readonly item: HTMLElement;
  readonly name: string;
  readonly details: HTMLDetailsElement;
  readonly places: readonly Place[];
  readonly at: Vector;
  readonly reach: number;
};

const fewEnoughToOpen = 60;

export const isShown = ({ item }: Place | Area): boolean => !item.hidden;

const positionIn = ({ dataset }: HTMLElement): Vector => {
  const [longitude = 0, latitude = 0] = (dataset.at ?? '').split(',').map(Number);
  return onSphere({ longitude, latitude });
};

const readArea = (item: HTMLElement): Area => {
  const name = must(item, 'h2', HTMLElement).textContent;
  const around = must(item, 'summary', HTMLElement).textContent;
  const items = [...item.querySelectorAll<HTMLElement>('[data-at]')];
  const spots = items.map(positionIn);
  const middle = middleOf(spots);
  const places: Place[] = [];
  const area: Area = {
    item,
    name,
    places,
    details: must(item, 'details', HTMLDetailsElement),
    at: spots.toSorted((one, other) => dot(other, middle) - dot(one, middle))[0] ?? middle,
    reach: reachOf(spots, middle),
  };
  for (const one of items) {
    places.push({
      item: one,
      area,
      name: must(one, 'a', HTMLElement).textContent,
      at: positionIn(one),
      words: plain(`${one.textContent} ${one.dataset.kind} ${around}`),
    });
  }
  return area;
};

export const readAreas = (list: HTMLElement): readonly Area[] =>
  [...list.children].filter((item) => item instanceof HTMLElement).map(readArea);

const matches = ({ item, words }: Place, wanted: Wanted): boolean =>
  (!wanted.topic || item.dataset.kind === wanted.topic) &&
  wanted.words.every((word) => words.includes(word));

export const showMatches = (areas: readonly Area[], wanted: Wanted): readonly Place[] => {
  for (const { item, places } of areas) {
    for (const place of places) {
      place.item.hidden = !matches(place, wanted);
    }
    const count = places.filter(isShown).length;
    item.hidden = count === 0;
    must(item, 'summary span', HTMLElement).textContent = String(count);
  }
  const found = areas.flatMap(({ places }) => places.filter(isShown));
  if (wanted.words.length > 0) {
    for (const { details } of areas) {
      details.open = found.length <= fewEnoughToOpen;
    }
  }
  return found;
};

export const countOf = (count: number): string =>
  count === 0 ? 'Nothing matches.' : `${count} ${count === 1 ? 'place' : 'places'}`;

import type { Wanted } from '../../shared/find/finder.ts';
import { must } from '../../shared/must.ts';
import type { Choice } from './choice.ts';
import { fillHeader } from './header.ts';
import type { Listing } from './listing.ts';
import { countOf } from './words.ts';

const list = must(document, '.areas', HTMLElement);
const header = must(document, '.chosen', HTMLElement);
const found = must(document, '.found', HTMLElement);

const shownFor = (choice: Choice | undefined, isSearch: boolean): string => {
  if (choice) {
    return choice.areas.length === 1 ? 'city' : 'country';
  }
  return isSearch ? 'found' : 'everywhere';
};

export const showResults = (
  choice: Choice | undefined,
  count: number,
  { words, topic }: Wanted,
): void => {
  const inside = new Set(choice?.areas.map(({ item }) => item.dataset.part));
  found.toggleAttribute('data-none', count === 0);
  found.textContent = count === 0 ? 'Nothing matches.' : countOf(count);
  fillHeader(header, choice);
  list.dataset.shows = shownFor(choice, words.length > 0);
  list.toggleAttribute('data-parted', words.length === 0 && !topic && inside.size !== 1);
  for (const button of list.querySelectorAll<HTMLElement>('[data-opens]')) {
    button.hidden = choice !== undefined && !inside.has(button.dataset.opens);
  }
};

export const markLeft = ({ areas, countries }: Listing, left: Choice | undefined): void => {
  for (const { item } of [...areas, ...countries]) {
    item.toggleAttribute('data-from', item === left?.item);
  }
};

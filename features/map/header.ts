import { must } from '../../shared/must.ts';
import type { Choice } from './choice.ts';
import { countIn, isShown } from './listing.ts';
import { countOf } from './words.ts';

export const fillHeader = (header: HTMLElement, choice: Choice | undefined) => {
  header.hidden = !choice;
  if (!choice) {
    return;
  }
  const { name, around, country, areas } = choice;
  const [before, places] = header.querySelectorAll('small span');
  must(header, 'h2', HTMLElement).textContent = name;
  header.toggleAttribute(
    'data-lone',
    areas.some(({ places: inside }) => inside.some(({ isLone }) => isLone)) && areas.length === 1,
  );
  if (before && places) {
    places.textContent = countOf(
      countIn(areas.flatMap(({ places: inside }) => inside).filter(isShown)),
    );
    const within = around === country?.name ? '' : around;
    before.textContent = within + (within && places.textContent ? ' · ' : '');
  }
};

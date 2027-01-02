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
  if (!(before && places)) {
    return;
  }
  places.textContent = countOf(
    countIn(areas.flatMap(({ places: inside }) => inside).filter(isShown)),
  );
  before.replaceChildren(around === country?.name ? '' : around);
  if (country) {
    const link = document.createElement('a');
    link.href = country.path;
    link.textContent = country.name;
    before.append(around && around !== country.name ? ', ' : '', link);
  }
  before.append((around || country) && places.textContent ? ' · ' : '');
};

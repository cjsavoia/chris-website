import { small } from '../../shared/media.ts';
import { must } from '../../shared/must.ts';
import { createCard } from './card.ts';
import type { Place } from './listing.ts';
import { now } from './now.ts';
import { memory, opening, path } from './parts.ts';
import { showSteps } from './steps.ts';
import { leavePlace, setHash } from './visits.ts';
import { slugOf } from './words.ts';

const townSize = 1500;

export const card = createCard(must(document, '.map', HTMLElement), {
  closed: () => {
    now.picked = undefined;
    setHash('');
    showSteps(path, now.choice, undefined);
    memory.closePlace();
    now.globe?.repaint();
  },
  dismiss: () => leavePlace(card.close),
});

export const pick = (place: Place) => {
  memory.openPlace();
  opening.end();
  card.open(place);
  now.picked = place;
  showSteps(path, now.choice, place);
  if (small.matches) {
    scrollTo({ top: 0, behavior: 'instant' });
  } else {
    place.item.scrollIntoView({ block: 'nearest' });
  }
  now.globe?.focus(place.at);
};

export const showTown = ({ at, item, name }: Place) => {
  card.close();
  setHash(`#${slugOf(name)}`);
  opening.end();
  now.globe?.focus(at, townSize);
  if (!small.matches) {
    item.closest('h3')?.scrollIntoView({ block: 'start' });
  }
};

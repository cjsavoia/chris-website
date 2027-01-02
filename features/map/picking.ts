import { small } from '../../shared/media.ts';
import { must } from '../../shared/must.ts';
import { createCard } from './card.ts';
import { focusOn } from './framing.ts';
import type { Place } from './listing.ts';
import { now } from './now.ts';
import { memory, path } from './parts.ts';
import { showSteps } from './steps.ts';
import { leavePlace, setHash } from './visits.ts';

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
  card.open(place);
  now.picked = place;
  showSteps(path, now.choice, place.isLone ? undefined : place);
  if (small.matches) {
    scrollTo({ top: 0, behavior: 'instant' });
  } else {
    place.item.scrollIntoView({ block: 'nearest' });
  }
  focusOn(now.globe, place);
};

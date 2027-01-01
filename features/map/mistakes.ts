import type { Mistake } from '../../shared/mistake.ts';

export const mistakes: readonly Mistake[] = [
  {
    file: 'features/map/globe/sphere.ts',
    from: 'center.longitude - x',
    to: 'center.longitude + x',
    caughtBy: 'a press on the globe opens the area there, also after a turn and a zoom',
  },
  {
    file: 'features/map/listing.ts',
    from: 'wanted.words.every(',
    to: 'wanted.words.some(',
    caughtBy: 'a visitor narrows the places by word and kind',
  },
  {
    file: 'features/map/browser.ts',
    from: 'scrollBy({',
    to: 'void ({',
    caughtBy: 'an area stays under the pointer when the one above it closes',
  },
  {
    file: 'features/map/content.sql',
    from: "'Eiffel Tower', 'Sights', 48.858",
    to: "'Eiffel Tower', 'Sights', 38.858",
    caughtBy: 'every place is close to the rest of its area, and every area has a place',
  },
  {
    file: 'features/map/style.css',
    from: 'width: min(100%, 50svh);',
    to: 'width: 100svh;',
    caughtBy: 'on a phone, the globe and the first area share the screen',
  },
  {
    file: 'features/map/style.css',
    from: 'scroll-margin-top: 200vh;',
    to: '',
    caughtBy: 'on a phone, a link to an area shows the globe and the area together',
  },
];

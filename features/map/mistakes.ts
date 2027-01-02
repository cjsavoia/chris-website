import type { Mistake } from '../../shared/mistake.ts';

export const mistakes: readonly Mistake[] = [
  {
    file: 'features/map/globe/camera.ts',
    from: '-x1 * reach',
    to: 'x1 * reach',
    caughtBy: 'a press on the globe opens the city there, also after a turn and a zoom',
  },
  {
    file: 'features/map/globe/camera.ts',
    from: '[ground, 1], [under, -1]',
    to: '[ground, 0]',
    caughtBy: 'a spot stays under the finger while a visitor zooms, 900 times',
  },
  {
    file: 'features/map/covering.ts',
    from: 'bottom - card.getBoundingClientRect().top',
    to: '0',
    caughtBy:
      'on a phone, a picked place is between the search and its card, and the robot makes room',
  },
  {
    file: 'features/map/listing.ts',
    from: 'wanted.words.every((word) => words.includes(word))',
    to: 'wanted.words.some((word) => words.includes(word))',
    caughtBy: 'a visitor finds a place by its words, and the city it is in',
  },
  {
    file: 'features/map/kinds.ts',
    from: '.filter(({ count }) => count > 0)',
    to: '',
    caughtBy: 'a city comes first, then only the kinds it has, and back leads out again',
  },
  {
    file: 'features/map/visits.ts',
    from: "addEventListener('popstate'",
    to: "addEventListener('never'",
    caughtBy: 'a city comes first, then only the kinds it has, and back leads out again',
  },
  {
    file: 'features/map/browser.ts',
    from: "finder.name(next?.name ?? '', kindIn(next, readAddress('kind')));",
    to: "finder.name(next?.name ?? '');",
    caughtBy: 'a country is found by name, lists its cities, and passes the kind on',
  },
  {
    file: 'shared/find/typing.ts',
    from: 'input.selectionStart === input.selectionEnd',
    to: 'input.value',
    caughtBy: 'typing over a city searches everywhere',
  },
  {
    file: 'features/map/card.ts',
    from: 'latitude},$',
    to: 'longitude},$',
    caughtBy: 'a place shows its note, opens in both maps and has its own link',
  },
  {
    file: 'features/map/where.ts',
    from: '[street, locality, areaOf',
    to: '[street, areaOf',
    caughtBy: 'a place says what and where it is, and its street copies the whole address',
  },
  {
    file: 'features/map/card.ts',
    from: 'next.street',
    to: 'next',
    caughtBy: 'a place without an address has nothing to copy',
  },
  {
    file: 'features/map/file.ts',
    from: 'one.longitude},$',
    to: 'one.latitude},$',
    caughtBy: 'a city and a place can be shared, and a city exported',
  },
  {
    file: 'features/map/content.sql',
    from: "'Eiffel Tower', 'Sights', 48.858",
    to: "'Eiffel Tower', 'Sights', 38.858",
    caughtBy: 'every place is close to the rest of its area, and every area has a place',
  },
  {
    file: 'features/map/style.css',
    from: 'height: 54svh;',
    to: 'height: 100svh;',
    caughtBy: 'on a phone, the globe and the first city share the screen',
  },
  {
    file: 'features/map/card.css',
    from: 'display: block;\n  padding-right: 2rem;',
    to: '',
    caughtBy: 'a long name stays clear of the button that closes its card',
  },
  {
    file: 'features/map/card.css',
    from: 'position: fixed;',
    to: '',
    caughtBy: 'on a phone, a link to a place shows its card over the globe',
  },
  {
    file: 'features/map/globe/names.ts',
    from: '(isArea(look) ? text.toUpperCase() : text)',
    to: 'text',
    caughtBy: 'areas are in spaced capitals, and places are not',
  },
  {
    file: 'features/map/content.sql',
    from: "('Providence', 'Federal Hill', 41.8",
    to: "('Providence', 'Federal Hill', 48.8",
    caughtBy: 'every neighborhood is in its city',
  },
  {
    file: 'features/map/groups.ts',
    from: '  .where(not(place.closed))\n',
    to: '',
    caughtBy: 'a closed place keeps its row, and is nowhere on the site',
  },
];

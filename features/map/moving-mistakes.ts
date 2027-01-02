import type { Mistake } from '../../shared/mistake.ts';

export const mistakes: readonly Mistake[] = [
  {
    file: 'features/map/globe/camera.ts',
    from: 'longitude - (x1',
    to: 'longitude + (x1',
    caughtBy: 'the globe follows the finger that turns it',
  },
  {
    file: 'features/map/globe/camera.ts',
    from: '[ground, 1], [under, -1]',
    to: '[ground, 0]',
    caughtBy: 'a spot stays under the finger while a visitor zooms, 900 times',
  },
  {
    file: 'features/map/globe/camera.ts',
    from: 'lower - (above * kept) / height',
    to: 'lower',
    caughtBy: 'on a phone, a picked place is between the search and its card',
  },
  {
    file: 'features/map/layout.css',
    from: '--full: 64svh;',
    to: '--full: 100svh;',
    caughtBy: 'on a phone, the globe and the start of the list share the screen',
  },
  {
    file: 'features/map/layout.css',
    from: '    --tall: 52svh;',
    to: '',
    caughtBy: 'on a phone 390 wide, the map has half the screen, and room is left with a card',
  },
  {
    file: 'features/map/globe/flight.ts',
    from: '% 360) + 540) % 360) - 180',
    to: '% 360) + 540) % 360) + 180',
    caughtBy: 'a flight between two cities takes the short way, and never passes over a pole',
  },
  {
    file: 'features/map/memory.ts',
    from: 'globe()?.goTo(view.stop)',
    to: 'globe()?.stop()',
    caughtBy:
      'the arrow, past its country, leads from a city back to the same list and the same globe',
  },
  {
    file: 'features/map/steps.ts',
    from: 'place ? linkTo(choice) : standingAt(choice)',
    to: 'standingAt(choice)',
    caughtBy: 'the search bar leads up to the city and its country, and leaves the place out',
  },
  {
    file: 'features/map/swipe.ts',
    from: 'swipe.isDown = along > Math.abs(across)',
    to: 'swipe.isDown = false',
    caughtBy: 'a swipe down closes the card, and any other swipe is left to the page',
  },
  {
    file: 'features/map/layout.css',
    from: 'top: calc(var(--least) - var(--tall));',
    to: 'top: auto;',
    caughtBy: 'the map stays in view and shrinks while the list scrolls',
  },
  {
    file: 'features/map/globe/towers.ts',
    from: 'least + (dots.picked - least) * focusAt(zoom)',
    to: 'dots.picked',
    caughtBy: 'the marker of a picked place shrinks with the map, and stays bigger than the rest',
  },
  {
    file: 'features/map/layout.css',
    from: 'body:has(.map) .beside {\n    z-index: 5;',
    to: 'body:has(.map) .beside {\n    z-index: 1;',
    caughtBy: 'the menu stays on top after a visitor comes back from a city',
  },
  {
    file: 'features/map/globe/fit.ts',
    from: '|| aim.zoom < step',
    to: '|| aim.zoom > 0',
    caughtBy: 'every city opens with its places in view, on a phone',
  },
  {
    file: 'features/map/globe/fit.ts',
    from: '(isInView && !isHalfway(camera))',
    to: 'isInView',
    caughtBy: 'no city opens halfway between its land and its streets, on a phone',
  },
  {
    file: 'features/map/globe/streets.ts',
    from: 'isNear: (camera) => clearnessOf(camera, layers.main) > 0,',
    to: 'isNear: () => false,',
    caughtBy: 'no frame on the way into a city and back is empty',
  },
  {
    file: 'features/map/world-parts.ts',
    from: 'item.dataset.top !== top',
    to: 'false',
    caughtBy:
      'on a phone, only one part of the list is open, and the one just tapped stays in view',
  },
  {
    file: 'features/map/world-parts.ts',
    from: 'item.dataset.group !== group',
    to: 'false',
    caughtBy:
      'on a phone, only one part of the list is open, and the one just tapped stays in view',
  },
  {
    file: 'features/map/world-parts.css',
    from: 'scroll-margin-top: var(--least);',
    to: '',
    caughtBy:
      'on a phone, only one part of the list is open, and the one just tapped stays in view',
  },
  {
    file: 'features/map/globe/camera.ts',
    from: 'underSearch = 0.45',
    to: 'underSearch = 1.3',
    caughtBy: 'on a phone, the globe reaches up behind the search bar',
  },
  {
    file: 'features/map/moves.ts',
    from: 'typingPause = 400',
    to: 'typingPause = 0',
    caughtBy: 'the map waits until a visitor stops typing, and the list does not',
  },
  {
    file: 'features/map/picking.ts',
    from: 'place.isLone ? undefined : place',
    to: 'place',
    caughtBy: 'a town without places opens its card at once, and the arrow leads straight out',
  },
  {
    file: 'features/map/results.ts',
    from: '.top < covered',
    to: '.top < -9999',
    caughtBy: 'a search from deep in the list starts at its first result, 390 wide',
  },
];

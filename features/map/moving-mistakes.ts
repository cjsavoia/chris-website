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
    from: 'lower - above / height',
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
    file: 'features/map/globe/towers.ts',
    from: ' && beyond >= 0',
    to: '',
    caughtBy: 'the laser reaches Boston first, and cities far away later',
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
    file: 'features/map/globe/flight.ts',
    from: 'climb > 0 || aside > 0 ? turning + aside * (1 - overlap) : 0',
    to: '0',
    caughtBy:
      'the way to San Diego turns to it first, then keeps it in the middle, and is the same back',
  },
  {
    file: 'features/map/building.ts',
    from: 'willEtch() ? 0 : 1',
    to: '1',
    caughtBy: 'the dots wait for the laser, and are all there if it never comes',
  },
  {
    file: 'features/map/opening.ts',
    from: "['pointerdown', 'wheel', 'scroll']",
    to: "['wheel', 'scroll']",
    caughtBy: 'a touch on the globe finishes the opening at once',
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
    file: 'features/map/globe/close.ts',
    from: 'zoomStep = 3',
    to: 'zoomStep = 1.01',
    caughtBy:
      'two taps on plus go from a city to its streets, and two on minus bring the same view back',
  },
  {
    file: 'features/map/opening.ts',
    from: 'stage.hidden = true',
    to: 'stage.hidden = false',
    caughtBy: 'the robot leaves when a visitor picks a city, and stays away',
  },
  {
    file: 'features/map/layout.css',
    from: 'body:has(.map) .beside {\n    z-index: 5;',
    to: 'body:has(.map) .beside {\n    z-index: 1;',
    caughtBy: 'the menu stays in view once the robot has left',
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
    caughtBy: 'no city opens halfway between its land and its streets, on a desktop',
  },
  {
    file: 'features/map/globe/streets.ts',
    from: 'isNear: (camera) => clearnessOf(camera, layers.main) > 0,',
    to: 'isNear: () => false,',
    caughtBy: 'no frame on the way into a city and back is empty',
  },
];

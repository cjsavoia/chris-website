import { linkedPlace, startFilters } from './listing.ts';
import { showPictures } from './pictures.ts';
import { drawMap } from './world.ts';

const canvas = document.querySelector<HTMLElement>('.map-canvas');
const status = document.querySelector('.map-status');

const tryToDraw = (container: HTMLElement): ReturnType<typeof drawMap> | undefined => {
  try {
    return drawMap(container);
  } catch {
    status?.append("This browser can't draw the map. Every place is still in the list.");
    return;
  }
};

const world = canvas ? tryToDraw(canvas) : undefined;

const showLinked = () => {
  const place = linkedPlace();
  if (place) {
    world?.visit(place);
  }
};

showPictures();
startFilters((shown) => world?.show(shown));
addEventListener('hashchange', showLinked);
document.querySelector('.map-list')?.addEventListener('click', ({ target }) => {
  if (target instanceof HTMLAnchorElement && target.hash === location.hash) {
    showLinked();
  }
});
showLinked();

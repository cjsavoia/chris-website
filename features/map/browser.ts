import { type PlaceItem, placeItems, startControls } from './listing.ts';
import { closePlaces, openPlace, showPictures, startOpening } from './opening.ts';
import { drawMap } from './world.ts';

const canvas = document.querySelector<HTMLElement>('.map-canvas');
const status = document.querySelector('.map-status');

const tryToDraw = (container: HTMLElement): ReturnType<typeof drawMap> | undefined => {
  try {
    return drawMap(container, openPlace);
  } catch {
    status?.append("This browser can't draw the map. Every place is still in the list.");
    return;
  }
};

const world = canvas ? tryToDraw(canvas) : undefined;
let shown: readonly PlaceItem[] = placeItems;

startControls(({ found, nearby }) => {
  shown = [...found, ...nearby];
  world?.show(shown, found);
});
showPictures();
startOpening(
  (place) => world?.visit(place),
  () => world?.leave(),
);
if (!location.hash) {
  world?.leave();
}
document.querySelector('.map-back')?.addEventListener('click', closePlaces);
document.querySelector('.map-surprise')?.addEventListener('click', () => {
  const place = shown[Math.floor(Math.random() * shown.length)];
  if (place) {
    openPlace(place);
  }
});

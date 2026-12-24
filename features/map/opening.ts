import { angleBetween, type Position, toVector } from './globe/sphere.ts';
import { sunHeight } from './globe/sun.ts';
import { linkedPlace, type PlaceItem, placeItems } from './listing.ts';

const earthInMiles = 3958.8;
const boston: Position = [-71.0589, 42.3601];

const describeSky = (at: Position): string => {
  const height = Math.round(sunHeight(at, Date.now()));
  return height >= 0
    ? `The sun is ${height}° above the horizon there right now.`
    : `It's dark there right now, with the sun ${-height}° below the horizon.`;
};

const describe = (at: Position): string => {
  const miles = Math.round(angleBetween(toVector(boston), toVector(at)) * earthInMiles);
  const away = miles > 0 ? `${miles.toLocaleString('en-US')} miles from Boston. ` : '';
  return away + describeSky(at);
};

export const showPictures = (): void => {
  for (const { element, id } of placeItems) {
    const frame = element.querySelector('.map-picture');
    if (frame) {
      const picture = new Image(640, 360);
      picture.alt = '';
      picture.loading = 'lazy';
      picture.addEventListener('error', () => frame.remove());
      picture.src = `/previews/${id}`;
      frame.append(picture);
    }
  }
};

export const openPlace = (place: PlaceItem): void => {
  if (place.details) {
    place.element.hidden = false;
    place.details.open = true;
  }
};

export const closePlaces = (): void => {
  for (const { details } of placeItems) {
    if (details) {
      details.open = false;
    }
  }
};

export const startOpening = (onOpen: (place: PlaceItem) => void, onClose: () => void): void => {
  history.scrollRestoration = 'manual';
  for (const place of placeItems) {
    place.details?.addEventListener('toggle', () => {
      if (place.details?.open) {
        history.replaceState(null, '', `#${place.id}`);
        place.element.querySelector('.map-sky')?.replaceChildren(describe(place.at));
        place.element.scrollIntoView({ behavior: 'instant', block: 'start' });
        onOpen(place);
      } else if (linkedPlace() === place) {
        history.replaceState(null, '', location.pathname);
        onClose();
      }
    });
  }
  const follow = () => {
    const place = linkedPlace();
    if (place) {
      openPlace(place);
    }
  };
  addEventListener('hashchange', follow);
  follow();
};

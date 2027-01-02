import { must } from '../../shared/must.ts';
import type { Place } from './listing.ts';
import { copy, share } from './share.ts';
import { slugOf } from './words.ts';

export type Card = {
  readonly open: (place: Place) => void;
  readonly close: () => void;
};

const nearby = 0.05;

const onAppleMaps = ({ name, longitude, latitude }: Place): string => {
  const address = new URL('https://maps.apple.com/search');
  address.searchParams.set('query', name);
  address.searchParams.set('center', `${latitude},${longitude}`);
  address.searchParams.set('span', `${nearby},${nearby}`);
  return address.href;
};

const linkTo = ({ name, area }: Place): string => `${location.origin}${area.path}#${slugOf(name)}`;

export const createCard = (holder: HTMLElement, closed: () => void): Card => {
  const parts = must(holder, 'template', HTMLTemplateElement).content;
  const card = must(parts, '.card', HTMLElement);
  const [apple, google] = card.querySelectorAll('a');
  const copier = must(parts, '.copy', HTMLElement);
  const [sharer, closer] = card.querySelectorAll('button');
  let place: Place | undefined;

  const close = () => {
    if (!place) {
      return;
    }
    const { item } = place;
    const isInside = item.contains(document.activeElement);
    place = undefined;
    item.removeAttribute('data-picked');
    card.remove();
    copier.remove();
    if (isInside) {
      item.querySelector('a')?.focus({ preventScroll: true });
    }
    closed();
  };

  copier.addEventListener('click', () => {
    if (place?.address) {
      void copy(copier, place.address);
    }
  });
  sharer?.addEventListener('click', () => {
    if (place) {
      share(sharer, linkTo(place), place.name);
    }
  });
  closer?.addEventListener('click', close);
  document.addEventListener('keydown', ({ key }) => {
    if (key === 'Escape') {
      close();
    }
  });

  return {
    close,
    open: (next) => {
      close();
      place = next;
      if (apple && google) {
        apple.href = onAppleMaps(next);
        google.href = must(next.item, 'a', HTMLAnchorElement).href;
      }
      if (next.street) {
        must(copier, 'span', HTMLElement).textContent = next.street;
        copier.setAttribute('aria-label', `Copy address, ${next.street}`);
        must(next.item, '.where', HTMLElement).after(copier);
      }
      next.item.setAttribute('data-picked', '');
      next.item.append(card);
    },
  };
};

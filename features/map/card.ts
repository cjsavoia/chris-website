import { calm, small } from '../../shared/media.ts';
import { must } from '../../shared/must.ts';
import type { Place } from './listing.ts';
import { copy, share } from './share.ts';
import { enableSwipe } from './swipe.ts';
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

const grow = (slot: HTMLElement): void => {
  slot.animate(
    [
      { height: 0, opacity: 0 },
      { height: `${slot.offsetHeight}px`, opacity: 1 },
    ],
    {
      duration: calm.matches ? 0 : 280,
      easing: 'cubic-bezier(0.3, 0, 0.1, 1)',
    },
  );
};

export const createCard = (
  holder: HTMLElement,
  { closed, dismiss }: { readonly closed: () => void; readonly dismiss: () => void },
): Card => {
  const parts = must(holder, 'template', HTMLTemplateElement).content;
  const card = must(parts, '.card', HTMLElement);
  const [apple, google] = card.querySelectorAll('a');
  const copier = must(parts, '.copy', HTMLElement);
  const [sharer, closer] = card.querySelectorAll('button');
  const slot = must(holder, '.slot', HTMLElement);
  const gap = document.createComment('');
  let place: Place | undefined;

  const drop = (): boolean => {
    if (!place) {
      return false;
    }
    const { item } = place;
    const isInside = item.contains(document.activeElement);
    place = undefined;
    item.removeAttribute('data-picked');
    card.remove();
    copier.remove();
    gap.replaceWith(item);
    if (isInside) {
      item.querySelector('a')?.focus({ preventScroll: true });
    }
    return true;
  };
  const close = () => {
    if (drop()) {
      closed();
    }
  };

  copier.addEventListener('click', () => {
    if (place) {
      void copy(copier, place.copied);
    }
  });
  sharer?.addEventListener('click', () => {
    if (place) {
      share(sharer, linkTo(place), place.name);
    }
  });
  closer?.addEventListener('click', dismiss);
  enableSwipe(slot, dismiss);
  document.addEventListener('keydown', ({ key }) => {
    if (key === 'Escape' && place) {
      dismiss();
    }
  });

  return {
    close,
    open: (next) => {
      const isSwap = drop();
      place = next;
      if (apple && google) {
        apple.href = onAppleMaps(next);
        google.href = must(next.item, 'a', HTMLAnchorElement).href;
      }
      const { noun, shown } = next.copied;
      const label = `Copy ${noun}`;
      must(copier, 'span', HTMLElement).textContent = shown || label;
      copier.setAttribute('aria-label', [label, shown].filter(Boolean).join(', '));
      must(next.item, '.where', HTMLElement).after(copier);
      next.item.setAttribute('data-picked', '');
      next.item.append(card);
      if (small.matches) {
        next.item.replaceWith(gap);
        slot.append(next.item);
        if (!isSwap) {
          grow(slot);
        }
      }
    },
  };
};

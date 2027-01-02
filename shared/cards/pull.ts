import { pullOut } from '../find/zap.ts';
import { calm } from '../media.ts';
import { must } from '../must.ts';

const inView = 0.9;

export const pullExport = (search: HTMLElement) => {
  const place = document.querySelector<HTMLElement>('.export');
  if (!place) {
    return;
  }
  const link = must(place, 'a', HTMLElement);
  const opener = must(search, '.opener', HTMLElement);

  new IntersectionObserver(
    (entries) => {
      const ratio = entries.at(-1)?.intersectionRatio ?? 0;
      if (ratio >= inView && place.hasAttribute('data-waiting')) {
        place.removeAttribute('data-waiting');
        pullOut(opener, link);
      } else if (ratio === 0) {
        place.toggleAttribute('data-waiting', !calm.matches);
      }
    },
    { threshold: [0, inView] },
  ).observe(place);
};

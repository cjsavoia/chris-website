import { must } from '../../shared/must.ts';
import { zapInto, zapOut } from './zap.ts';

const roomToUnfold = 64;

export const enableSettings = (search: HTMLElement) => {
  const opener = must(search, '.opener', HTMLButtonElement);
  const settings = must(search, '.settings', HTMLElement);
  const subtitle = must(document, '.top > p', HTMLElement);
  const topics = must(search, '.topics', HTMLElement);
  const isOpen = () => opener.getAttribute('aria-expanded') === 'true';
  const open = (wanted: boolean) => opener.setAttribute('aria-expanded', String(wanted));

  opener.addEventListener('click', () => open(!isOpen()));
  settings.addEventListener('click', ({ target }) => {
    if (target instanceof Element && target.closest('input, [data-topic]')) {
      open(false);
    }
  });
  document.addEventListener('pointerdown', ({ target }) => {
    if (target instanceof Node && !settings.contains(target) && !opener.contains(target)) {
      open(false);
    }
  });
  document.addEventListener('keydown', ({ key }) => {
    if (key === 'Escape' && isOpen()) {
      open(false);
      opener.focus();
    }
  });
  const fold = (wanted: boolean) => {
    if (wanted === search.hasAttribute('data-folded')) {
      return;
    }
    if (wanted && !isOpen()) {
      zapInto(opener, topics, search);
    }
    search.toggleAttribute('data-folded', wanted);
    if (!(wanted || isOpen())) {
      zapOut(opener, topics);
    }
  };
  new IntersectionObserver((entries) => fold(!entries.at(-1)?.isIntersecting), {
    rootMargin: `${roomToUnfold}px 0px 0px`,
  }).observe(subtitle);
};

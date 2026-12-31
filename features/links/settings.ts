import { must } from '../../shared/must.ts';

const roomToUnfold = 64;

export const enableSettings = (search: HTMLElement) => {
  const opener = must(search, '.opener', HTMLButtonElement);
  const settings = must(search, '.settings', HTMLElement);
  const title = must(document, '.top h1', HTMLElement);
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
  new IntersectionObserver(
    (entries) => search.toggleAttribute('data-folded', !entries.at(-1)?.isIntersecting),
    { rootMargin: `${roomToUnfold}px 0px 0px` },
  ).observe(title);
};

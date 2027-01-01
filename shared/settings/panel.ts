import { must } from '../must.ts';

export type Panel = { readonly opener: HTMLButtonElement; readonly isOpen: () => boolean };

export const enablePanel = (holder: HTMLElement): Panel => {
  const opener = must(holder, '.opener', HTMLButtonElement);
  const settings = must(holder, '.settings', HTMLElement);
  const isOpen = () => opener.getAttribute('aria-expanded') === 'true';
  const open = (wanted: boolean) => opener.setAttribute('aria-expanded', String(wanted));

  opener.addEventListener('click', () => open(!isOpen()));
  settings.addEventListener('click', ({ target }) => {
    if (target instanceof Element && target.closest('[type="radio"], [data-topic]')) {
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
  holder.hidden = false;
  return { opener, isOpen };
};

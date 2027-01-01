import { must } from '../shared/must.ts';

export type Panel = { readonly opener: HTMLButtonElement; readonly isOpen: () => boolean };

export const enablePanel = (
  holder: HTMLElement,
  { closedBy = '', toggled }: { readonly closedBy?: string; readonly toggled?: () => void } = {},
): Panel => {
  const opener = must(holder, '.opener', HTMLButtonElement);
  const settings = must(holder, '.settings', HTMLElement);
  const isOpen = () => opener.getAttribute('aria-expanded') === 'true';
  const open = (wanted: boolean) => {
    if (wanted !== isOpen()) {
      opener.setAttribute('aria-expanded', String(wanted));
      toggled?.();
    }
  };

  opener.addEventListener('click', () => open(!isOpen()));
  settings.addEventListener('click', ({ target }) => {
    if (
      target instanceof Element &&
      target.closest(`[type="radio"]${closedBy && `, ${closedBy}`}`)
    ) {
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

import type { Style } from './arm/renderer.ts';
import type { Tool } from './arm/tools.ts';

type Choice = { readonly tool: Tool; readonly style: Style };

export const enableSwitches = (holder: HTMLElement, choose: (choice: Choice) => void) => {
  const opener = holder.querySelector('button');
  const isChosen = (option: string) => Boolean(holder.querySelector(`[value="${option}"]:checked`));
  const read = () =>
    choose({
      tool: isChosen('laser') ? 'laser' : 'gripper',
      style: isChosen('drawing') ? 'drawing' : 'scan',
    });
  const isOpen = () => opener?.getAttribute('aria-expanded') === 'true';
  const open = (wanted: boolean) => opener?.setAttribute('aria-expanded', String(wanted));

  opener?.addEventListener('click', () => open(!isOpen()));
  holder.addEventListener('change', () => {
    read();
    open(false);
  });
  document.addEventListener('pointerdown', ({ target }) => {
    if (target instanceof Node && !holder.contains(target)) {
      open(false);
    }
  });
  document.addEventListener('keydown', ({ key }) => {
    if (key === 'Escape' && isOpen()) {
      open(false);
      opener?.focus();
    }
  });
  read();
  holder.hidden = false;
};

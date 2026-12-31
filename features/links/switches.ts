import { must } from '../../shared/must.ts';
import { type Choice, keepForThisVisit } from './opening.ts';

export const enableSwitches = (holder: HTMLElement, choose: (choice: Choice) => void) => {
  const opener = must(holder, 'button', HTMLButtonElement);
  const isChosen = (option: string) => Boolean(holder.querySelector(`[value="${option}"]:checked`));
  const read = (): Choice => ({
    tool: isChosen('laser') ? 'laser' : 'gripper',
    style: isChosen('drawing') ? 'drawing' : 'scan',
  });
  const isOpen = () => opener.getAttribute('aria-expanded') === 'true';
  const open = (wanted: boolean) => opener.setAttribute('aria-expanded', String(wanted));

  opener.addEventListener('click', () => open(!isOpen()));
  holder.addEventListener('change', () => {
    const choice = read();
    keepForThisVisit(choice);
    choose(choice);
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
      opener.focus();
    }
  });
  choose(read());
  holder.hidden = false;
};

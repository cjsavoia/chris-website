import { writeAddress } from './address.ts';
import type { Style } from './arm/renderer.ts';
import type { Tool } from './arm/tools.ts';

export type Choice = {
  readonly tool: Tool;
  readonly style: Style;
  readonly layout: 'list' | 'grid';
};

export const usual: Choice = { tool: 'gripper', style: 'scan', layout: 'list' };

export const removeRobotSwitches = (holder: HTMLElement) => {
  for (const part of holder.querySelectorAll(
    '#tool, #view, [aria-labelledby="tool"], [aria-labelledby="view"]',
  )) {
    part.remove();
  }
};

export const enableSwitches = (holder: HTMLElement, choose: (choice: Choice) => void) => {
  const isChosen = (option: string) => Boolean(holder.querySelector(`[value="${option}"]:checked`));
  const read = (): Choice => ({
    tool: isChosen('laser') ? 'laser' : 'gripper',
    style: isChosen('light') ? 'drawing' : 'scan',
    layout: isChosen('grid') ? 'grid' : 'list',
  });
  holder.addEventListener('change', ({ target }) => {
    if (target instanceof HTMLInputElement) {
      writeAddress(target.name, target.defaultChecked ? undefined : target.value);
    }
    choose(read());
  });
  choose(read());
  holder.hidden = false;
};

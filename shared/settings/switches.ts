import { must } from '../must.ts';
import type { Style } from '../robot/renderer.ts';
import type { Tool } from '../robot/tools.ts';

export type Choice = {
  readonly tool: Tool;
  readonly style: Style;
  readonly layout: 'list' | 'grid';
};

export const usual: Choice = { tool: 'gripper', style: 'scan', layout: 'list' };

const holder = (): HTMLElement => must(document, '.switches', HTMLElement);

export const chosen = (): Choice => {
  const isChosen = (option: string) =>
    Boolean(holder().querySelector(`[value="${option}"]:checked`));
  return {
    tool: isChosen('laser') ? 'laser' : 'gripper',
    style: isChosen('light') ? 'drawing' : 'scan',
    layout: isChosen('grid') ? 'grid' : 'list',
  };
};

export const whenChosen = (act: (choice: Choice) => void): void =>
  holder().addEventListener('change', () => act(chosen()));

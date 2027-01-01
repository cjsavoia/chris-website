import { must } from '../must.ts';
import type { Style } from '../robot/renderer.ts';
import type { Choosable } from '../robot/stand.ts';

export type Choice = {
  readonly tool: Choosable;
  readonly speed: number;
  readonly style: Style;
  readonly layout: 'list' | 'grid';
};

export const usual: Choice = { tool: 'gripper', speed: 1, style: 'scan', layout: 'list' };

const holder = (): HTMLElement => must(document, '.switches', HTMLElement);

const slider = () => must(holder(), '[type="range"]', HTMLInputElement);

export const chosen = (): Choice => {
  const isChosen = (option: string) =>
    Boolean(holder().querySelector(`[value="${option}"]:checked`));
  return {
    tool: isChosen('laser') ? 'laser' : 'gripper',
    speed: slider().valueAsNumber / Number(slider().max),
    style: isChosen('light') ? 'drawing' : 'scan',
    layout: isChosen('grid') ? 'grid' : 'list',
  };
};

export const whenChosen = (act: (choice: Choice) => void): void =>
  holder().addEventListener('input', () => act(chosen()));

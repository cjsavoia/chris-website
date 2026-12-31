import { type Choice, keepForThisVisit } from './opening.ts';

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
    style: isChosen('drawing') ? 'drawing' : 'scan',
    layout: isChosen('grid') ? 'grid' : 'list',
  });
  holder.addEventListener('change', () => {
    const choice = read();
    keepForThisVisit(choice);
    choose(choice);
  });
  choose(read());
  holder.hidden = false;
};

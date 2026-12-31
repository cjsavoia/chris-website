import type { Style } from './arm/renderer.ts';
import type { Tool } from './arm/tools.ts';

export type Choice = { readonly tool: Tool; readonly style: Style };

const choices: readonly Choice[] = [
  { tool: 'gripper', style: 'scan' },
  { tool: 'gripper', style: 'drawing' },
  { tool: 'laser', style: 'scan' },
  { tool: 'laser', style: 'drawing' },
];

const nameOf = ({ tool, style }: Choice): string => `${tool} ${style}`;

const use = <Result>(action: () => Result): Result | undefined => {
  try {
    return action();
  } catch {
    return undefined;
  }
};

export const keepForThisVisit = (choice: Choice): void =>
  use(() => sessionStorage.setItem('chosen', nameOf(choice)));

export const firstChoice = (): Choice | undefined => {
  const kept = use(() => sessionStorage.getItem('chosen'));
  const last = use(() => localStorage.getItem('last'));
  const fresh = choices.filter((one) => nameOf(one) !== last);
  const choice =
    choices.find((one) => nameOf(one) === kept) ?? fresh[Math.floor(Math.random() * fresh.length)];
  if (choice) {
    use(() => localStorage.setItem('last', nameOf(choice)));
  }
  return choice;
};

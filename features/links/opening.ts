import type { Style } from './arm/renderer.ts';
import type { Tool } from './arm/tools.ts';

export type Choice = { readonly tool: Tool; readonly style: Style };

const usual: Choice = { tool: 'gripper', style: 'scan' };
const choices: readonly Choice[] = [
  usual,
  { tool: 'gripper', style: 'drawing' },
  { tool: 'laser', style: 'scan' },
  { tool: 'laser', style: 'drawing' },
];

const nameOf = ({ tool, style }: Choice): string => `${tool} ${style}`;

const ifStorageIsAllowed = <Result>(action: () => Result): Result | undefined => {
  try {
    return action();
  } catch {
    return undefined;
  }
};

export const keepForThisVisit = (choice: Choice): void =>
  ifStorageIsAllowed(() => sessionStorage.setItem('chosen', nameOf(choice)));

export const firstChoice = (): Choice => {
  const chosen = ifStorageIsAllowed(() => sessionStorage.getItem('chosen'));
  const last = ifStorageIsAllowed(() => localStorage.getItem('last'));
  const fresh = choices.filter((one) => nameOf(one) !== last);
  const kept = choices.find((one) => nameOf(one) === chosen);
  const choice = kept ?? fresh[Math.floor(Math.random() * fresh.length)] ?? usual;
  ifStorageIsAllowed(() => localStorage.setItem('last', nameOf(choice)));
  return choice;
};

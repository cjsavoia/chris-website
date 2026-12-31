import type { Style } from './arm/renderer.ts';
import type { Tool } from './arm/tools.ts';

type Layout = 'list' | 'grid';
export type Choice = { readonly tool: Tool; readonly style: Style; readonly layout: Layout };

export const usual: Choice = { tool: 'gripper', style: 'scan', layout: 'list' };
const openings: readonly Choice[] = [
  usual,
  { ...usual, style: 'drawing' },
  { ...usual, tool: 'laser' },
  { ...usual, tool: 'laser', style: 'drawing' },
];
const choices = openings.flatMap((one): Choice[] => [one, { ...one, layout: 'grid' }]);

const nameOf = ({ tool, style, layout }: Choice): string => `${tool} ${style} ${layout}`;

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
  const fresh = openings.filter((one) => nameOf(one) !== last);
  const kept = choices.find((one) => nameOf(one) === chosen);
  const choice = kept ?? fresh[Math.floor(Math.random() * fresh.length)] ?? usual;
  ifStorageIsAllowed(() => localStorage.setItem('last', nameOf({ ...choice, layout: 'list' })));
  return choice;
};

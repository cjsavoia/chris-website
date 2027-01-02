import { must } from '../../shared/must.ts';
import type { Choice } from './choice.ts';
import { type Area, countIn } from './listing.ts';
import type { Shade } from './shades.ts';

const withCount = (
  button: HTMLElement,
  name: string,
  count: number,
  shade?: Shade,
): HTMLElement => {
  if (shade) {
    button.dataset.shade = shade;
  }
  const number = document.createElement('small');
  number.textContent = String(count);
  button.replaceChildren(name, ...(count > 0 ? [' ', number] : []));
  return button;
};

const cityPill = ({ name, path, places }: Area): HTMLElement => {
  const link = document.createElement('a');
  link.className = 'pill';
  link.href = path;
  link.dataset.topic = name;
  return withCount(link, name, countIn(places));
};

export const kindIn = (choice: Choice | undefined, kind: string | undefined): string | undefined =>
  choice?.areas
    .flatMap(({ places }) => places)
    .map(({ item }) => item.dataset.kind)
    .find((one) => one?.toLowerCase() === kind);

export const createPills = (bar: HTMLElement, areas: readonly Area[]) => {
  const line = must(bar, 'p', HTMLElement);
  const [all, ...kinds] = line.querySelectorAll<HTMLElement>('[data-topic]');
  const cities = areas.filter(({ item }) => item.dataset.big !== undefined).map(cityPill);

  return (choice: Choice | undefined) => {
    if (!all) {
      return;
    }
    const inside = choice?.areas.flatMap(({ places }) => places) ?? [];
    const counted = kinds
      .map((button) => ({
        button,
        name: button.dataset.topic ?? '',
        shade: inside.find(({ item }) => item.dataset.kind === button.dataset.topic)?.shade,
        count: inside.filter(({ item }) => item.dataset.kind === button.dataset.topic).length,
      }))
      .filter(({ count }) => count > 0)
      .sort((one, other) => other.count - one.count);
    bar.hidden = choice !== undefined && counted.length < 2;
    bar.setAttribute('aria-label', choice ? 'Kinds' : 'Cities');
    line.replaceChildren(
      choice ? withCount(all, 'All', countIn(inside)) : withCount(all, 'All', 0),
      ...(choice
        ? counted.map(({ button, name, count, shade }) => withCount(button, name, count, shade))
        : cities),
    );
    if (!choice) {
      all.replaceChildren('Everywhere');
    }
    line.scrollTo({ left: 0, behavior: 'instant' });
  };
};

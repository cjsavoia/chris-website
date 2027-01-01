import { must } from '../../shared/must.ts';
import type { Choice } from './choice.ts';
import type { Area } from './listing.ts';

const mostCities = 8;

const withCount = (button: HTMLElement, name: string, count: number): HTMLElement => {
  const number = document.createElement('small');
  number.textContent = String(count);
  button.replaceChildren(name, ' ', number);
  return button;
};

const cityPill = ({ name, path, places }: Area): HTMLElement => {
  const link = document.createElement('a');
  link.className = 'pill';
  link.href = path;
  link.dataset.topic = name;
  return withCount(link, name, places.length);
};

export const kindIn = (choice: Choice | undefined, kind: string | undefined): string | undefined =>
  choice?.areas
    .flatMap(({ places }) => places)
    .map(({ item }) => item.dataset.kind)
    .find((one) => one?.toLowerCase() === kind);

export const createPills = (bar: HTMLElement, areas: readonly Area[]) => {
  const line = must(bar, 'p', HTMLElement);
  const [all, ...kinds] = line.querySelectorAll<HTMLElement>('[data-topic]');
  const cities = areas.slice(0, mostCities).map(cityPill);

  return (choice: Choice | undefined) => {
    if (!all) {
      return;
    }
    const inside = choice?.areas.flatMap(({ places }) => places) ?? [];
    const counted = kinds
      .map((button) => ({
        button,
        name: button.dataset.topic ?? '',
        count: inside.filter(({ item }) => item.dataset.kind === button.dataset.topic).length,
      }))
      .filter(({ count }) => count > 0)
      .sort((one, other) => other.count - one.count);
    bar.setAttribute('aria-label', choice ? 'Kinds' : 'Cities');
    line.replaceChildren(
      choice ? withCount(all, 'All', inside.length) : withCount(all, 'All', 0),
      ...(choice
        ? counted.map(({ button, name, count }) => withCount(button, name, count))
        : cities),
    );
    if (!choice) {
      all.replaceChildren('Everywhere');
    }
    line.scrollTo({ left: 0, behavior: 'instant' });
  };
};

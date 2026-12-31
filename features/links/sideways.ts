import { calm } from './media.ts';

const almost = 2;
const step = 0.7;

export const enableSideways = (row: HTMLElement): ((item: HTMLElement) => void) => {
  const line = row.querySelector<HTMLElement>('p');
  if (!line) {
    return () => undefined;
  }
  const slide = (left: number) =>
    line.scrollBy({ left, behavior: calm.matches ? 'instant' : 'smooth' });

  const showArrows = () => {
    const rest = line.scrollWidth - line.clientWidth - line.scrollLeft;
    row.toggleAttribute('data-before', line.scrollLeft > almost);
    row.toggleAttribute('data-after', rest > almost);
  };
  for (const [name, direction] of [
    ['before', -1],
    ['after', 1],
  ] as const) {
    row
      .querySelector(`.${name}`)
      ?.addEventListener('click', () => slide(direction * step * line.clientWidth));
  }
  line.addEventListener('scroll', showArrows, { passive: true });
  new ResizeObserver(showArrows).observe(line);
  document.fonts.addEventListener('loadingdone', showArrows);
  return (item) => {
    const { left, width } = item.getBoundingClientRect();
    const frame = line.getBoundingClientRect();
    slide(left + width / 2 - frame.left - frame.width / 2);
  };
};

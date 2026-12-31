import { must } from '../../shared/must.ts';
import { calm } from './media.ts';

const almost = 2;
const step = 0.7;

export const enableSideways = (row: HTMLElement): ((item: HTMLElement) => void) => {
  const line = must(row, 'p', HTMLElement);
  const slide = (left: number) =>
    line.scrollBy({ left, behavior: calm.matches ? 'instant' : 'smooth' });

  const showArrows = () => {
    const rest = line.scrollWidth - line.clientWidth - line.scrollLeft;
    row.toggleAttribute('data-before', line.scrollLeft > almost);
    row.toggleAttribute('data-after', rest > almost);
  };
  const enableArrow = (selector: string, direction: 1 | -1) =>
    must(row, selector, HTMLButtonElement).addEventListener('click', () =>
      slide(direction * step * line.clientWidth),
    );
  enableArrow('.before', -1);
  enableArrow('.after', 1);
  line.addEventListener('scroll', showArrows, { passive: true });
  new ResizeObserver(showArrows).observe(line);
  document.fonts.addEventListener('loadingdone', showArrows);
  return (item) => {
    const { left, width } = item.getBoundingClientRect();
    const frame = line.getBoundingClientRect();
    slide(left + width / 2 - frame.left - frame.width / 2);
  };
};

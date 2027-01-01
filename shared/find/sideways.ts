import { calm } from '../media.ts';
import { must } from '../must.ts';

const almost = 2;

type Span = { readonly start: number; readonly end: number };

export const enableSideways = (row: HTMLElement): ((item: HTMLElement) => void) => {
  const line = must(row, 'p', HTMLElement);
  const before = must(row, '.before', HTMLButtonElement);
  const after = must(row, '.after', HTMLButtonElement);
  const furthest = () => line.scrollWidth - line.clientWidth;

  const slideTo = (wanted: number) => {
    const left = Math.min(Math.max(wanted, 0), furthest());
    line.scrollTo({ left, behavior: calm.matches ? 'instant' : 'smooth' });
  };

  const spanOf = (item: Element): Span => {
    const { left, right } = item.getBoundingClientRect();
    const offset = line.scrollLeft - line.getBoundingClientRect().left;
    return { start: left + offset, end: right + offset };
  };
  const spans = () => [...line.children].map(spanOf);

  const showArrows = () => {
    row.toggleAttribute('data-before', line.scrollLeft > almost);
    row.toggleAttribute('data-after', furthest() - line.scrollLeft > almost);
  };

  before.addEventListener('click', () => {
    const covered = before.offsetWidth;
    const cutOff = spans().findLast(
      ({ start, end }) =>
        start < line.scrollLeft + covered && end < line.scrollLeft + line.clientWidth - covered,
    );
    slideTo(cutOff ? cutOff.end + covered - line.clientWidth : 0);
  });
  after.addEventListener('click', () => {
    const covered = after.offsetWidth;
    const cutOff = spans().find(
      ({ start, end }) =>
        end > line.scrollLeft + line.clientWidth - covered && start > line.scrollLeft + covered,
    );
    slideTo(cutOff ? cutOff.start - covered : furthest());
  });
  line.addEventListener('scroll', showArrows, { passive: true });
  new ResizeObserver(() => requestAnimationFrame(showArrows)).observe(line);
  document.fonts.addEventListener('loadingdone', showArrows);
  return (item) => {
    const { start, end } = spanOf(item);
    slideTo((start + end - line.clientWidth) / 2);
  };
};

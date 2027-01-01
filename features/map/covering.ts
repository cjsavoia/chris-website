import { small } from '../../shared/media.ts';

export const coveredBy = (canvas: HTMLElement, card: HTMLElement | undefined): number => {
  if (!(card && small.matches)) {
    return 0;
  }
  const bottom = canvas.getBoundingClientRect().bottom + scrollY;
  return Math.max(bottom - card.getBoundingClientRect().top, 0);
};

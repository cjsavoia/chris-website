import { calm } from '../../shared/media.ts';

const topOf = (item: Element): number => item.getBoundingClientRect().top;

export const enableParts = (list: HTMLElement): void => {
  const items = [...list.children].filter((item) => item instanceof HTMLElement);
  const inside = items.filter(({ dataset }) => dataset.top);
  const buttons = [...list.querySelectorAll<HTMLElement>('button[data-opens]')];

  const openOnly = (top: string | undefined, group: string | undefined): void => {
    for (const button of buttons) {
      const isGroup = button.closest('[data-opener]') !== null;
      button.setAttribute(
        'aria-expanded',
        String(button.dataset.opens === (isGroup ? group : top)),
      );
    }
    for (const item of inside) {
      item.toggleAttribute('data-shut', item.dataset.top !== top);
      if (item.dataset.inner !== undefined) {
        item.toggleAttribute('data-folded', item.dataset.group !== group);
      }
    }
  };

  for (const button of buttons) {
    const { opens } = button.dataset;
    const top = button.closest<HTMLElement>('[data-opener]')?.dataset.top;
    button.addEventListener('click', () => {
      const isOpening = button.getAttribute('aria-expanded') !== 'true';
      const before = topOf(button);
      const opened = isOpening ? opens : undefined;
      openOnly(top ?? opened, top && opened);
      scrollBy({ top: topOf(button) - before, behavior: 'instant' });
      const last = inside.findLast(
        ({ dataset, offsetParent }) =>
          offsetParent && (top ? dataset.group : dataset.top) === opens,
      );
      if (isOpening && last && last.getBoundingClientRect().bottom > innerHeight) {
        button.scrollIntoView({ block: 'start', behavior: calm.matches ? 'instant' : 'smooth' });
      }
    });
  }
};

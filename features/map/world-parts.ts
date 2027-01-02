import { calm } from '../../shared/media.ts';

const topOf = (item: Element): number => item.getBoundingClientRect().top;

export const enableParts = (list: HTMLElement): void => {
  const items = [...list.children].filter((item) => item instanceof HTMLElement);
  const buttons = [...list.querySelectorAll<HTMLElement>('button[data-opens]')];

  const openOnly = (name: string | undefined): void => {
    for (const button of buttons) {
      button.setAttribute('aria-expanded', String(button.dataset.opens === name));
    }
    for (const item of items.filter(({ dataset }) => dataset.part)) {
      item.toggleAttribute('data-folded', item.dataset.part !== name);
    }
  };

  for (const button of buttons) {
    const { opens } = button.dataset;
    button.addEventListener('click', () => {
      const isOpening = button.getAttribute('aria-expanded') !== 'true';
      const before = topOf(button);
      openOnly(isOpening ? opens : undefined);
      scrollBy({ top: topOf(button) - before, behavior: 'instant' });
      const last = items.findLast(({ dataset }) => dataset.part === opens);
      if (isOpening && last && last.getBoundingClientRect().bottom > innerHeight) {
        button.scrollIntoView({ block: 'start', behavior: calm.matches ? 'instant' : 'smooth' });
      }
    });
  }
};

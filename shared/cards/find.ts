import { enableFinder, plain, type Wanted } from '../find/finder.ts';
import { must } from '../must.ts';

const isMatch = (item: HTMLElement, { words, topic }: Wanted): boolean => {
  const content = plain(item.textContent);
  const inTopic = !topic || item.dataset.topic === topic;
  return inTopic && words.every((word) => content.includes(word));
};

const describe = (count: number, noun: string): string =>
  count === 0 ? 'Nothing matches.' : `${count} ${count === 1 ? noun : `${noun}s`}`;

const scrollBackTo = (list: HTMLElement, pinned: HTMLElement) => {
  const room = Number.parseFloat(getComputedStyle(pinned).marginBottom);
  const covered = pinned.getBoundingClientRect().bottom + room - list.getBoundingClientRect().top;
  if (covered > 0) {
    scrollBy({ top: -covered, behavior: 'instant' });
  }
};

export const enableFinding = (
  search: HTMLElement,
  list: HTMLElement,
  changed: () => void,
): HTMLInputElement => {
  const items = [...list.querySelectorAll('li')];
  const found = must(document, '.found', HTMLElement);

  const { input, showOnly } = enableFinder(search, 'topic', {
    change: (wanted) => {
      for (const item of items) {
        item.hidden = !isMatch(item, wanted);
      }
      const count = items.filter((item) => !item.hidden).length;
      found.toggleAttribute('data-none', count === 0);
      found.textContent = describe(count, found.dataset.noun ?? '');
      scrollBackTo(list, search);
      changed();
    },
    enter: () => list.querySelector<HTMLElement>('li:not([hidden]) a')?.focus(),
  });

  for (const item of items) {
    const label = item.querySelector<HTMLButtonElement>('.topic');
    if (label) {
      label.disabled = false;
      label.addEventListener('click', () => showOnly(item.dataset.topic ?? ''));
    }
  }
  return input;
};

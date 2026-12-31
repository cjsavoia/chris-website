import { mouse } from '../../shared/media.ts';
import { must } from '../../shared/must.ts';
import { readAddress, writeAddress } from '../../shared/settings/address.ts';
import { enableSideways } from './sideways.ts';

const everything = 'All';

const topicOf = ({ dataset }: HTMLElement): string => dataset.topic ?? everything;

const isMatch = (item: HTMLElement, words: readonly string[], topic: string): boolean => {
  const content = item.textContent.toLowerCase();
  const inTopic = topic === everything || topicOf(item) === topic;
  return inTopic && words.every((word) => content.includes(word));
};

const describe = (count: number): string =>
  count === 0 ? 'Nothing matches.' : `${count} ${count === 1 ? 'link' : 'links'}`;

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
  const input = must(search, 'input', HTMLInputElement);
  const clearer = must(search, '.words button', HTMLButtonElement);
  const found = must(document, '.found', HTMLElement);
  const topics = [...search.querySelectorAll<HTMLElement>('[data-topic]')];
  const bringIntoView = enableSideways(must(search, '.topics', HTMLElement));
  let topic = everything;

  const update = () => {
    const words = input.value.toLowerCase().split(/\s+/);
    for (const item of items) {
      item.hidden = !isMatch(item, words, topic);
    }
    const count = items.filter((item) => !item.hidden).length;
    clearer.hidden = !input.value;
    found.toggleAttribute('data-none', count === 0);
    found.textContent = describe(count);
    scrollBackTo(list, search);
    changed();
  };

  const clear = () => {
    input.value = '';
    update();
  };

  const showHint = () => {
    const everywhere = mouse.matches ? 'Type to search' : 'Search';
    input.placeholder = topic === everything ? everywhere : `Search ${topic}`;
  };

  const choose = (chosen: string) => {
    topic = chosen;
    writeAddress('topic', chosen === everything ? undefined : chosen);
    for (const button of topics) {
      const isChosen = topicOf(button) === chosen;
      button.setAttribute('aria-pressed', String(isChosen));
      if (isChosen) {
        bringIntoView(button);
      }
    }
    showHint();
    update();
  };

  input.addEventListener('input', update);
  input.addEventListener('keydown', ({ key, isComposing }) => {
    if (isComposing) {
      return;
    }
    if (key === 'Enter') {
      list.querySelector<HTMLElement>('li:not([hidden]) a')?.focus();
    } else if (key === 'Escape' && input.value) {
      clear();
    } else if (key === 'Escape') {
      input.blur();
    }
  });
  clearer.addEventListener('click', () => {
    clear();
    input.focus();
  });
  for (const button of topics) {
    button.addEventListener('click', () => choose(topicOf(button)));
  }
  for (const item of items) {
    const label = must(item, '.topic', HTMLButtonElement);
    label.disabled = false;
    label.addEventListener('click', () => {
      input.value = '';
      choose(topicOf(item));
    });
  }
  search.hidden = false;
  const asked = topics.map(topicOf).find((name) => name.toLowerCase() === readAddress('topic'));
  if (asked) {
    choose(asked);
  } else {
    showHint();
  }
  return input;
};

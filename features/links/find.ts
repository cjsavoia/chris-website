import { mouse } from './media.ts';
import { enableSideways } from './sideways.ts';

const everything = 'All';

export const enableFinding = (search: HTMLElement, list: HTMLElement, changed: () => void) => {
  const items = [...list.querySelectorAll('li')];
  const input = search.querySelector('input');
  const clearer = search.querySelector<HTMLButtonElement>('.words button');
  const topics = [...search.querySelectorAll<HTMLButtonElement>('button[data-topic]')];
  const found = document.querySelector<HTMLElement>('.found');
  const row = search.querySelector<HTMLElement>('.topics');
  const bringIntoView = row && enableSideways(row);
  let topic = everything;

  const showFirst = () => {
    const pinned = search.getBoundingClientRect().bottom;
    const above = pinned - list.getBoundingClientRect().top;
    if (above > 0) {
      scrollBy({ top: -above, behavior: 'instant' });
    }
  };

  const update = () => {
    const words = (input?.value ?? '').toLowerCase().split(/\s+/);
    for (const item of items) {
      const content = `${item.textContent} ${item.dataset.topic}`.toLowerCase();
      const inTopic = topic === everything || item.dataset.topic === topic;
      item.hidden = !(inTopic && words.every((word) => content.includes(word)));
    }
    if (clearer) {
      clearer.hidden = !input?.value;
    }
    const count = items.filter((item) => !item.hidden).length;
    if (found) {
      found.toggleAttribute('data-none', count === 0);
      found.textContent = count === 0 ? 'Nothing matches.' : `${count} links`;
    }
    showFirst();
    changed();
  };

  const clear = () => {
    if (input) {
      input.value = '';
    }
    update();
  };

  const hint = () => {
    if (input) {
      const all = mouse.matches ? 'Type to search' : 'Search';
      input.placeholder = topic === everything ? all : `Search ${topic}`;
    }
  };

  input?.addEventListener('input', update);
  clearer?.addEventListener('click', () => {
    clear();
    input?.focus();
  });
  input?.addEventListener('keydown', (event) => {
    if (event.isComposing) {
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      if (input.value) {
        clear();
      } else {
        input.blur();
      }
    } else if (event.key === 'Enter') {
      items
        .find((item) => !item.hidden)
        ?.querySelector('a')
        ?.focus();
    }
  });
  const choose = (chosen: string) => {
    topic = chosen;
    for (const button of topics) {
      const isChosen = button.dataset.topic === chosen;
      button.setAttribute('aria-pressed', String(isChosen));
      if (isChosen) {
        bringIntoView?.(button);
      }
    }
    hint();
    update();
  };
  for (const button of topics) {
    button.addEventListener('click', () => choose(button.dataset.topic ?? everything));
  }
  for (const item of items) {
    const label = item.querySelector<HTMLButtonElement>('.topic');
    if (label) {
      label.disabled = false;
      label.addEventListener('click', () => {
        if (input) {
          input.value = '';
        }
        choose(item.dataset.topic ?? everything);
      });
    }
  }
  hint();
  search.hidden = false;
  return input;
};

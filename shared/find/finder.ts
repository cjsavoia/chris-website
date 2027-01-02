import { readAddress, writeAddress } from '../../settings/address.ts';
import { enablePanel } from '../../settings/panel.ts';
import { mouse } from '../media.ts';
import { must } from '../must.ts';
import { foldTopics } from './fold.ts';
import { enableSideways } from './sideways.ts';

export type Wanted = { readonly words: readonly string[]; readonly topic: string | undefined };
export type Finder = {
  readonly input: HTMLInputElement;
  readonly showOnly: (topic: string) => void;
  readonly name: (text: string, topic?: string) => void;
};
type Reactions = {
  readonly change: (wanted: Wanted) => void;
  readonly enter: () => void;
  readonly cancel?: () => boolean;
  readonly hint?: string;
};

const everything = 'All';

export const plain = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

export const enableFinder = (
  search: HTMLElement,
  group: string,
  { change, enter, cancel, hint }: Reactions,
): Finder => {
  const input = must(search, 'input', HTMLInputElement);
  const clearer = must(search, '.words button', HTMLButtonElement);
  const topics = [...search.querySelectorAll<HTMLElement>('[data-topic]')];
  const row = search.querySelector<HTMLElement>('.topics');
  const bringIntoView = row ? enableSideways(row) : undefined;
  let topic = everything;
  let named = '';

  const update = () => {
    clearer.hidden = !input.value;
    change({
      words: (named ? '' : plain(input.value)).split(/\s+/).filter(Boolean),
      topic: topic === everything ? undefined : topic,
    });
  };

  const edit = () => {
    if (named) {
      named = '';
      choose(everything);
    } else {
      update();
    }
  };

  const clear = (): boolean => {
    const isDone = Boolean(named) || cancel?.() === true;
    if (named || !isDone) {
      input.value = '';
      edit();
    }
    return isDone;
  };

  const showHint = () => {
    const everywhere = hint ?? (mouse.matches ? 'Type to search' : 'Search');
    input.placeholder = topic === everything ? everywhere : `Search ${topic}`;
  };

  const choose = (chosen: string) => {
    topic = chosen;
    writeAddress(group, chosen === everything ? undefined : chosen);
    for (const button of topics) {
      const isChosen = button.dataset.topic === chosen;
      button.setAttribute('aria-pressed', String(isChosen));
      if (isChosen) {
        bringIntoView?.(button);
      }
    }
    showHint();
    update();
  };

  input.addEventListener('input', edit);
  input.addEventListener('focus', () => {
    if (named) {
      input.select();
    }
  });
  input.addEventListener('keydown', ({ key, isComposing }) => {
    if (isComposing) {
      return;
    }
    if (key === 'Enter') {
      enter();
    } else if (key === 'Escape' && input.value && !named) {
      if (clear()) {
        input.blur();
      }
    } else if (key === 'Escape') {
      input.blur();
    }
  });
  clearer.addEventListener('click', () => {
    if (!clear()) {
      input.focus({ preventScroll: true });
    }
  });
  for (const button of topics) {
    button.addEventListener('click', () => choose(button.dataset.topic ?? everything));
  }
  if (row) {
    foldTopics(search, row);
  } else {
    enablePanel(search);
  }
  search.hidden = false;
  const asked = readAddress(group);
  const first = topics.find(({ dataset }) => dataset.topic?.toLowerCase() === asked)?.dataset.topic;
  if (first) {
    choose(first);
  } else {
    showHint();
  }
  return {
    input,
    showOnly: (wanted) => {
      input.value = '';
      choose(wanted);
    },
    name: (text, wanted = everything) => {
      named = text;
      input.value = text;
      choose(wanted);
    },
  };
};

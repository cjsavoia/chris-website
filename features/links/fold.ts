import { must } from '../../shared/must.ts';
import { enablePanel } from '../../shared/settings/panel.ts';
import { zapInto, zapOut } from './zap.ts';

const roomToUnfold = 64;

export const foldTopics = (search: HTMLElement) => {
  const subtitle = must(document, '.top > p', HTMLElement);
  const topics = must(search, '.topics', HTMLElement);
  const { opener, isOpen } = enablePanel(search);
  const fold = (wanted: boolean) => {
    if (wanted === search.hasAttribute('data-folded')) {
      return;
    }
    if (wanted && !isOpen()) {
      zapInto(opener, topics, search);
    }
    search.toggleAttribute('data-folded', wanted);
    if (!(wanted || isOpen())) {
      zapOut(opener, topics);
    }
  };
  new IntersectionObserver((entries) => fold(!entries.at(-1)?.isIntersecting), {
    rootMargin: `${roomToUnfold}px 0px 0px`,
  }).observe(subtitle);
};

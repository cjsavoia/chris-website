import { enablePanel } from '../../settings/panel.ts';
import { calm, small } from '../media.ts';
import { must } from '../must.ts';
import { zapInto, zapOut } from './zap.ts';

const roomToUnfold = 64;
const growth = { duration: 280, easing: 'cubic-bezier(0.3, 0, 0.1, 1)' } as const;

export const foldTopics = (search: HTMLElement) => {
  const subtitle = must(document, '.top > p', HTMLElement);
  const settings = must(search, '.settings', HTMLElement);
  const topics = must(search, '.topics', HTMLElement);
  const isCompact = search.hasAttribute('data-compact');
  let isScrolled = isCompact;
  let resizing: Animation | undefined;

  const isFolded = () => search.hasAttribute('data-folded');
  const settle = () => {
    search.toggleAttribute('data-folded', isScrolled || (isOpen() && small.matches));
  };
  const showChosen = () =>
    must(topics, '[aria-pressed="true"]', HTMLElement).scrollIntoView({
      behavior: 'instant',
      block: 'nearest',
      inline: 'center',
    });

  const resize = (direction: 'normal' | 'reverse'): Animation =>
    settings.animate([{ height: 'var(--bar)' }, { height: `${settings.offsetHeight}px` }], {
      ...growth,
      ...(calm.matches && { duration: 0 }),
      direction,
    });

  const shrink = () => {
    search.toggleAttribute('data-closing', true);
    resizing = resize('reverse');
    resizing.addEventListener('finish', () => {
      search.removeAttribute('data-closing');
      settle();
      showChosen();
    });
  };

  const toggle = () => {
    resizing?.cancel();
    search.removeAttribute('data-closing');
    const isAtTop = !isScrolled && small.matches;
    if (isAtTop && !isOpen()) {
      shrink();
      return;
    }
    settle();
    if (isAtTop) {
      resizing = resize('normal');
    }
  };

  const { opener, isOpen } = enablePanel(search, {
    closedBy: '[data-topic], [download]',
    toggled: toggle,
  });

  const scroll = (isAway: boolean) => {
    const wasFolded = isFolded();
    if (isAway && !(wasFolded || isOpen())) {
      zapInto(opener, topics, search);
    }
    isScrolled = isAway;
    settle();
    if (wasFolded && !(isFolded() || isOpen())) {
      showChosen();
      zapOut(opener, topics);
    }
  };
  if (isCompact) {
    settle();
    return;
  }
  new IntersectionObserver((entries) => scroll(!entries.at(-1)?.isIntersecting), {
    rootMargin: `${roomToUnfold}px 0px 0px`,
  }).observe(subtitle);
};

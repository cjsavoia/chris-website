import { mouse } from '../../shared/media.ts';
import { must } from '../../shared/must.ts';

const shownFor = 1600;

const say = (button: HTMLElement, words: string): void => {
  const label = button.querySelector('span') ?? button.firstChild;
  const before = label?.textContent ?? '';
  if (label && before !== words) {
    label.textContent = words;
    setTimeout(() => {
      label.textContent = before;
    }, shownFor);
  }
};

const send = async (button: HTMLElement, url: string, title: string): Promise<void> => {
  const isPhone = !mouse.matches && 'share' in navigator;
  try {
    if (isPhone) {
      await navigator.share({ url, title });
    } else {
      await navigator.clipboard.writeText(url);
      say(button, 'Link copied');
    }
  } catch (problem) {
    if (!(problem instanceof DOMException)) {
      throw problem;
    }
  }
};

export const share = (button: HTMLElement, url: string, title: string): void => {
  void send(button, url, title);
};

export const enableShareMenu = (menu: HTMLDetailsElement): void => {
  const button = must(menu, 'button', HTMLButtonElement);
  button.hidden = false;
  button.addEventListener('click', () =>
    share(button, location.origin + location.pathname, document.title),
  );
  must(menu, 'a', HTMLAnchorElement).addEventListener('click', () => {
    menu.open = false;
  });
  document.addEventListener('pointerdown', ({ target }) => {
    if (target instanceof Node && !menu.contains(target)) {
      menu.open = false;
    }
  });
  document.addEventListener('keydown', ({ key }) => {
    if (key === 'Escape' && menu.open) {
      menu.open = false;
      must(menu, 'summary', HTMLElement).focus();
    }
  });
};

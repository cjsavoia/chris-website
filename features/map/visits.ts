export const everywhere = '/map';

const isOnMap = (path: string): boolean => path === everywhere || path.startsWith(`${everywhere}/`);

export const visit = (path: string): void => {
  const { search } = location;
  history.pushState(null, '', path + search);
};

export const setHash = (hash: string): void => {
  history.replaceState(null, '', location.pathname + location.search + hash);
};

const isPlain = ({ button, metaKey, ctrlKey, shiftKey, altKey }: MouseEvent): boolean =>
  button === 0 && !(metaKey || ctrlKey || shiftKey || altKey);

export const followLinks = (go: (path: string) => void): void => {
  document.addEventListener('click', (event) => {
    const { target } = event;
    const link = target instanceof Element ? target.closest('a') : undefined;
    const isInside = link?.origin === location.origin && isOnMap(link.pathname);
    if (link && isInside && !link.download && isPlain(event)) {
      event.preventDefault();
      visit(link.pathname);
      go(link.pathname);
    }
  });
  addEventListener('popstate', () => go(location.pathname));
};

export const openOnClick = (item: HTMLElement, open: () => void): void => {
  item.querySelector('a')?.addEventListener('click', (event) => {
    if (isPlain(event)) {
      event.preventDefault();
      open();
    }
  });
};

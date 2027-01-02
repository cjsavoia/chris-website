export const everywhere = '/map';

const isOnMap = (path: string): boolean => path === everywhere || path.startsWith(`${everywhere}/`);

export const visit = (path: string): void => {
  const { search } = location;
  history.pushState(null, '', path + search);
};

export const setHash = (hash: string): void => {
  history.replaceState(null, '', location.pathname + location.search + hash);
};

const isAtPlace = (): boolean => (history.state as { isPlace?: boolean } | null)?.isPlace === true;

export const visitPlace = (hash: string): void => {
  const address = location.pathname + location.search + hash;
  history[isAtPlace() ? 'replaceState' : 'pushState']({ isPlace: true }, '', address);
};

export const leavePlace = (close: () => void): void => {
  const wasOpened = isAtPlace();
  close();
  if (wasOpened) {
    history.back();
  }
};

type Searched = { readonly query: string; readonly scroll: number };

export const rememberSearch = (query: string): void => {
  const searched: Searched = { query, scroll: scrollY };
  history.replaceState(searched, '', location.href);
};

export const searchedBefore = (): Searched | undefined => {
  const state = history.state as Partial<Searched> | null;
  return state?.query ? { query: state.query, scroll: state.scroll ?? 0 } : undefined;
};

const isPlain = ({ button, metaKey, ctrlKey, shiftKey, altKey }: MouseEvent): boolean =>
  button === 0 && !(metaKey || ctrlKey || shiftKey || altKey);

export const followLinks = (go: (path: string, hash: string) => void, arrive: () => void): void => {
  document.addEventListener('click', (event) => {
    const { target } = event;
    const link = target instanceof Element ? target.closest('a') : undefined;
    const isInside = link?.origin === location.origin && isOnMap(link.pathname);
    if (link && isInside && !link.download && isPlain(event)) {
      event.preventDefault();
      go(link.pathname, link.hash);
    }
  });
  addEventListener('popstate', arrive);
};

export const openOnClick = (item: HTMLElement, open: () => void): void => {
  item.querySelector('a')?.addEventListener('click', (event) => {
    if (isPlain(event)) {
      event.preventDefault();
      open();
    }
  });
};

export const onMouseOver = (item: HTMLElement, changed: (isOver: boolean) => void): void => {
  item.addEventListener('pointerenter', ({ pointerType }) => {
    if (pointerType === 'mouse') {
      changed(true);
    }
  });
  item.addEventListener('pointerleave', () => changed(false));
};

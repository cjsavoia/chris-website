export const enableParts = (list: HTMLElement): void => {
  list.addEventListener('click', ({ target }) => {
    const button = target instanceof Element ? target.closest('button[data-opens]') : undefined;
    if (!(button instanceof HTMLElement)) {
      return;
    }
    const isOpen = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!isOpen));
    for (const item of list.children) {
      if (item instanceof HTMLElement && item.dataset.part === button.dataset.opens) {
        item.toggleAttribute('data-folded', isOpen);
      }
    }
  });
};

const parts = '.words, .top > h1, .top > p, .beside > button';

export const aboveMap = (stage: HTMLElement): number =>
  Number.parseFloat(getComputedStyle(stage).getPropertyValue('--above')) || 0;

export const floatingOver = (stage: HTMLElement): (() => readonly Element[]) => {
  const found = [...stage.querySelectorAll('.bar'), ...document.querySelectorAll(parts)];
  return () => found;
};

export const pinMap = (stage: HTMLElement): void => {
  const follow = () => {
    const scrolled = Math.max(scrollY, 0);
    stage.style.setProperty('--scrolled', `${scrolled}px`);
    stage.toggleAttribute('data-pinned', scrolled > 0);
  };
  addEventListener('scroll', follow, { passive: true });
  follow();
};

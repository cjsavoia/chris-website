export const whenNear = (element: Element, start: () => Promise<void>): void => {
  const watcher = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) {
        watcher.disconnect();
        start().catch((cause: unknown) => {
          element.classList.add('is-unavailable');
          throw new Error('A scene could not start.', { cause });
        });
      }
    },
    { rootMargin: '100% 0px' },
  );
  watcher.observe(element);
};

import type { Spot } from '../../shared/robot/camera.ts';

const margin = 12;

export const enableHandle = (handle: HTMLElement): (() => Spot) => {
  const page = document.documentElement;
  const track = () => innerHeight - handle.offsetTop - handle.offsetHeight - margin * 2;
  const hiddenHeight = () => Math.max(page.scrollHeight - innerHeight, 1);

  const follow = () => {
    const share = Math.min(Math.max(scrollY / hiddenHeight(), 0), 1);
    handle.style.translate = `0 ${margin + share * track()}px`;
  };
  handle.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', ({ pointerId, movementY }) => {
    if (handle.hasPointerCapture(pointerId)) {
      scrollBy({ top: (movementY / track()) * hiddenHeight(), behavior: 'instant' });
    }
  });
  addEventListener('scroll', follow, { passive: true });
  new ResizeObserver(() => requestAnimationFrame(follow)).observe(page);
  handle.hidden = false;
  follow();
  return () => {
    const { left, top, width, height } = handle.getBoundingClientRect();
    return { x: left + width / 2, y: top + height / 2 };
  };
};

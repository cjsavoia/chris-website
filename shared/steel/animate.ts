import { drawLettering } from './lettering.ts';
import type { Point, Steel } from './steel.ts';

const writingTime = 2600;
const restAfter = 14_000;
const sharpest = 2;

export const animate = (
  plate: HTMLElement,
  heading: HTMLElement,
  canvas: HTMLCanvasElement,
  steel: Steel,
) => {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const dark = matchMedia('(prefers-color-scheme: dark)');
  let started = performance.now();
  let awakeUntil = started + restAfter;
  let visible = true;
  let frame = 0;
  let light: Point = { x: 0.25, y: 0.5 };
  let aim: Point = { x: 0.7, y: 0.5 };
  let last: Point | undefined;
  let next: Point | undefined;

  const show = (now: number): void => {
    light = { x: light.x + (aim.x - light.x) * 0.05, y: light.y + (aim.y - light.y) * 0.05 };
    steel.draw({
      progress: still.matches ? 1 : Math.min(Math.max(now - started, 0) / writingTime, 1),
      seconds: (now - started) / 1000,
      light: still.matches ? { x: 0.62, y: 0.5 } : light,
      dim: dark.matches ? 0.82 : 1,
      stroke: last && next ? { from: last, to: next } : undefined,
    });
    last = next ?? last;
    next = undefined;
  };

  const loop = (now: number): void => {
    show(now);
    frame = visible && now < awakeUntil ? requestAnimationFrame(loop) : 0;
  };

  const wake = (): void => {
    awakeUntil = performance.now() + restAfter;
    if (still.matches) {
      show(performance.now());
    } else if (frame === 0) {
      frame = requestAnimationFrame(loop);
    }
  };

  const engrave = (): void => {
    steel.engrave(drawLettering(heading, plate, Math.min(devicePixelRatio, sharpest)));
    wake();
  };

  plate.addEventListener('pointermove', (event) => {
    if (still.matches) {
      return;
    }
    const area = canvas.getBoundingClientRect();
    next = {
      x: (event.clientX - area.left) / area.width,
      y: 1 - (event.clientY - area.top) / area.height,
    };
    aim = next;
    wake();
  });
  for (const ending of ['pointerleave', 'pointerup', 'pointercancel']) {
    plate.addEventListener(ending, () => {
      last = undefined;
    });
  }
  addEventListener(
    'scroll',
    () => {
      aim = { x: aim.x, y: 0.5 + Math.min(scrollY / innerHeight, 1) * 0.8 };
      wake();
    },
    { passive: true },
  );
  dark.addEventListener('change', wake);
  still.addEventListener('change', wake);
  canvas.addEventListener('webglcontextlost', () => {
    plate.classList.remove('is-drawn');
  });
  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    if (visible) {
      wake();
    }
  }).observe(plate);

  let width = 0;
  new ResizeObserver(() => {
    if (plate.clientWidth !== width) {
      width = plate.clientWidth;
      engrave();
    }
  }).observe(plate);

  started = performance.now();
  plate.classList.add('is-drawn');
};

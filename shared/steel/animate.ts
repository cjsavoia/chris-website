import { isStill } from '../light/stage.ts';
import { drawEngraving, type Engraving } from './engraving.ts';
import type { Point, Steel } from './steel.ts';

const engravingTime = 7500;
const restAfter = 14_000;
const sharpest = 2;

export const animate = (plate: HTMLElement, canvas: HTMLCanvasElement, steel: Steel): void => {
  const started = performance.now();
  let awakeUntil = started + restAfter;
  let visible = true;
  let frame = 0;
  let light: Point = { x: 0.1, y: 0.5 };
  let aim: Point = { x: 0.62, y: 0.5 };
  let finger: Point | undefined;
  let nextFinger: Point | undefined;
  let spot: ReturnType<Engraving['spotAt']>;
  let engraving: Engraving | undefined;

  const show = (now: number): void => {
    light = isStill.matches
      ? { x: 0.62, y: 0.5 }
      : { x: light.x + (aim.x - light.x) * 0.04, y: light.y + (aim.y - light.y) * 0.04 };
    const progress = isStill.matches ? 1 : Math.min((now - started) / engravingTime, 1);
    const nextSpot = engraving?.spotAt(progress);
    steel.draw({
      progress,
      light,
      finger: finger && nextFinger ? { from: finger, to: nextFinger } : undefined,
      beam: nextSpot && { from: spot?.stroke === nextSpot.stroke ? spot : nextSpot, to: nextSpot },
    });
    spot = nextSpot;
    finger = nextFinger ?? finger;
    nextFinger = undefined;
  };

  const loop = (now: number): void => {
    show(Math.max(now, started));
    frame = visible && now < awakeUntil ? requestAnimationFrame(loop) : 0;
  };

  const wake = (): void => {
    awakeUntil = performance.now() + restAfter;
    if (isStill.matches) {
      show(performance.now());
    } else if (frame === 0) {
      frame = requestAnimationFrame(loop);
    }
  };

  plate.addEventListener('pointermove', (event) => {
    if (isStill.matches) {
      return;
    }
    const area = canvas.getBoundingClientRect();
    nextFinger = {
      x: (event.clientX - area.left) / area.width,
      y: 1 - (event.clientY - area.top) / area.height,
    };
    aim = nextFinger;
    wake();
  });
  for (const ending of ['pointerleave', 'pointerup', 'pointercancel']) {
    plate.addEventListener(ending, () => {
      finger = undefined;
    });
  }
  addEventListener(
    'scroll',
    () => {
      aim = { x: aim.x, y: 0.5 + Math.min(scrollY / innerHeight, 1) * 0.9 };
      wake();
    },
    { passive: true },
  );
  isStill.addEventListener('change', wake);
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
      const scale = Math.min(devicePixelRatio, sharpest);
      engraving = drawEngraving(plate, scale);
      steel.engrave(engraving, scale);
      wake();
    }
  }).observe(plate);
  plate.classList.add('is-drawn');
};

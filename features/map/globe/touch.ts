import type { Spot } from '../../../shared/robot/camera.ts';

type Reactions = {
  readonly drag: (x: number, y: number) => void;
  readonly pinch: (scale: number) => void;
  readonly tap: (spot: Spot) => void;
  readonly hover: (spot: Spot) => void;
};

const steady = 6;
const wheelSpeed = 0.01;

const spread = ([one, other]: readonly Spot[]): number =>
  one && other ? Math.hypot(one.x - other.x, one.y - other.y) : 0;

export const enableTouch = (canvas: HTMLElement, { drag, pinch, tap, hover }: Reactions): void => {
  const fingers = new Map<number, Spot>();
  let moved = 0;

  const spotOf = ({ clientX, clientY }: MouseEvent): Spot => {
    const { left, top } = canvas.getBoundingClientRect();
    return { x: clientX - left, y: clientY - top };
  };
  const lift = ({ pointerId }: PointerEvent) => fingers.delete(pointerId);

  canvas.addEventListener('pointerdown', (event) => {
    canvas.setPointerCapture(event.pointerId);
    moved = fingers.size > 0 ? steady : 0;
    fingers.set(event.pointerId, spotOf(event));
  });
  canvas.addEventListener('pointermove', (event) => {
    const spot = spotOf(event);
    const last = fingers.get(event.pointerId);
    if (!last) {
      hover(spot);
      return;
    }
    const before = spread([...fingers.values()]);
    fingers.set(event.pointerId, spot);
    const [x, y] = [spot.x - last.x, spot.y - last.y];
    moved += Math.hypot(x, y);
    if (moved < steady) {
      return;
    }
    drag(x / fingers.size, y / fingers.size);
    if (before > 0) {
      pinch(spread([...fingers.values()]) / before);
    }
  });
  canvas.addEventListener('pointerup', (event) => {
    if (fingers.has(event.pointerId) && moved < steady) {
      tap(spotOf(event));
    }
    lift(event);
  });
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey) {
        event.preventDefault();
        pinch(Math.exp(-event.deltaY * wheelSpeed));
      }
    },
    { passive: false },
  );
};

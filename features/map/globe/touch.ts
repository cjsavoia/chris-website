import type { Spot } from '../../../shared/robot/camera.ts';

type Reactions = {
  readonly drag: (x: number, y: number) => void;
  readonly pinch: (scale: number, spot: Spot) => void;
  readonly tap: (spot: Spot) => boolean;
  readonly doubleTap: (spot: Spot) => void;
  readonly hover: (spot: Spot) => void;
};

const steady = 6;
const wheelSpeed = 0.01;
const doubleTapping = { within: 320, around: 36 } as const;

const spread = ([one, other]: readonly Spot[]): number =>
  one && other ? Math.hypot(one.x - other.x, one.y - other.y) : 0;

const middleOf = (spots: readonly Spot[]): Spot => ({
  x: spots.reduce((sum, { x }) => sum + x, 0) / spots.length,
  y: spots.reduce((sum, { y }) => sum + y, 0) / spots.length,
});

export const enableTouch = (
  canvas: HTMLElement,
  { drag, pinch, tap, doubleTap, hover }: Reactions,
): void => {
  const fingers = new Map<number, Spot>();
  let moved = 0;
  let last: (Spot & { readonly time: number }) | undefined;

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
    const from = fingers.get(event.pointerId);
    if (!from) {
      hover(spot);
      return;
    }
    const before = spread([...fingers.values()]);
    fingers.set(event.pointerId, spot);
    const [x, y] = [spot.x - from.x, spot.y - from.y];
    moved += Math.hypot(x, y);
    if (moved < steady) {
      return;
    }
    drag(x / fingers.size, y / fingers.size);
    if (before > 0) {
      pinch(spread([...fingers.values()]) / before, middleOf([...fingers.values()]));
    }
  });
  canvas.addEventListener('pointerup', (event) => {
    if (fingers.has(event.pointerId) && moved < steady) {
      const spot = spotOf(event);
      const isDouble =
        last &&
        event.timeStamp - last.time < doubleTapping.within &&
        spread([last, spot]) < doubleTapping.around;
      if (isDouble) {
        last = undefined;
        doubleTap(spot);
      } else {
        last = tap(spot) ? undefined : { ...spot, time: event.timeStamp };
      }
    }
    lift(event);
  });
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey) {
        event.preventDefault();
        pinch(Math.exp(-event.deltaY * wheelSpeed), spotOf(event));
      }
    },
    { passive: false },
  );
};

import type { Spot } from '../../shared/robot/camera.ts';
import type { Etching } from '../../shared/robot/etching.ts';
import { waitingIn } from './waiting.ts';

const speed = { least: 2.7, perDrawing: 0.5 } as const;

const isInView = ({ top, bottom }: DOMRect): boolean => bottom > 0 && top < innerHeight;

const middleOf = ({ left, top, width, height }: DOMRect): Spot => ({
  x: left + width / 2,
  y: top + height / 2,
});

const spanOf = (boxes: readonly DOMRect[]): DOMRect => {
  const left = Math.min(...boxes.map((box) => box.left));
  const right = Math.max(...boxes.map((box) => box.right));
  const [{ top, height } = new DOMRect()] = boxes;
  return new DOMRect(left, top, right - left, height);
};

export const createSweep = (
  shown: () => readonly Etching[],
  nearest: () => Etching | undefined,
): Etching => {
  let latest: Etching | undefined;
  const waiting = () => waitingIn(shown());
  const boxInFocus = (): DOMRect => {
    latest = waiting()[0] ?? (latest && isInView(latest.box()) ? latest : nearest());
    return latest?.box() ?? new DOMRect();
  };

  return {
    focus: () => middleOf(boxInFocus()),
    lines: [],
    corner: () => nearest()?.corner() ?? { x: 0, y: 0 },
    box: () => {
      const { top } = boxInFocus();
      return spanOf(
        shown()
          .map(({ box }) => box())
          .filter((box) => Math.abs(box.top - top) < 1),
      );
    },
    isDone: () => waiting().length === 0,
    etch: (share) => {
      const drawings = waiting();
      const quickly = Math.max(speed.least, drawings.length * speed.perDrawing);
      return drawings[0]?.etch(share * quickly) ?? [];
    },
    finish: () => {
      for (const { finish } of shown()) {
        finish();
      }
    },
    clear: () => {
      for (const { clear } of shown()) {
        clear();
      }
    },
  };
};

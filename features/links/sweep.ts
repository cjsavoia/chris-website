import type { Etching } from './etching.ts';
import { waitingIn } from './waiting.ts';

const speed = { least: 9, perDrawing: 3.5 } as const;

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
  const waiting = () => waitingIn(shown());

  return {
    isBroad: true,
    lines: [],
    corner: () => nearest()?.corner() ?? { x: 0, y: 0 },
    box: () => {
      const { top } = (waiting()[0] ?? nearest())?.box() ?? new DOMRect();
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

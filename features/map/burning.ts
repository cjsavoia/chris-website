import type { Vector } from '../../robot/matrix.ts';
import type { Spot } from '../../shared/robot/camera.ts';
import type { Etching } from '../../shared/robot/etching.ts';
import type { Globe } from './globe/globe.ts';

export type Burning = Etching & { readonly burnt: () => number };

const besideRim = { across: 0.8, down: 0.95 } as const;

export const burnOnto = (
  canvas: HTMLElement,
  globe: () => Globe | undefined,
  spots: () => readonly Vector[],
): Burning => {
  let burnt = Number.POSITIVE_INFINITY;
  const isDone = () => burnt >= spots().length;
  const corner = (): Spot => {
    const { left, top, width, height } = canvas.getBoundingClientRect();
    return { x: left + width * besideRim.across, y: top + height * besideRim.down };
  };
  return {
    lines: [],
    box: () => canvas.getBoundingClientRect(),
    corner,
    burnt: () => burnt,
    isDone: () => isDone() || Boolean(globe()?.isMoving()),
    finish: () => {
      burnt = Number.POSITIVE_INFINITY;
      globe()?.repaint();
    },
    clear: () => {
      burnt = 0;
      globe()?.repaint();
    },
    etch: (share) => {
      const all = spots();
      const from = burnt;
      burnt = Math.min(burnt + Math.max(share * all.length, 1), all.length);
      globe()?.repaint();
      return all.slice(Math.floor(from), Math.ceil(burnt)).flatMap((at) => {
        const spot = globe()?.toScreen(at);
        return spot ? [spot] : [];
      });
    },
  };
};

import type { Spot } from '../../shared/robot/camera.ts';
import type { Etching } from '../../shared/robot/etching.ts';
import type { Globe } from './globe/globe.ts';
import type { Tower } from './globe/towers.ts';

export type Building = Etching & { readonly built: () => number };

const besideEarth = { across: 0.8, down: 0.95 } as const;

export const buildOnto = (
  canvas: HTMLElement,
  globe: () => Globe | undefined,
  towers: () => readonly Tower<unknown>[],
): Building => {
  let built = Number.POSITIVE_INFINITY;
  const corner = (): Spot => {
    const { left, top, width, height } = canvas.getBoundingClientRect();
    return { x: left + width * besideEarth.across, y: top + height * besideEarth.down };
  };
  const start = (from: number) => {
    built = from;
    globe()?.repaint();
  };
  return {
    lines: [],
    box: () => canvas.getBoundingClientRect(),
    corner,
    built: () => built,
    isDone: () => built >= towers().length || Boolean(globe()?.isMoving()),
    finish: () => start(Number.POSITIVE_INFINITY),
    clear: () => start(0),
    etch: (share) => {
      const all = towers();
      const from = built;
      start(Math.min(built + Math.max(share * all.length, 0.2), all.length));
      return all.slice(Math.floor(from), Math.ceil(built)).flatMap((tower) => {
        const spot = globe()?.tipOf(tower);
        return spot ? [spot] : [];
      });
    },
  };
};

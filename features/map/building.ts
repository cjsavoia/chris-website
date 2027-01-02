import { calm, small } from '../../shared/media.ts';
import type { Etching } from '../../shared/robot/etching.ts';
import { chosen } from '../../shared/settings/switches.ts';
import { aboveMap } from './floating.ts';
import type { Globe } from './globe/globe.ts';
import { around } from './globe/home.ts';

export type Building = Etching & { readonly reach: () => number };

const everything = Number.POSITIVE_INFINITY;
const farEnough = 1.55;
const sweeps = 9;
const slowStart = 1.4;
const restsAt = { phone: 0.56, desktop: 0.78, down: 0.3 } as const;

export const willEtch = (): boolean => chosen().tool === 'laser' && !calm.matches;

export const buildOnto = (canvas: HTMLElement, globe: () => Globe | undefined): Building => {
  let share = willEtch() ? 0 : 1;
  const reach = () => (share < 1 ? farEnough * share ** slowStart : everything);
  const start = (next: number) => {
    share = next;
    globe()?.repaint();
  };
  return {
    lines: [],
    box: () => canvas.getBoundingClientRect(),
    corner: () => {
      const { left, top, width, height } = canvas.getBoundingClientRect();
      const across = small.matches ? restsAt.phone : restsAt.desktop;
      const above = aboveMap(canvas);
      return { x: left + width * across, y: top + above + (height - above) * restsAt.down };
    },
    reach,
    isStarted: () => share > 0,
    isDone: () => share >= 1,
    finish: () => start(1),
    clear: () => start(0),
    etch: (more) => {
      start(Math.min(share + more, 1));
      const way = Math.PI * Math.sin(share * sweeps);
      const spot = globe()?.find(around(Math.min(reach(), farEnough), way));
      return spot ? [spot] : [];
    },
  };
};

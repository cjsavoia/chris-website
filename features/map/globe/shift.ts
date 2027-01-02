import { calm } from '../../../shared/media.ts';

export type Shift = {
  readonly at: () => number;
  readonly jump: () => void;
  readonly advance: (now: number) => boolean;
};

const pace = 110;
const close = 0.5;

export const createShift = (goal: () => number): Shift => {
  let at = 0;
  let before: number | undefined;
  const jump = () => {
    at = goal();
    before = undefined;
  };
  return {
    at: () => at,
    jump,
    advance: (now) => {
      const left = goal() - at;
      if (calm.matches || Math.abs(left) < close) {
        jump();
        return false;
      }
      at += left * (1 - Math.exp((Math.min(before ?? now, now) - now) / pace));
      before = now;
      return true;
    },
  };
};

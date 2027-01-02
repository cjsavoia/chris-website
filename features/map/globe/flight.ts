import { dot, onSphere, type Position } from './sphere.ts';

export type Stop = { readonly center: Position; readonly radius: number };
export type Flight = {
  readonly at: (now: number) => Stop;
  readonly isOver: (now: number) => boolean;
};

const viewsToTurn = 1.5;
const closeBy = 1e-9;
const milliseconds = { perLevel: 175, turn: 350, perView: 260, longest: 1900 } as const;
const overlap = 0.35;

const ease = (now: number, start: number, seconds: number): number => {
  const share = seconds > 0 ? Math.min(Math.max((now - start) / seconds, 0), 1) : 1;
  return share * share * share * (share * (share * 6 - 15) + 10);
};

const between = (from: Position, to: Position, share: number): Position => {
  const around = ((((to.longitude - from.longitude) % 360) + 540) % 360) - 180;
  return {
    longitude: from.longitude + around * share,
    latitude: from.latitude + (to.latitude - from.latitude) * share,
  };
};

export const fly = (from: Stop, to: Stop, whole: number, start: number): Flight => {
  const [here, there] = [onSphere(from.center), onSphere(to.center)];
  const angle = Math.acos(Math.min(Math.max(dot(here, there), -1), 1));
  const turnAt = Math.min(from.radius, to.radius, Math.max(viewsToTurn / angle, whole));
  const [up, down] = [Math.log(from.radius / turnAt), Math.log(to.radius / turnAt)];
  const { perLevel, turn, perView, longest } = milliseconds;
  const climb = up * perLevel;
  const aside = angle > closeBy ? turn + Math.min(angle * turnAt, viewsToTurn) * perView : 0;
  const dive = down * perLevel;
  const turning = climb * (1 - overlap);
  const diving = climb > 0 || aside > 0 ? turning + aside * (1 - overlap) : 0;
  const ends = Math.max(climb, turning + aside, diving + dive);
  const pace = Math.max(ends / longest, 1);
  return {
    isOver: (now) => now >= start + ends / pace,
    at: (now) => {
      const time = (now - start) * pace;
      const height =
        Math.log(from.radius) - up * ease(time, 0, climb) + down * ease(time, diving, dive);
      return {
        center: between(from.center, to.center, ease(time, turning, aside)),
        radius: Math.max(Math.exp(height), whole),
      };
    },
  };
};

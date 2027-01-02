import { dot, onSphere, type Position } from './sphere.ts';

export type Stop = { readonly center: Position; readonly radius: number };
export type Flight = {
  readonly at: (now: number) => Stop;
  readonly isOver: (now: number) => boolean;
};

const shortest = 700;
const longest = 1700;

const ease = (share: number): number => share * share * share * (share * (share * 6 - 15) + 10);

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
  const seen = whole / Math.min(from.radius, to.radius);
  const climb = Math.log(Math.max(angle / seen / 1.5, 1));
  const seconds = Math.min(shortest + angle * 700 + climb * 160, longest);
  const [low, high] = [Math.log(from.radius), Math.log(to.radius)];
  return {
    isOver: (now) => now >= start + seconds,
    at: (now) => {
      const share = ease(Math.min(Math.max((now - start) / seconds, 0), 1));
      const height = low + (high - low) * share - climb * Math.sin(Math.PI * share);
      return {
        center: between(from.center, to.center, share),
        radius: Math.max(Math.exp(height), whole),
      };
    },
  };
};

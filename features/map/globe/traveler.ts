import { calm } from '../../../shared/media.ts';
import { type Flight, fly, type Stop } from './flight.ts';
import { farthest } from './home.ts';
import { upright } from './sphere.ts';

type Reactions = { readonly moved: () => void; readonly landed: () => void };
export type Traveler = {
  readonly stop: () => Stop;
  readonly goal: () => Stop;
  readonly isFlying: () => boolean;
  readonly flyTo: (next: Stop) => void;
  readonly moveTo: (next: Stop) => void;
  readonly advance: (now: number) => void;
};

const closest = 24_000;

export const createTraveler = (home: Stop, { moved, landed }: Reactions): Traveler => {
  let stop = home;
  let flight: Flight | undefined;
  let goal = home;

  const step = ({ center, radius }: Stop) => {
    stop = { center: upright(center), radius: Math.min(Math.max(radius, farthest), closest) };
    moved();
  };

  return {
    stop: () => stop,
    goal: () => (flight ? goal : stop),
    isFlying: () => Boolean(flight),
    moveTo: (next) => {
      flight = undefined;
      step(next);
    },
    flyTo: (next) => {
      if (calm.matches) {
        step(next);
        landed();
      } else {
        goal = next;
        flight = fly(stop, next, farthest, performance.now());
      }
    },
    advance: (now) => {
      if (flight) {
        const isOver = flight.isOver(now);
        step(flight.at(now));
        if (isOver) {
          flight = undefined;
          landed();
        }
      }
    },
  };
};

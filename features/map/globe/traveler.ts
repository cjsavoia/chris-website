import { calm } from '../../../shared/media.ts';
import { type Flight, fly, type Stop } from './flight.ts';
import { upright } from './sphere.ts';

type Reactions = { readonly moved: () => void; readonly landed: () => void };
export type Traveler = {
  readonly stop: () => Stop;
  readonly goal: () => Stop;
  readonly turned: () => number;
  readonly isFlying: () => boolean;
  readonly isMoving: () => boolean;
  readonly flyTo: (next: Stop) => void;
  readonly moveTo: (next: Stop) => void;
  readonly advance: (now: number) => void;
};

const farthest = 1;
const closest = 24_000;
const settleTime = 350;

export const createTraveler = (home: Stop, { moved, landed }: Reactions): Traveler => {
  let stop = home;
  let flight: Flight | undefined;
  let goal = home;
  let turned = 0;
  let movedAt = Number.NEGATIVE_INFINITY;

  const step = ({ center, radius }: Stop) => {
    turned += center.longitude - stop.center.longitude;
    stop = { center: upright(center), radius: Math.min(Math.max(radius, farthest), closest) };
    movedAt = performance.now();
    moved();
  };

  return {
    stop: () => stop,
    goal: () => (flight ? goal : stop),
    turned: () => turned,
    isFlying: () => Boolean(flight),
    isMoving: () => Boolean(flight) || performance.now() - movedAt < settleTime,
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

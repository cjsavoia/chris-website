import type { Vector } from '../../../robot/matrix.ts';
import type { Spot } from '../../../shared/robot/camera.ts';
import { chosen, whenChosen } from '../../../shared/settings/switches.ts';
import type { Stop } from './flight.ts';
import { type Name, type Written, writeNames } from './names.ts';
import { drawGlobe, drawPins, inksOf, type Pin } from './pen.ts';
import {
  crowdOf,
  lensAt,
  middleOf,
  positionOf,
  project,
  reachOf,
  turn,
  type View,
} from './sphere.ts';
import { enableTouch } from './touch.ts';
import { createTraveler } from './traveler.ts';
import type { World } from './world.ts';

export type Label<Target> = {
  readonly text: string;
  readonly at: Vector;
  readonly strong: boolean;
  readonly target: Target;
};
type Subject<Target> = {
  readonly canvas: HTMLCanvasElement;
  readonly pen: CanvasRenderingContext2D;
  readonly world: World;
  readonly pins: () => readonly Pin[];
  readonly labels: (radius: number) => readonly Label<Target>[];
  readonly burnt: () => number;
  readonly choose: (target: Target | undefined) => void;
  readonly moved: () => void;
};
export type Globe = {
  readonly repaint: () => void;
  readonly fit: () => void;
  readonly show: (places: readonly Vector[]) => void;
  readonly zoom: (scale: number) => void;
  readonly isMoving: () => boolean;
  readonly rim: () => Spot;
  readonly toScreen: (at: Vector) => Spot | undefined;
};

const home: Stop = { center: { longitude: -42, latitude: 32 }, radius: 1 };
const closestVisit = { alone: 40, crowd: 900 } as const;
const room = 1.3;
const margin = 1;
const sharpest = 3;
const grip = { rest: -0.35, swing: 0.45, turn: Math.PI / 90 } as const;
const easyToTouch = { dot: 22, name: 6, onDot: 5 } as const;

export const createGlobe = <Target>(subject: Subject<Target>): Globe => {
  const { canvas, pen, world, pins, labels, burnt, choose, moved } = subject;
  const traveler = createTraveler(home, { moved, landed: moved });
  let size = 0;
  let isWaiting = false;
  let written: readonly Written<Name & { readonly target: Target }>[] = [];

  const view = (): View => {
    const { center, radius } = traveler.stop();
    const porthole = size / 2 - margin;
    return { center, porthole, radius: radius * porthole, middle: { x: size / 2, y: size / 2 } };
  };

  const paint = () => {
    const now = view();
    const lens = lensAt(now.center);
    const inks = inksOf(canvas);
    const sharpness = canvas.width / size;
    pen.setTransform(sharpness, 0, 0, sharpness, 0, 0);
    pen.clearRect(0, 0, size, size);
    drawGlobe(pen, now, world, chosen().view === 'light' ? 'drawing' : 'scan', inks);
    drawPins(pen, now, pins(), burnt(), inks);
    const names = labels(now.radius).flatMap((label) => {
      const at = project(now, lens, label.at);
      return at ? [{ ...label, at }] : [];
    });
    written = writeNames(pen, inks, names, now);
  };

  const repaint = () => {
    if (isWaiting || size === 0) {
      return;
    }
    isWaiting = true;
    requestAnimationFrame((now) => {
      isWaiting = false;
      traveler.advance(now);
      paint();
      if (traveler.isFlying()) {
        repaint();
      }
    });
  };

  const flyTo = (next: Stop) => {
    traveler.flyTo(next);
    repaint();
  };
  const moveTo = (next: Stop) => {
    traveler.moveTo(next);
    repaint();
  };

  const targetAt = ({ x, y }: Spot): Target | undefined => {
    const { dot, name: around, onDot } = easyToTouch;
    const distances = written.map(({ name }) => Math.hypot(name.at.x - x, name.at.y - y));
    const nearest = Math.min(...distances);
    const closest = written[distances.indexOf(nearest)];
    if (nearest < onDot) {
      return closest?.name.target;
    }
    const touched =
      written.find(
        ({ box: { left, right, top, bottom } }) =>
          x > left - around && x < right + around && y > top - around && y < bottom + around,
      ) ?? (nearest < dot ? closest : undefined);
    return touched?.name.target;
  };

  enableTouch(canvas, {
    drag: (x, y) => moveTo({ ...traveler.stop(), center: turn(view(), x, y) }),
    pinch: (scale) => {
      const { center, radius } = traveler.stop();
      moveTo({ center, radius: radius * scale });
    },
    tap: (spot) => choose(targetAt(spot)),
    hover: (spot) => {
      canvas.style.cursor = targetAt(spot) ? 'pointer' : '';
    },
  });
  whenChosen(repaint);

  return {
    repaint,
    isMoving: traveler.isMoving,
    fit: () => {
      size = canvas.clientWidth;
      canvas.width = Math.round(size * Math.min(devicePixelRatio, sharpest));
      canvas.height = canvas.width;
      if (size > 0) {
        paint();
      }
    },
    show: (places) => {
      if (places.length === 0) {
        flyTo(home);
        return;
      }
      const crowd = crowdOf(places);
      const middle = middleOf(crowd);
      const closest = crowd.length > 1 ? closestVisit.crowd : closestVisit.alone;
      const radius = Math.min(1 / (reachOf(crowd, middle) * room), closest);
      flyTo({ center: positionOf(middle), radius });
    },
    zoom: (scale) => {
      const { center, radius } = traveler.stop();
      flyTo({ center, radius: Math.max(radius * scale, home.radius) });
    },
    rim: () => {
      const { left, top } = canvas.getBoundingClientRect();
      const angle = grip.rest + grip.swing * Math.sin(traveler.turned() * grip.turn);
      return {
        x: left + (size / 2) * (1 + Math.cos(angle)),
        y: top + (size / 2) * (1 + Math.sin(angle)),
      };
    },
    toScreen: (at) => {
      const now = view();
      const spot = project(now, lensAt(now.center), at);
      const { left, top } = canvas.getBoundingClientRect();
      return spot && { x: left + spot.x, y: top + spot.y };
    },
  };
};

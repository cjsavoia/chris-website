import type { Vector } from '../../../robot/matrix.ts';
import type { Spot } from '../../../shared/robot/camera.ts';
import { whenChosen } from '../../../shared/settings/switches.ts';
import { aimCamera, type Camera } from './camera.ts';
import { closeUpFrom } from './close.ts';
import { stopOver } from './fit.ts';
import type { Stop } from './flight.ts';
import { boxesOf, drawGround, type Ground, inksOf } from './ground.ts';
import { farthest, home } from './home.ts';
import { type Pen, placeNames, type Written } from './names.ts';
import { drawPlaces } from './places.ts';
import { readingOrder } from './reading.ts';
import { createShift } from './shift.ts';
import { positionOf } from './sphere.ts';
import { type Labeled, targetAt } from './targets.ts';
import { enableTouch } from './touch.ts';
import { arrivalAt, markerOf, type Standing, standTowers, type Tower } from './towers.ts';
import { createTraveler } from './traveler.ts';

type Subject<Target> = Ground & {
  readonly canvas: HTMLCanvasElement;
  readonly pen: Pen;
  readonly isPhone: () => boolean;
  readonly above: () => number;
  readonly floating: () => readonly Element[];
  readonly towers: () => readonly Tower<Target>[];
  readonly reach: () => number;
  readonly choose: (target: Target | undefined) => void;
  readonly moved: () => void;
  readonly out: () => boolean;
};
export type Globe = {
  readonly repaint: () => void;
  readonly fit: () => void;
  readonly show: (places: readonly Vector[], isWide?: boolean) => void;
  readonly focus: (place: Vector, radius?: number) => void;
  readonly stop: () => Stop;
  readonly goTo: (stop: Stop) => void;
  readonly zoom: (scale: number) => void;
  readonly find: (place: Vector) => Spot | undefined;
};

const pickedFrom = 9000;
const sharpest = 3;
const nearest = 24_000;
const inCityFrom = 100;
const doubleTapZoom = 3;
const wholeEarth = 4;
const pixelsPerName = 62;

export const createGlobe = <Target>(subject: Subject<Target>): Globe => {
  const { canvas, pen, isPhone, above, towers, reach, choose, moved, out } = subject;
  const traveler = createTraveler(home, { moved, landed: moved });
  let [width, height] = [0, 0];
  const shift = createShift(above);
  let [isWaiting, isMoving] = [false, false];
  let [outFrom, cityRadius] = [0, 0];
  let standing: readonly Standing<Target>[] = [];
  let written: readonly Written<Labeled<Target>>[] = [];

  const frame = () => ({ width, height, isPhone: isPhone(), above: shift.at() });
  const cameraAt = ({ center, radius }: Stop): Camera =>
    aimCamera({ center, zoom: radius }, frame());
  const camera = (): Camera => cameraAt(traveler.stop());

  const isSettled = (now: Camera) =>
    subject.streets?.isSettled(now) !== false && !subject.labels.isWaiting();

  const paint = () => {
    const now = camera();
    const wasSettled = isSettled(now);
    const inks = inksOf(canvas);
    const sharpness = canvas.width / width;
    pen.setTransform(sharpness, 0, 0, sharpness, 0, 0);
    pen.clearRect(0, 0, width, height);
    drawGround(pen, now, subject, inks, reach());
    const arrived = arrivalAt(now.zoom, cityRadius);
    canvas.toggleAttribute('data-in-city', now.zoom > inCityFrom);
    standing = standTowers(now, towers(), { reach: reach(), arrived });
    const names = readingOrder(now, standing, subject.labels, arrived);
    const most = now.zoom > closeUpFrom ? names.length : Math.round(width / pixelsPerName);
    written = placeNames(pen, names, {
      width,
      height,
      most,
      taken: [...boxesOf(canvas, subject.floating()), ...markerOf(standing)],
      dots: standing.map(({ tip }) => tip),
    });
    drawPlaces(pen, standing, written, inks);
    canvas.toggleAttribute('data-still', wasSettled && !isMoving);
    if (!wasSettled && isSettled(now)) {
      repaint();
    }
  };

  const repaint = () => {
    if (isWaiting || width === 0) {
      return;
    }
    isWaiting = true;
    canvas.removeAttribute('data-still');
    requestAnimationFrame((now) => {
      isWaiting = false;
      advance(now);
    });
  };
  const advance = (now: number) => {
    traveler.advance(now);
    isMoving = shift.advance(now) || traveler.isFlying();
    paint();
    if (isMoving) {
      repaint();
    }
  };

  const flyTo = (next: Stop) => {
    traveler.flyTo(next);
    subject.streets?.expect(cameraAt(next));
    repaint();
  };
  const isLeaving = (next: number, before: number): boolean =>
    next < before && next < outFrom && out();
  const zoomAt = (spot: Spot, scale: number, go: (next: Stop) => void) => {
    const { center, radius } = traveler.stop();
    const ground = camera().toGround(spot);
    const next = Math.min(Math.max(radius * scale, farthest), nearest);
    if (isLeaving(next, radius)) {
      return;
    }
    const after = aimCamera({ center, zoom: next }, frame());
    go({ center: ground && next > closeUpFrom ? after.hold(ground, spot) : center, radius: next });
  };
  const moveTo = (next: Stop) => {
    traveler.moveTo(next);
    repaint();
  };

  enableTouch(canvas, {
    drag: (x, y) => moveTo({ ...traveler.stop(), center: camera().drag(x, y) }),
    pinch: (scale, spot) => zoomAt(spot, scale, moveTo),
    doubleTap: (spot) => zoomAt(spot, doubleTapZoom, flyTo),
    tap: (spot) => {
      if (isWaiting) {
        paint();
      }
      const target = targetAt(standing, written, spot);
      choose(target);
      return target !== undefined;
    },
    hover: (spot) => {
      canvas.style.cursor = targetAt(standing, written, spot) ? 'pointer' : '';
    },
  });
  whenChosen(repaint);

  return {
    repaint,
    fit: () => {
      [width, height] = [canvas.clientWidth, canvas.clientHeight];
      shift.jump();
      const sharpness = Math.min(devicePixelRatio, sharpest);
      canvas.width = Math.round(width * sharpness);
      canvas.height = Math.round(height * sharpness);
      if (width > 0) {
        advance(performance.now());
      }
    },
    show: (places, isWide = false) => {
      [outFrom, cityRadius] = [0, 0];
      if (places.length === 0) {
        flyTo(home);
        return;
      }
      const view = { ...frame(), width: canvas.clientWidth, height: canvas.clientHeight };
      const { center, radius } = stopOver(places, isWide, { ...view, above: above() });
      cityRadius = isWide ? 0 : radius;
      outFrom = Math.min(wholeEarth, radius / 2);
      flyTo({ center, radius });
    },
    focus: (place, near = pickedFrom) => {
      const radius = Math.max(traveler.stop().radius, near);
      flyTo({ center: positionOf(place), radius });
    },
    stop: traveler.goal,
    goTo: flyTo,
    zoom: (scale) => {
      const { center, radius } = traveler.goal();
      const next = Math.min(Math.max(radius * scale, farthest), nearest);
      if (!isLeaving(next, radius)) {
        flyTo({ center, radius: next });
      }
    },
    find: (place) => {
      const spot = camera().toScreen(place);
      const { left, top } = canvas.getBoundingClientRect();
      const isInView = spot && spot.x > 0 && spot.x < width && spot.y > 0 && spot.y < height;
      return isInView ? { x: left + spot.x, y: top + spot.y } : undefined;
    },
  };
};

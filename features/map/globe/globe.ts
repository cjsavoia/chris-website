import type { Vector } from '../../../robot/matrix.ts';
import type { Spot } from '../../../shared/robot/camera.ts';
import { whenChosen } from '../../../shared/settings/switches.ts';
import { aimCamera, type Camera } from './camera.ts';
import { closeUpFrom } from './close.ts';
import type { Stop } from './flight.ts';
import { boxOf, drawGround, type Ground, inksOf } from './ground.ts';
import { type Box, type Pen, placeNames, type Written } from './names.ts';
import { drawPlaces } from './places.ts';
import { readingOrder } from './reading.ts';
import { rimOf } from './rim.ts';
import { crowdOf, middleOf, positionOf, reachOf } from './sphere.ts';
import { type Labeled, targetAt } from './targets.ts';
import { enableTouch } from './touch.ts';
import { type Standing, standTowers, type Tower, tipOf } from './towers.ts';
import { createTraveler } from './traveler.ts';

type Subject<Target> = Ground & {
  readonly canvas: HTMLCanvasElement;
  readonly pen: Pen;
  readonly covered: () => number;
  readonly isPhone: () => boolean;
  readonly towers: () => readonly Tower<Target>[];
  readonly built: () => number;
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
  readonly isMoving: () => boolean;
  readonly rim: () => Spot;
  readonly tipOf: (tower: Tower<unknown>) => Spot | undefined;
};

const home: Stop = { center: { longitude: -42, latitude: 34 }, radius: 1 };
const closest = { alone: 3000, crowd: 6000, picked: 9000 } as const;
const room = { city: 0.74, wide: 0.55, onPhone: 0.52 } as const;
const sharpest = 3;
const nearest = 24_000;
const inCityFrom = 100;
const doubleTapZoom = 3;
const wholeEarth = 4;
const pixelsPerName = 62;

export const createGlobe = <Target>(subject: Subject<Target>): Globe => {
  const { canvas, pen, covered, isPhone, towers, built, choose, moved, out } = subject;
  const traveler = createTraveler(home, { moved, landed: moved });
  let [width, height] = [0, 0];
  let taken: Box | undefined;
  let isWaiting = false;
  let outFrom = 0;
  let standing: readonly Standing<Target>[] = [];
  let written: readonly Written<Labeled<Target>>[] = [];

  const frame = () => ({ width, height, isPhone: isPhone(), covered: covered() });
  const camera = (): Camera => {
    const { center, radius } = traveler.stop();
    return aimCamera({ center, zoom: radius }, frame());
  };

  const paint = () => {
    const now = camera();
    const inks = inksOf(canvas);
    const sharpness = canvas.width / width;
    const isClose = now.zoom > closeUpFrom;
    pen.setTransform(sharpness, 0, 0, sharpness, 0, 0);
    pen.clearRect(0, 0, width, height);
    drawGround(pen, now, subject, inks);
    const isBuilt = built() >= towers().length;
    canvas.toggleAttribute('data-in-city', now.zoom > inCityFrom && isBuilt);
    standing = standTowers(now, towers(), built());
    const names = readingOrder(now, standing, subject.labels);
    const most = isClose ? names.length : Math.round(width / pixelsPerName);
    const dots = standing.map(({ tip }) => tip);
    written = placeNames(pen, names, {
      width,
      height,
      most,
      taken: taken ? [taken] : [],
      dots,
    });
    drawPlaces(pen, standing, written, inks);
    canvas.toggleAttribute('data-still', !traveler.isFlying());
  };

  const repaint = () => {
    if (isWaiting || width === 0) {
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
  const isLeaving = (next: number, before: number): boolean =>
    next < before && next < outFrom && out();
  const zoomAt = (spot: Spot, scale: number, go: (next: Stop) => void) => {
    const { center, radius } = traveler.stop();
    const ground = camera().toGround(spot);
    const next = Math.min(Math.max(radius * scale, home.radius), nearest);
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
      return Boolean(target);
    },
    hover: (spot) => {
      canvas.style.cursor = targetAt(standing, written, spot) ? 'pointer' : '';
    },
  });
  whenChosen(repaint);

  return {
    repaint,
    isMoving: traveler.isMoving,
    fit: () => {
      [width, height] = [canvas.clientWidth, canvas.clientHeight];
      taken = boxOf(canvas, canvas.nextElementSibling);
      const sharpness = Math.min(devicePixelRatio, sharpest);
      canvas.width = Math.round(width * sharpness);
      canvas.height = Math.round(height * sharpness);
      if (width > 0) {
        paint();
        repaint();
      }
    },
    show: (places, isWide = false) => {
      outFrom = 0;
      if (places.length === 0) {
        flyTo(home);
        return;
      }
      const crowd = isWide ? places : crowdOf(places);
      const middle = middleOf(crowd);
      const space = isWide ? room.wide : isPhone() ? room.onPhone : room.city;
      const most = crowd.length > 1 ? closest.crowd : closest.alone;
      const radius = Math.min(space / reachOf(crowd, middle), most);
      outFrom = Math.min(wholeEarth, radius / 2);
      flyTo({ center: positionOf(middle), radius });
    },
    focus: (place, near = closest.picked) => {
      const radius = Math.max(traveler.stop().radius, near);
      flyTo({ center: positionOf(place), radius });
    },
    stop: traveler.goal,
    goTo: flyTo,
    zoom: (scale) => {
      const { center, radius } = traveler.goal();
      const next = Math.min(Math.max(radius * scale, home.radius), nearest);
      if (!isLeaving(next, radius)) {
        flyTo({ center, radius: next });
      }
    },
    rim: () => {
      const { left, top } = canvas.getBoundingClientRect();
      const { x, y } = rimOf(camera(), traveler.turned());
      return { x: left + x, y: top + y };
    },
    tipOf: (tower) => {
      const spot = tipOf(camera(), tower);
      const { left, top } = canvas.getBoundingClientRect();
      const isInView = spot && spot.x > 0 && spot.x < width && spot.y > 0 && spot.y < height;
      return isInView ? { x: left + spot.x, y: top + spot.y } : undefined;
    },
  };
};

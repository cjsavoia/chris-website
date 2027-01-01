import type { Vector } from '../../../robot/matrix.ts';
import type { Spot } from '../../../shared/robot/camera.ts';
import { chosen, whenChosen } from '../../../shared/settings/switches.ts';
import { aimCamera, type Camera } from './camera.ts';
import { closeUpFrom, drawCloseUp } from './close.ts';
import type { Stop } from './flight.ts';
import { type Inks, type Pen, type Written, writeNames } from './names.ts';
import type { Ridges } from './ridges.ts';
import { rimOf } from './rim.ts';
import { crowdOf, middleOf, positionOf, reachOf } from './sphere.ts';
import { clearnessOf, type Streets } from './streets.ts';
import { type Labeled, targetAt } from './targets.ts';
import { layers } from './tiles.ts';
import { enableTouch } from './touch.ts';
import { drawTowers, type Standing, type Tower, tipOf } from './towers.ts';
import { createTraveler } from './traveler.ts';
import type { World } from './world.ts';

type Subject<Target> = {
  readonly canvas: HTMLCanvasElement;
  readonly pen: Pen;
  readonly world: World;
  readonly ridges: Ridges;
  readonly streets: Streets | undefined;
  readonly covered: () => number;
  readonly isPhone: () => boolean;
  readonly towers: () => readonly Tower<Target>[];
  readonly built: () => number;
  readonly choose: (target: Target | undefined) => void;
  readonly moved: () => void;
};
export type Globe = {
  readonly repaint: () => void;
  readonly fit: () => void;
  readonly show: (places: readonly Vector[], isWide?: boolean) => void;
  readonly focus: (place: Vector) => void;
  readonly zoom: (scale: number) => void;
  readonly isMoving: () => boolean;
  readonly rim: () => Spot;
  readonly tipOf: (tower: Tower<unknown>) => Spot | undefined;
};

const home: Stop = { center: { longitude: -60, latitude: 45 }, radius: 1 };
const closest = { alone: 3000, crowd: 6000, picked: 9000 } as const;
const room = { city: 0.74, wide: 0.55, onPhone: 0.52 } as const;
const sharpest = 3;
const nearest = 24_000;
const doubleTapZoom = 2.5;
const pixelsPerName = { close: 28, far: 62 } as const;

const inksOf = (canvas: HTMLElement): Inks => {
  const { color, outlineColor } = getComputedStyle(canvas);
  const { backgroundColor: page } = getComputedStyle(document.body);
  return { ink: color, page, beam: outlineColor };
};

export const createGlobe = <Target>(subject: Subject<Target>): Globe => {
  const { canvas, pen, world, ridges, streets, covered, isPhone, towers, built, choose, moved } =
    subject;
  const traveler = createTraveler(home, { moved, landed: moved });
  let [width, height] = [0, 0];
  let isWaiting = false;
  let standing: readonly Standing<Target>[] = [];
  let written: readonly Written<Labeled<Target>>[] = [];

  const camera = (): Camera => {
    const { center, radius } = traveler.stop();
    return aimCamera(
      { center, zoom: radius },
      { width, height, isPhone: isPhone(), covered: covered() },
    );
  };

  const paint = () => {
    const now = camera();
    const inks = inksOf(canvas);
    const sharpness = canvas.width / width;
    const isClose = now.zoom > closeUpFrom;
    pen.setTransform(sharpness, 0, 0, sharpness, 0, 0);
    pen.clearRect(0, 0, width, height);
    if (isClose) {
      const clear = streets ? clearnessOf(now, layers.main) : 0;
      if (clear < 1) {
        drawCloseUp(pen, now, world, inks.ink, 1 - clear);
      }
      if (streets && clear > 0) {
        streets.draw(now, inks.ink);
        pen.drawImage(streets.picture, 0, 0, width, height);
      }
    } else {
      ridges.draw(now, { ...inks, isDark: chosen().view !== 'light' });
      pen.drawImage(ridges.picture, 0, 0, width, height);
    }
    standing = drawTowers(pen, now, towers(), built(), inks);
    const names = standing.map(({ tower: { text, isLit, target }, tip }) => ({
      text,
      target,
      at: tip,
      strong: isLit || !isClose,
    }));
    const most = Math.round(width / pixelsPerName[isClose ? 'close' : 'far']);
    written = writeNames(pen, inks, names, { width, height, most });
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
  const zoomAt = (spot: Spot, scale: number, go: (next: Stop) => void) => {
    const { center, radius } = traveler.stop();
    const ground = camera().toGround(spot);
    const next = Math.min(Math.max(radius * scale, home.radius), nearest);
    const frame = { width, height, isPhone: isPhone(), covered: covered() };
    const after = aimCamera({ center, zoom: next }, frame);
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
      paint();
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
      const sharpness = Math.min(devicePixelRatio, sharpest);
      canvas.width = Math.round(width * sharpness);
      canvas.height = Math.round(height * sharpness);
      if (width > 0) {
        paint();
      }
    },
    show: (places, isWide = false) => {
      if (places.length === 0) {
        flyTo(home);
        return;
      }
      const crowd = isWide ? places : crowdOf(places);
      const middle = middleOf(crowd);
      const space = isWide ? room.wide : isPhone() ? room.onPhone : room.city;
      const most = crowd.length > 1 ? closest.crowd : closest.alone;
      const radius = Math.min(space / reachOf(crowd, middle), most);
      flyTo({ center: positionOf(middle), radius });
    },
    focus: (place) => {
      const radius = Math.max(traveler.stop().radius, closest.picked);
      flyTo({ center: positionOf(place), radius });
    },
    zoom: (scale) => {
      const { center, radius } = traveler.stop();
      flyTo({ center, radius: Math.max(radius * scale, home.radius) });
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

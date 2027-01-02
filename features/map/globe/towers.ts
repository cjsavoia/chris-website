import type { Vector } from '../../../robot/matrix.ts';
import type { Spot } from '../../../shared/robot/camera.ts';
import type { Shade } from '../shades.ts';
import type { Camera } from './camera.ts';
import { closeUpFrom } from './close.ts';
import { origin } from './home.ts';
import type { Box, Inks, Pen } from './names.ts';
import { dot } from './sphere.ts';

export type Tower<Target> = {
  readonly at: Vector;
  readonly count: number;
  readonly isLit: boolean;
  readonly shade: Shade;
  readonly isFaint: boolean;
  readonly isPicked: boolean;
  readonly isPointed: boolean;
  readonly isPlace: boolean;
  readonly isTown: boolean;
  readonly isOpen: boolean;
  readonly text: string;
  readonly target: Target;
};
export type Standing<Target> = {
  readonly tower: Tower<Target>;
  readonly foot: Spot;
  readonly tip: Spot;
  readonly radius: number;
  readonly strength: number;
};

const onlyChosenFrom = 120;
const dots = {
  area: 3.2,
  perPlace: 0.34,
  far: 5,
  near: 8,
  quiet: 2.6,
  pointed: 11,
  picked: 13,
} as const;
const grown = { from: 1500, to: 24_000 } as const;
const edge = 1.75;
const ring = 2.25;
const thickness = 1.5;
const heights = { far: 0.016, perRoot: 0.007, close: 0.03 } as const;
const pickedRing = { gap: 0.2, width: 0.27 } as const;
const pickedMore = 2;
const arriving = { from: 0.25, to: 0.5 } as const;
const focused = { from: 1500, to: 8000 } as const;
const faint = 0.3;
const risesOver = 0.12;

const heightOf = ({ count, isPicked }: Tower<unknown>, zoom: number): number => {
  if (isPicked) {
    return 0;
  }
  return zoom > closeUpFrom
    ? heights.close / zoom
    : (heights.far + Math.sqrt(count) * heights.perRoot) / Math.max(zoom, 1) ** 0.75;
};

const shareOf = (zoom: number, { from, to }: { readonly from: number; readonly to: number }) =>
  Math.min(Math.max(Math.log(zoom / from) / Math.log(to / from), 0), 1);

export const arrivalAt = (zoom: number, whole: number): number =>
  whole > 0 ? shareOf(zoom, { from: whole * arriving.from, to: whole * arriving.to }) : 1;

export const focusAt = (zoom: number): number => shareOf(zoom, focused);

const radiusOf = (
  { count, isLit, isPicked, isPointed, isPlace }: Tower<unknown>,
  zoom: number,
): number => {
  const usual = dots.far + (dots.near - dots.far) * shareOf(zoom, grown);
  if (isPicked) {
    const least = usual + pickedMore;
    return least + (dots.picked - least) * focusAt(zoom);
  }
  if (isPointed) {
    return dots.pointed;
  }
  if (!isLit) {
    return dots.quiet;
  }
  if (!isPlace) {
    return dots.area + Math.sqrt(count) * dots.perPlace;
  }
  return usual;
};

const tipOf = (camera: Camera, tower: Tower<unknown>, raised = 1): Spot | undefined =>
  camera.toScreen(tower.at, heightOf(tower, camera.zoom) * raised);

const fillCircle = (pen: Pen, { x, y }: Spot, radius: number, paint: Pen['fillStyle']): void => {
  pen.fillStyle = paint;
  pen.beginPath();
  pen.arc(x, y, radius, 0, 2 * Math.PI);
  pen.fill();
};

const drawDot = (pen: Pen, spot: Spot, radius: number, page: string, isRing: boolean): void => {
  const color = pen.fillStyle;
  fillCircle(pen, spot, radius + edge, page);
  fillCircle(pen, spot, radius, color);
  if (isRing) {
    fillCircle(pen, spot, radius - ring, page);
  }
};

export const standTowers = <Target>(
  camera: Camera,
  towers: readonly Tower<Target>[],
  { reach, arrived }: { readonly reach: number; readonly arrived: number },
): readonly Standing<Target>[] =>
  towers.flatMap((tower) => {
    const beyond = reach - Math.acos(Math.min(dot(tower.at, origin), 1));
    const shown = tower.isPlace ? arrived : tower.isOpen ? 1 - arrived : 1;
    const strength = shown * (tower.isFaint ? 1 - (1 - faint) * focusAt(camera.zoom) : 1);
    const foot = camera.toScreen(tower.at);
    const tip = tipOf(camera, tower, Math.min(Math.max(beyond / risesOver, 0), 1));
    const isTold = tower.isLit || camera.zoom <= onlyChosenFrom;
    return foot && tip && isTold && beyond >= 0 && strength > 0
      ? [{ tower, foot, tip, radius: radiusOf(tower, camera.zoom), strength }]
      : [];
  });

export const markerOf = (standing: readonly Standing<unknown>[]): readonly Box[] =>
  standing
    .filter(({ tower }) => tower.isPicked)
    .map(({ tip: { x, y }, radius }) => ({
      left: x - radius,
      right: x + radius,
      top: y - radius,
      bottom: y + radius,
    }));

export const drawTowers = (
  pen: Pen,
  standing: readonly Standing<unknown>[],
  { ink, page, shades }: Inks,
): void => {
  for (const { tower, foot, tip, radius, strength } of standing.toReversed()) {
    pen.globalAlpha = strength;
    pen.strokeStyle = tower.isLit ? shades[tower.shade] : ink;
    pen.fillStyle = pen.strokeStyle;
    pen.lineWidth = thickness;
    pen.beginPath();
    pen.moveTo(foot.x, foot.y);
    pen.lineTo(tip.x, tip.y);
    pen.stroke();
    if (tower.isPicked) {
      fillCircle(pen, tip, radius * (1 + pickedRing.gap + pickedRing.width), ink);
      fillCircle(pen, tip, radius * (1 + pickedRing.gap), page);
      fillCircle(pen, tip, radius, shades[tower.shade]);
    } else {
      drawDot(pen, tip, radius, page, tower.shade === 'stone');
    }
  }
  pen.globalAlpha = 1;
};

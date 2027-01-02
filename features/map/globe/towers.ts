import type { Vector } from '../../../robot/matrix.ts';
import type { Spot } from '../../../shared/robot/camera.ts';
import type { Shade } from '../shades.ts';
import type { Camera } from './camera.ts';
import { closeUpFrom } from './close.ts';
import type { Inks, Pen } from './names.ts';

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
  readonly text: string;
  readonly target: Target;
};
export type Standing<Target> = {
  readonly tower: Tower<Target>;
  readonly foot: Spot;
  readonly tip: Spot;
  readonly radius: number;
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
const pickedRing = { gap: 2.5, width: 3.5 } as const;
const faint = 0.3;

const heightOf = ({ count, isPicked }: Tower<unknown>, zoom: number): number => {
  if (isPicked) {
    return 0;
  }
  return zoom > closeUpFrom
    ? heights.close / zoom
    : (heights.far + Math.sqrt(count) * heights.perRoot) / Math.max(zoom, 1) ** 0.75;
};

const radiusOf = (
  { count, isLit, isPicked, isPointed, isPlace }: Tower<unknown>,
  zoom: number,
): number => {
  if (isPicked) {
    return dots.picked;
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
  const near = Math.log(zoom / grown.from) / Math.log(grown.to / grown.from);
  return dots.far + (dots.near - dots.far) * Math.min(Math.max(near, 0), 1);
};

export const tipOf = (camera: Camera, tower: Tower<unknown>, raised = 1): Spot | undefined =>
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
  built: number,
): readonly Standing<Target>[] =>
  towers.flatMap((tower, index) => {
    const foot = camera.toScreen(tower.at);
    const tip = tipOf(camera, tower, Math.min(Math.max(built - index, 0), 1));
    const isTold = tower.isLit || camera.zoom <= onlyChosenFrom;
    return foot && tip && isTold
      ? [{ tower, foot, tip, radius: radiusOf(tower, camera.zoom) }]
      : [];
  });

export const drawTowers = (
  pen: Pen,
  standing: readonly Standing<unknown>[],
  { ink, page, shades }: Inks,
): void => {
  for (const { tower, foot, tip, radius } of standing.toReversed()) {
    pen.globalAlpha = tower.isFaint ? faint : 1;
    pen.strokeStyle = tower.isLit ? shades[tower.shade] : ink;
    pen.fillStyle = pen.strokeStyle;
    pen.lineWidth = thickness;
    pen.beginPath();
    pen.moveTo(foot.x, foot.y);
    pen.lineTo(tip.x, tip.y);
    pen.stroke();
    if (tower.isPicked) {
      fillCircle(pen, tip, radius + pickedRing.gap + pickedRing.width, ink);
      fillCircle(pen, tip, radius + pickedRing.gap, page);
      fillCircle(pen, tip, radius, shades[tower.shade]);
    } else {
      drawDot(pen, tip, radius, page, tower.shade === 'stone');
    }
  }
  pen.globalAlpha = 1;
};

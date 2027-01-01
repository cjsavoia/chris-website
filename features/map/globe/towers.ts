import type { Vector } from '../../../robot/matrix.ts';
import type { Spot } from '../../../shared/robot/camera.ts';
import type { Camera } from './camera.ts';
import { closeUpFrom } from './close.ts';
import type { Inks, Pen } from './names.ts';

export type Tower<Target> = {
  readonly at: Vector;
  readonly count: number;
  readonly isLit: boolean;
  readonly isPicked: boolean;
  readonly isPlace: boolean;
  readonly text: string;
  readonly target: Target;
};
export type Standing<Target> = {
  readonly tower: Tower<Target>;
  readonly foot: Spot;
  readonly tip: Spot;
};

const onlyChosenFrom = 120;
const picked = 14;
const pickedDot = 4;
const base = 0.018;
const perRoot = 0.017;
const halo = 4;
const thickness = 1.5;
const flattened = 0.87;
const rings = [
  [7, 1],
  [14, 0.5],
] as const;

const standingUp = (zoom: number): number =>
  0.5 + 1.7 * Math.min(Math.max(Math.log(zoom / 900) / Math.log(5), 0), 1);

const heightOf = ({ count, isPicked }: Tower<unknown>, zoom: number): number => {
  const height = base + Math.sqrt(isPicked ? Math.max(count, picked) : count) * perRoot;
  return zoom > closeUpFrom
    ? (height * (isPicked ? 2.2 : standingUp(zoom))) / zoom
    : height / Math.max(zoom, 1) ** 0.75;
};

export const tipOf = (camera: Camera, tower: Tower<unknown>, grown = 1): Spot | undefined =>
  camera.toScreen(tower.at, heightOf(tower, camera.zoom) * grown);

const line = (pen: Pen, foot: Spot, tip: Spot): void => {
  pen.beginPath();
  pen.moveTo(foot.x, foot.y);
  pen.lineTo(tip.x, tip.y);
  pen.stroke();
};

const drawRing = (pen: Pen, { x, y }: Spot, color: string): void => {
  pen.strokeStyle = color;
  pen.lineWidth = thickness;
  for (const [radius, strength] of rings) {
    pen.globalAlpha = strength;
    pen.beginPath();
    pen.ellipse(x, y, radius, radius * flattened, 0, 0, 2 * Math.PI);
    pen.stroke();
  }
};

export const drawTowers = <Target>(
  pen: Pen,
  camera: Camera,
  towers: readonly Tower<Target>[],
  built: number,
  { ink, page, beam }: Inks,
): readonly Standing<Target>[] => {
  const standing = towers.flatMap((tower, index) => {
    const grown = Math.min(Math.max(built - index, 0), 1);
    const foot = camera.toScreen(tower.at);
    const tip = tipOf(camera, tower, grown);
    const isTold = tower.isLit || camera.zoom <= onlyChosenFrom;
    return foot && tip && grown > 0 && isTold ? [{ tower, foot, tip }] : [];
  });
  for (const { tower, foot, tip } of standing.toReversed()) {
    if (tower.isPicked) {
      drawRing(pen, foot, beam);
    }
    pen.strokeStyle = page;
    pen.lineWidth = halo;
    pen.globalAlpha = 0.9;
    line(pen, foot, tip);
    pen.globalAlpha = 1;
    pen.strokeStyle = tower.isLit ? beam : ink;
    pen.fillStyle = pen.strokeStyle;
    pen.lineWidth = thickness;
    line(pen, foot, tip);
    pen.beginPath();
    pen.arc(
      tip.x,
      tip.y,
      tower.isPicked ? pickedDot : 1.4 + Math.sqrt(tower.count) * 0.16,
      0,
      2 * Math.PI,
    );
    pen.fill();
  }
  return standing;
};

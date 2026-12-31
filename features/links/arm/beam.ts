import type { Spot, View } from './camera.ts';
import type { Vector } from './matrix.ts';

const raysAtOnce = 7;
const glow = [
  [9, 0.12],
  [4, 0.35],
  [1.6, 1],
] as const;

export const drawBeam = (
  canvas: HTMLCanvasElement,
  view: View,
  tip: Vector,
  spots: readonly Spot[],
): void => {
  const pen = canvas.getContext('2d');
  if (!pen) {
    return;
  }
  pen.reset();
  const last = spots.at(-1);
  if (!last) {
    return;
  }
  pen.scale(view.sharpness, view.sharpness);
  const { color } = getComputedStyle(canvas);
  pen.strokeStyle = color;
  pen.fillStyle = color;
  const from = view.toScreen(tip);
  const every = Math.ceil(spots.length / raysAtOnce);
  const rays = spots.filter((_, index) => index % every === 0);
  pen.lineWidth = 0.75;
  pen.globalAlpha = 0.3;
  for (const to of [...rays, last]) {
    pen.beginPath();
    pen.moveTo(from.x, from.y);
    pen.lineTo(to.x, to.y);
    pen.stroke();
  }
  for (const [radius, strength] of glow) {
    pen.globalAlpha = strength;
    pen.beginPath();
    pen.arc(last.x, last.y, radius, 0, Math.PI * 2);
    pen.fill();
  }
};

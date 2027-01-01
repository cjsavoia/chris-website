import type { Vector } from '../../../robot/matrix.ts';
import type { Style } from '../../../shared/robot/renderer.ts';
import { gridLines } from './grid.ts';
import { dot, type Lens, lensAt, project, type View } from './sphere.ts';
import type { Line, World } from './world.ts';

export type Pen = CanvasRenderingContext2D;
export type Pin = { readonly at: Vector; readonly isLit: boolean; readonly isPicked: boolean };
export type Inks = { readonly ink: string; readonly page: string; readonly beam: string };

const fullTurn = 2 * Math.PI;
const rimWidth = 1;
const pinSizes = { usual: 1.9, lit: 2.6, picked: 5 } as const;
const unburnt = 0.35;
const closeEnough = 1;
const landFadesAt = 5;
const strengths = { ground: 0.055, grid: 0.13, land: 0.5, borders: 0.42 } as const;

export const inksOf = (canvas: HTMLElement): Inks => {
  const { color, backgroundColor, outlineColor } = getComputedStyle(canvas);
  return { ink: color, page: backgroundColor, beam: outlineColor };
};

const trace = (pen: Pen, { radius, porthole }: View, lens: Lens, line: Line): void => {
  const { right, up, towards } = lens;
  let [lastX, lastY] = [0, 0];
  let wasNear = false;
  let isDrawing = false;
  for (let index = 0; index < line.length; index += 3) {
    const [x = 0, y = 0, z = 0] = [line[index], line[index + 1], line[index + 2]];
    const across = (x * right[0] + y * right[1] + z * right[2]) * radius;
    const down = -(x * up[0] + y * up[1] + z * up[2]) * radius;
    const isFront = x * towards[0] + y * towards[1] + z * towards[2] > 0;
    const isNear = isFront && Math.abs(across) < porthole && Math.abs(down) < porthole;
    const isLast = index + 3 >= line.length;
    const isTiny = Math.hypot(across - lastX, down - lastY) < closeEnough;
    if (isDrawing && isTiny && !isLast) {
      continue;
    }
    if (isFront && isDrawing && (isNear || wasNear)) {
      pen.lineTo(across, down);
    } else if (isFront) {
      pen.moveTo(across, down);
    }
    isDrawing = isFront;
    wasNear = isNear;
    [lastX, lastY] = [across, down];
  }
};

const drawLines = (pen: Pen, view: View, lens: Lens, lines: readonly Line[]): void => {
  pen.beginPath();
  for (const line of lines) {
    trace(pen, view, lens, line);
  }
  pen.stroke();
};

const drawGround = (
  pen: Pen,
  { radius }: View,
  { right, up, towards }: Lens,
  world: World,
): void => {
  pen.beginPath();
  for (const ring of world.rings) {
    for (let index = 0; index < ring.length; index += 3) {
      const [x = 0, y = 0, z = 0] = [ring[index], ring[index + 1], ring[index + 2]];
      const across = x * right[0] + y * right[1] + z * right[2];
      const down = -(x * up[0] + y * up[1] + z * up[2]);
      const isBehind = x * towards[0] + y * towards[1] + z * towards[2] < 0;
      const scale = isBehind ? radius / Math.hypot(across, down) : radius;
      if (index === 0) {
        pen.moveTo(across * scale, down * scale);
      } else {
        pen.lineTo(across * scale, down * scale);
      }
    }
    pen.closePath();
  }
  pen.fill('evenodd');
};

const drawLand = (pen: Pen, view: View, lens: Lens, land: World['land']): void => {
  const nearness = 1 - Math.log(view.radius / view.porthole) / Math.log(landFadesAt);
  if (nearness <= 0) {
    return;
  }
  for (const spot of land) {
    const depth = dot(spot, lens.towards);
    if (depth > 0) {
      pen.globalAlpha = strengths.land * nearness * (0.25 + 0.75 * depth);
      const [x, y] = [dot(spot, lens.right) * view.radius, -dot(spot, lens.up) * view.radius];
      pen.fillRect(x - 0.6, y - 0.6, 1.2, 1.2);
    }
  }
};

const drawWorld = (pen: Pen, view: View, lens: Lens, world: World, style: Style): void => {
  const isScan = style === 'scan';
  pen.lineCap = 'round';
  pen.lineJoin = 'round';
  pen.globalAlpha = strengths.ground;
  drawGround(pen, view, lens, world);
  pen.lineWidth = 0.75;
  pen.globalAlpha = strengths.grid;
  drawLines(pen, view, lens, gridLines(view));
  if (isScan) {
    drawLand(pen, view, lens, world.land);
  }
  pen.setLineDash(isScan ? [0, 2.6] : []);
  pen.globalAlpha = strengths.borders;
  pen.lineWidth = isScan ? 1 : 0.75;
  drawLines(pen, view, lens, world.borders);
  pen.globalAlpha = 1;
  pen.lineWidth = isScan ? 1.5 : 1.1;
  drawLines(pen, view, lens, world.coast);
  pen.setLineDash([]);
};

const circle = (pen: Pen, { middle, porthole }: View): void => {
  pen.beginPath();
  pen.arc(middle.x, middle.y, porthole + rimWidth / 2, 0, fullTurn);
};

export const drawGlobe = (pen: Pen, view: View, world: World, style: Style, inks: Inks): void => {
  pen.save();
  circle(pen, view);
  pen.fillStyle = inks.page;
  pen.fill();
  pen.clip();
  pen.translate(view.middle.x, view.middle.y);
  pen.strokeStyle = inks.ink;
  pen.fillStyle = inks.ink;
  drawWorld(pen, view, lensAt(view.center), world, style);
  pen.restore();
  circle(pen, view);
  pen.lineWidth = rimWidth;
  pen.strokeStyle = inks.ink;
  pen.stroke();
};

const sizeOf = ({ isPicked, isLit }: Pin): number => {
  if (isPicked) {
    return pinSizes.picked;
  }
  return isLit ? pinSizes.lit : pinSizes.usual;
};

export const drawPins = (
  pen: Pen,
  view: View,
  pins: readonly Pin[],
  burnt: number,
  { ink, beam }: Inks,
): void => {
  const lens = lensAt(view.center);
  for (const [index, pin] of pins.entries()) {
    const spot = project(view, lens, pin.at);
    if (spot) {
      const isBurnt = index < burnt;
      pen.fillStyle = pin.isLit && isBurnt ? beam : ink;
      pen.globalAlpha = isBurnt ? 1 : unburnt;
      pen.beginPath();
      pen.arc(spot.x, spot.y, sizeOf(pin), 0, fullTurn);
      pen.fill();
    }
  }
  pen.globalAlpha = 1;
};

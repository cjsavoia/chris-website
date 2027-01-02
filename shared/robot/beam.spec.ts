import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { hypotenuseOf, minus, type Vector } from '../../robot/matrix.ts';
import { room } from './alone.ts';
import { angleOff } from './beam.ts';
import { look, type Spot, type View } from './camera.ts';
import { drawingSize, type Etching } from './etching.ts';
import { besideScreen } from './places.ts';
import { createRoutine } from './routine.ts';
import { frameWriting, restBy } from './writing.ts';

const frame = 1 / 60;
const mostSeconds = 60;
const calm = { speed: 0.6, acceleration: 6, share: 0.02 } as const;
const scannerField = (20 * Math.PI) / 180;
const outsideField = 0.02;
const words = 'features/intro/images/chris-savoia.svg';
const links = 'features/links/images';

type Line = { readonly from: Spot; readonly to: Spot; readonly start: number };

const linesIn = (file: string): readonly Line[] => {
  const [path = ''] = /(?<=\sd=")[^"]+/.exec(readFileSync(file, 'utf8')) ?? [];
  const lines: Line[] = [];
  let start = 0;
  for (const stroke of path.split('M').slice(1)) {
    const spots = stroke.split('L').map((spot) => {
      const [x = 0, y = 0] = spot.trim().split(' ').map(Number);
      return { x, y };
    });
    for (const [index, to] of spots.slice(1).entries()) {
      const from = spots[index] ?? to;
      lines.push({ from, to, start });
      start += Math.hypot(to.x - from.x, to.y - from.y);
    }
  }
  return lines;
};

const drawingIn = (file: string, left: number, top: number, width: number): Etching => {
  const lines = linesIn(file);
  const scale = width / drawingSize.width;
  const height = drawingSize.height * scale;
  const last = lines.at(-1) ?? { from: { x: 0, y: 0 }, to: { x: 0, y: 0 }, start: 0 };
  let share = 0;
  const at = (along: number): Spot => {
    const { from, to, start } = lines.findLast((line) => line.start <= along * last.start) ?? last;
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const part = Math.min((along * last.start - start) / length, 1);
    return {
      x: left + (from.x + (to.x - from.x) * part) * scale,
      y: top + (from.y + (to.y - from.y) * part) * scale,
    };
  };
  return {
    length: () => last.start * scale,
    lines: [],
    box: () => ({ left, top, width, height, right: left + width, bottom: top + height }) as DOMRect,
    corner: () => at(0),
    ahead: (more) => at(share + more),
    isStarted: () => share > 0,
    isDone: () => share >= 1,
    finish: () => undefined,
    clear: () => undefined,
    etch: (more) => {
      share += more;
      return [at(share)];
    },
  };
};

const etchAll = (view: View, drawings: readonly Etching[], writing: boolean) => {
  const [first] = drawings;
  const start = writing && first ? restBy(view, first.box(), 'laser') : besideScreen(view);
  const { robot, step } = createRoutine('laser', start);
  const angles: number[] = [];
  const speeds: number[] = [];
  const accelerations: number[] = [];
  let before: Vector = [0, 0, 0];
  let meters = 0;
  for (let time = 0; time < mostSeconds; time += frame) {
    const picked = drawings.find((drawing) => !drawing.isDone());
    if (!picked) {
      break;
    }
    const from = robot.hand().tip;
    const scene = { view, room, picked, writing, handle: undefined, speed: 1, calm: false };
    const { etched } = step({ ...scene, tool: 'laser', hurry: 1 }, frame);
    const moved = minus(robot.hand().tip, from);
    meters += etched.length && hypotenuseOf(moved);
    speeds.push(hypotenuseOf(moved) / frame);
    accelerations.push(hypotenuseOf(minus(moved, before)) / frame ** 2);
    before = moved;
    angles.push(...etched.map((spot) => angleOff(view, robot.hand(), spot)));
  }
  expect(drawings.every((drawing) => drawing.isDone())).toBe(true);
  const outside = angles.filter((angle) => angle > scannerField).length;
  expect(outside / angles.length, 'share of the beam a scanner cannot reach').toBeLessThan(
    outsideField,
  );
  expect(Math.max(...speeds), 'meters per second').toBeLessThan(calm.speed);
  const jerky = accelerations.filter((acceleration) => acceleration > calm.acceleration).length;
  expect(jerky / accelerations.length, 'share of the time it jerks').toBeLessThan(calm.share);
  return meters;
};

for (const [width, height, small] of [
  [390, 664, true],
  [1440, 900, false],
] as const) {
  test(`the laser calmly hovers and steers its beam over the name, ${width} wide`, () => {
    const [left, across] = small ? [18, 265] : [38, 446];
    const view = frameWriting({ width, height }, { small, left, sharpness: 1 });
    const name = drawingIn(words, left, 120, across);
    const lineLength = (name.length?.() ?? 0) / view.pixelsPerMeter;
    expect(etchAll(view, [name], true)).toBeLessThan(lineLength / 2);
  });

  test(`the laser's head calmly turns towards what it draws, ${width} wide`, () => {
    const [left, across] = small ? [20, 220] : [520, 330];
    const pixelsPerMeter = height * (small ? 0.8 : 0.88);
    const foot = { x: width * (small ? 0.96 : 0.86), y: height * 1.14 };
    const view = look({ width, height, sharpness: 1, pixelsPerMeter, foot });
    const files = readdirSync(links).filter((file) => file.endsWith('.svg'));
    const drawings = [0.55, 0.15, 0.5].map((down, index) =>
      drawingIn(`${links}/${files[index]}`, left, height * down, across),
    );
    etchAll(view, drawings, false);
  });
}

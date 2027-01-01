import { expect, test } from '@playwright/test';
import { minus } from '../../robot/matrix.ts';
import { look, type Spot } from './camera.ts';
import type { Etching } from './etching.ts';
import { besideScreen } from './places.ts';
import { createRoutine } from './routine.ts';
import type { Scene } from './scene.ts';
import { standRobot } from './stand.ts';

const view = look({
  width: 1440,
  height: 900,
  sharpness: 1,
  pixelsPerMeter: 790,
  foot: { x: 1240, y: 1026 },
});
const box = { left: 40, top: 200, bottom: 360, width: 1000, height: 160 } as DOMRect;
const frame = 1 / 60;
const secondsToArrive = 3;
const secondsToBring = 30;

const gridOf = ({ isDone, etch }: Pick<Etching, 'isDone' | 'etch'>): Etching => ({
  focus: () => ({ x: 400, y: 280 }),
  lines: [],
  box: () => box,
  corner: () => ({ x: 0, y: 0 }),
  finish: () => undefined,
  clear: () => undefined,
  isDone,
  etch,
});

const sceneOf = (picked: Etching, handle?: Spot): Scene => ({
  view,
  tool: 'laser',
  picked,
  handle,
  speed: 1,
  hurry: 1,
  calm: false,
});

const arriveAt = (scene: Scene) => {
  const robot = standRobot('laser', besideScreen(view));
  const routine = createRoutine(robot, 'laser');
  const move = () => ({ ...routine(scene, frame), hand: robot.hand() });
  for (let time = 0; time < secondsToArrive; time += frame) {
    move();
  }
  return move;
};

test('the arm stays calm while the laser etches the grid', () => {
  let side = 0;
  const etch = () => {
    side = 1 - side;
    return [{ x: 40 + side * 1000, y: 280 }];
  };
  const move = arriveAt(sceneOf(gridOf({ isDone: () => false, etch })));
  const [before, after] = [move(), move()];
  expect(after.etched).toHaveLength(1);
  expect(Math.hypot(...minus(after.hand.tip, before.hand.tip))).toBeLessThan(0.001);
  expect(Math.hypot(...minus(after.hand.direction, before.hand.direction))).toBeLessThan(0.001);
});

test('the laser follows the scroll handle, but only when nothing is left to etch', () => {
  const handle = { x: 1430, y: 500 };
  const card = { x: 400, y: 280 };
  for (const [isDone, target] of [
    [true, handle],
    [false, card],
  ] as const) {
    const move = arriveAt(sceneOf(gridOf({ isDone: () => isDone, etch: () => [card] }), handle));
    expect(move().etched).toEqual([target]);
  }
});

test('the gripper skips the scroll handle when it is too slow to get there', () => {
  const handle = { x: 1430, y: 90 };
  for (const [speed, isBrought] of [
    [1, false],
    [0, true],
  ] as const) {
    let isDone = false;
    const drawing: Etching = {
      ...gridOf({ isDone: () => isDone, etch: () => [] }),
      finish: () => {
        isDone = true;
      },
    };
    const robot = standRobot('gripper', besideScreen(view));
    const routine = createRoutine(robot, 'gripper');
    for (let time = 0; time < secondsToBring; time += frame) {
      routine({ ...sceneOf(drawing, handle), tool: 'gripper', speed }, frame);
    }
    expect(isDone, `at speed ${speed}`).toBe(isBrought);
  }
});

const drawingAt = (place: () => DOMRect, done: () => void): Etching => {
  let share = 0;
  const spot = () => ({ x: 400, y: place().top + 80 });
  const draw = (more: number) => {
    share += more;
    if (share >= 1) {
      done();
    }
    return [spot()];
  };
  return {
    lines: [],
    box: place,
    corner: spot,
    isDone: () => share >= 1,
    finish: () => draw(1),
    clear: () => undefined,
    etch: draw,
  };
};

for (const [what, place, wanted] of [
  ['finishes the drawing it started', box, ['first', 'second']],
  ['drops a drawing that left the screen', { ...box, top: -400, bottom: -240 }, ['second']],
] as const) {
  test(`the robot ${what} before it goes to another`, () => {
    for (const tool of ['gripper', 'laser'] as const) {
      const drawn: string[] = [];
      let now: DOMRect = box;
      const first = drawingAt(
        () => now,
        () => drawn.push('first'),
      );
      const second = drawingAt(
        () => box,
        () => drawn.push('second'),
      );
      const routine = createRoutine(standRobot(tool, besideScreen(view)), tool);
      const move = (picked: Etching) => routine({ ...sceneOf(picked), tool }, frame);
      let moment = move(first);
      while (!moment.carried && moment.etched.length === 0) {
        moment = move(first);
      }
      now = place;
      for (let time = 0; time < secondsToBring; time += frame) {
        move(second);
      }
      expect(drawn, tool).toEqual(wanted);
    }
  });
}

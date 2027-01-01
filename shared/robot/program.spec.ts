import { expect, test } from '@playwright/test';
import { choose, createController, move, program, set, wait, when } from '../../robot/program.ts';
import { createRobot } from '../../robot/robot.ts';
import { look } from './camera.ts';
import type { Cell } from './cell.ts';
import type { Etching } from './etching.ts';
import { besideScreen, centerOf, lookingAt } from './places.ts';
import * as programs from './program.ts';
import type { Scene } from './scene.ts';
import { type Choosable, standWith, type ToolName, tools } from './stand.ts';

const view = look({
  width: 1440,
  height: 900,
  sharpness: 1,
  pixelsPerMeter: 790,
  foot: { x: 1240, y: 1026 },
});
const drawingThat = (isDone: boolean): Etching => ({
  lines: [],
  box: () => ({ left: 600, top: 200, width: 200, height: 150 }) as DOMRect,
  corner: () => ({ x: 800, y: 275 }),
  isDone: () => isDone,
  finish: () => undefined,
  clear: () => undefined,
  etch: () => [],
});
const [waiting, done] = [drawingThat(false), drawingThat(true)];
const spot = { x: 700, y: 300 };

type Given = Partial<Omit<Cell, 'scene' | 'robot'>> & {
  readonly scene?: Partial<Scene>;
  readonly inHand?: ToolName;
  readonly wanted?: Choosable;
};

const cellWith = ({ scene, inHand = 'gripper', wanted = 'gripper', ...rest }: Given): Cell => {
  const over = lookingAt(view, done, centerOf(view, done));
  const robot = createRobot(standWith('gripper', over));
  robot.changeTool(tools[inHand]);
  return {
    robot,
    scene: {
      view,
      tool: wanted,
      speed: 1,
      picked: done,
      handle: undefined,
      hurry: 1,
      calm: false,
      ...scene,
    },
    age: 9,
    tap: undefined,
    scrollBar: undefined,
    carried: undefined,
    etched: undefined,
    drawn: [],
    grip: 0,
    isLaserOn: false,
    ...rest,
  };
};

type Name = Exclude<keyof typeof programs, 'logic'>;
const laser = { inHand: 'laser', wanted: 'laser' } as const;
const cases: Readonly<Record<Name, { readonly runs: Given; readonly waits: Given }>> = {
  standStill: {
    runs: { age: 1, scene: { writing: true, picked: waiting } },
    waits: { age: 1, scene: { picked: waiting } },
  },
  fetchTool: { runs: { wanted: 'laser' }, waits: laser },
  putDrawingBack: { runs: { carried: waiting }, waits: { carried: done } },
  goToTap: {
    runs: { tap: { spot }, scene: { picked: waiting } },
    waits: { tap: { spot }, carried: waiting, scene: { picked: waiting } },
  },
  followScrollBar: {
    runs: { scrollBar: { spot }, scene: { picked: waiting } },
    waits: { ...laser, scrollBar: { spot }, scene: { picked: waiting } },
  },
  writeName: {
    runs: { inHand: 'pen', scene: { writing: true, picked: waiting } },
    waits: { scene: { writing: true } },
  },
  etchName: {
    runs: { ...laser, scene: { writing: true, picked: waiting } },
    waits: { ...laser, scene: { picked: waiting } },
  },
  etchDrawing: { runs: { ...laser, scene: { picked: waiting } }, waits: laser },
  bringDrawing: { runs: { scene: { picked: waiting } }, waits: { scene: { picked: done } } },
  rest: { runs: {}, waits: { scene: { picked: waiting } } },
};

const nameOf = (given: Given) => {
  const chosen = choose(programs.logic, cellWith(given))?.program;
  return Object.entries(programs).find(([, each]) => each === chosen)?.[0];
};

for (const [name, { runs, waits }] of Object.entries(cases)) {
  test(`the robot chooses ${name} when it should, and only then`, () => {
    expect(nameOf(runs)).toBe(name);
    expect(nameOf(waits)).not.toBe(name);
  });
}

test('a program runs its lines in order, and starts again for something new', () => {
  const there = lookingAt(view, done, centerOf(view, done));
  const log: string[] = [];
  const note = (_: unknown, line: string) => log.push(line);
  const setup = standWith('gripper', besideScreen(view));
  const moving = program(
    move(() => there),
    set(note, () => 'there'),
    wait(0.5),
    set(note, (about: string) => about),
  );
  let subject = 'one';
  const { run, robot } = createController(setup, [when(() => subject, moving)], () => {
    log.push('start');
  });
  const secondsUntil = (length: number): number => {
    let frames = 0;
    for (; log.length < length && frames < 600; frames += 1) {
      run({ grip: 0 }, 1 / 60);
    }
    return frames / 60;
  };
  secondsUntil(2);
  expect(robot.distanceTo(there)).toBeLessThan(0.04);
  expect(secondsUntil(3)).toBeCloseTo(0.5, 1);
  subject = 'two';
  secondsUntil(6);
  expect(log).toEqual(['start', 'there', 'one', 'start', 'there', 'two']);
});

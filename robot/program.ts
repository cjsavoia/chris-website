import type { Position, Pace as RobotPace } from './motion.ts';
import { createRobot, type RobotState, type Setup } from './robot.ts';
import type { Tool } from './tools.ts';

type Cell = { readonly grip: number };
type Pace = RobotPace & { readonly blend: number };
type Action =
  | ({ readonly kind: 'move'; readonly to: Position } & Pace)
  | ({
      readonly kind: 'follow';
      readonly to: Position;
      readonly work: (seconds: number) => void;
    } & Pace)
  | { readonly kind: 'set'; readonly apply: () => void }
  | { readonly kind: 'wait'; readonly seconds: number }
  | { readonly kind: 'changeTool'; readonly tool: Tool };

type From<About, In, Value> = (about: About, cell: In) => Value;
export type Step<About, In> = From<About, In, Action>;
export type Program<About, In> = readonly Step<About, In>[];
type Options<About, In> = {
  readonly speed?: number | From<About, In, number>;
  readonly blend?: number | From<About, In, number>;
  readonly acceleration?: number | From<About, In, number>;
};
type Chosen = {
  readonly program: unknown;
  readonly about: unknown;
  readonly steps: readonly (() => Action)[];
};
export type Rule<In> = (cell: In) => Chosen | undefined;

const arrived = 0.035;

const paceOf = <About, In>(
  { speed = 1, blend = arrived, acceleration = Number.POSITIVE_INFINITY }: Options<About, In>,
  about: About,
  cell: In,
): Pace => ({
  speed: typeof speed === 'number' ? speed : speed(about, cell),
  blend: typeof blend === 'number' ? blend : blend(about, cell),
  acceleration: typeof acceleration === 'number' ? acceleration : acceleration(about, cell),
});

export const program = <About, In>(...steps: Program<About, In>): Program<About, In> => steps;

export const move =
  <About, In>(
    position: From<About, In, Position>,
    options: Options<About, In> = {},
  ): Step<About, In> =>
  (about, cell) => ({ kind: 'move', to: position(about, cell), ...paceOf(options, about, cell) });

export const follow =
  <About, In>(
    position: From<About, In, Position>,
    {
      doing,
      ...options
    }: Options<About, In> & {
      readonly doing?: (about: About, cell: In, seconds: number) => void;
    } = {},
  ): Step<About, In> =>
  (about, cell) => ({
    kind: 'follow',
    to: position(about, cell),
    work: (seconds) => doing?.(about, cell, seconds),
    ...paceOf(options, about, cell),
  });

export const set =
  <About, In, Value>(
    output: (cell: In, value: Value) => void,
    value: From<About, In, Value>,
  ): Step<About, In> =>
  (about, cell) => ({ kind: 'set', apply: () => output(cell, value(about, cell)) });

export const wait = (seconds: number) => (): Action => ({ kind: 'wait', seconds });

export const changeTool =
  <About, In>(tool: From<About, In, Tool>): Step<About, In> =>
  (about, cell) => ({ kind: 'changeTool', tool: tool(about, cell) });

export const when =
  <About, In>(condition: (cell: In) => About | undefined, chosen: Program<About, In>): Rule<In> =>
  (cell) => {
    const about = condition(cell);
    return about === undefined
      ? undefined
      : { program: chosen, about, steps: chosen.map((step) => () => step(about, cell)) };
  };

export const choose = <In>(logic: readonly Rule<In>[], cell: In): Chosen | undefined => {
  for (const rule of logic) {
    const chosen = rule(cell);
    if (chosen) {
      return chosen;
    }
  }
  return;
};

export const createController = <In extends Cell>(
  setup: Setup,
  logic: readonly Rule<In>[],
  reset: (cell: In) => void,
) => {
  const robot = createRobot(setup);
  let running: Pick<Chosen, 'program' | 'about'> | undefined;
  let line = 0;
  let waited = 0;
  let goal: (RobotPace & { readonly to: Position }) | undefined;

  const start = (chosen: Chosen | undefined, cell: In) => {
    if (running?.program !== chosen?.program || running?.about !== chosen?.about) {
      running = chosen;
      line = 0;
      waited = 0;
      reset(cell);
    }
  };

  const run = (cell: In, seconds: number) => {
    const chosen = choose(logic, cell);
    start(chosen, cell);
    const steps = chosen?.steps ?? [];
    let hasMoved = false;

    const drive = ({ to, speed, acceleration }: NonNullable<typeof goal>): number => {
      goal = { to, speed, acceleration };
      if (!hasMoved) {
        hasMoved = true;
        return robot.moveTowards({ ...to, grip: cell.grip }, seconds, { speed, acceleration });
      }
      return robot.distanceTo(to);
    };
    const hold = () => goal && drive(goal);

    const isDone = (action: Action): boolean => {
      switch (action.kind) {
        case 'move':
          return !hasMoved && drive(action) < action.blend;
        case 'follow':
          if (drive(action) < action.blend) {
            action.work(seconds);
          }
          return false;
        case 'set':
          action.apply();
          return true;
        case 'changeTool':
          robot.changeTool(action.tool);
          return true;
        default:
          hold();
          waited += seconds;
          return waited >= action.seconds;
      }
    };

    for (let step = steps[line]; step && isDone(step()); step = steps[line]) {
      line += 1;
      waited = 0;
    }
    if (line >= steps.length) {
      line = 0;
    }
    hold();
    return chosen?.program;
  };

  const state: RobotState = robot;
  return { robot: state, setSpeed: robot.setSpeed, run };
};

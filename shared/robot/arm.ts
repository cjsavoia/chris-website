import { basis, inverse, type Matrix, multiply, spin, type Vector } from '../../robot/matrix.ts';
import { raysFrom, showBeam } from './beam.ts';
import { createCable } from './cable.ts';
import { look, type View } from './camera.ts';
import { drawingSize, type Etching } from './etching.ts';
import { load } from './load.ts';
import { readParts, wireOf } from './mesh.ts';
import { mount, type Parts } from './mount.ts';
import { besideScreen, edgeOf } from './places.ts';
import { createRenderer, type Style, type Wire } from './renderer.ts';
import { roomOnScreen } from './room.ts';
import { createRoutine } from './routine.ts';
import type { Scene } from './scene.ts';
import { createWords } from './words.ts';
import { frameWriting, penIn, restBy } from './writing.ts';

export type Wish = Omit<Scene, 'view' | 'room' | 'writing'> & {
  readonly style: Style;
  readonly small: boolean;
};
export type Arm = { readonly wake: () => void; readonly fit: () => void };
type Place = {
  readonly picture: HTMLCanvasElement;
  readonly beam: SVGElement;
  readonly wish: () => Wish;
  readonly name: HTMLElement | undefined;
};

const models = { arm: 'ur10g-1750', gripper: 'robotiq-2f-85', laser: 'laser' } as const;
const pointsPerSquareMeter = { small: 200_000, large: 420_000 } as const;
const faintest = { small: 0.2, large: 0.45 } as const;
const toolDetail = { gripper: 5, laser: 1.5 } as const;
const sweepSpeed = 1.1;
const sweepEnd = 3;
const slowestFrame = 0.25;
const longEnoughToFinish = 9;
const stepsToFinish = 8;

const loadParts = async (density: number): Promise<Parts | undefined> => {
  const loadModel = async (name: keyof typeof models, detail: number) => {
    const file = await load(`/models/${models[name]}.bin`);
    return file && readParts(file, density * detail);
  };
  const [arm, gripper, laser] = await Promise.all([
    loadModel('arm', 1),
    loadModel('gripper', toolDetail.gripper),
    loadModel('laser', toolDetail.laser),
  ]);
  return arm && gripper && laser && { arm, gripper, laser };
};

const inkOf = (element: Element): Vector => {
  const [red = 0, green = 0, blue = 0] =
    getComputedStyle(element)
      .color.match(/[\d.]+/g)
      ?.map(Number) ?? [];
  return [red / 255, green / 255, blue / 255];
};

const frameView = (canvas: HTMLCanvasElement, small: boolean, name?: HTMLElement): View => {
  const { clientWidth: width, clientHeight: height } = canvas;
  const sharpness = Math.min(devicePixelRatio, 3);
  if (name) {
    const { left } = name.getBoundingClientRect();
    return frameWriting({ width, height }, { small, left, sharpness });
  }
  return look({
    width,
    height,
    sharpness,
    pixelsPerMeter: height * (small ? 0.8 : 0.88),
    foot: { x: width * (small ? 0.96 : 0.86), y: height * 1.14 },
  });
};

const spotOf = (view: View, tip: Vector): string => {
  const { x, y } = view.toScreen(tip);
  return `${Math.round(x)} ${Math.round(y)}`;
};

export const createArm = async ({ picture, beam, wish, name }: Place): Promise<Arm | undefined> => {
  const { small } = wish();
  const parts = await loadParts(small ? pointsPerSquareMeter.small : pointsPerSquareMeter.large);
  if (!parts) {
    return;
  }
  const everyPart = [...parts.arm, ...parts.gripper, ...parts.laser];
  let render = createRenderer(picture, everyPart);
  if (!render) {
    return;
  }
  let view = frameView(picture, small, name);
  const writing = Boolean(name);
  const first = wish().tool;
  const start = name ? restBy(view, name.getBoundingClientRect(), first) : besideScreen(view);
  const { robot, step } = createRoutine(first, start);
  const wires = new Map<Etching, Float32Array>();
  const cable = createCable(parts.laser);
  let sweep = 0;
  let awake = false;
  let last = 0;

  const carry = (etching: Etching, flange: Matrix): Wire => {
    const edges = wires.get(etching) ?? wireOf(etching.lines);
    wires.set(etching, edges);
    const { left, top, width, height } = etching.box();
    const center = view.toWorld({ x: left + width / 2, y: top + height / 2 });
    const size = width / view.pixelsPerMeter;
    const inPlace = basis([size, 0, 0], [0, size, 0], [0, 0, size], center);
    const holding = robot.linksAt(edgeOf(view, etching)).at(-1) ?? spin(0);
    return {
      weight: width / drawingSize.width,
      edges,
      pose: multiply(multiply(flange, inverse(holding)), inPlace),
    };
  };

  const wireFor = (showsPen: boolean, carried: Etching | undefined, flange: Matrix) =>
    showsPen ? penIn(flange) : carried && carry(carried, flange);

  const secondsSince = (now: number, calm: boolean): number =>
    calm ? longEnoughToFinish : Math.min((now - last) / 1000, slowestFrame);

  const advance = (seconds: number) => {
    const wanted = wish();
    return { ...wanted, ...step({ view, room: roomOnScreen(), writing, ...wanted }, seconds) };
  };

  const moveOn = (seconds: number) => {
    let moment = advance(seconds);
    for (let taken = 1; moment.calm && !moment.resting && taken < stepsToFinish; taken += 1) {
      moment = advance(longEnoughToFinish);
    }
    return moment;
  };

  const frame = (now: number): void => {
    const seconds = secondsSince(now, wish().calm);
    last = now;
    sweep += seconds * sweepSpeed;
    const { tool, carried, etched, resting, style, small: isSmall } = moveOn(seconds);
    const links = robot.links();
    const { tip, grip } = robot.hand();
    const flange = links.at(-1) ?? spin(0);
    const isPen = tool === 'pen';
    const held = isPen ? 'gripper' : tool;
    const fiber = held === 'laser' ? cable.pull(links, seconds) : undefined;
    render?.({
      view,
      shapes: [
        ...parts.arm.map((part, index) => ({ part, pose: links[index] ?? spin(0) })),
        ...mount(held, parts[held], links, grip),
        ...(fiber?.shapes ?? []),
      ],
      wire: wireFor(isPen, carried, flange),
      style,
      ink: inkOf(picture),
      sweep,
      tip,
      words: words(view),
      faintest: isSmall ? faintest.small : faintest.large,
    });
    showBeam(beam, isPen ? [] : raysFrom(view, robot.hand(), etched));
    awake = !resting || sweep < sweepEnd || fiber?.isStill === false;
    picture.dataset.rest = awake ? '' : spotOf(view, tip);
    if (awake) {
      requestAnimationFrame(frame);
    }
  };

  const wake = () => {
    if (!awake) {
      awake = true;
      picture.dataset.rest = '';
      last = performance.now();
      requestAnimationFrame(frame);
    }
  };

  const words = createWords(wake);

  const fit = () => {
    view = frameView(picture, wish().small, name);
    picture.width = view.width * view.sharpness;
    picture.height = view.height * view.sharpness;
    wake();
  };

  picture.addEventListener('webglcontextlost', (event) => event.preventDefault());
  picture.addEventListener('webglcontextrestored', () => {
    render = createRenderer(picture, everyPart);
    wake();
  });
  return { fit, wake };
};

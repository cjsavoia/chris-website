import { showBeam } from './beam.ts';
import { look, type Spot, type View } from './camera.ts';
import { drawingSize, type Etching } from './etching.ts';
import { load } from './load.ts';
import { basis, inverse, type Matrix, multiply, spin, type Vector } from './matrix.ts';
import { readParts, wireOf } from './mesh.ts';
import { reach, tipOf } from './motion.ts';
import { createRenderer, type Style, type Wire } from './renderer.ts';
import { createRoutine, edgeOf } from './routine.ts';
import { mount, type Parts, type Tool, toolLength } from './tools.ts';
import { frameWriting, penIn } from './writing.ts';

export type Wish = {
  readonly tool: Tool;
  readonly style: Style;
  readonly picked: Etching | undefined;
  readonly handle: Spot | undefined;
  readonly hurry: number;
  readonly calm: boolean;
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
const toolDetail = 5;
const sweepSpeed = 1.1;
const sweepEnd = 3;
const slowestFrame = 0.1;
const longEnoughToFinish = 9;

const loadParts = async (density: number): Promise<Parts | undefined> => {
  const loadModel = async (name: keyof typeof models, detail: number) => {
    const file = await load(`/models/${models[name]}.bin`);
    return file && readParts(file, density * detail);
  };
  const [arm, gripper, laser] = await Promise.all([
    loadModel('arm', 1),
    loadModel('gripper', toolDetail),
    loadModel('laser', toolDetail),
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

const holdsPen = (name: HTMLElement | undefined, tool: Tool): boolean =>
  name !== undefined && tool === 'gripper';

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
  const routine = createRoutine(view, wish().tool);
  const wires = new Map<Etching, Float32Array>();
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
    const holding = reach(edgeOf(view, etching), toolLength.gripper).at(-1) ?? spin(0);
    return {
      weight: width / drawingSize.width,
      edges,
      pose: multiply(multiply(flange, inverse(holding)), inPlace),
    };
  };

  const frame = (now: number): void => {
    const { calm, style, ...wanted } = wish();
    const seconds = calm ? longEnoughToFinish : Math.min((now - last) / 1000, slowestFrame);
    last = now;
    sweep += seconds * sweepSpeed;
    const { hand, tool, carried, etched, resting } = routine(
      { view, calm, writing: Boolean(name), ...wanted },
      seconds,
    );
    const chain = reach(hand, toolLength[tool]);
    const flange = chain.at(-1) ?? spin(0);
    const tip = tipOf(chain, toolLength[tool]);
    const isWritingByPen = holdsPen(name, tool);
    const pen = sweep > tip[2] ? penIn(flange) : undefined;
    render?.({
      view,
      shapes: [
        ...parts.arm.flatMap((part, index) => {
          const pose = chain[index];
          return pose ? [{ part, pose }] : [];
        }),
        ...mount(tool, parts[tool], flange, hand.grip),
      ],
      wire: isWritingByPen ? pen : carried && carry(carried, flange),
      style,
      ink: inkOf(picture),
      sweep,
      tip,
      faintest: wanted.small ? faintest.small : faintest.large,
    });
    showBeam(beam, view.toScreen(tip), isWritingByPen ? [] : etched);
    awake = !resting || sweep < sweepEnd;
    if (awake) {
      requestAnimationFrame(frame);
    }
  };

  const wake = () => {
    if (!awake) {
      awake = true;
      last = performance.now();
      requestAnimationFrame(frame);
    }
  };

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

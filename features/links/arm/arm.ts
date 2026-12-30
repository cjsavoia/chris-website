import { annotate, point } from './annotate.ts';
import { look, outward, type Spot, type View } from './camera.ts';
import { type Joints, poses, solve, withinReach } from './kinematics.ts';
import type { Vector } from './matrix.ts';
import { readParts } from './mesh.ts';
import { createRenderer, type Style } from './renderer.ts';

type Layout = { readonly small: boolean; readonly calm: boolean; readonly textEnd: number };
export type Arm = {
  readonly follow: () => void;
  readonly fit: () => void;
  readonly show: (style: Style) => void;
};
type Place = {
  readonly stage: HTMLElement;
  readonly picture: HTMLCanvasElement;
  readonly notes: HTMLCanvasElement;
  readonly target: () => Spot;
  readonly layout: () => Layout;
};

const pointsPerSquareMeter = { small: 150_000, large: 360_000 } as const;
const sweepSpeed = 1.1;
const sweepEnd = 3;
const followSpeed = 5.5;
const settled = 0.05;
const down: Vector = [0, 0, -1];

const inkOf = (element: Element): Vector => {
  const [red = 0, green = 0, blue = 0] =
    getComputedStyle(element)
      .color.match(/[\d.]+/g)
      ?.map(Number) ?? [];
  return [red / 255, green / 255, blue / 255];
};

export const createArm = (
  file: ArrayBuffer,
  { stage, picture, notes, target, layout }: Place,
): Arm | undefined => {
  const density = layout().small ? pointsPerSquareMeter.small : pointsPerSquareMeter.large;
  const parts = readParts(file, density);
  let render = createRenderer(picture, parts);
  if (!render) {
    return;
  }

  const frameView = (): View => {
    const { small, textEnd } = layout();
    const { clientWidth: width, clientHeight: height } = stage;
    const pixelsPerMeter = small ? Math.min(width * 0.6, height * 0.6) : height * 0.55;
    const foot = small
      ? { x: width * 0.82, y: height * 0.98 }
      : { x: Math.min(width * 0.8, textEnd + pixelsPerMeter * 1.2), y: height * 0.95 };
    const sharpness = Math.min(devicePixelRatio, 3);
    return look({ width, height, sharpness, foot, pixelsPerMeter });
  };

  let view = frameView();
  let style: Style = 'scan';
  let spot: Spot = { x: target().x + 90, y: target().y - 160 };
  let sweep = 0;
  let awake = false;
  let last = 0;

  const draw = (small: boolean) => {
    const angles: Joints = solve({
      place: withinReach(view.toWorld(spot)),
      direction: small ? down : outward,
    });
    const chain = poses(angles);
    render?.({ view, poses: chain, style, ink: inkOf(stage), sweep });
    notes.getContext('2d')?.reset();
    point(notes, view, chain, spot);
    if (style === 'drawing') {
      annotate(notes, view, chain, angles, !small);
    }
  };

  const frame = (now: number): void => {
    const { calm, small } = layout();
    const seconds = calm ? 9 : Math.min((now - last) / 1000, 0.1);
    last = now;
    const to = target();
    const share = 1 - Math.exp(-seconds * followSpeed);
    spot = { x: spot.x + (to.x - spot.x) * share, y: spot.y + (to.y - spot.y) * share };
    sweep += seconds * sweepSpeed;
    draw(small);
    awake = Math.hypot(to.x - spot.x, to.y - spot.y) > settled || sweep < sweepEnd;
    if (awake) {
      requestAnimationFrame(frame);
    }
  };

  const follow = () => {
    if (!awake) {
      awake = true;
      last = performance.now();
      requestAnimationFrame(frame);
    }
  };

  const fit = () => {
    view = frameView();
    for (const canvas of [picture, notes]) {
      canvas.width = stage.clientWidth * view.sharpness;
      canvas.height = stage.clientHeight * view.sharpness;
    }
    follow();
  };

  const show = (next: Style) => {
    style = next;
    follow();
  };

  picture.addEventListener('webglcontextlost', (event) => event.preventDefault());
  picture.addEventListener('webglcontextrestored', () => {
    render = createRenderer(picture, parts);
    follow();
  });
  return { fit, follow, show };
};

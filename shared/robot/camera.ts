import type { Matrix, Vector } from '../../robot/matrix.ts';

export type Spot = { readonly x: number; readonly y: number };
type Framing = {
  readonly width: number;
  readonly height: number;
  readonly sharpness: number;
  readonly foot: Spot;
  readonly pixelsPerMeter: number;
};

const behindGlass = 0.75;
const eyeDistance = 2.4;
const nearest = 0.8;
const farthest = 6;

const glass = -behindGlass;

export type View = Framing & {
  readonly matrix: Matrix;
  readonly eye: Vector;
  readonly toScreen: (place: Vector) => Spot;
  readonly toWorld: (spot: Spot, depth?: number) => Vector;
};

export const look = (framing: Framing): View => {
  const { width, height, foot, pixelsPerMeter } = framing;
  const eye: Vector = [
    (width / 2 - foot.x) / pixelsPerMeter,
    glass - eyeDistance,
    (foot.y - height / 2) / pixelsPerMeter,
  ];
  const zoom = pixelsPerMeter * eyeDistance;
  const [wide, tall] = [(2 * zoom) / width, (2 * zoom) / height];
  const deep = (farthest + nearest) / (farthest - nearest);
  const start = (-2 * farthest * nearest) / (farthest - nearest);
  return {
    ...framing,
    eye,
    matrix: new Float32Array([
      wide,
      0,
      0,
      0,
      0,
      0,
      deep,
      1,
      0,
      tall,
      0,
      0,
      -eye[0] * wide,
      -eye[2] * tall,
      -eye[1] * deep + start,
      -eye[1],
    ]),
    toScreen: ([x, y, z]) => {
      const scale = zoom / (y - eye[1]);
      return { x: width / 2 + (x - eye[0]) * scale, y: height / 2 - (z - eye[2]) * scale };
    },
    toWorld: ({ x, y }, depth = 0) => [
      (x - foot.x) / pixelsPerMeter,
      glass + depth,
      (foot.y - y) / pixelsPerMeter,
    ],
  };
};

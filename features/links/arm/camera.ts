import { dot, type Matrix, type Vector } from './matrix.ts';

export type Spot = { readonly x: number; readonly y: number };
type Framing = {
  readonly width: number;
  readonly height: number;
  readonly sharpness: number;
  readonly foot: Spot;
  readonly pixelsPerMeter: number;
};

const pitch = 0.2;
const lean = 0.5;
const depth = 4;

const right: Vector = [1, 0, 0];
const eye: Vector = [0, -Math.cos(pitch), Math.sin(pitch)];
const up: Vector = [0, Math.sin(pitch), Math.cos(pitch)];
export const outward: Vector = [-Math.cos(lean), -Math.sin(lean), 0];

export type View = {
  readonly matrix: Matrix;
  readonly eye: Vector;
  readonly sharpness: number;
  readonly toScreen: (place: Vector) => Spot;
  readonly toWorld: (spot: Spot) => Vector;
};

export const look = ({ width, height, sharpness, foot, pixelsPerMeter }: Framing): View => {
  const [wide, tall] = [(2 * pixelsPerMeter) / width, (2 * pixelsPerMeter) / height];
  return {
    eye,
    sharpness,
    matrix: new Float32Array([
      right[0] * wide,
      up[0] * tall,
      -eye[0] / depth,
      0,
      right[1] * wide,
      up[1] * tall,
      -eye[1] / depth,
      0,
      right[2] * wide,
      up[2] * tall,
      -eye[2] / depth,
      0,
      (2 * foot.x) / width - 1,
      1 - (2 * foot.y) / height,
      0,
      1,
    ]),
    toScreen: (place) => ({
      x: foot.x + dot(place, right) * pixelsPerMeter,
      y: foot.y - dot(place, up) * pixelsPerMeter,
    }),
    toWorld: ({ x, y }) => {
      const along = (x - foot.x) / pixelsPerMeter / outward[0];
      const above = ((foot.y - y) / pixelsPerMeter - along * outward[1] * up[1]) / up[2];
      return [along * outward[0], along * outward[1], above];
    },
  };
};

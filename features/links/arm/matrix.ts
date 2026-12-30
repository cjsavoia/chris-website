export type Vector = readonly [number, number, number];
export type Matrix = Float32Array;

const at = (values: ArrayLike<number>, index: number): number => values[index] ?? 0;

export const multiply = (left: Matrix, right: Matrix): Matrix => {
  const result = new Float32Array(16);
  for (let index = 0; index < 16; index += 1) {
    const row = index % 4;
    const column = index - row;
    for (let step = 0; step < 4; step += 1) {
      result[index] = at(result, index) + at(left, row + step * 4) * at(right, column + step);
    }
  }
  return result;
};

export const frame = ([x, y, z]: Vector, roll: number): Matrix => {
  const [c, s] = [Math.cos(roll), Math.sin(roll)];
  return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, x, y, z, 1]);
};

export const spin = (angle: number): Matrix => {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
};

export const axisOf = (matrix: Matrix): Vector => [at(matrix, 8), at(matrix, 9), at(matrix, 10)];
export const originOf = (matrix: Matrix): Vector => [
  at(matrix, 12),
  at(matrix, 13),
  at(matrix, 14),
];

export const add = (a: Vector, b: Vector, amount = 1): Vector => [
  a[0] + b[0] * amount,
  a[1] + b[1] * amount,
  a[2] + b[2] * amount,
];

export const dot = (a: Vector, b: Vector): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export const cross = (a: Vector, b: Vector): Vector => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

export const unit = (vector: Vector): Vector => {
  const length = Math.hypot(...vector) || 1;
  return [vector[0] / length, vector[1] / length, vector[2] / length];
};

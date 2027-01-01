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

export const columnOf = (matrix: Matrix, column: 0 | 1 | 2 | 3): Vector => [
  at(matrix, column * 4),
  at(matrix, column * 4 + 1),
  at(matrix, column * 4 + 2),
];
export const axisOf = (matrix: Matrix): Vector => columnOf(matrix, 2);
export const originOf = (matrix: Matrix): Vector => columnOf(matrix, 3);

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

export const hypotenuseOf = (vector: Vector): number => Math.hypot(...vector);

export const unit = (vector: Vector): Vector => {
  const length = hypotenuseOf(vector) || 1;
  return [vector[0] / length, vector[1] / length, vector[2] / length];
};

export const minus = (a: Vector, b: Vector): Vector => add(a, b, -1);

export const mix = (from: Vector, to: Vector, share: number): Vector =>
  add(from, minus(to, from), share);

export const basis = (x: Vector, y: Vector, z: Vector, origin: Vector): Matrix =>
  new Float32Array([...x, 0, ...y, 0, ...z, 0, ...origin, 1]);

export const inverse = (matrix: Matrix): Matrix => {
  const [x, y, z] = [columnOf(matrix, 0), columnOf(matrix, 1), columnOf(matrix, 2)];
  const origin = originOf(matrix);
  return basis(
    [x[0], y[0], z[0]],
    [x[1], y[1], z[1]],
    [x[2], y[2], z[2]],
    [-dot(x, origin), -dot(y, origin), -dot(z, origin)],
  );
};

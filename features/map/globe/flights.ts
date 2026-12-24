import { type Drawing, unproject } from './earth.ts';
import { ribbon, travellingLight } from './flights-shader.ts';
import { createProgram, type Rgb } from './program.ts';
import { angleBetween, type Position, toVector, type Vector } from './sphere.ts';

type FlightsView = {
  readonly projection: ArrayLike<number>;
  readonly width: number;
  readonly seconds: number;
  readonly reach: number;
  readonly opacity: number;
};
type Flights = {
  readonly draw: Drawing<FlightsView>;
  readonly show: (places: readonly Position[]) => void;
};

const steps = 48;
const climb = 0.2;
const highest = 1.2;
const attributeSizes = [3, 3, 2, 2];
const valuesPerStep = 10;
const goldenRatio = 0.618;

const pointAlong = (from: Vector, to: Vector, angle: number, covered: number): Vector => {
  const start = Math.sin((1 - covered) * angle) / Math.sin(angle);
  const end = Math.sin(covered * angle) / Math.sin(angle);
  const height = 1.001 + Math.sin(covered * Math.PI) * Math.min(angle, highest) * climb;
  return [
    (from[0] * start + to[0] * end) * height,
    (from[1] * start + to[1] * end) * height,
    (from[2] * start + to[2] * end) * height,
  ];
};

const flightSteps = (home: Vector, to: Vector, order: number): number[] => {
  const angle = angleBetween(home, to);
  if (angle < 0.0001) {
    return [];
  }
  return Array.from({ length: steps }, (_, step) => {
    const [before, after] = [step / steps, (step + 1) / steps];
    return [
      ...pointAlong(home, to, angle, before),
      ...pointAlong(home, to, angle, after),
      before,
      after,
      angle,
      (order * goldenRatio) % 1,
    ];
  }).flat();
};

export const createFlights = (gl: WebGL2RenderingContext, beam: Rgb, home: Position): Flights => {
  const program = createProgram(gl, ribbon, travellingLight);
  const place = (name: string) => gl.getUniformLocation(program, `u_${name}`);
  const [projectAt, screenAt, widthAt, eyeAt, secondsAt, reachAt, opacityAt] = [
    'project',
    'screen',
    'width',
    'eye',
    'seconds',
    'reach',
    'opacity',
  ].map(place);
  gl.useProgram(program);
  gl.uniform3f(place('beam'), ...beam);

  const [paths, buffer] = [gl.createVertexArray(), gl.createBuffer()];
  let count = 0;
  gl.bindVertexArray(paths);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  let offset = 0;
  for (const [index, size] of attributeSizes.entries()) {
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, size, gl.FLOAT, false, valuesPerStep * 4, offset * 4);
    gl.vertexAttribDivisor(index, 1);
    offset += size;
  }
  gl.bindVertexArray(null);

  return {
    show: (places) => {
      const start = toVector(home);
      const values = places.flatMap((at, order) => flightSteps(start, toVector(at), order));
      count = values.length / valuesPerStep;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), gl.STATIC_DRAW);
    },
    draw: ({ projection, width, seconds, reach, opacity }) => {
      if (opacity <= 0 || count === 0) {
        return;
      }
      const back = unproject(projection);
      const eye = [8, 9, 10].map((index) => (back[index] ?? 0) / (back[11] ?? 1));
      gl.useProgram(program);
      gl.bindVertexArray(paths);
      gl.uniformMatrix4fv(projectAt ?? null, false, new Float32Array(Array.from(projection)));
      gl.uniform2f(screenAt ?? null, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform1f(widthAt ?? null, width);
      gl.uniform3fv(eyeAt ?? null, eye);
      gl.uniform1f(secondsAt ?? null, seconds);
      gl.uniform1f(reachAt ?? null, reach);
      gl.uniform1f(opacityAt ?? null, opacity);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.STENCIL_TEST);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
      gl.bindVertexArray(null);
    },
  };
};

import type { View } from './camera.ts';
import type { Matrix } from './matrix.ts';
import type { Part } from './mesh.ts';
import {
  lineFragment,
  lineVertex,
  pointFragment,
  pointVertex,
  solidFragment,
  solidVertex,
} from './shaders.ts';

export type Style = 'drawing' | 'scan';
type Color = readonly [number, number, number];
type Picture = {
  readonly view: View;
  readonly poses: readonly Matrix[];
  readonly style: Style;
  readonly ink: Color;
  readonly sweep: number;
};
type Program = {
  readonly use: () => void;
  readonly at: (name: string) => WebGLUniformLocation | null;
};
type Batch = { readonly array: WebGLVertexArrayObject; readonly count: number };

const programFrom = (gl: WebGL2RenderingContext, sources: readonly [string, string]): Program => {
  const program = gl.createProgram();
  for (const [index, source] of sources.entries()) {
    const shader = gl.createShader(index === 0 ? gl.VERTEX_SHADER : gl.FRAGMENT_SHADER);
    if (shader) {
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
  }
  gl.linkProgram(program);
  if (!(gl.getProgramParameter(program, gl.LINK_STATUS) || gl.isContextLost())) {
    throw new Error(`A drawing program failed. ${gl.getProgramInfoLog(program)}`);
  }
  return {
    use: () => gl.useProgram(program),
    at: (name) => gl.getUniformLocation(program, name),
  };
};

const batchFrom = (
  gl: WebGL2RenderingContext,
  values: Float32Array,
  sizes: readonly number[],
  { perLine = false, faces }: { readonly perLine?: boolean; readonly faces?: Uint16Array } = {},
): Batch => {
  const array = gl.createVertexArray();
  const width = sizes.reduce((sum, size) => sum + size, 0);
  gl.bindVertexArray(array);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW);
  let start = 0;
  for (const [place, size] of sizes.entries()) {
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, size, gl.FLOAT, false, width * 4, start * 4);
    gl.vertexAttribDivisor(place, Number(perLine));
    start += size;
  }
  if (faces) {
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);
  }
  return { array, count: faces?.length ?? values.length / width };
};

export const createRenderer = (
  canvas: HTMLCanvasElement,
  parts: readonly Part[],
): ((picture: Picture) => void) | undefined => {
  const gl = canvas.getContext('webgl2', { antialias: true, premultipliedAlpha: false });
  if (!gl) {
    return;
  }
  const programs = {
    solid: programFrom(gl, [solidVertex, solidFragment]),
    scan: programFrom(gl, [pointVertex, pointFragment]),
    drawing: programFrom(gl, [lineVertex, lineFragment]),
  };
  const batches = parts.map(({ places, faces, points, edges }) => ({
    solid: batchFrom(gl, places, [3], { faces }),
    scan: batchFrom(gl, points, [3, 3, 1]),
    drawing: batchFrom(gl, edges, [3, 3, 3, 3, 1], { perLine: true }),
  }));
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(1.5, 4);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const drawParts = (kind: 'solid' | Style, { poses }: Picture) => {
    const pose = programs[kind].at('pose');
    for (const [index, batch] of batches.entries()) {
      const { array, count } = batch[kind];
      gl.uniformMatrix4fv(pose, false, poses[index] ?? []);
      gl.bindVertexArray(array);
      if (kind === 'solid') {
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      } else if (kind === 'scan') {
        gl.drawArrays(gl.POINTS, 0, count);
      } else {
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
      }
    }
  };

  return (picture) => {
    const { view, style, ink, sweep } = picture;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    programs.solid.use();
    gl.uniformMatrix4fv(programs.solid.at('view'), false, view.matrix);
    gl.colorMask(false, false, false, false);
    drawParts('solid', picture);
    gl.colorMask(true, true, true, true);
    gl.depthMask(false);
    const program = programs[style];
    program.use();
    gl.uniformMatrix4fv(program.at('view'), false, view.matrix);
    gl.uniform3fv(program.at('eye'), view.eye);
    gl.uniform3fv(program.at('ink'), ink);
    gl.uniform2f(program.at('screen'), canvas.width, canvas.height);
    gl.uniform1f(program.at('size'), view.sharpness * (style === 'scan' ? 1 : 1.3));
    gl.uniform1f(program.at('sweep'), sweep);
    for (const [compare, fade] of [
      [gl.GREATER, 0.1],
      [gl.LEQUAL, 0.95],
    ] as const) {
      gl.depthFunc(compare);
      gl.uniform1f(program.at('fade'), fade);
      drawParts(style, picture);
    }
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
  };
};

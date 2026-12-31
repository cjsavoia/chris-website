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
type Triple = readonly [number, number, number];
export type Shape = { readonly part: Part; readonly pose: Matrix };
export type Wire = { readonly weight: number; readonly edges: Float32Array; readonly pose: Matrix };
type Picture = {
  readonly view: View;
  readonly shapes: readonly Shape[];
  readonly wire: Wire | undefined;
  readonly style: Style;
  readonly ink: Triple;
  readonly sweep: number;
  readonly tip: Triple;
  readonly faintest: number;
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
  const lines = (edges: Float32Array) => batchFrom(gl, edges, [3, 3, 3, 3, 1], { perLine: true });
  const batches = new Map(
    parts.map((part) => [
      part,
      {
        solid: batchFrom(gl, part.places, [3], { faces: part.faces }),
        scan: batchFrom(gl, part.points, [3, 3, 1]),
        drawing: lines(part.edges),
      },
    ]),
  );
  const wires = new Map<Float32Array, Batch>();
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(1.5, 4);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const drawBatch = (kind: 'solid' | Style, { array, count }: Batch, pose: Matrix) => {
    gl.uniformMatrix4fv(programs[kind].at('pose'), false, pose);
    gl.bindVertexArray(array);
    if (kind === 'solid') {
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
    } else if (kind === 'scan') {
      gl.drawArrays(gl.POINTS, 0, count);
    } else {
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    }
  };

  const drawShapes = (kind: 'solid' | Style, shapes: readonly Shape[]) => {
    for (const { part, pose } of shapes) {
      const batch = batches.get(part);
      if (batch) {
        drawBatch(kind, batch[kind], pose);
      }
    }
  };

  const prepare = (kind: Style, { view, ink, sweep, tip, faintest }: Picture) => {
    const program = programs[kind];
    program.use();
    gl.uniformMatrix4fv(program.at('view'), false, view.matrix);
    gl.uniform3fv(program.at('eye'), view.eye);
    gl.uniform3fv(program.at('ink'), ink);
    gl.uniform2f(program.at('screen'), canvas.width, canvas.height);
    gl.uniform1f(program.at('size'), view.sharpness * (kind === 'scan' ? 1 : 1.2));
    gl.uniform1f(program.at('sweep'), sweep);
    gl.uniform3fv(program.at('tip'), tip);
    gl.uniform1f(program.at('faintest'), faintest);
    return program;
  };

  const drawWire = (picture: Picture, { weight, edges, pose }: Wire) => {
    const batch = wires.get(edges) ?? lines(edges);
    wires.set(edges, batch);
    const program = prepare('drawing', picture);
    gl.uniform1f(program.at('fade'), 1);
    gl.uniform1f(program.at('size'), weight * picture.view.sharpness);
    drawBatch('drawing', batch, pose);
  };

  return (picture) => {
    const { view, shapes, wire, style } = picture;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    programs.solid.use();
    gl.uniformMatrix4fv(programs.solid.at('view'), false, view.matrix);
    gl.colorMask(false, false, false, false);
    drawShapes('solid', shapes);
    gl.colorMask(true, true, true, true);
    gl.depthMask(false);
    gl.uniform1f(prepare(style, picture).at('fade'), 0.95);
    drawShapes(style, shapes);
    if (wire) {
      drawWire(picture, wire);
    }
    gl.depthMask(true);
  };
};

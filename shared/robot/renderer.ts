import type { Matrix, Vector } from '../../robot/matrix.ts';
import type { View } from './camera.ts';
import type { Part } from './mesh.ts';
import {
  lineFragment,
  lineVertex,
  pointFragment,
  pointVertex,
  solidFragment,
  solidVertex,
} from './shaders.ts';
import type { Words } from './words.ts';

export type Style = 'drawing' | 'scan';
export type Shape = { readonly part: Part; readonly pose: Matrix };
export type Wire = { readonly weight: number; readonly edges: Float32Array; readonly pose: Matrix };
type Picture = {
  readonly view: View;
  readonly shapes: readonly Shape[];
  readonly wire: Wire | undefined;
  readonly style: Style;
  readonly ink: Vector;
  readonly sweep: number;
  readonly tip: Vector;
  readonly faintest: number;
  readonly words: Words;
};
type Program = {
  readonly use: () => void;
  readonly at: (name: string) => WebGLUniformLocation | null;
};
type Layer = 'seams' | Style;
type Batch = { readonly array: WebGLVertexArrayObject; readonly count: number };

const everywhere = 10;
const seamLift = 0.0004;
const widths: Readonly<Record<Layer, number>> = { scan: 1, drawing: 1.2, seams: 1 };
const seamStrength: Readonly<Record<Style, number>> = { scan: 1.5, drawing: 0.75 };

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

const textureFor = (gl: WebGL2RenderingContext) => {
  let shown: number | undefined;
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return ({ image, version }: Words) => {
    if (version !== shown) {
      shown = version;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    }
  };
};

export const createRenderer = (
  canvas: HTMLCanvasElement,
  parts: readonly Part[],
): ((picture: Picture) => void) | undefined => {
  const gl = canvas.getContext('webgl2', { antialias: true, premultipliedAlpha: false });
  if (!gl) {
    return;
  }
  const line = programFrom(gl, [lineVertex, lineFragment]);
  const programs = {
    solid: programFrom(gl, [solidVertex, solidFragment]),
    scan: programFrom(gl, [pointVertex, pointFragment]),
    drawing: line,
    seams: line,
  };
  const lines = (edges: Float32Array) => batchFrom(gl, edges, [3, 3, 3, 3, 1], { perLine: true });
  const batches = new Map(
    parts.map((part) => [
      part,
      {
        solid: batchFrom(gl, part.places, [3], { faces: part.faces }),
        scan: batchFrom(gl, part.points, [3, 3, 1]),
        drawing: lines(part.edges),
        seams: lines(part.seams),
      },
    ]),
  );
  const showWords = textureFor(gl);
  const wires = new Map<Float32Array, Batch>();
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(1.5, 4);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const drawBatch = (kind: 'solid' | Layer, { array, count }: Batch, pose: Matrix) => {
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

  const drawShapes = (kind: 'solid' | Layer, shapes: readonly Shape[]) => {
    for (const { part, pose } of shapes) {
      const batch = batches.get(part);
      if (batch && batch[kind].count > 0) {
        drawBatch(kind, batch[kind], pose);
      }
    }
  };

  const prepare = (kind: Layer, { view, ink, style, sweep, tip, faintest }: Picture) => {
    const program = programs[kind];
    program.use();
    gl.uniformMatrix4fv(program.at('view'), false, view.matrix);
    gl.uniform3fv(program.at('eye'), view.eye);
    gl.uniform3fv(program.at('ink'), ink);
    gl.uniform2f(program.at('screen'), canvas.width, canvas.height);
    gl.uniform1f(program.at('size'), view.sharpness * widths[kind]);
    gl.uniform1f(program.at('sweep'), style === 'scan' ? sweep : everywhere);
    gl.uniform1f(program.at('lift'), kind === 'seams' ? seamLift : 0);
    gl.uniform3fv(program.at('tip'), tip);
    gl.uniform1f(program.at('faintest'), faintest);
    return program;
  };

  const drawWire = (picture: Picture, { weight, edges, pose }: Wire) => {
    const batch = wires.get(edges) ?? lines(edges);
    wires.set(edges, batch);
    const program = prepare('drawing', { ...picture, sweep: everywhere });
    gl.uniform1f(program.at('fade'), 1);
    gl.uniform1f(program.at('size'), weight * picture.view.sharpness);
    drawBatch('drawing', batch, pose);
  };

  return (picture) => {
    const { view, shapes, wire, style } = picture;
    showWords(picture.words);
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
    gl.uniform1f(prepare('seams', picture).at('fade'), seamStrength[style]);
    drawShapes('seams', shapes);
    if (wire) {
      drawWire(picture, wire);
    }
    gl.depthMask(true);
  };
};

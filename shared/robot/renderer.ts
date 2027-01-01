import type { Matrix, Vector } from '../../robot/matrix.ts';
import type { View } from './camera.ts';
import type { Finish, Part } from './mesh.ts';
import { flatFragment, lineVertex, pointFragment, pointVertex, solidVertex } from './shaders.ts';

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
};
type Program = {
  readonly use: () => void;
  readonly at: (name: string) => WebGLUniformLocation | null;
};
type Layer = 'solid' | 'seams' | Finish | Style;
type Batch = { readonly array: WebGLVertexArrayObject; readonly count: number };

const everywhere = 10;
const slack = { sealed: { slope: 6, depth: 3000 }, plain: { slope: 1.5, depth: 4 } } as const;
const looks: Readonly<Record<Style, readonly (readonly [Layer, number])[]>> = {
  drawing: [
    ['rubber', 0.85],
    ['dark', 0.07],
    ['blue', 0.2],
    ['drawing', 0.95],
  ],
  scan: [
    ['scan', 0.95],
    ['seams', 0.6],
  ],
};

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
  const solid = programFrom(gl, [solidVertex, flatFragment]);
  const line = programFrom(gl, [lineVertex, flatFragment]);
  const programs = {
    solid,
    rubber: solid,
    dark: solid,
    metal: solid,
    blue: solid,
    scan: programFrom(gl, [pointVertex, pointFragment]),
    seams: line,
    drawing: line,
  };
  const lines = (edges: Float32Array) => batchFrom(gl, edges, [3, 3, 3, 3, 1], { perLine: true });
  const patch = ({ places, patches }: Part, finish: Finish) =>
    batchFrom(gl, places, [3], { faces: patches[finish] });
  const batches = new Map(
    parts.map((part) => [
      part,
      {
        solid: batchFrom(gl, part.places, [3], { faces: part.faces }),
        rubber: patch(part, 'rubber'),
        dark: patch(part, 'dark'),
        metal: patch(part, 'metal'),
        blue: patch(part, 'blue'),
        scan: batchFrom(gl, part.points, [3, 3, 1, 1]),
        seams: lines(part.seams),
        drawing: lines(part.edges),
      },
    ]),
  );
  const wires = new Map<Float32Array, Batch>();
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const drawBatch = (layer: Layer, { array, count }: Batch, pose: Matrix) => {
    gl.uniformMatrix4fv(programs[layer].at('pose'), false, pose);
    gl.bindVertexArray(array);
    if (layer === 'scan') {
      gl.drawArrays(gl.POINTS, 0, count);
    } else if (layer === 'drawing' || layer === 'seams') {
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    } else {
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
    }
  };

  const drawShapes = (layer: Layer, shapes: readonly Shape[]) => {
    for (const { part, pose } of shapes) {
      const batch = batches.get(part);
      if (batch && batch[layer].count > 0) {
        const { slope, depth } = part.patches.rubber.length > 0 ? slack.sealed : slack.plain;
        gl.polygonOffset(slope, depth);
        drawBatch(layer, batch[layer], pose);
      }
    }
  };

  const prepare = (layer: Layer, { view, ink, style, sweep, tip, faintest }: Picture) => {
    const program = programs[layer];
    program.use();
    gl.uniformMatrix4fv(program.at('view'), false, view.matrix);
    gl.uniform3fv(program.at('eye'), view.eye);
    gl.uniform3fv(program.at('ink'), ink);
    gl.uniform2f(program.at('screen'), canvas.width, canvas.height);
    gl.uniform1f(program.at('size'), view.sharpness * (layer === 'scan' ? 1 : 1.2));
    gl.uniform1f(program.at('sweep'), style === 'scan' ? sweep : everywhere);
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
    const { shapes, wire, style } = picture;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    prepare('solid', picture);
    gl.colorMask(false, false, false, false);
    drawShapes('solid', shapes);
    gl.colorMask(true, true, true, true);
    gl.depthMask(false);
    for (const [layer, strength] of looks[style]) {
      gl.uniform1f(prepare(layer, picture).at('fade'), strength);
      drawShapes(layer, shapes);
    }
    if (wire) {
      drawWire(picture, wire);
    }
    gl.depthMask(true);
  };
};

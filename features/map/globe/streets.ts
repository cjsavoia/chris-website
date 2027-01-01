import type { Vector } from '../../../robot/matrix.ts';
import type { Camera } from './camera.ts';
import { createProgram, type Program, partsOf } from './program.ts';
import { dot, lensAt, radians } from './sphere.ts';
import {
  eraserFragment,
  roadFragment,
  roadVertex,
  shapeVertex,
  waterFragment,
} from './street-shaders.ts';
import { createTiles, type Index, type Layer, layers, type Tile } from './tiles.ts';

export type Streets = {
  readonly picture: HTMLCanvasElement;
  readonly draw: (camera: Camera, ink: string) => void;
};

const earth = 6_371_000;
const shownFrom = {
  main: { none: 70_000, all: 35_000 },
  near: { none: 17_000, all: 11_000 },
} as const;
const fadeIn = 350;
const fine = { least: 0.5, from: 40_000, to: 7000 } as const;
const pixelsPerRow = 5;
const bits = { water: 1, covered: 2 } as const;
const sharpest = 3;

const share = (value: number, none: number, all: number): number =>
  Math.min(Math.max((value - none) / (all - none), 0), 1);

export const clearnessOf = ({ away }: Camera, { name }: Layer): number =>
  share(away * earth, shownFrom[name].none, shownFrom[name].all);

const cameraOver = (matrix: readonly number[], tile: Tile) => {
  const { size } = tile.layer;
  const [longitude, latitude] = [(tile.column + 0.5) * size, (tile.row + 0.5) * size];
  const { right, up, towards } = lensAt({ longitude, latitude });
  const rows = [0, 1, 2, 3].map(
    (row): Vector => [matrix[row] ?? 0, matrix[row + 4] ?? 0, matrix[row + 8] ?? 0],
  );
  const column = (way: Vector) => rows.map((row) => dot(row, way));
  const middle = column(towards).map((value, row) => value + (matrix[row + 12] ?? 0));
  return {
    latitude: latitude * radians,
    matrix: [...column(right), ...column(up), ...column(towards), ...middle],
  };
};

export const createStreets = (catalog: Index, arrived: () => void): Streets | undefined => {
  const picture = document.createElement('canvas');
  const gl = picture.getContext('webgl2', { stencil: true, preserveDrawingBuffer: true });
  if (!gl) {
    return;
  }
  const tiles = createTiles(catalog, arrived);
  const prepare = () => ({
    road: createProgram(gl, roadVertex, roadFragment),
    eraser: createProgram(gl, roadVertex, eraserFragment),
    shape: createProgram(gl, shapeVertex, eraserFragment),
    water: createProgram(gl, shapeVertex, waterFragment),
    lines: new Map<Tile, WebGLVertexArrayObject>(),
  });
  let kit = prepare();
  picture.addEventListener('webglcontextlost', (event) => event.preventDefault());
  picture.addEventListener('webglcontextrestored', () => {
    kit = prepare();
    arrived();
  });

  const linesOf = (tile: Tile): WebGLVertexArrayObject => {
    const ready = kit.lines.get(tile);
    if (ready) {
      return ready;
    }
    const lines = gl.createVertexArray();
    gl.bindVertexArray(lines);
    for (const [index, data, size, type] of [
      [0, tile.ends, 4, gl.SHORT],
      [1, tile.kinds, 1, gl.UNSIGNED_BYTE],
    ] as const) {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index, size, type, false, 0, 0);
      gl.vertexAttribDivisor(index, 1);
    }
    kit.lines.set(tile, lines);
    return lines;
  };

  const aim = ({ use, at }: Program, tile: Tile, camera: Camera, ink: string, now: number) => {
    const { layer, since } = tile;
    const { latitude, matrix } = cameraOver(camera.matrix, tile);
    use();
    gl.bindVertexArray(linesOf(tile));
    gl.uniformMatrix4fv(at('camera'), false, matrix);
    gl.uniform2f(at('middle'), layer.size / layer.unit / 2, layer.size / layer.unit / 2);
    gl.uniform1f(at('unit'), layer.unit);
    gl.uniform2f(at('turn'), Math.sin(latitude), Math.cos(latitude));
    gl.uniform2f(at('halfSize'), camera.width / 2, camera.height / 2);
    gl.uniform1f(at('scale'), camera.scale);
    gl.uniform1f(
      at('fine'),
      fine.least + (1 - fine.least) * share(camera.away * earth, fine.from, fine.to),
    );
    gl.uniform1f(at('nearest'), camera.away * 0.1);
    gl.uniform3fv(at('ink'), partsOf(ink));
    gl.uniform1f(at('clear'), clearnessOf(camera, layer) * share(now - since, 0, fadeIn));
    const doublings = Math.log2((pixelsPerRow * camera.away) / camera.scale);
    const between = 2 ** Math.floor(doublings);
    gl.uniform1f(at('between'), between);
    gl.uniform1f(at('start'), (latitude / between) % 2 ** 10);
    gl.uniform1f(at('blend'), 1 - (((doublings % 1) + 1) % 1));
    return at;
  };

  const drawLayer = (camera: Camera, seen: readonly Tile[], ink: string, now: number) => {
    gl.blendEquation(gl.FUNC_ADD);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (const tile of seen) {
      gl.colorMask(false, false, false, false);
      gl.stencilMask(bits.water);
      gl.stencilFunc(gl.ALWAYS, 0, 0);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.INVERT);
      gl.uniform1i(aim(kit.shape, tile, camera, ink, now)('isWhole'), 0);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, tile.kinds.length);
      gl.colorMask(true, true, true, true);
      gl.stencilFunc(gl.EQUAL, bits.water, bits.water + bits.covered);
      gl.stencilOp(gl.ZERO, gl.ZERO, gl.ZERO);
      gl.uniform1i(aim(kit.water, tile, camera, ink, now)('isWhole'), 1);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1);
    }
    gl.stencilFunc(gl.EQUAL, 0, bits.covered);
    gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
    gl.blendEquation(gl.MAX);
    for (const tile of seen) {
      gl.uniform1i(aim(kit.road, tile, camera, ink, now)('isInside'), 0);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, tile.kinds.length);
    }
    gl.blendEquation(gl.FUNC_ADD);
    gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
    for (const tile of seen) {
      gl.uniform1i(aim(kit.eraser, tile, camera, ink, now)('isInside'), 1);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, tile.kinds.length);
    }
  };

  const cover = (camera: Camera, seen: readonly Tile[], ink: string, now: number) => {
    gl.colorMask(false, false, false, false);
    gl.stencilMask(bits.covered);
    gl.stencilFunc(gl.ALWAYS, bits.covered, bits.covered);
    gl.stencilOp(gl.REPLACE, gl.REPLACE, gl.REPLACE);
    for (const tile of seen.filter(({ since }) => now - since > fadeIn)) {
      gl.uniform1i(aim(kit.shape, tile, camera, ink, now)('isWhole'), 1);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1);
    }
  };

  return {
    picture,
    draw: (camera, ink) => {
      const sharpness = Math.min(devicePixelRatio, sharpest);
      const [width, height] = [camera.width * sharpness, camera.height * sharpness].map(Math.round);
      if (width && height && (picture.width !== width || picture.height !== height)) {
        Object.assign(picture, { width, height });
      }
      const now = performance.now();
      const [main, near] = [layers.main, layers.near].map((layer) =>
        clearnessOf(camera, layer) > 0 ? tiles.seenBy(camera, layer) : [],
      );
      gl.viewport(0, 0, picture.width, picture.height);
      gl.enable(gl.BLEND);
      gl.enable(gl.STENCIL_TEST);
      gl.stencilMask(255);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
      if (main && near) {
        if (clearnessOf(camera, layers.near) === 1) {
          cover(camera, near, ink, now);
        }
        drawLayer(camera, main, ink, now);
        gl.stencilMask(255);
        gl.clear(gl.STENCIL_BUFFER_BIT);
        drawLayer(camera, near, ink, now);
        if ([...main, ...near].some(({ since }) => now - since <= fadeIn)) {
          arrived();
        }
      }
    },
  };
};

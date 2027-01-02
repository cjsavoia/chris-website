import type { Camera } from './camera.ts';
import { origin } from './home.ts';
import { partsOf } from './program.ts';
import type { Relief } from './relief.ts';
import { ridgeFragment, ridgeVertex } from './shaders.ts';
import { spanSeenFrom } from './span.ts';

type Shades = {
  readonly ink: string;
  readonly page: string;
  readonly isDark: boolean;
};
type Show = { readonly reach: number; readonly clear: number };
export type Ridges = {
  readonly picture: HTMLCanvasElement;
  readonly draw: (camera: Camera, shades: Shades, show: Show) => void;
};

const ground = { columns: 720, rows: 360 } as const;
const lines = {
  usual: { columns: 1440, rows: 400 },
  phone: { columns: 1440, rows: 300 },
  phoneFromAfar: { columns: 960, rows: 300 },
} as const;
const afar = 3;

const linesFor = ({ isPhone, zoom }: Camera) => {
  const { usual, phone, phoneFromAfar } = lines;
  return isPhone ? (zoom < afar ? phoneFromAfar : phone) : usual;
};
const moreLines = { from: 1.3, over: 0.9 } as const;
const flatFrom = 5;
export const coastsFrom = { none: 8, all: 14 } as const;
const sharpest = 3;

export const shareOf = (value: number, none: number, all: number): number =>
  Math.min(Math.max((value - none) / (all - none), 0), 1);

const prepare = (gl: WebGL2RenderingContext, { width, height, pixels }: Relief) => {
  const program = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, ridgeVertex],
    [gl.FRAGMENT_SHADER, ridgeFragment],
  ] as const) {
    const shader = gl.createShader(kind);
    if (shader) {
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.enable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const names = new Map<string, WebGLUniformLocation | null>();
  return (name: string) => {
    if (!names.has(name)) {
      names.set(name, gl.getUniformLocation(program, name));
    }
    return names.get(name) ?? null;
  };
};

export const createRidges = (
  picture: HTMLCanvasElement,
  gl: WebGL2RenderingContext,
  relief: Relief,
): Ridges => {
  let at = prepare(gl, relief);
  let last = '';
  picture.addEventListener('webglcontextlost', (event) => event.preventDefault());
  picture.addEventListener('webglcontextrestored', () => {
    at = prepare(gl, relief);
    last = '';
  });

  const drawRows = ({ eye }: Camera, columns: number, rows: number) => {
    const span = spanSeenFrom(eye, columns, rows);
    gl.uniform2i(at('first'), span.column, span.row);
    gl.uniform2f(at('cells'), columns, rows);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (span.columns + 1), span.rows);
  };

  const draw = (camera: Camera, { ink, page, isDark }: Shades, { reach, clear }: Show) => {
    const { width, height, zoom } = camera;
    gl.viewport(0, 0, picture.width, picture.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(at('camera'), false, camera.matrix);
    gl.uniform3fv(at('eye'), camera.eye);
    gl.uniform2f(at('halfSize'), width / 2, height / 2);
    gl.uniform3fv(at('ink'), partsOf(ink));
    gl.uniform3fv(at('page'), partsOf(page));
    gl.uniform1f(at('isDark'), Number(isDark));
    gl.uniform1f(at('rise'), Math.min(flatFrom / zoom, 1));
    gl.uniform1f(at('sea'), 1 - shareOf(zoom, coastsFrom.none, coastsFrom.all));
    gl.uniform3fv(at('origin'), origin);
    gl.uniform1f(at('reach'), Math.min(reach, 2 * Math.PI));
    gl.uniform1i(at('isGround'), 1);
    drawRows(camera, ground.columns, ground.rows);
    gl.uniform1i(at('isGround'), 0);
    gl.depthMask(false);
    const { columns, rows } = linesFor(camera);
    const doubled = 2 ** Math.max(Math.floor(Math.log2(zoom / moreLines.from)), 0);
    const more = shareOf(zoom / doubled, moreLines.from, moreLines.from + moreLines.over);
    const first = doubled > 1 ? -0.5 : 0;
    for (const [between, strongest] of [
      [first, clear],
      [first + 0.5, more * clear],
    ] as const) {
      if (strongest > 0) {
        gl.uniform1f(at('between'), between);
        gl.uniform1f(at('strongest'), strongest);
        drawRows(camera, columns, rows * doubled);
      }
    }
    gl.depthMask(true);
  };

  return {
    picture,
    draw: (camera, shades, show) => {
      const sharpness = Math.min(devicePixelRatio, sharpest);
      const wanted = JSON.stringify([camera, shades, show, sharpness]);
      if (wanted === last || gl.isContextLost()) {
        return;
      }
      last = wanted;
      const [width, height] = [camera.width * sharpness, camera.height * sharpness].map(Math.round);
      if (width && height && (picture.width !== width || picture.height !== height)) {
        Object.assign(picture, { width, height });
      }
      draw(camera, shades, show);
    },
  };
};

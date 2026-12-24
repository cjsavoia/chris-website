import { createPicture, createProgram, createTarget, deleteTarget, type Target } from './gl.ts';
import type { Lettering } from './lettering.ts';
import { heatShader, steelShader } from './shaders.ts';

export type Point = { readonly x: number; readonly y: number };

type Moment = {
  readonly progress: number;
  readonly seconds: number;
  readonly light: Point;
  readonly dim: number;
  readonly stroke: { readonly from: Point; readonly to: Point } | undefined;
};

export type Steel = {
  readonly engrave: (lettering: Lettering) => void;
  readonly draw: (moment: Moment) => void;
};

const heatScale = 0.5;

export const createSteel = (canvas: HTMLCanvasElement): Steel | undefined => {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
  if (
    !gl?.getExtension('EXT_color_buffer_float') &&
    !gl?.getExtension('EXT_color_buffer_half_float')
  ) {
    return;
  }
  const heating = createProgram(gl, heatShader);
  const showing = createProgram(gl, steelShader);
  let letters: WebGLTexture | undefined;
  let words = new Float32Array(8);
  let targets: readonly [Target, Target] | undefined;
  let heatWidth = 1;
  let heatHeight = 1;

  const engrave = (lettering: Lettering): void => {
    canvas.width = lettering.picture.width;
    canvas.height = lettering.picture.height;
    heatWidth = Math.ceil(canvas.width * heatScale);
    heatHeight = Math.ceil(canvas.height * heatScale);
    if (letters) {
      gl.deleteTexture(letters);
    }
    for (const target of targets ?? []) {
      deleteTarget(gl, target);
    }
    letters = createPicture(gl, lettering.picture);
    words = new Float32Array(lettering.words);
    targets = [createTarget(gl, heatWidth, heatHeight), createTarget(gl, heatWidth, heatHeight)];
  };

  const start = (program: WebGLProgram, width: number, height: number, source: Target): void => {
    const place = (name: string) => gl.getUniformLocation(program, name);
    gl.useProgram(program);
    gl.viewport(0, 0, width, height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, source.texture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, letters ?? null);
    gl.uniform1i(place('letters'), 1);
    gl.uniform2f(place('size'), width, height);
    gl.uniform4fv(place('words'), words);
  };

  const draw = ({ progress, seconds, light, dim, stroke }: Moment): void => {
    if (!targets) {
      return;
    }
    const [before, after] = targets;
    const at = (program: WebGLProgram, name: string) => gl.getUniformLocation(program, name);

    gl.bindFramebuffer(gl.FRAMEBUFFER, after.frame);
    start(heating, heatWidth, heatHeight, before);
    gl.uniform1f(at(heating, 'progress'), progress);
    gl.uniform1f(at(heating, 'power'), stroke ? 1 : 0);
    if (stroke) {
      gl.uniform2f(at(heating, 'from'), stroke.from.x * heatWidth, stroke.from.y * heatHeight);
      gl.uniform2f(at(heating, 'to'), stroke.to.x * heatWidth, stroke.to.y * heatHeight);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    start(showing, canvas.width, canvas.height, after);
    gl.uniform1f(at(showing, 'progress'), progress);
    gl.uniform1f(at(showing, 'seconds'), seconds);
    gl.uniform1f(at(showing, 'dim'), dim);
    gl.uniform2f(at(showing, 'light'), light.x, light.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    targets = [after, before];
  };

  return { engrave, draw };
};

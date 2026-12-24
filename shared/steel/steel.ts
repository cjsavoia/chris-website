import {
  createPicture,
  createProgram,
  createTarget,
  deleteTarget,
  getFloatContext,
  type Target,
} from '../light/gl.ts';
import { oxideRamp } from '../light/temper.ts';
import type { Engraving } from './engraving.ts';
import { heatShader, steelShader } from './shaders.ts';

export type Point = { readonly x: number; readonly y: number };
type Trace = { readonly from: Point; readonly to: Point } | undefined;

type Moment = {
  readonly progress: number;
  readonly light: Point;
  readonly finger: Trace;
  readonly beam: Trace;
};

export type Steel = {
  readonly engrave: (engraving: Engraving, scale: number) => void;
  readonly draw: (moment: Moment) => void;
};

const heatScale = 0.5;

export const createSteel = (canvas: HTMLCanvasElement): Steel | undefined => {
  const gl = getFloatContext(canvas);
  if (!gl) {
    return;
  }
  const heating = createProgram(gl, heatShader);
  const showing = createProgram(gl, steelShader);
  let pictures: readonly WebGLTexture[] = [];
  let targets: readonly [Target, Target] | undefined;
  let heatSize: Point = { x: 1, y: 1 };
  let pixelScale = 1;

  const engrave = ({ marks, recipe }: Engraving, scale: number): void => {
    pixelScale = scale;
    canvas.width = marks.width;
    canvas.height = marks.height;
    heatSize = {
      x: Math.ceil(canvas.width * heatScale),
      y: Math.ceil(canvas.height * heatScale),
    };
    for (const picture of pictures) {
      gl.deleteTexture(picture);
    }
    for (const target of targets ?? []) {
      deleteTarget(gl, target);
    }
    pictures = [createPicture(gl, marks), createPicture(gl, recipe)];
    targets = [createTarget(gl, heatSize.x, heatSize.y), createTarget(gl, heatSize.x, heatSize.y)];
  };

  const bind = (textures: readonly WebGLTexture[]): void => {
    textures.forEach((texture, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
    });
  };

  const spread = (before: Target, after: Target, { finger, beam }: Moment): void => {
    heating.use();
    gl.bindFramebuffer(gl.FRAMEBUFFER, after.frame);
    gl.viewport(0, 0, heatSize.x, heatSize.y);
    bind([before.texture]);
    gl.uniform2f(heating.at('size'), heatSize.x, heatSize.y);
    for (const [name, trace] of [
      ['finger', finger],
      ['beam', beam],
    ] as const) {
      gl.uniform1f(heating.at(`${name}Power`), trace ? 1 : 0);
      const { from, to } = trace ?? { from: { x: 0, y: 0 }, to: { x: 0, y: 0 } };
      gl.uniform4f(heating.at(name), from.x, from.y, to.x, to.y);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const draw = (moment: Moment): void => {
    if (!targets) {
      return;
    }
    const [before, after] = targets;
    spread(before, after, moment);

    showing.use();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    bind([after.texture, ...pictures]);
    gl.uniform1i(showing.at('marks'), 1);
    gl.uniform1i(showing.at('recipe'), 2);
    gl.uniform3fv(showing.at('ramp'), oxideRamp);
    gl.uniform2f(showing.at('size'), canvas.width, canvas.height);
    gl.uniform2f(showing.at('light'), moment.light.x, moment.light.y);
    gl.uniform1f(showing.at('progress'), moment.progress);
    gl.uniform1f(showing.at('scale'), pixelScale);
    gl.uniform1f(showing.at('spotPower'), moment.beam ? 1 : 0);
    gl.uniform2f(showing.at('spot'), moment.beam?.to.x ?? 0, moment.beam?.to.y ?? 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    targets = [after, before];
  };

  return { engrave, draw };
};

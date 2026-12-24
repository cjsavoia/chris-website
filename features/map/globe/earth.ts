import { earth, everyPixel } from './earth-shader.ts';
import { createProgram, type Rgb } from './program.ts';
import type { Vector } from './sphere.ts';

type EarthColors = Record<'night' | 'steel' | 'beam' | 'lamp', Rgb>;
type EarthView = {
  readonly projection: ArrayLike<number>;
  readonly sun: Vector;
  readonly opacity: number;
};
export type Drawing<View> = (view: View) => void;

export const unproject = (projection: ArrayLike<number>): Float32Array =>
  new DOMMatrix(Array.from(projection)).inverse().toFloat32Array();

const loadPicture = async (
  gl: WebGL2RenderingContext,
  texture: WebGLTexture,
  address: string,
): Promise<void> => {
  const picture = new Image();
  picture.src = address;
  await picture.decode();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, picture);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
};

export const createEarth = (
  gl: WebGL2RenderingContext,
  colors: EarthColors,
  onLoad: () => void,
): Drawing<EarthView> => {
  const program = createProgram(gl, everyPixel, earth);
  const place = (name: string) => gl.getUniformLocation(program, `u_${name}`);
  const corners = gl.createVertexArray();
  const [land, lights] = [gl.createTexture(), gl.createTexture()];
  gl.useProgram(program);
  for (const [name, color] of Object.entries(colors)) {
    gl.uniform3f(place(name), ...color);
  }
  gl.uniform1i(place('land'), 0);
  gl.uniform1i(place('lights'), 1);
  const [projectionAt, sunAt, opacityAt] = ['unproject', 'sun', 'opacity'].map(place);

  let loaded = false;
  void Promise.all([
    loadPicture(gl, land, '/images/earth-land.webp'),
    loadPicture(gl, lights, '/images/earth-lights.webp'),
  ]).then(() => {
    loaded = true;
    onLoad();
  });

  return ({ projection, sun, opacity }) => {
    if (!loaded || opacity <= 0) {
      return;
    }
    gl.useProgram(program);
    gl.bindVertexArray(corners);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, lights);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, land);
    gl.uniformMatrix4fv(projectionAt ?? null, false, unproject(projection));
    gl.uniform3f(sunAt ?? null, ...sun);
    gl.uniform1f(opacityAt ?? null, opacity);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.STENCIL_TEST);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
  };
};

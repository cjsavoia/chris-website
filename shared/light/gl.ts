export type Program = {
  readonly use: () => void;
  readonly at: (name: string) => WebGLUniformLocation | null;
};

export type Target = { readonly texture: WebGLTexture; readonly frame: WebGLFramebuffer };

const fullScreen = `#version 300 es
void main() {
  gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0);
}`;

const compile = (gl: WebGL2RenderingContext, type: number, source: string): WebGLShader => {
  const shader = gl.createShader(type);
  if (!shader) {
    throw new Error('The browser refused to create a shader.');
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
};

export const createProgram = (
  gl: WebGL2RenderingContext,
  fragmentSource: string,
  vertexSource = fullScreen,
): Program => {
  const program = gl.createProgram();
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error([vertex, fragment].map((shader) => gl.getShaderInfoLog(shader)).join('\n'));
  }
  const places = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string): WebGLUniformLocation | null => {
    const known = places.get(name);
    if (known !== undefined) {
      return known;
    }
    const place = gl.getUniformLocation(program, name);
    places.set(name, place);
    return place;
  };
  return { use: () => gl.useProgram(program), at };
};

const createTexture = (gl: WebGL2RenderingContext, smallFilter: number): WebGLTexture => {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, smallFilter);
  return texture;
};

export const createTarget = (
  gl: WebGL2RenderingContext,
  width: number,
  height: number,
  levels = 1,
): Target => {
  const texture = createTexture(gl, levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA16F, width, height);
  const frame = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return { texture, frame };
};

export const deleteTarget = (gl: WebGL2RenderingContext, target: Target): void => {
  gl.deleteFramebuffer(target.frame);
  gl.deleteTexture(target.texture);
};

export const createPicture = (
  gl: WebGL2RenderingContext,
  picture: HTMLCanvasElement | HTMLImageElement,
): WebGLTexture => {
  const texture = createTexture(gl, gl.LINEAR_MIPMAP_LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
  gl.generateMipmap(gl.TEXTURE_2D);
  return texture;
};

export const getFloatContext = (canvas: HTMLCanvasElement): WebGL2RenderingContext | undefined => {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
  const drawsFloats =
    gl?.getExtension('EXT_color_buffer_float') ?? gl?.getExtension('EXT_color_buffer_half_float');
  return gl && drawsFloats ? gl : undefined;
};

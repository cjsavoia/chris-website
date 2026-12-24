export type Rgb = readonly [red: number, green: number, blue: number];

const compile = (gl: WebGL2RenderingContext, type: number, source: string): WebGLShader => {
  const shader = gl.createShader(type);
  if (!shader) {
    throw new Error('The browser refused to create a shader.');
  }
  gl.shaderSource(shader, `#version 300 es\nprecision highp float;\n${source}`);
  gl.compileShader(shader);
  return shader;
};

export const createProgram = (
  gl: WebGL2RenderingContext,
  vertexSource: string,
  fragmentSource: string,
): WebGLProgram => {
  const program = gl.createProgram();
  const shaders = [
    compile(gl, gl.VERTEX_SHADER, vertexSource),
    compile(gl, gl.FRAGMENT_SHADER, fragmentSource),
  ];
  for (const shader of shaders) {
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(shaders.map((shader) => gl.getShaderInfoLog(shader)).join('\n'));
  }
  return program;
};

export const toRgb = (hex: string): Rgb => {
  const channel = (start: number) => Number.parseInt(hex.trim().slice(start, start + 2), 16) / 255;
  return [channel(1), channel(3), channel(5)];
};

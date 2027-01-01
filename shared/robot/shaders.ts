const nearness = `uniform vec3 tip;
uniform float faintest;
float nearness(vec3 world) {
  return mix(1.0, faintest, smoothstep(0.3, 1.0, distance(world, tip)));
}
`;

export const solidVertex = `#version 300 es
layout(location = 0) in vec3 place;
uniform mat4 pose;
uniform mat4 view;
${nearness}out float strength;
void main() {
  vec4 world = pose * vec4(place, 1.0);
  strength = nearness(world.xyz);
  gl_Position = view * world;
}`;

export const pointVertex = `#version 300 es
layout(location = 0) in vec3 place;
layout(location = 1) in vec3 facing;
layout(location = 2) in float chance;
layout(location = 3) in float finish;
uniform mat4 pose;
uniform mat4 view;
uniform vec3 eye;
uniform float size;
uniform float sweep;
uniform vec3 ink;
${nearness}out float strength;
const float shine[4] = float[](0.1, 0.75, 1.4, 1.9);
void main() {
  vec4 world = pose * vec4(place, 1.0);
  vec3 normal = mat3(pose) * facing;
  float rim = pow(1.0 - abs(dot(normal, normalize(eye - world.xyz))), 1.7);
  float lit = max(dot(normal, normalize(vec3(-0.5, -0.45, 0.74))), 0.0);
  float shade = ink.r > 0.5 ? lit : 1.0 - lit;
  float edge = sweep - world.z - chance * 0.05;
  strength = shine[int(finish)] * (0.2 + 0.5 * shade + 0.85 * rim) * step(0.0, edge) + 0.9 * exp(-abs(edge) * 34.0) * step(0.0, edge);
  strength *= nearness(world.xyz);
  gl_Position = view * world;
  gl_PointSize = size * (0.75 + 0.5 * chance);
}`;

export const pointFragment = `#version 300 es
precision highp float;
in float strength;
uniform vec3 ink;
uniform float fade;
out vec4 result;
void main() {
  result = vec4(ink, clamp(strength * fade, 0.0, 1.0));
}`;

export const lineVertex = `#version 300 es
layout(location = 0) in vec3 from;
layout(location = 1) in vec3 to;
layout(location = 2) in vec3 one;
layout(location = 3) in vec3 two;
layout(location = 4) in float always;
uniform mat4 pose;
uniform mat4 view;
uniform vec3 eye;
uniform vec2 screen;
uniform float size;
uniform float sweep;
${nearness}out float strength;
void main() {
  vec4 start = pose * vec4(from, 1.0);
  vec4 end = pose * vec4(to, 1.0);
  vec3 sight = eye - start.xyz;
  float seenOne = dot(mat3(pose) * one, sight);
  float seenTwo = dot(mat3(pose) * two, sight);
  vec4 a = view * start;
  vec4 b = view * end;
  vec2 along = normalize((b.xy / b.w - a.xy / a.w) * screen + vec2(1e-6, 0.0));
  float side = gl_VertexID % 2 == 0 ? -1.0 : 1.0;
  bool atEnd = gl_VertexID > 1;
  vec4 place = atEnd ? b : a;
  vec2 shift = vec2(-along.y, along.x) * side + along * (atEnd ? 0.5 : -0.5);
  place.xy += shift * size / screen * place.w;
  vec3 world = atEnd ? end.xyz : start.xyz;
  strength = nearness(world) * step(world.z, sweep);
  bool shown = always > 0.5 || seenOne * seenTwo <= 0.0;
  gl_Position = shown ? place : vec4(2.0, 2.0, 2.0, 1.0);
}`;

export const flatFragment = `#version 300 es
precision highp float;
in float strength;
uniform vec3 ink;
uniform float fade;
out vec4 result;
void main() {
  result = vec4(ink, fade * strength);
}`;

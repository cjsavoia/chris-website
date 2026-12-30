export const solidVertex = `#version 300 es
layout(location = 0) in vec3 place;
uniform mat4 pose;
uniform mat4 view;
void main() {
  gl_Position = view * pose * vec4(place, 1.0);
}`;

export const solidFragment = `#version 300 es
precision highp float;
out vec4 result;
void main() {
  result = vec4(0.0);
}`;

export const pointVertex = `#version 300 es
layout(location = 0) in vec3 place;
layout(location = 1) in vec3 facing;
layout(location = 2) in float chance;
uniform mat4 pose;
uniform mat4 view;
uniform vec3 eye;
uniform float size;
uniform float sweep;
out float strength;
void main() {
  vec4 world = pose * vec4(place, 1.0);
  vec3 normal = mat3(pose) * facing;
  float rim = pow(1.0 - abs(dot(normal, eye)), 1.7);
  float lit = max(dot(normal, normalize(vec3(-0.5, -0.45, 0.74))), 0.0);
  float edge = sweep - world.z - chance * 0.05;
  strength = (0.2 + 0.5 * lit + 0.85 * rim) * step(0.0, edge) + 0.9 * exp(-abs(edge) * 34.0) * step(0.0, edge);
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
void main() {
  float seenOne = dot(mat3(pose) * one, eye);
  float seenTwo = dot(mat3(pose) * two, eye);
  vec4 a = view * pose * vec4(from, 1.0);
  vec4 b = view * pose * vec4(to, 1.0);
  vec2 along = normalize((b.xy - a.xy) * screen + vec2(1e-6, 0.0));
  float side = gl_VertexID % 2 == 0 ? -1.0 : 1.0;
  bool atEnd = gl_VertexID > 1;
  vec4 place = atEnd ? b : a;
  vec2 shift = vec2(-along.y, along.x) * side + along * (atEnd ? 0.5 : -0.5);
  place.xy += shift * size / screen;
  bool shown = always > 0.5 || seenOne * seenTwo <= 0.0;
  gl_Position = shown ? place : vec4(2.0, 2.0, 2.0, 1.0);
}`;

export const lineFragment = `#version 300 es
precision highp float;
uniform vec3 ink;
uniform float fade;
out vec4 result;
void main() {
  result = vec4(ink, fade);
}`;

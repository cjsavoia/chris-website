const shared = `#version 300 es
precision highp float;
uniform mat4 camera;
uniform vec2 middle;
uniform float unit;
uniform vec2 turn;
const float radians = 0.017453292519943295;

vec2 offset(vec2 spot) {
  return (spot - middle) * unit * radians;
}

vec4 onScreen(vec2 spot) {
  vec2 away = offset(spot);
  float east = away.x * (turn.y - turn.x * away.y);
  float north = away.y + 0.5 * turn.x * turn.y * away.x * away.x;
  return camera * vec4(east, north, -0.5 * (east * east + north * north), 1.0);
}
`;

export const roadVertex = `${shared}
layout(location = 0) in vec4 ends;
layout(location = 1) in float kind;
uniform vec2 halfSize;
uniform float scale;
uniform float nearest;
uniform float fine;
uniform bool isInside;
out float strength;
const float meter = 1.0 / 6371000.0;
const float widths[6] = float[](0.0, 0.0, 12.0, 11.0, 9.0, 8.0);
const float thinnest[6] = float[](0.0, 1.1, 1.3, 1.1, 0.9, 1.1);
const float strengths[6] = float[](0.0, 0.85, 0.75, 0.55, 0.4, 0.85);

void main() {
  int index = int(kind);
  vec4 one = onScreen(ends.xy);
  vec4 other = onScreen(ends.zw);
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  if (index == 0 || (isInside && index == 1) || (one.w < nearest && other.w < nearest)) {
    return;
  }
  if (one.w < nearest) {
    one = mix(other, one, (other.w - nearest) / (other.w - one.w));
  } else if (other.w < nearest) {
    other = mix(one, other, (one.w - nearest) / (one.w - other.w));
  }
  vec2 along = (other.xy / other.w - one.xy / one.w) * halfSize;
  along = length(along) > 0.0 ? normalize(along) : vec2(1.0, 0.0);
  bool isFirst = gl_VertexID < 2;
  vec4 here = isFirst ? one : other;
  float real = widths[index] * meter * scale / here.w * 0.5;
  float wide = isInside ? real - 0.45 : max(thinnest[index] * fine * 0.5, real + 0.45 * fine);
  if (isInside && real * 2.0 < thinnest[index] + 1.0) {
    return;
  }
  float side = gl_VertexID % 2 == 0 ? -1.0 : 1.0;
  float cap = isFirst ? -1.0 : 1.0;
  vec2 shift = vec2(-along.y, along.x) * side * wide + along * cap * wide * 0.7;
  gl_Position = here + vec4(shift / halfSize * here.w, 0.0, 0.0);
  strength = strengths[index] * mix(0.55, 1.0, fine);
}`;

export const roadFragment = `#version 300 es
precision highp float;
uniform vec3 ink;
uniform float clear;
in float strength;
out vec4 color;
void main() {
  color = vec4(ink, 1.0) * strength * clear;
}`;

export const eraserFragment = `#version 300 es
precision highp float;
uniform float clear;
out vec4 color;
void main() {
  color = vec4(clear);
}`;

export const shapeVertex = `${shared}
layout(location = 0) in vec4 ends;
layout(location = 1) in float kind;
uniform bool isWhole;
out float north;
void main() {
  vec2 spot = gl_VertexID == 0 ? middle : gl_VertexID == 1 ? ends.xy : ends.zw;
  if (isWhole) {
    spot = vec2(gl_VertexID % 2, gl_VertexID / 2) * 2.0 * middle;
  } else if (kind > 1.5) {
    spot = middle;
  }
  north = offset(spot).y;
  gl_Position = onScreen(spot);
}`;

export const waterFragment = `#version 300 es
precision highp float;
uniform vec3 ink;
uniform float clear;
uniform float between;
uniform float start;
uniform float blend;
in float north;
out vec4 color;
void main() {
  float row = north / between + start;
  float size = fwidth(row);
  float line = 1.0 - smoothstep(0.35, 1.1, abs(fract(row) - 0.5) / size);
  bool isExtra = mod(floor(row), 2.0) > 0.5;
  float shade = 0.4 * line * (isExtra ? blend : 1.0) * (1.0 - smoothstep(0.2, 0.5, size));
  color = vec4(ink, 1.0) * shade * clear;
}`;

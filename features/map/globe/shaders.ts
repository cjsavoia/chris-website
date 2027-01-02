const shared = `#version 300 es
precision highp float;
precision highp sampler2D;
`;

export const ridgeVertex = `${shared}
uniform sampler2D relief;
uniform mat4 camera;
uniform vec3 eye;
uniform vec2 halfSize;
uniform ivec2 first;
uniform vec2 cells;
uniform float between;
uniform float strongest;
uniform float isDark;
uniform bool isGround;
uniform float rise;
uniform float sea;
uniform vec3 origin;
uniform float reach;
out float strength;
out float across;
const float PI = 3.14159265;
const float tallest = 0.075;
const float lineWidth = 0.85;

vec3 spot(float latitude, float longitude, out vec2 ground) {
  ground = textureLod(relief, vec2(longitude / (2.0 * PI) + 0.5, 0.5 - latitude / PI), 0.0).rg;
  float coast = smoothstep(0.25, 0.6, ground.g);
  vec3 up = vec3(cos(latitude) * cos(longitude), cos(latitude) * sin(longitude), sin(latitude));
  return up * (1.0 + rise * coast * (0.0022 + tallest * ground.r * ground.r));
}

void main() {
  int side = gl_VertexID % 2;
  float row = float(first.y + gl_InstanceID);
  float longitude = float(first.x + gl_VertexID / 2) / cells.x * 2.0 * PI - PI;
  vec2 ground;
  if (isGround) {
    vec3 place = spot(PI * ((row + float(side)) / cells.y - 0.5), longitude, ground);
    gl_Position = camera * vec4(place, 1.0);
    strength = 0.0;
    across = 0.0;
    return;
  }
  float latitude = PI * ((row + 0.5 + between) / cells.y - 0.5);
  vec2 ahead;
  vec3 place = spot(latitude, longitude, ground);
  vec3 next = spot(latitude, longitude + 2.0 * PI / cells.x, ahead);
  vec4 here = camera * vec4(place, 1.0);
  vec4 there = camera * vec4(next, 1.0);
  vec2 along = normalize((there.xy / there.w - here.xy / here.w) * halfSize + vec2(1e-7, 0.0));
  across = float(side) * 2.0 - 1.0;
  here.xy += vec2(-along.y, along.x) * across * lineWidth / halfSize * here.w;
  here.z -= 0.02 * here.w;
  gl_Position = here;
  vec3 sight = eye - place;
  float far = length(sight);
  float facing = clamp(dot(normalize(place), sight / far), 0.0, 1.0);
  float slope = clamp((ahead.r - ground.r) * 24.0, -1.0, 1.0);
  float shine = isDark > 0.5
    ? 0.38 + 0.75 * ground.r + 0.35 * slope
    : 0.62 + 0.5 * ground.r - 0.35 * slope;
  float land = mix(0.15 * sea, clamp(shine, 0.15, 1.0), smoothstep(0.3, 0.6, ground.g));
  float crowd = mix(0.34, 1.0, smoothstep(0.02, 0.24, facing));
  strength = land * crowd * mix(1.0, 0.75, smoothstep(0.6, 2.2, far)) * strongest;
  float beyond = reach - acos(clamp(dot(normalize(place), origin), -1.0, 1.0));
  float front = 1.0 - smoothstep(0.0, 0.12, beyond);
  strength *= smoothstep(0.97, 1.0, dot(normalize(place), eye));
  strength = beyond > 0.0 ? strength + front * (0.15 + 0.5 * land) : 0.0;
}`;

export const ridgeFragment = `${shared}
uniform vec3 ink;
uniform vec3 page;
uniform bool isGround;
in float strength;
in float across;
out vec4 color;
void main() {
  if (isGround) {
    color = vec4(page, 1.0);
    return;
  }
  float alpha = clamp(strength, 0.0, 1.0) * (1.0 - smoothstep(0.45, 1.0, abs(across)));
  color = vec4(ink * alpha, alpha);
}`;

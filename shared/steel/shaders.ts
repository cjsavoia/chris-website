import { oxideColor, thickestOxide } from '../light/temper.ts';

const rampStep = 5;
const rampSize = thickestOxide / rampStep + 1;

export const oxideRamp = new Float32Array(
  Array.from({ length: rampSize }, (_, index) =>
    oxideColor(index * rampStep).map((part) => part ** 1.6),
  ).flat(),
);

export const heatShader = `#version 300 es
precision highp float;
uniform sampler2D before;
uniform vec2 size;
uniform vec4 finger;
uniform vec4 beam;
uniform float fingerPower;
uniform float beamPower;
out vec4 after;

float distanceTo(vec4 stroke, vec2 point) {
  vec2 from = stroke.xy * size;
  vec2 along = stroke.zw * size - from;
  float part = clamp(dot(point - from, along) / max(dot(along, along), 1e-6), 0.0, 1.0);
  return length(point - from - along * part) / size.y;
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  vec2 pixel = 1.0 / size;
  vec4 here = texture(before, uv);
  float around = texture(before, uv + vec2(pixel.x, 0.0)).r + texture(before, uv - vec2(pixel.x, 0.0)).r
    + texture(before, uv + vec2(0.0, pixel.y)).r + texture(before, uv - vec2(0.0, pixel.y)).r;
  float heat = mix(here.r, around * 0.25, 0.5) * 0.965;

  float touched = distanceTo(finger, gl_FragCoord.xy);
  heat = max(heat, fingerPower * exp(-touched * touched * 26000.0) * 1.25);
  float traced = distanceTo(beam, gl_FragCoord.xy);
  heat = max(heat, beamPower * exp(-traced * traced * 60000.0) * 1.1);

  float oxide = max(here.g * 0.9985, fingerPower * exp(-touched * touched * 2600.0));
  after = vec4(min(heat, 1.4), oxide, 0.0, 1.0);
}`;

export const steelShader = `#version 300 es
precision highp float;
uniform sampler2D heat;
uniform sampler2D marks;
uniform sampler2D recipe;
uniform vec3 ramp[${rampSize}];
uniform vec2 size;
uniform vec2 light;
uniform vec2 spot;
uniform float spotPower;
uniform float progress;
uniform float scale;
out vec4 color;

float hash(vec2 point) {
  point = fract(point * vec2(123.34, 456.21));
  point += dot(point, point + 45.32);
  return fract(point.x * point.y);
}

float noise(vec2 point) {
  vec2 cell = floor(point);
  vec2 part = fract(point);
  part = part * part * (3.0 - 2.0 * part);
  float low = mix(hash(cell), hash(cell + vec2(1.0, 0.0)), part.x);
  float high = mix(hash(cell + vec2(0.0, 1.0)), hash(cell + 1.0), part.x);
  return mix(low, high, part.y);
}

vec3 oxide(float nanometers) {
  float place = clamp(nanometers / ${rampStep}.0, 0.0, ${rampSize - 1}.0);
  int low = min(int(place), ${rampSize - 2});
  return mix(ramp[low], ramp[low + 1], place - float(low));
}

vec3 surroundings(float height) {
  vec3 ground = mix(vec3(0.30, 0.38, 0.45), vec3(0.52, 0.60, 0.67), smoothstep(-0.9, -0.1, height));
  vec3 sky = mix(vec3(0.93, 0.96, 0.98), vec3(0.58, 0.72, 0.83), smoothstep(0.05, 0.8, height));
  return mix(ground, sky, smoothstep(-0.34, 0.22, height));
}

float markedAt(vec2 uv) {
  float time = (texture(recipe, uv).r * 255.0 - 4.0) / 250.0;
  return texture(marks, uv).r * smoothstep(0.0, 0.004, progress * 1.01 - time) * step(-0.006, time);
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  vec2 point = gl_FragCoord.xy / size.y;
  vec2 fine = gl_FragCoord.xy / scale;

  float bow = noise(point * vec2(1.1, 1.6)) * 0.7 + noise(point * vec2(2.3, 3.4) + 7.0) * 0.3 - 0.5;
  float brush = noise(fine * vec2(0.006, 1.1)) * 0.45 + noise(fine * vec2(0.02, 2.3) + 40.0) * 0.35
    + noise(fine * vec2(0.05, 0.35) + 90.0) * 0.2 - 0.5;

  float height = (uv.y - 0.5) * 1.05 + bow * 0.85 + (light.y - 0.5) * 0.7 + brush * 0.10;
  vec3 steel = surroundings(height);
  float sweep = uv.x - light.x + bow * 0.3 + brush * 0.08;
  steel += exp(-sweep * sweep * 22.0) * vec3(0.10, 0.11, 0.12);
  steel *= 0.985 + brush * 0.11;

  vec4 warm = texture(heat, uv);
  float hatch = noise(fine * vec2(1.4, 0.03)) - 0.5;
  steel *= oxide(warm.g * 172.0 + sweep * 10.0 * warm.g + brush * 7.0 * warm.g);

  float mark = markedAt(uv);
  float film = 122.0 + texture(recipe, uv).g * 54.0 - sweep * 16.0 + (light.y - 0.5) * 14.0 + hatch * 9.0;
  vec3 colored = oxide(film) * mix(0.52, 0.86, smoothstep(-0.2, 0.9, dot(steel, vec3(0.3333))));
  colored *= 0.93 + hatch * 0.16;
  float above = markedAt(uv + vec2(0.0, 1.2 * scale) / size);
  float below = markedAt(uv - vec2(0.0, 1.2 * scale) / size);
  steel = mix(steel, colored * 0.82, mark);
  steel += (below - above) * 0.16;

  float glow = warm.r;
  steel += vec3(1.0, 0.40, 0.10) * glow * glow * 0.85 + vec3(0.9, 0.85, 0.75) * smoothstep(0.55, 1.2, glow);
  float near = length((uv - spot) * vec2(size.x / size.y, 1.0));
  steel += spotPower * vec3(0.72, 0.88, 1.0) * 0.0011 / (near * near + 0.0005);

  color = vec4(steel, 1.0);
}`;

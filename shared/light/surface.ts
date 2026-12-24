import { oxideRamp, rampStep } from './temper.ts';

const rampSize = oxideRamp.length / 3;

export const surface = `
uniform vec3 ramp[${rampSize}];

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
`;

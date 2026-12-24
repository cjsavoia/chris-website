import { surface } from '../../shared/light/surface.ts';
import { butter } from './butter.ts';
import { dish } from './dish.ts';
import { metal } from './metal.ts';
import { scallops } from './scallops.ts';

export const panShader = `#version 300 es
precision highp float;
uniform vec2 size;
uniform vec2 middle;
uniform float reach;
uniform float clock;
uniform float scale;
out vec4 color;
${surface}${metal}${scallops}${butter}${dish}
float steam(vec2 point) {
  vec2 rise = point * vec2(2.1, 1.15) - vec2(0.0, clock * 0.42);
  vec2 bend = vec2(cloud(rise + 2.0), cloud(rise * 1.2 + 8.0)) - 0.5;
  float wisp = smoothstep(0.50, 0.80, cloud(rise * vec2(1.35, 0.8) + bend * 1.9));
  float over = smoothstep(1.25, 0.1, length(point - vec2(0.0, 0.35))) * smoothstep(-0.6, 0.35, point.y);
  return wisp * over * smoothstep(4.2, 6.5, clock);
}

void main() {
  vec2 point = (gl_FragCoord.xy - middle) / reach;
  float far = length(point);
  vec2 fine = gl_FragCoord.xy / scale;
  float formed = smoothstep(1.8, 3.4, clock);

  vec3 seen = sheet(point, far, fine);
  if (far < 1.0 && formed > 0.0) {
    float edge = smoothstep(1.0, 1.0 - 1.5 / reach, far);
    seen = mix(seen, dish(point, far, fine), formed * edge);
  }

  float turn = 6.28318 * smoothstep(0.1, 1.5, clock);
  float drawn = step(mod(1.5708 - atan(point.y, point.x) + 6.28318, 6.28318), turn);
  float line = smoothstep(0.012, 0.004, abs(far - 1.0));
  seen += line * drawn * vec3(0.25, 0.65, 1.3) * (1.0 - formed);
  vec2 spot = vec2(sin(turn), cos(turn)) - point;
  seen += vec3(0.5, 0.85, 1.4) * 0.0016 / (dot(spot, spot) + 0.0006) * step(0.1, clock) * step(clock, 1.5);

  seen = mix(seen, vec3(0.86, 0.91, 0.95), steam(point) * 0.34);
  float top = smoothstep(size.y * 0.80, size.y, gl_FragCoord.y);
  seen *= vec3(1.12) / (vec3(1.0) + seen * 0.28);
  color = vec4(pow(max(seen, 0.0), vec3(0.4545)), 1.0);
  color.rgb = mix(color.rgb, vec3(0.30, 0.37, 0.43), top * top * 0.55);
}`;

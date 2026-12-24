export const dish = `
vec4 thyme(vec2 point, vec2 from, float turn, float size) {
  vec2 along = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * (point - from) / size;
  along.y += 0.14 * sin(along.x * 2.6);
  float inside = step(0.0, along.x) * step(along.x, 2.4);
  float stem = smoothstep(0.022, 0.010, abs(along.y)) * inside;
  float cell = floor(along.x / 0.24);
  float side = along.y > 0.0 ? 1.0 : -1.0;
  float drift = hash(vec2(cell, side + from.x)) - 0.5;
  vec2 leaf = vec2(fract(along.x / 0.24) * 0.24 - 0.12 - drift * 0.05, abs(along.y) - 0.115);
  float lean = 0.7 + drift * 0.8;
  leaf = mat2(cos(lean), -sin(lean), sin(lean), cos(lean)) * leaf;
  float shape = length(leaf / vec2(0.060, 0.115));
  float blade = (1.0 - smoothstep(0.86, 1.0, shape)) * inside * step(0.0, cell);
  vec3 green = mix(vec3(0.075, 0.17, 0.035), vec3(0.26, 0.42, 0.11), 0.5 + drift * 0.8 - leaf.x * 5.0);
  vec3 color = mix(vec3(0.24, 0.17, 0.07), green * (1.0 - 0.35 * smoothstep(0.012, 0.0, abs(leaf.x))), blade);
  return vec4(color, max(stem, blade));
}

float shade(vec2 point) {
  float dark = 0.0;
  for (int step_ = 1; step_ <= 5; step_ += 1) {
    vec4 near = scallopAt(point + vec2(-0.40, 0.62) * float(step_) * 0.019);
    dark = max(dark, near.x * smoothstep(0.02, -0.02, near.w) * (1.0 - float(step_) * 0.12));
  }
  return dark;
}

vec3 dish(vec2 point, float far, vec2 fine) {
  vec4 scallop = scallopAt(point);
  vec3 under = butter(point, metal(point, far, fine), scallop);
  under *= 1.0 - 0.58 * shade(point);
  under *= 1.0 - 0.45 * scallop.x * smoothstep(0.05, 0.0, scallop.w);
  if (scallop.y < 1.03) {
    float tiny = 0.0035;
    float here = scallopHeight(point, scallop);
    float right = scallopHeight(point + vec2(tiny, 0.0), scallopAt(point + vec2(tiny, 0.0)));
    float above = scallopHeight(point + vec2(0.0, tiny), scallopAt(point + vec2(0.0, tiny)));
    vec3 normal = normalize(vec3(here - right, here - above, tiny * 1.35));
    vec3 sun = normalize(vec3(-0.48, 0.66, 0.72));
    float day = max(dot(normal, sun), 0.0);
    vec3 flesh = scallopColor(point, scallop);
    vec3 lit = flesh * (0.20 + 1.02 * day + 0.22 * max(normal.y, 0.0));
    lit += flesh * vec3(1.0, 0.45, 0.16) * 0.16 * smoothstep(0.6, 1.0, scallop.y);
    float wet = pow(max(dot(normal, normalize(sun + vec3(0.0, 0.0, 1.0))), 0.0), 58.0);
    float sheen = 0.35 + 0.65 * smoothstep(0.40, 0.65, noise(point * 24.0 + scallop.z));
    lit += vec3(1.0, 0.94, 0.82) * wet * 0.85 * sheen;
    lit += room(reflect(vec3(0.0, 0.0, -1.0), normal)) * 0.035;
    float grit = step(0.9925, hash(floor(point * 210.0) + scallop.z)) * step(scallop.y, 0.85);
    lit = mix(lit, vec3(0.035, 0.025, 0.02), grit * 0.8);
    under = mix(under, lit, scallop.x * smoothstep(1.02, 0.985, scallop.y));
  }
  float dressed = smoothstep(6.0, 6.6, clock);
  vec2 lift = vec2(-0.010, 0.016);
  vec4 first = thyme(point, vec2(-0.13, 0.17), -0.62, 0.215);
  vec4 second = thyme(point, vec2(-0.12, -0.52), 2.45, 0.19);
  float below = max(thyme(point + lift, vec2(-0.13, 0.17), -0.62, 0.215).a, thyme(point + lift, vec2(-0.12, -0.52), 2.45, 0.19).a);
  under *= 1.0 - 0.5 * below * dressed;
  under = mix(under, first.rgb * 1.25, first.a * dressed);
  return mix(under, second.rgb * 1.25, second.a * dressed);
}
`;

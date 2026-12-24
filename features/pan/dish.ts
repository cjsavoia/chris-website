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

float square(vec2 place, float half_, float corner) {
  vec2 past = abs(place) - half_ + corner;
  return length(max(past, 0.0)) + min(max(past.x, past.y), 0.0) - corner;
}

vec4 knob(vec2 point) {
  vec2 place = mat2(0.921, 0.390, -0.390, 0.921) * (point - vec2(0.13, 0.03));
  float soft = (noise(point * 14.0) - 0.5) * 0.014;
  float block = square(place, 0.092, 0.030) + soft;
  float puddle = square(place + vec2(-0.012, 0.018), 0.125, 0.09) + (cloud(point * 9.0) - 0.5) * 0.11;
  float round_ = smoothstep(0.0, -0.032, block);
  vec2 lean = place / 0.092 * (1.0 - round_);
  float day = 0.80 + 0.42 * dot(lean, normalize(vec2(-0.25, 0.97)));
  vec3 pat = vec3(1.12, 0.80, 0.30) * day + vec3(0.55) * smoothstep(0.045, 0.0, length(place - vec2(-0.035, 0.050)));
  float shine = smoothstep(0.016, 0.0, abs(puddle + 0.014)) * smoothstep(0.35, 0.75, noise(point * 17.0 + 4.0));
  vec3 melted = vec3(0.86, 0.50, 0.11) + vec3(0.8, 0.7, 0.5) * shine;
  float solid = smoothstep(0.004, -0.004, block);
  return vec4(mix(melted, pat, solid), max(solid, smoothstep(0.004, -0.008, puddle) * 0.50));
}

vec4 over(vec4 below, vec4 above) {
  return vec4(mix(below.rgb, above.rgb, above.a), max(below.a, above.a));
}

vec4 dressing(vec2 point) {
  vec4 beside = thyme(point, vec2(0.34, -0.64), 0.95, 0.165);
  vec4 on = thyme(point, vec2(-0.21, 0.36), -1.05, 0.215);
  return over(over(vec4(beside.rgb * 1.25, beside.a), vec4(on.rgb * 1.25, on.a)), knob(point));
}

float shade(vec2 point) {
  float dark = 0.0;
  float lift = 1.0 + 2.2 * sin(3.14159 * flipped()) + 3.0 * (1.0 - smoothstep(3.7, 4.2, clock));
  for (int step_ = 1; step_ <= 5; step_ += 1) {
    Steak near = steakAt(point + vec2(-0.40, 0.62) * float(step_) * 0.022 * lift);
    dark = max(dark, near.down * smoothstep(0.02, -0.02, near.near) * (1.0 - float(step_) * 0.12));
  }
  return dark;
}

vec3 lit(vec2 point, Steak cut) {
  float tiny = 0.0035;
  float here = steakHeight(cut);
  float right = steakHeight(steakAt(point + vec2(tiny, 0.0)));
  float above = steakHeight(steakAt(point + vec2(0.0, tiny)));
  vec3 normal = normalize(vec3(here - right, here - above, tiny * 1.25));
  vec3 sun = normalize(vec3(-0.48, 0.66, 0.72));
  vec3 color = steakColor(cut);
  vec3 seen = color * (0.24 + 1.12 * max(dot(normal, sun), 0.0) + 0.22 * max(normal.y, 0.0));
  float facing = max(dot(normal, normalize(sun + vec3(0.0, 0.0, 1.0))), 0.0);
  float wet = smoothstep(0.32, 0.62, noise(cut.place * 15.0 + 9.0));
  seen += vec3(1.0, 0.93, 0.82) * (pow(facing, 70.0) * 0.95 * wet + pow(facing, 14.0) * 0.07);
  seen += room(reflect(vec3(0.0, 0.0, -1.0), normal)) * 0.045 * (0.4 + wet);
  float pepper = step(0.990, hash(floor(cut.place * 120.0))) * step(0.5, flipped()) * step(0.0, cut.bone);
  return mix(seen, vec3(0.022, 0.017, 0.014), pepper * 0.75);
}

vec3 dish(vec2 point, float far, vec2 fine) {
  Steak cut = steakAt(point);
  vec3 under = butter(point, metal(point, far, fine), cut.near, cut.down);
  under *= 1.0 - 0.60 * shade(point);
  under *= 1.0 - 0.45 * cut.down * smoothstep(0.05, 0.0, cut.near);
  if (cut.near < 0.01 && cut.down > 0.0) {
    under = mix(under, lit(point, cut), cut.down * smoothstep(0.004, -0.004, cut.near));
  }
  float dressed = smoothstep(8.0, 8.6, clock);
  under *= 1.0 - 0.5 * smoothstep(0.4, 1.0, dressing(point + vec2(-0.010, 0.016)).a) * dressed;
  vec4 top = dressing(point);
  return mix(under, top.rgb, top.a * dressed);
}
`;

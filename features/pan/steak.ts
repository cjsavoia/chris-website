export const steak = `
const float outline[16] = float[16](
  0.46, 0.49, 0.54, 0.575, 0.575, 0.555, 0.505, 0.425,
  0.390, 0.415, 0.475, 0.545, 0.605, 0.640, 0.560, 0.475
);
const vec2 ribMiddle = vec2(0.77, 0.10);
const float ribBend = 1.165;

struct Steak { vec2 place; float meat; float bone; float near; float down; };

float flipped() {
  return smoothstep(7.0, 7.7, clock);
}

float edgeAt(float turn) {
  float place = mod(turn / 6.28318 + 1.0, 1.0) * 16.0;
  int index = int(place);
  float part = fract(place);
  float before = outline[(index + 15) % 16];
  float from = outline[index % 16];
  float to = outline[(index + 1) % 16];
  float after = outline[(index + 2) % 16];
  return from + 0.5 * part * (to - before
    + part * (2.0 * before - 5.0 * from + 4.0 * to - after + part * (3.0 * (from - to) + after - before)));
}

vec2 onSteak(vec2 point) {
  float turning = cos(3.14159 * flipped());
  float lift = sin(3.14159 * flipped());
  float size = mix(1.45, 1.0, smoothstep(3.7, 4.2, clock)) + 0.22 * lift;
  vec2 place = (point - vec2(0.035, 0.0)) / size;
  place = mat2(0.940, 0.342, -0.342, 0.940) * place;
  place.x /= max(abs(turning), 0.04) * (turning < 0.0 ? 1.0 : -1.0);
  return place * 0.95;
}

Steak steakAt(vec2 point) {
  Steak found;
  found.place = onSteak(point);
  float turn = atan(found.place.y, found.place.x);
  float ragged = (noise(found.place * 9.0) - 0.5) * 0.022 + (noise(found.place * 24.0) - 0.5) * 0.008;
  found.meat = (length(found.place) - edgeAt(turn) - ragged) * 0.94;
  vec2 rib = found.place - ribMiddle;
  float end = abs(found.place.y - 0.16);
  float width = 0.054 + 0.020 * smoothstep(0.30, 0.56, end) + (noise(found.place * 11.0) - 0.5) * 0.010;
  float along = clamp(atan(rib.y, -rib.x), -0.33, 0.50);
  found.bone = length(rib - ribBend * vec2(-cos(along), sin(along))) - width;
  found.near = min(found.meat, found.bone);
  found.down = smoothstep(3.7, 4.1, clock);
  return found;
}

float seamAt(vec2 place) {
  float curve = length((place - vec2(-0.16, -0.06)) * vec2(1.0, 0.80)) - 0.41 - (cloud(place * 4.0) - 0.5) * 0.17;
  float reaches = smoothstep(-0.62, -0.30, place.y + place.x * 0.35);
  float width = 0.004 + 0.022 * smoothstep(0.25, 0.75, noise(place * 5.5 + 3.0));
  return smoothstep(width + 0.006, width - 0.003, abs(curve)) * reaches;
}

float veins(vec2 place) {
  vec2 bent = place + (vec2(cloud(place * 6.0), cloud(place * 6.0 + 8.0)) - 0.5) * 0.20;
  float thick = smoothstep(0.050, 0.008, abs(noise(bent * vec2(11.0, 8.0) + 3.0) - 0.5));
  float thin = smoothstep(0.060, 0.010, abs(noise(bent * vec2(24.0, 19.0) + 11.0) - 0.5));
  float gaps = smoothstep(0.38, 0.62, noise(place * 9.0 + 21.0));
  float flecks = smoothstep(0.76, 0.86, noise(bent * vec2(40.0, 30.0) + 2.0)) * 0.8;
  return max(max(thick * gaps, flecks), thin * smoothstep(0.45, 0.70, noise(place * 13.0 + 5.0)) * 0.8);
}

float fatAt(Steak cut) {
  float turn = atan(cut.place.y, cut.place.x);
  float side = smoothstep(-1.15, -0.55, turn) * (1.0 - smoothstep(1.55, 2.0, turn));
  float width = 0.020 + 0.072 * side + (noise(cut.place * 7.0 + 2.0) - 0.5) * 0.030;
  float cap = smoothstep(-width - 0.008, -width + 0.008, cut.meat);
  return max(cap, seamAt(cut.place));
}

float steakHeight(Steak cut) {
  float seared = step(0.5, flipped());
  vec2 place = cut.place + seared * 4.0;
  float inside = clamp(-cut.meat / 0.085, 0.0, 1.0);
  float body = sqrt(max(1.0 - pow(1.0 - inside, 2.4), 0.0)) * 0.085;
  float lumps = (cloud(place * 4.5) - 0.5) * 0.050;
  float crust = (cloud(place * 17.0) - 0.5) * 0.030 + (noise(place * 62.0) - 0.5) * 0.008;
  float fat = fatAt(cut);
  float grain = (noise(place * vec2(46.0, 15.0)) - 0.5) * 0.005;
  float meat = body + inside * (lumps + mix(grain, crust, seared) + fat * (0.012 + 0.014 * noise(place * 26.0) * seared));
  float round_ = clamp(-cut.bone / 0.055, 0.0, 1.0);
  float bone = sqrt(max(1.0 - pow(1.0 - round_, 2.0), 0.0)) * 0.074 + (noise(place * 20.0) - 0.5) * 0.005;
  return cut.bone < 0.0 ? max(bone, meat * step(0.0, -cut.meat) * 0.7) : meat;
}

vec3 rawColor(Steak cut) {
  vec3 meat = mix(vec3(0.40, 0.022, 0.026), vec3(0.62, 0.066, 0.055), cloud(cut.place * 7.0));
  meat *= 0.88 + 0.24 * noise(cut.place * vec2(60.0, 18.0));
  vec3 fat = mix(vec3(0.88, 0.70, 0.56), vec3(0.96, 0.86, 0.75), noise(cut.place * 15.0));
  return mix(meat, fat, max(fatAt(cut), veins(cut.place) * 0.88));
}

vec3 searedColor(Steak cut) {
  vec2 place = cut.place + 4.0;
  float dark = 0.055 + cloud(place * 6.5) * 0.66 + cloud(place * 19.0) * 0.50;
  dark += 0.22 * smoothstep(-0.13, -0.02, cut.meat);
  vec3 crust = mix(vec3(0.52, 0.175, 0.045), vec3(0.235, 0.062, 0.022), smoothstep(0.32, 0.56, dark));
  crust = mix(crust, vec3(0.050, 0.017, 0.010), smoothstep(0.56, 0.80, dark));
  crust = mix(crust, vec3(0.60, 0.30, 0.10), veins(cut.place) * 0.36);
  float char_ = smoothstep(0.30, 0.66, cloud(place * 11.0) + 0.16 * smoothstep(-0.03, 0.0, cut.meat));
  vec3 fat = mix(vec3(0.90, 0.56, 0.21), vec3(0.36, 0.125, 0.030), char_);
  float seam = seamAt(cut.place) * smoothstep(-0.04, -0.09, cut.meat);
  return mix(crust, fat, fatAt(cut) * mix(0.95, 0.62, seam));
}

vec3 boneColor(Steak cut) {
  float cooked = step(0.5, flipped());
  float stain = cloud(cut.place * 10.0);
  vec3 raw = mix(vec3(0.90, 0.80, 0.68), vec3(0.72, 0.42, 0.33), smoothstep(0.45, 0.75, stain));
  vec3 done = mix(vec3(0.80, 0.58, 0.33), vec3(0.24, 0.10, 0.04), smoothstep(0.36, 0.66, stain));
  return mix(raw, done, cooked) * mix(0.62, 1.0, smoothstep(0.0, -0.022, cut.bone));
}

vec3 steakColor(Steak cut) {
  vec3 meat = flipped() < 0.5 ? rawColor(cut) : searedColor(cut);
  meat *= mix(0.45, 1.0, smoothstep(0.0, 0.035, cut.bone));
  return mix(meat, boneColor(cut), smoothstep(0.004, -0.004, cut.bone));
}
`;

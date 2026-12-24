export const butter = `
vec3 bubbles(vec2 point, float size, float speed) {
  vec2 place = point / size;
  vec2 cell = floor(place);
  vec3 best = vec3(0.0);
  for (int x = -1; x <= 1; x += 1) {
    for (int y = -1; y <= 1; y += 1) {
      vec2 near = cell + vec2(x, y);
      float seed = hash(near);
      float life = fract(clock * speed * (0.5 + seed) + seed * 9.0);
      vec2 middle = near + 0.5 + (vec2(hash(near + 7.1), hash(near + 3.3)) - 0.5) * 0.7;
      float reach = (0.24 + 0.34 * seed) * smoothstep(0.0, 0.5, life) * step(life, 0.93);
      vec2 from = place - middle;
      float part = length(from) / max(reach, 0.001);
      if (part < 1.0) {
        best = vec3(from / max(reach, 0.001), 1.0);
      }
    }
  }
  return best;
}

vec3 butter(vec2 point, vec3 under, float beyond, float down) {
  float melt = smoothstep(2.4, 4.4, clock);
  float shore = 0.76 * melt + (cloud(point * 3.2 + 4.0) - 0.5) * 0.36 - length(point);
  float pool = smoothstep(0.0, 0.035, shore) * step(0.01, melt);
  vec2 ripple = vec2(cloud(point * 9.0 + clock * 0.25), cloud(point * 9.0 + 5.0 - clock * 0.22)) - 0.5;
  vec3 normal = normalize(vec3(ripple * 0.55 - normalize(point + 0.0001) * smoothstep(0.05, 0.0, shore) * 0.8, 1.0));
  float bright = dot(under, vec3(0.30, 0.55, 0.15));
  vec3 fat = mix(under, vec3(bright), 0.8) * vec3(1.45, 0.86, 0.20) + vec3(0.10, 0.050, 0.004);
  fat += room(reflect(vec3(0.0, 0.0, -1.0), normal)) * 0.10;
  float beside = smoothstep(0.085, 0.0, beyond) * step(0.0, beyond);
  float sizzle = max(beside * down, smoothstep(0.10, 0.02, shore) * 0.75);
  sizzle = max(sizzle, smoothstep(0.55, 0.75, noise(point * 7.0 + 2.0)) * 0.6);
  for (int layer = 0; layer < 3; layer += 1) {
    float width = 0.050 / (1.0 + float(layer) * 0.85);
    vec3 bubble = bubbles(point + float(layer) * 0.37, width, 0.55 + float(layer) * 0.3);
    float keep = bubble.z * step(0.62 - sizzle * 0.62, noise(point * 16.0 + float(layer) * 4.0));
    vec3 dome = normalize(vec3(bubble.xy, sqrt(max(1.0 - dot(bubble.xy, bubble.xy), 0.0)) + 0.15));
    float skin = pow(length(bubble.xy), 3.0);
    vec3 foam = fat * 0.85 + vec3(0.72, 0.47, 0.17) * skin * 0.75
      + vec3(1.0, 0.95, 0.82) * pow(max(dot(dome, normalize(vec3(-0.45, 0.65, 0.75))), 0.0), 26.0) * 1.1;
    fat = mix(fat, foam, keep * sizzle);
  }
  return mix(under, fat, pool);
}
`;

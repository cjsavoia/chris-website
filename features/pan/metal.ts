export const metal = `
float cloud(vec2 point) {
  return noise(point) * 0.5 + noise(point * 2.1 + 3.7) * 0.28 + noise(point * 4.3 + 9.1) * 0.15
    + noise(point * 8.9 + 1.3) * 0.07;
}

vec3 room(vec3 way) {
  float window = smoothstep(0.16, 0.30, way.y) * (1.0 - smoothstep(0.62, 0.80, way.y))
    * smoothstep(-0.72, -0.56, way.x) * (1.0 - smoothstep(-0.02, 0.14, way.x));
  float bar = smoothstep(0.0, 0.018, abs(way.x + 0.30));
  float glow = smoothstep(-0.9, 0.9, way.y - way.x * 0.5);
  return mix(vec3(0.035, 0.05, 0.07), vec3(0.34, 0.41, 0.48), glow) + window * bar * vec3(2.5, 2.6, 2.7);
}

const float floorEdge = 0.80;

float burnerHeat() {
  return smoothstep(1.2, 5.5, clock);
}

vec3 brushed(vec2 fine, vec2 point) {
  float bow = noise(point * vec2(1.1, 1.6)) * 0.7 + noise(point * vec2(2.3, 3.4) + 7.0) * 0.3 - 0.5;
  float brush = noise(fine * vec2(0.006, 1.1)) * 0.45 + noise(fine * vec2(0.02, 2.3) + 40.0) * 0.35
    + noise(fine * vec2(0.05, 0.35) + 90.0) * 0.2 - 0.5;
  vec3 steel = mix(vec3(0.12, 0.165, 0.21), vec3(0.34, 0.43, 0.51), clamp(0.5 + bow + brush * 0.25, 0.0, 1.0));
  return steel * (1.0 + brush * 0.28);
}

vec3 flames(vec2 point, float far) {
  float lit = smoothstep(1.3, 2.2, clock);
  float around = atan(point.y, point.x) / 6.28318 * 44.0;
  float jet = floor(around);
  float across = fract(around) - 0.5;
  float flicker = noise(vec2(jet * 3.1, clock * 5.5)) * 0.6 + noise(vec2(jet * 1.7, clock * 13.0)) * 0.4;
  float length = lit * (0.075 + 0.065 * flicker);
  float along = (far - 0.985) / max(length, 0.001);
  across += (noise(vec2(jet, clock * 7.0 + along * 1.6)) - 0.5) * 0.28 * along;
  float width = 0.40 * sqrt(max(1.0 - along, 0.0)) * smoothstep(-0.5, 0.25, along);
  float body = smoothstep(width, width * 0.25, abs(across)) * step(along, 1.0) * step(0.985, far);
  float core = smoothstep(width * 0.62, 0.0, abs(across)) * smoothstep(0.55, 0.05, along) * step(0.985, far);
  float halo = exp(-max(far - 0.985, 0.0) * 13.0) * step(0.985, far) * lit;
  return body * mix(vec3(0.05, 0.34, 1.5), vec3(0.10, 0.10, 0.75), clamp(along, 0.0, 1.0)) * (1.15 - along * 0.6)
    + core * vec3(0.35, 1.0, 1.7) + halo * vec3(0.012, 0.09, 0.34);
}

const vec2 handleWay = vec2(0.555, -0.832);

vec3 handle(vec2 point, vec3 under) {
  float along = dot(point, handleWay);
  float across = dot(point, vec2(-handleWay.y, handleWay.x));
  float half_ = mix(0.105, 0.072, smoothstep(1.0, 1.35, along)) + 0.022 * smoothstep(1.5, 2.6, along);
  float shadow = smoothstep(half_ + 0.10, half_, abs(across + 0.045)) * smoothstep(0.98, 1.04, along);
  under *= 1.0 - 0.55 * shadow;
  float side = across / half_;
  if (abs(side) > 1.0 || along < 0.985) {
    return under;
  }
  float groove = smoothstep(0.30, 0.0, abs(side)) * smoothstep(1.32, 1.42, along);
  float slope = sign(side) * pow(abs(side), 2.6) * 0.95 - groove * side * 3.0;
  vec3 normal = normalize(vec3(vec2(-handleWay.y, handleWay.x) * slope + handleWay * -0.18 * smoothstep(1.3, 1.0, along), 0.75));
  float brush = noise(vec2(along * 3.0, across * 420.0)) - 0.5;
  vec3 steel = room(reflect(vec3(0.0, 0.0, -1.0), normal)) * (0.95 + brush * 0.22) + 0.03;
  steel *= oxide(46.0 * burnerHeat() * exp(-(along - 0.98) * 5.0));
  return mix(steel, under, smoothstep(0.965, 1.0, abs(side)));
}

vec3 sheet(vec2 point, float far, vec2 fine) {
  vec3 steel = brushed(fine, gl_FragCoord.xy / size.x);
  float away = max(far - 1.0, 0.0);
  float film = 176.0 * burnerHeat() * exp(-away * away * 7.5 - away * 0.9);
  film += (cloud(point * 4.0) - 0.5) * 9.0 * burnerHeat();
  steel *= oxide(film) * mix(1.0, 1.25, burnerHeat());
  steel *= 1.0 - 0.62 * exp(-away * 16.0) * smoothstep(1.6, 3.2, clock);
  steel += flames(point, far);
  return mix(steel, handle(point, steel), smoothstep(1.8, 3.0, clock));
}

vec3 metal(vec2 point, float far, vec2 fine) {
  vec2 out_ = point / max(far, 0.001);
  float turn = atan(point.y, point.x);
  float ring = noise(vec2(far * reach / scale * 0.9, turn * 1.2)) - 0.5;
  if (far < floorEdge) {
    float fan = pow(abs(cos(turn - 2.25)), 7.0) + 0.55 * pow(abs(cos(turn - 0.65)), 12.0);
    vec3 steel = mix(vec3(0.10, 0.125, 0.15), vec3(0.60, 0.66, 0.71), fan * 0.72 + 0.14 + ring * 0.13);
    float hot = exp(-pow((far - 0.62) / 0.25, 2.0));
    float film = (30.0 * hot + 11.0 * hot * cloud(point * 2.6)) * burnerHeat();
    steel *= oxide(film);
    return steel * mix(1.0, 0.55, smoothstep(floorEdge - 0.10, floorEdge, far));
  }
  float up = (far - floorEdge) / (1.0 - floorEdge);
  float lip = smoothstep(0.72, 0.80, up);
  float roll = clamp((up - 0.76) / 0.24, 0.0, 1.0);
  float tilt = mix(-0.95 + 0.25 * up, mix(-0.75, 0.95, roll), lip);
  vec3 normal = normalize(vec3(out_ * tilt + ring * 0.02, 0.62));
  vec3 way = reflect(vec3(0.0, 0.0, -1.0), normal);
  vec3 steel = room(way) * vec3(0.92, 0.95, 0.98);
  float wallFilm = 38.0 * burnerHeat() * (1.0 - up);
  return steel * oxide(wallFilm) + vec3(0.02, 0.10, 0.30) * roll * lip * smoothstep(1.6, 2.6, clock);
}
`;

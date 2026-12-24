export const scallops = `
const vec3 scallops[6] = vec3[6](
  vec3(-0.33, 0.30, 0.212), vec3(0.15, 0.43, 0.196), vec3(0.45, 0.03, 0.214),
  vec3(0.17, -0.40, 0.208), vec3(-0.34, -0.20, 0.222), vec3(0.04, 0.02, 0.180)
);

float landed(int index) {
  return smoothstep(0.0, 0.38, clock - 3.6 - float(index) * 0.32);
}

vec4 scallopAt(vec2 point) {
  vec4 found = vec4(0.0, 9.0, 0.0, -1.0);
  for (int index = 0; index < 6; index += 1) {
    vec3 scallop = scallops[index];
    float down = landed(index);
    vec2 from = point - scallop.xy;
    float turn = atan(from.y, from.x);
    float seed = float(index) * 7.3;
    float wobble = 1.0 + 0.055 * sin(turn * 2.0 + seed) + 0.03 * sin(turn * 3.0 - seed * 1.7)
      + 0.014 * sin(turn * 7.0 + seed * 2.3);
    float reach = scallop.z * wobble * mix(1.5, 1.0, down);
    float part = length(from) / reach;
    if (down > 0.0 && part < found.y) {
      found = vec4(down, part, seed, reach * (part - 1.0));
    }
  }
  return found;
}

float scallopHeight(vec2 point, vec4 scallop) {
  float edge = clamp(scallop.y, 0.0, 1.0);
  float dome = pow(max(1.0 - pow(edge, 4.5), 0.0), 0.5) * 0.085;
  vec2 grain = point * 34.0 + scallop.z;
  vec2 fiber = mat2(0.8, 0.6, -0.6, 0.8) * grain;
  float crust = (cloud(grain * 0.7) - 0.5) * 0.017 + (noise(fiber * vec2(1.1, 3.6)) - 0.5) * 0.0042;
  float crack = smoothstep(0.30, 0.62, cloud(fiber * vec2(0.55, 1.5) + 5.0)) * 0.012;
  return dome + (crust - crack) * smoothstep(1.0, 0.72, edge) * mix(0.25, 1.0, smoothstep(4.5, 8.5, clock));
}

vec3 scallopColor(vec2 point, vec4 scallop) {
  float edge = scallop.y;
  vec2 grain = point * 22.0 + scallop.z;
  float sear = smoothstep(4.0, 8.5, clock) * (0.26 + cloud(grain * 0.62) * 0.80 + 0.30 * smoothstep(0.30, 0.80, edge));
  sear *= 1.0 - smoothstep(0.78, 0.96, edge + (noise(grain * 0.8) - 0.5) * 0.16);
  vec3 flesh = mix(vec3(0.86, 0.70, 0.47), vec3(0.93, 0.80, 0.60), noise(grain * 1.7));
  vec3 golden = mix(flesh, vec3(0.80, 0.39, 0.085), smoothstep(0.12, 0.52, sear));
  vec3 brown = mix(golden, vec3(0.36, 0.115, 0.022), smoothstep(0.56, 0.90, sear));
  return mix(brown, vec3(0.13, 0.036, 0.010), smoothstep(0.92, 1.16, sear) * 0.75);
}
`;

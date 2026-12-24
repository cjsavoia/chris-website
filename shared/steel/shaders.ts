const beam = `
uniform sampler2D letters;
uniform vec4 words[2];
uniform float progress;

float reach(int index) {
  float along = clamp(progress * 2.0 - float(index), 0.0, 1.0);
  return mix(words[index].x, words[index].z, along);
}

float inWord(int index, vec2 uv, float room) {
  vec4 word = words[index] + vec4(-room, -room, room, room);
  return step(word.x, uv.x) * step(uv.x, word.z) * step(word.y, uv.y) * step(uv.y, word.w);
}

float marked(vec2 uv, float room) {
  float first = inWord(0, uv, room) * smoothstep(0.0, -0.004 - room, uv.x - reach(0) - room);
  float second = inWord(1, uv, room) * smoothstep(0.0, -0.004 - room, uv.x - reach(1) - room);
  return max(first, second);
}
`;

export const heatShader = `#version 300 es
precision highp float;
uniform sampler2D before;
uniform vec2 size;
uniform vec2 from;
uniform vec2 to;
uniform float power;
out vec4 after;
${beam}

float distanceToStroke(vec2 point) {
  vec2 stroke = to - from;
  float along = clamp(dot(point - from, stroke) / max(dot(stroke, stroke), 1e-6), 0.0, 1.0);
  return length(point - from - stroke * along);
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  vec2 pixel = 1.0 / size;
  vec4 here = texture(before, uv);
  float around = texture(before, uv + vec2(pixel.x, 0.0)).r + texture(before, uv - vec2(pixel.x, 0.0)).r
    + texture(before, uv + vec2(0.0, pixel.y)).r + texture(before, uv - vec2(0.0, pixel.y)).r;
  float heat = mix(here.r, around * 0.25, 0.5) * 0.972;

  float away = distanceToStroke(gl_FragCoord.xy) / size.y;
  heat = max(heat, power * exp(-away * away * 34000.0) * 1.25);

  int word = progress < 0.5 ? 0 : 1;
  float front = smoothstep(0.012, 0.0, abs(uv.x - reach(word))) * inWord(word, uv, 0.0);
  float writing = step(0.001, progress) * step(progress, 0.999);
  heat += front * texture(letters, uv).a * writing * 0.5;

  heat = min(heat, 1.4);
  float tint = max(here.g * 0.9982, min(heat, 1.0));
  float line = max(here.b * 0.9988, power * smoothstep(0.0024, 0.0008, away));
  after = vec4(heat, tint, line, 1.0);
}`;

export const steelShader = `#version 300 es
precision highp float;
uniform sampler2D heat;
uniform vec2 size;
uniform vec2 light;
uniform float dim;
uniform float seconds;
out vec4 color;
${beam}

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

vec3 surroundings(float height) {
  vec3 ground = mix(vec3(0.36, 0.44, 0.51), vec3(0.56, 0.64, 0.70), smoothstep(-0.9, -0.15, height));
  vec3 sky = mix(vec3(0.90, 0.94, 0.97), vec3(0.56, 0.72, 0.84), smoothstep(0.05, 0.75, height));
  return mix(ground, sky, smoothstep(-0.26, 0.16, height));
}

vec3 temper(float amount) {
  vec3 shade = mix(vec3(1.0), vec3(1.0, 0.90, 0.68), smoothstep(0.06, 0.20, amount));
  shade = mix(shade, vec3(0.90, 0.60, 0.50), smoothstep(0.20, 0.32, amount));
  shade = mix(shade, vec3(0.58, 0.32, 0.72), smoothstep(0.30, 0.42, amount));
  shade = mix(shade, vec3(0.20, 0.42, 0.92), smoothstep(0.42, 0.58, amount));
  return mix(shade, vec3(0.45, 0.80, 1.0), smoothstep(0.75, 1.0, amount));
}

float softLetters(vec2 uv, float radius) {
  float level = log2(max(radius * size.y, 1.0));
  vec2 step = vec2(radius * size.y / size.x, radius) * 0.6;
  return (textureLod(letters, uv, level).a * 2.0
    + textureLod(letters, uv + step, level).a + textureLod(letters, uv - step, level).a
    + textureLod(letters, uv + step * vec2(1.0, -1.0), level).a
    + textureLod(letters, uv - step * vec2(1.0, -1.0), level).a) / 6.0;
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  vec2 point = gl_FragCoord.xy / size.y;

  float row = point.y * 1.9 + 0.22;
  float ring = floor(row);
  float seam = abs(fract(row + 0.5) - 0.5) / 1.9;

  float dent = noise(point * vec2(0.9, 2.2) + ring * 7.3) * 0.7
    + noise(point * vec2(2.6, 4.2) + ring * 3.1) * 0.3 - 0.5;
  float grain = noise(gl_FragCoord.xy * vec2(0.004, 0.8)) * 0.6
    + noise(gl_FragCoord.xy * vec2(0.012, 1.7) + 40.0) * 0.4 - 0.5;

  float height = (fract(row) - 0.5) * 0.75 + dent * 0.95 + (light.y - 0.5) * 0.7 + grain * 0.16;
  vec3 steel = surroundings(height);
  float sweep = uv.x - light.x + dent * 0.25 + grain * 0.10;
  steel += exp(-sweep * sweep * 26.0) * vec3(0.13, 0.14, 0.15);
  steel *= 0.96 + grain * 0.16;

  steel *= mix(0.45, 1.0, smoothstep(0.0, 0.0016, seam));
  steel += 0.18 * smoothstep(0.0012, 0.0, abs(seam - 0.0030));
  steel *= mix(vec3(1.0), vec3(0.80, 0.90, 1.0), smoothstep(0.020, 0.002, seam));

  vec4 warm = texture(heat, uv);
  float letter = texture(letters, uv).a * marked(uv, 0.0);
  float written = marked(uv, 0.02);
  steel *= temper(softLetters(uv, (words[0].w - words[0].y) * 0.042) * 1.05 * written * (1.0 - letter));
  steel *= temper(warm.g * 0.95);

  vec2 pixel = 1.5 / size;
  float slope = softLetters(uv + vec2(0.0, pixel.y * 1.5), 0.002) - softLetters(uv - vec2(0.0, pixel.y * 1.5), 0.002);
  vec3 groove = vec3(0.022, 0.050, 0.078) + surroundings(height + 0.2) * 0.035;
  groove += exp(-sweep * sweep * 10.0) * vec3(0.03, 0.10, 0.17);
  steel = mix(steel, groove, letter);
  steel += written * slope * vec3(0.28, 0.32, 0.36);
  steel = mix(steel, vec3(0.04, 0.07, 0.10), warm.b * 0.85 * (1.0 - letter));

  steel *= dim;
  float glow = warm.r;
  steel += vec3(1.0, 0.36, 0.08) * glow * glow * 0.9 + vec3(0.9, 0.85, 0.75) * smoothstep(0.55, 1.2, glow);

  int word = progress < 0.5 ? 0 : 1;
  float hop = abs(fract(seconds * 9.0) * 2.0 - 1.0);
  vec2 spot = vec2(reach(word), mix(words[word].y, words[word].w, 0.12 + 0.72 * hop));
  float near = length((uv - spot) * vec2(size.x / size.y, 1.0));
  float writing = step(0.001, progress) * step(progress, 0.999);
  steel += writing * (vec3(0.75, 0.90, 1.0) * 0.0016 / (near * near + 0.0006)) * 0.45;

  color = vec4(steel, 1.0);
}`;

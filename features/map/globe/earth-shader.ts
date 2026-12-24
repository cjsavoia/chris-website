export const everyPixel = `
out vec2 v_screen;
void main() {
  v_screen = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0;
  gl_Position = vec4(v_screen, 0.0, 1.0);
}`;

export const earth = `
#define PI 3.14159265
uniform mat4 u_unproject;
uniform vec3 u_sun;
uniform vec3 u_night;
uniform vec3 u_steel;
uniform vec3 u_beam;
uniform vec3 u_lamp;
uniform float u_opacity;
uniform sampler2D u_land;
uniform sampler2D u_lights;
in vec2 v_screen;
out vec4 color;

vec3 unproject(float depth) {
  vec4 point = u_unproject * vec4(v_screen, depth, 1.0);
  return point.xyz / point.w;
}

float picture(sampler2D source, vec2 at, vec2 right, vec2 down) {
  return textureGrad(source, at, right, down).r;
}

vec3 air(vec3 nearest, float missedBy) {
  float sunlit = smoothstep(-0.45, 0.5, dot(normalize(nearest), u_sun));
  float thin = exp(-missedBy * 26.0) * 0.6 + exp(-missedBy * 110.0) * 0.6;
  return u_beam * thin * (0.1 + 0.9 * sunlit);
}

vec3 ground(vec3 normal, vec3 toEye) {
  vec2 at = vec2(atan(normal.x, normal.z) / (2.0 * PI) + 0.5, 0.5 - asin(normal.y) / PI);
  vec2 right = dFdx(at);
  vec2 down = dFdy(at);
  right.x -= round(right.x);
  down.x -= round(down.x);
  float land = picture(u_land, at, right, down);
  float lights = picture(u_lights, at, right, down);
  float isLand = smoothstep(0.03, 0.16, land);

  float height = dot(normal, u_sun);
  float day = smoothstep(-0.08, 0.35, height);
  float dusk = exp(-pow((height + 0.01) / 0.07, 2.0));
  float glint = max(dot(normal, normalize(u_sun + toEye)), 0.0);
  float edge = pow(1.0 - max(dot(normal, toEye), 0.0), 3.0);

  vec3 metal = u_steel * (land * land * 0.95 + land * 0.6 + 0.1) + u_steel * pow(glint, 18.0) * 0.3;
  vec3 sea = mix(u_night, u_beam, 0.13) + u_beam * pow(glint, 40.0) * 0.45 + pow(glint, 500.0);
  vec3 lit = mix(sea, metal, isLand);
  vec3 dark = u_night * 0.7 + u_beam * isLand * (0.045 + land * 0.09);
  dark += u_lamp * lights * (0.9 + lights * 1.6);

  vec3 seen = mix(dark, lit, day);
  seen += u_lamp * dusk * (0.05 + 0.16 * isLand);
  return seen + u_beam * edge * (0.12 + 0.6 * smoothstep(-0.3, 0.5, height));
}

void main() {
  vec3 eye = unproject(-1.0);
  vec3 ray = normalize(unproject(1.0) - eye);
  float along = dot(eye, ray);
  float inside = along * along - dot(eye, eye) + 1.0;
  vec3 nearest = eye - ray * along;
  float missedBy = length(nearest) - 1.0;
  float hit = clamp(-missedBy / fwidth(missedBy) + 0.5, 0.0, 1.0);
  vec3 seen = air(nearest, max(missedBy, 0.0)) * (1.0 - hit);
  if (hit > 0.0) {
    vec3 surface = normalize(eye - ray * (along + sqrt(max(inside, 0.0))));
    seen += ground(surface, -ray) * hit;
  }
  color = vec4(seen, hit) * u_opacity;
}`;

export const ribbon = `
uniform mat4 u_project;
uniform vec2 u_screen;
uniform float u_width;
layout(location = 0) in vec3 a_from;
layout(location = 1) in vec3 a_to;
layout(location = 2) in vec2 a_covered;
layout(location = 3) in vec2 a_flight;
out vec3 v_at;
out float v_side;
out float v_covered;
flat out vec2 v_flight;

void main() {
  bool ahead = (gl_VertexID & 1) == 1;
  v_side = (gl_VertexID >> 1) == 1 ? 1.0 : -1.0;
  vec4 from = u_project * vec4(a_from, 1.0);
  vec4 to = u_project * vec4(a_to, 1.0);
  vec2 along = normalize((to.xy / to.w - from.xy / from.w) * u_screen + 0.00001);
  gl_Position = ahead ? to : from;
  gl_Position.xy += vec2(-along.y, along.x) * v_side * u_width / u_screen * gl_Position.w;
  gl_Position.z = 0.0;
  v_at = ahead ? a_to : a_from;
  v_covered = ahead ? a_covered.y : a_covered.x;
  v_flight = a_flight;
}`;

export const travellingLight = `
uniform vec3 u_eye;
uniform vec3 u_beam;
uniform float u_seconds;
uniform float u_reach;
uniform float u_opacity;
in vec3 v_at;
in float v_side;
in float v_covered;
flat in vec2 v_flight;
out vec4 color;

bool behindEarth() {
  vec3 ray = v_at - u_eye;
  float distanceToPoint = length(ray);
  ray /= distanceToPoint;
  float along = dot(u_eye, ray);
  float inside = along * along - dot(u_eye, u_eye) + 1.0;
  return inside > 0.0 && -along - sqrt(inside) < distanceToPoint - 0.003;
}

void main() {
  if (behindEarth()) {
    discard;
  }
  float reach = v_flight.x;
  float launched = u_reach - v_covered * reach;
  float head = fract(u_seconds * 0.16 / (reach + 0.35) + v_flight.y) * 2.6;
  float behind = (head - v_covered) * reach;
  float tail = behind > 0.0 ? exp(-behind * 9.0) : exp(behind * 160.0);
  float across = abs(v_side);
  float core = exp(-across * across * 22.0);
  float glow = exp(-across * across * 4.5);
  float first = exp(-abs(launched) * 14.0);
  float light = max(tail, first);
  vec3 seen = u_beam * core * 0.16 + u_beam * glow * light * 0.45 + core * light * 0.75;
  color = vec4(seen, 0.0) * smoothstep(0.0, 0.02, launched) * u_opacity;
}`;

uniform float uTime;
uniform float uPixelAngle;

varying vec2 vScreen;
varying vec3 vRay;

vec3 scatter(vec3 cell) {
  cell = fract(cell * vec3(0.1031, 0.103, 0.0973));
  cell += dot(cell, cell.yxz + 33.33);
  return fract((cell.xxy + cell.yxx) * cell.zyx);
}

vec3 starfield(vec3 ray, float density, float share) {
  vec3 scaled = ray * density;
  vec3 cell = floor(scaled);
  vec3 dice = scatter(cell + 37.0);
  vec3 place = normalize(cell + 0.25 + 0.5 * dice);
  float bright = fract(dice.x * 91.7);
  if (fract(dice.y * 47.3) > share) return vec3(0.0);
  float size = max(uPixelAngle * 0.95, mix(0.0004, 0.00095, pow(bright, 4.0)));
  float away = length(ray - place) / size;
  float twinkle = 0.75 + 0.25 * sin(uTime * (0.6 + 2.2 * dice.z) + dice.x * 60.0);
  vec3 tone = mix(vec3(0.68, 0.8, 1.0), vec3(1.0, 0.87, 0.7), step(0.78, dice.z));
  return tone * exp(-away * away) * mix(0.1, 1.9, pow(bright, 7.0)) * twinkle;
}

void main() {
  vec3 ray = normalize(vRay);
  vec3 color = firmament(ray);
  if (ray.y < -0.05) {
    gl_FragColor = vec4(color * 0.72, 1.0);
    return;
  }
  float dark = smoothstep(0.02, 0.22, ray.y);
  float night = clamp(1.0 - dot(uZenith, vec3(6.0)), 0.0, 1.0);
  color += (starfield(ray, 42.0, 0.34) + starfield(ray, 120.0, 0.24) * 0.5) * dark * night;
  color += auroraAt(ray);
  float toMoon = dot(ray, uMoonDirection);
  float disc = smoothstep(cos(0.0175), cos(0.0163), toMoon);
  color += uMoonColor * (disc * 1.5 + 0.35 * exp(-(1.0 - toMoon) * 900.0));

  vec4 terrain = landscapeAt(ray, 0.0);
  color = mix(color, paintLandscape(terrain / max(terrain.a, 1e-3), ray), terrain.a);
  color += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.004;
  gl_FragColor = vec4(max(color, 0.0), 1.0);
}

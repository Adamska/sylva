uniform float uTime;

varying vec2 vUv;

const float TURN = 6.28318531;
const int LAYERS = 32;
const mat2 LEAN = mat2(0.8253, 0.5647, -0.5647, 0.8253);
const mat2 TILT = mat2(0.3987, -0.9171, 0.9171, 0.3987);

float knot(vec2 cell) {
  vec3 p = fract(cell.xyx * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float weave(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(knot(cell), knot(cell + vec2(1.0, 0.0)), f.x), mix(knot(cell + vec2(0.0, 1.0)), knot(cell + vec2(1.0, 1.0)), f.x), f.y);
}

float curtain(vec2 p, float spread) {
  vec2 bend = vec2(weave(LEAN * p * 0.55 + vec2(uTime * 0.021 + 31.4, 47.3)), weave(TILT * p * 0.55 + vec2(58.2, 73.8 - uTime * 0.017))) - 0.5;
  p += bend * 2.6;
  float soft = 1.0 / (1.0 + spread * 7.5);
  float fold = abs(weave(TILT * p * 0.76 + vec2(uTime * 0.03 + 17.6, uTime * 0.012 + 91.7)) - 0.5);
  float second = abs(weave(LEAN * p * 0.72 + vec2(63.1 - uTime * 0.018, 21.4)) - 0.5);
  float broad = weave(LEAN * vec2(p.x * 7.0 + p.y * 4.0, p.y * 2.4 - p.x) + vec2(37.7, 12.9 - uTime * 0.16));
  float fine = weave(TILT * vec2(p.x * 19.0 - p.y * 9.0, p.y * 6.0) + vec2(uTime * 0.22, 83.3));
  float pleat = 0.12 + 1.2 * mix(0.5, broad, sqrt(soft)) * (0.6 + 0.7 * mix(0.5, fine, soft));
  return (exp(-fold * 21.0 * soft) + 0.55 * exp(-second * 26.0 * soft)) * pleat * mix(1.0, soft, 0.75);
}

void main() {
  float azimuth = vUv.x * TURN;
  float elevation = vUv.y * 1.5707963;
  vec3 ray = vec3(cos(azimuth) * cos(elevation), sin(elevation), sin(azimuth) * cos(elevation));
  vec3 glow = vec3(0.0);
  float presence = smoothstep(0.2, 0.75, weave(LEAN * vec2(cos(azimuth), sin(azimuth)) * 1.3 + vec2(uTime * 0.012 + 44.5, 25.5)));
  float slant = 0.95 / (ray.y + 0.13);
  for (int layer = 0; layer < LAYERS; layer++) {
    float rise = float(layer) / float(LAYERS - 1);
    float altitude = 1.0 + 0.95 * rise * rise + 0.12 * rise;
    float spread = slant * (0.12 + 1.9 * rise) / float(LAYERS - 1);
    float density = curtain(ray.xz * slant * altitude, spread) * exp(-rise * 2.6) * smoothstep(0.0, 0.07, rise + 0.03);
    vec3 tone = mix(vec3(0.05, 1.0, 0.42), vec3(0.06, 0.62, 0.85), smoothstep(0.1, 0.45, rise));
    tone = mix(tone, vec3(0.62, 0.16, 0.92), smoothstep(0.4, 0.95, rise));
    glow += tone * density;
  }
  float ceiling = smoothstep(0.015, 0.1, elevation) * (1.0 - 0.75 * smoothstep(0.5, 1.35, elevation));
  gl_FragColor = vec4(glow * ceiling * mix(0.12, 1.0, presence) * (8.6 / float(LAYERS)), 1.0);
}

uniform vec4 uPrints[PRINTS];
uniform vec4 uGifts[GIFTS];

varying vec2 vUv;

float sole(vec2 spot, vec4 print) {
  vec2 away = spot - print.xy;
  if (dot(away, away) > 0.05) return 0.0;
  float turn = print.z;
  vec2 local = vec2(cos(turn) * away.x + sin(turn) * away.y, -sin(turn) * away.x + cos(turn) * away.y);
  local.y *= print.w;
  float fore = length((local - vec2(0.034, 0.003)) * vec2(1.0, 1.75)) - 0.066;
  float heel = length((local + vec2(0.066, -0.002)) * vec2(1.0, 1.25)) - 0.036;
  float waist = length((local + vec2(0.018, 0.0)) * vec2(0.8, 1.0)) - 0.024;
  float joint = 0.03;
  float shape = fore;
  for (int part = 0; part < 2; part++) {
    float other = part == 0 ? waist : heel;
    float blend = clamp(0.5 + 0.5 * (other - shape) / joint, 0.0, 1.0);
    shape = mix(other, shape, blend) - joint * blend * (1.0 - blend);
  }
  float tread = 0.07 * smoothstep(0.3, 0.7, abs(fract(local.x * 48.0) - 0.5) * 2.0) * step(shape, -0.008);
  float rim = exp(-pow((shape - 0.014) / 0.012, 2.0)) * 0.34;
  return rim - smoothstep(0.014, -0.02, shape) * (0.95 - tread);
}

float relief(vec2 uv, out float packed) {
  vec2 spot = (uv - 0.5) * GROUND_SPAN;
  float reach = length(spot);
  vec2 wander = vec2(tileFbm(uv * 5.0 + 1.3, 5.0, 3), tileFbm(uv * 5.0 + 8.1, 5.0, 3)) - 0.5;
  vec2 gale = mat2(0.82, 0.57, -0.57, 0.82) * (uv + wander * 0.05);
  float ripples = 1.0 - abs(2.0 * tileFbm(gale * vec2(9.0, 34.0) + 3.7, 64.0, 3) - 1.0);
  float lumps = tileFbm(uv * 26.0 + 4.4, 26.0, 4);
  float height = 0.3 * ripples * smoothstep(1.2, 2.0, reach) + 0.42 * (lumps - 0.5) + 1.4 * (tileFbm(uv * 8.0 + 6.0, 8.0, 3) - 0.5);
  packed = 0.0;
  for (int gift = 0; gift < GIFTS; gift++) {
    float gap = length(spot - uGifts[gift].xy) / uGifts[gift].z;
    height += 0.8 * exp(-pow((gap - 0.98) / 0.2, 2.0)) * (0.5 + lumps);
  }
  for (int print = 0; print < PRINTS; print++) {
    float mark = sole(spot + (lumps - 0.5) * 0.012, uPrints[print]);
    height += mark * 2.1;
    packed = max(packed, clamp(-mark, 0.0, 1.0));
  }
  return height;
}

void main() {
  const float STEP = 1.0 / 1536.0;
  float packed;
  float ignored;
  float here = relief(vUv, packed);
  float east = relief(vUv + vec2(STEP, 0.0), ignored) - here;
  float north = relief(vUv + vec2(0.0, STEP), ignored) - here;
  vec2 slope = clamp(vec2(east, north) * 3.2, -1.0, 1.0);
  gl_FragColor = vec4(slope * 0.5 + 0.5, clamp(here * 0.2 + 0.5, 0.0, 1.0), 1.0 - packed);
}

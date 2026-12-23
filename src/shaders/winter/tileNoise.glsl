vec2 cellHash(vec2 cell, float period) {
  cell = mod(cell, period);
  vec3 p = fract(vec3(cell.xyx) * vec3(0.1031, 0.103, 0.0973));
  p += dot(p, p.yzx + 33.33);
  return fract((p.xx + p.yz) * p.zy);
}

float tileNoise(vec2 p, float period) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float low = mix(cellHash(cell, period).x, cellHash(cell + vec2(1.0, 0.0), period).x, f.x);
  float high = mix(cellHash(cell + vec2(0.0, 1.0), period).x, cellHash(cell + vec2(1.0, 1.0), period).x, f.x);
  return mix(low, high, f.y);
}

float tileFbm(vec2 p, float period, int octaves) {
  float sum = 0.0;
  float amplitude = 0.5;
  float total = 0.0;
  for (int octave = 0; octave < octaves; octave++) {
    sum += amplitude * tileNoise(p, period);
    total += amplitude;
    p *= 2.0;
    period *= 2.0;
    amplitude *= 0.5;
  }
  return sum / total;
}

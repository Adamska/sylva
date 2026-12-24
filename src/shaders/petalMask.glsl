float petalWidth(float t, float cut) {
  if (cut < 1.5) return pow(sin(MASK_PI * pow(t, 0.72)), 0.6);
  if (cut < 2.5) return sqrt(min(1.0, t * 5.0) * (1.0 - pow(t, 5.0)));
  if (cut < 3.5) return pow(sin(MASK_PI * pow(t, 0.55)), 0.8) * (1.0 - 0.3 * t);
  if (cut < 4.5) return sqrt(sin(MASK_PI * pow(0.08 + 0.92 * t, 0.8)));
  if (cut < 5.5) return sqrt(min(1.0, t * 4.0) * min(1.0, (1.0 - t) * 9.0)) * (1.0 - 0.55 * t * t * t);
  if (cut < 6.5) return pow(sin(MASK_PI * pow(t, 0.95)), 0.42);
  return sqrt(sin(MASK_PI * pow(0.08 + 0.92 * t, 0.8)));
}

vec2 corollaAt(vec2 uv, float cut) {
  vec2 from = (uv - 0.5) * 2.0;
  float lobe = atan(from.y, from.x) / (2.0 * MASK_PI) * floor(fract(cut) * 10.0 + 0.5);
  return vec2(abs(fract(lobe) - 0.5) * 2.0, length(from));
}

float petalCoverage(vec2 uv, float cut, float phase) {
  if (cut > 8.5) {
    vec2 at = corollaAt(uv, cut);
    float rim = (0.5 + 0.47 * sqrt(max(0.0, 1.0 - at.x * at.x)) - 0.11 * smoothstep(0.26, 0.0, at.x)) - at.y;
    return clamp(rim / max(fwidth(at.y), 1e-5) + 0.5, 0.0, 1.0);
  }
  if (cut > 7.5) return 1.0;
  float t = clamp(uv.y, 0.001, 0.999);
  float side = abs(uv.x - 0.5) * 2.0;
  float inside = petalWidth(t, cut) - side;
  if (cut > 5.5 && cut < 6.5) inside = min(inside, (1.0 - t - 0.075 * max(0.0, 1.0 - side / 0.36)) * 3.0);
  if (cut > 6.5) inside -= 0.08 * (0.5 + 0.5 * sin(t * 31.0 + phase * 40.0 + side * 4.0)) * smoothstep(0.3, 0.8, t);
  return clamp(inside / max(fwidth(inside), 1e-5) + 0.5, 0.0, 1.0);
}

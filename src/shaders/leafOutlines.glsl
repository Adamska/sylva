const float MASK_PI = 3.14159265359;

float petiole(vec2 q, float reach) {
  return min(0.014 - abs(q.x), reach - q.y);
}

float heartOutline(vec2 q, float h) {
  float x = q.x / h * 1.14;
  float y = 1.25 - 2.25 * q.y;
  float ring = x * x + y * y - 1.0;
  return -(ring * ring * ring - x * x * y * y * y) * 0.16 * h;
}

float starOutline(vec2 q, float h, float lobes, float depth, float point) {
  vec2 p = vec2(q.x / h, (q.y - 0.42) / 0.58);
  float angle = atan(p.x, p.y);
  float turn = angle * lobes / (2.0 * MASK_PI);
  float lobe = 1.0 - 2.0 * abs(fract(turn + 0.5) - 0.5);
  float tooth = 1.0 - 2.0 * abs(fract(turn * 3.0 + 0.5) - 0.5);
  float reach = (1.0 - depth) + depth * pow(lobe, point) + 0.07 * tooth * lobe;
  reach *= mix(1.0, 0.6, smoothstep(0.9, 2.6, abs(angle)));
  reach = mix(reach, 0.16, smoothstep(2.35, 2.75, abs(angle)));
  return max((reach - length(p)) * h * 0.7, petiole(q, 0.42));
}

float fanOutline(vec2 q) {
  float radius = length(q);
  float angle = atan(q.x, q.y);
  float rim = 0.96 - 0.03 * cos(angle * 22.0) - 0.34 * exp(-angle * angle / 0.003);
  return max(min(rim - radius, (0.85 - abs(angle)) * radius), petiole(q, 0.14));
}

float pinnae(vec2 q, float h, float pairs, float slim, float lean, float taper, float point) {
  float across = abs(q.x) / h;
  float span = mix(0.8, 0.94, taper);
  float station = (q.y - 0.06) / span * pairs - across * lean;
  float within = step(0.0, station) * step(station, pairs);
  float reach = mix(1.0, pow(sin(MASK_PI * pow(clamp(q.y - across * lean * span / pairs, 0.0, 1.0), 0.55)), 0.7), taper);
  float along = clamp(across / max(reach, 0.05), 0.0, 1.0);
  float lens = pow(sin(MASK_PI * pow(along, 0.45)), 0.9);
  float girth = mix(sqrt(max(0.0, 1.0 - (2.0 * along - 1.0) * (2.0 * along - 1.0))), lens, point);
  float pair = within > 0.5 && across < reach ? girth - abs(fract(station) - 0.5) / slim : -1.0;
  vec2 tip = vec2(q.x / (h * 0.42 * reach + 0.02), (q.y - 0.9) / 0.1);
  float terminal = taper < 0.9 ? 1.0 - length(tip) : -1.0;
  return max(max(pair, terminal) * h * 0.3, min(0.012 - abs(q.x), 0.92 - q.y));
}

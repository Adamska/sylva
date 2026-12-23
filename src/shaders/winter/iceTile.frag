varying vec2 vUv;

float fissure(vec2 p, float period) {
  vec2 base = floor(p);
  vec2 local = fract(p);
  vec2 nearest = vec2(0.0);
  float best = 8.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 offset = vec2(float(x), float(y));
      vec2 delta = offset + 0.15 + 0.7 * cellHash(base + offset, period) - local;
      float size = dot(delta, delta);
      if (size < best) {
        best = size;
        nearest = delta;
      }
    }
  }
  float edge = 8.0;
  for (int y = -2; y <= 2; y++) {
    for (int x = -2; x <= 2; x++) {
      vec2 offset = vec2(float(x), float(y));
      vec2 delta = offset + 0.15 + 0.7 * cellHash(base + offset, period) - local;
      vec2 span = delta - nearest;
      if (dot(span, span) > 1e-4) edge = min(edge, dot(0.5 * (nearest + delta), normalize(span)));
    }
  }
  return edge;
}

void main() {
  vec2 warp = vec2(tileFbm(vUv * 6.0, 6.0, 5), tileFbm(vUv * 6.0 + 3.0, 6.0, 5)) - 0.5;
  float broken = tileFbm(vUv * 5.0 + 1.7, 5.0, 4);
  float major = fissure(vUv * 5.0 + warp * 0.9, 5.0);
  float minor = fissure(vUv * 17.0 + warp * 1.6, 17.0);
  float line = exp(-major * 70.0) * smoothstep(0.32, 0.55, broken) + 0.22 * exp(-major * 11.0) * smoothstep(0.42, 0.7, broken);
  float hair = exp(-minor * 34.0) * smoothstep(0.5, 0.72, tileFbm(vUv * 8.0 + 5.1, 8.0, 3));
  vec2 bed = vUv * 46.0;
  vec2 seat = cellHash(floor(bed), 46.0);
  float girth = 0.06 + 0.2 * fract(seat.x * 7.7);
  float bubble = smoothstep(girth, girth * 0.55, length(fract(bed) - 0.3 - 0.4 * seat)) * step(0.72, fract(seat.y * 5.3)) * smoothstep(0.45, 0.62, tileFbm(vUv * 7.0 + 2.2, 7.0, 3));
  float drift = tileFbm(vUv * 5.0 + warp * 0.7 + 7.7, 5.0, 7);
  gl_FragColor = vec4(clamp(line, 0.0, 1.0), clamp(hair, 0.0, 1.0), bubble, drift);
}

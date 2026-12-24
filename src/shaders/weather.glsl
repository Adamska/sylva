uniform float uDamp;
uniform float uDew;
uniform float uRime;

struct Beads {
  vec2 slope;
  float body;
  float spark;
};

Beads beadsAt(vec2 p, float pixel, float amount, float seed) {
  vec2 cell = floor(p);
  vec2 local = fract(p) - 0.5;
  float dice = hash13(vec3(cell, seed));
  float other = hash13(vec3(cell.yx, seed + 5.3));
  float size = mix(0.13, 0.4, dice * dice) * step(1.0 - 0.72 * amount, other);
  vec2 offset = (vec2(dice, fract(other * 7.7)) - 0.5) * (0.92 - 2.0 * size);
  vec2 away = (local - offset) / max(size, 0.02);
  float radius = length(away);
  float seen = (1.0 - smoothstep(0.22, 0.6, pixel)) * step(0.02, size);
  float body = (1.0 - smoothstep(0.86, 1.0, radius)) * seen;
  return Beads(away * body, body, smoothstep(0.34, 0.12, length(away - vec2(-0.34, 0.38))) * seen);
}

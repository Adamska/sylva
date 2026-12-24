uniform float uLeafGloss;
uniform float uLeafScale;
uniform float uOrganSize;

struct Surface {
  float veins;
  float height;
};

bool leafStyle(float index) {
  return abs(uLeafStyle - index) < 0.5;
}

float veinLine(float distance, float width) {
  float reach = 1.7 * distance / width;
  return exp(-reach * reach);
}

Surface radialVeins(vec2 uv, vec2 hub, float spokes) {
  vec2 p = (uv - hub) * vec2(uLeafAspect, 1.0);
  float radius = length(p);
  float turn = atan(p.x, p.y) * spokes / PI;
  float spoke = abs(fract(turn + 0.5) - 0.5) * 2.0 * radius * PI / spokes;
  float web = abs(fract(radius * 9.0 + 0.3 * sin(turn * PI)) - 0.5) * 0.22;
  float main = veinLine(spoke, 0.012 + 0.02 * radius);
  float fine = veinLine(web, 0.022) * 0.4;
  return Surface(max(main, fine), 0.4 * (0.5 - 0.5 * cos(turn * 2.0 * PI)) - main - 0.5 * fine);
}

Surface pinnateVeins(vec2 uv, float pairs, float slant) {
  float across = abs(uv.x - 0.5) * 2.0;
  float midrib = veinLine(across, 0.09) * smoothstep(1.0, 0.8, uv.y);
  float station = uv.y * pairs - across * slant;
  float side = veinLine(abs(fract(station) - 0.5) * 2.0, 0.16) * (1.0 - 0.6 * across) * smoothstep(0.0, 0.12, across);
  float mesh = veinLine(abs(fract(across * 3.0 + station * 0.5) - 0.5) * 2.0, 0.1) * 0.25;
  float quilt = (0.5 + 0.5 * cos(station * 2.0 * PI)) * (1.0 - midrib);
  float veins = max(midrib, max(side * 0.75, mesh));
  return Surface(veins, 0.45 * quilt - midrib - 0.6 * side - 0.3 * mesh);
}

Surface parallelVeins(vec2 uv) {
  float across = abs(uv.x - 0.5) * 2.0;
  float midrib = veinLine(across, 0.14);
  float lines = veinLine(abs(fract(across * 3.5) - 0.5) * 2.0, 0.3) * 0.5;
  return Surface(max(midrib, lines), 0.35 * across * across - midrib - 0.4 * lines);
}

float reticule(vec2 uv, float pixel) {
  float mesh = uLeafStyle > 19.5 && uLeafStyle < 21.5 ? 14.0 : 30.0;
  vec2 p = uv * vec2(uLeafAspect, 1.0) * mesh;
  float coarse = 1.0 - abs(2.0 * valueNoise(vec3(p, 1.7)) - 1.0);
  float fine = 1.0 - abs(2.0 * valueNoise(vec3(p * 2.3, 7.1)) - 1.0);
  return (0.6 * smoothstep(0.72, 0.96, coarse) + 0.4 * smoothstep(0.74, 0.97, fine)) * (1.0 - smoothstep(0.25, 0.7, pixel * 45.0));
}

Surface areoles(vec2 uv) {
  vec2 p = uv * vec2(uLeafAspect, 1.0) * 8.0;
  p.x += 0.5 * step(0.5, fract(p.y * 0.5));
  vec2 cell = fract(p) - 0.5;
  float dotted = smoothstep(0.17, 0.09, length(cell));
  return Surface(dotted, 0.8 * dotted);
}

struct Wear {
  float yellow;
  float brown;
  float hole;
};

Wear wearAt(vec2 uv, float phase, float season) {
  float age = 0.45 + 0.55 * smoothstep(0.2, 0.6, season);
  float fate = fract(phase * 91.7);
  float across = abs(uv.x - 0.5) * 2.0;
  float blot = valueNoise(vec3(uv * vec2(uLeafAspect, 1.0) * 9.0, phase * 61.0));
  vec2 skewed = mat2(0.82, 0.57, -0.57, 0.82) * (uv * vec2(uLeafAspect, 1.0)) + 0.09 * blot;
  float speck = valueNoise(vec3(skewed * 19.0, phase * 37.0));
  float ill = step(1.0 - 0.022 * age, fate);
  float spotted = step(0.5, fate) * step(fate, 0.5 + 0.035 * age);
  float bitten = step(0.24, fate) * step(fate, 0.24 + 0.012 * age);
  float rim = smoothstep(0.62, 1.05, max(across, 1.4 * uv.y - 0.4) + 0.5 * (blot - 0.5));
  float brown = max(ill * smoothstep(0.55, 0.95, rim + 0.4 * blot), spotted * smoothstep(0.76, 0.84, speck));
  brown = max(brown, bitten * smoothstep(0.66, 0.74, blot) * 0.8);
  return Wear(ill * smoothstep(0.1, 0.8, blot + 0.35 * across), brown, bitten * smoothstep(0.735, 0.745, blot));
}

Surface leafSurface(vec2 uv) {
  if (leafStyle(1.0) || leafStyle(2.0) || leafStyle(14.0)) return parallelVeins(uv);
  if (leafStyle(25.0)) return Surface(0.0, 0.0);
  if (leafStyle(27.0)) return areoles(uv);
  if (leafStyle(26.0)) return radialVeins(uv, vec2(0.5, 0.3), 22.0);
  if (leafStyle(9.0) || leafStyle(7.0) && uSprig.x > 0.0) return radialVeins(uv, vec2(0.5, 0.42), 3.2);
  if (leafStyle(10.0)) return radialVeins(uv, vec2(0.5, 0.0), 14.0);
  if (leafStyle(20.0)) return radialVeins(uv, vec2(0.5, 0.5), 9.0);
  if (leafStyle(6.0)) return radialVeins(uv, vec2(0.5, 0.04), 4.5);
  if (leafStyle(11.0) || leafStyle(12.0) || leafStyle(17.0) || leafStyle(19.0) || leafStyle(21.0) || leafStyle(22.0) || leafStyle(23.0) || leafStyle(24.0)) {
    float rachis = veinLine(abs(uv.x - 0.5) * 2.0, 0.05);
    return Surface(rachis * 0.6, -rachis);
  }
  return pinnateVeins(uv, leafStyle(13.0) || leafStyle(18.0) ? 9.0 : 6.5, leafStyle(8.0) ? 2.4 : 1.5);
}

Surface petalSurface(vec2 uv, float phase) {
  float across = abs(uv.x - 0.5) * 2.0;
  float streak = valueNoise(vec3(uv.x * 22.0, uv.y * 1.8, phase * 53.0));
  float ruffle = sin(uv.y * 9.0 + phase * 40.0 + across * 3.0) * across * smoothstep(0.3, 1.0, uv.y);
  return Surface(smoothstep(0.55, 0.85, streak) * (1.0 - 0.5 * uv.y), 1.2 * across * across + 0.25 * ruffle + 0.2 * streak);
}

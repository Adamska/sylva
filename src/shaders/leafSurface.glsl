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
  return 1.0 - smoothstep(0.0, width, distance);
}

Surface radialVeins(vec2 uv, vec2 hub, float spokes) {
  vec2 p = (uv - hub) * vec2(uLeafAspect, 1.0);
  float radius = length(p);
  float turn = atan(p.x, p.y) * spokes / PI;
  float spoke = abs(fract(turn + 0.5) - 0.5) * 2.0 * radius * PI / spokes;
  float web = abs(fract(radius * 9.0 + 0.3 * sin(turn * PI)) - 0.5) * 0.22;
  float main = veinLine(spoke, 0.012 + 0.02 * radius);
  float fine = veinLine(web, 0.022) * 0.4;
  return Surface(max(main, fine), 0.4 * sin(fract(turn + 0.5) * PI) - main - 0.5 * fine);
}

Surface pinnateVeins(vec2 uv, float pairs, float slant) {
  float across = abs(uv.x - 0.5) * 2.0;
  float midrib = veinLine(across, 0.09) * smoothstep(1.0, 0.8, uv.y);
  float station = uv.y * pairs - across * slant;
  float side = veinLine(abs(fract(station) - 0.5) * 2.0, 0.16) * (1.0 - 0.6 * across) * smoothstep(0.0, 0.12, across);
  float mesh = veinLine(abs(fract(across * 3.0 + station * 0.5) - 0.5) * 2.0, 0.1) * 0.25;
  float quilt = sin(fract(station + 0.5) * PI) * (1.0 - midrib);
  float veins = max(midrib, max(side * 0.75, mesh));
  return Surface(veins, 0.45 * quilt - midrib - 0.6 * side - 0.3 * mesh);
}

Surface parallelVeins(vec2 uv) {
  float across = abs(uv.x - 0.5) * 2.0;
  float midrib = veinLine(across, 0.14);
  float lines = veinLine(abs(fract(across * 3.5) - 0.5) * 2.0, 0.3) * 0.5;
  return Surface(max(midrib, lines), 0.35 * across * across - midrib - 0.4 * lines);
}

Surface leafSurface(vec2 uv) {
  if (leafStyle(1.0) || leafStyle(2.0) || leafStyle(14.0)) return parallelVeins(uv);
  if (leafStyle(9.0)) return radialVeins(uv, vec2(0.5, 0.42), 3.2);
  if (leafStyle(10.0)) return radialVeins(uv, vec2(0.5, 0.0), 14.0);
  if (leafStyle(20.0)) return radialVeins(uv, vec2(0.5, 0.5), 9.0);
  if (leafStyle(6.0)) return radialVeins(uv, vec2(0.5, 0.04), 4.5);
  if (leafStyle(11.0) || leafStyle(12.0) || leafStyle(17.0) || leafStyle(19.0) || leafStyle(21.0) || leafStyle(22.0)) {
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

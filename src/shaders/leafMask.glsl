uniform float uLeafStyle;
uniform float uLeafAspect;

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

float bladeOutline(vec2 q, float h, float style) {
  float t = clamp(q.y, 0.0, 1.0);
  float side = abs(q.x);
  if (style < 5.5) {
    float lobes = 0.58 + 0.42 * abs(sin(MASK_PI * 4.5 * t + 0.4));
    return h * pow(sin(MASK_PI * pow(t, 0.85)), 0.5) * lobes * smoothstep(0.0, 0.1, t) - side;
  }
  if (style < 8.5) return heartOutline(q, h);
  if (style < 9.5) return starOutline(q, h, 6.4, 0.5, 0.95);
  if (style < 10.5) return fanOutline(q);
  if (style < 11.5) return pinnae(q, h, 5.0, 0.3, 0.3, 0.35, 0.0);
  if (style < 12.5) return pinnae(q, h, 22.0, 0.42, 1.4, 1.0, 0.7);
  if (style < 13.5) return h * 0.97 * pow(sin(MASK_PI * pow(t, 0.62)), 0.8) * (1.0 - 0.1 * fract(t * 17.0)) - side;
  if (style < 16.5) {
    float across = side / h;
    float band = abs(fract(t * 4.2 - across * 1.1) - 0.5);
    float slit = min(across - 0.36, 0.03 + 0.16 * (across - 0.36) - band);
    float heart = heartOutline(q, h);
    return t > 0.14 && t < 0.86 ? min(heart, -slit * h * 0.8) : heart;
  }
  if (style < 17.5) return pinnae(q, h, 8.0, 0.34, 0.2, 0.8, 0.0);
  if (style < 18.5) return h * 0.92 * pow(sin(MASK_PI * pow(t, 0.8)), 0.55) * (0.58 + 0.42 * pow(abs(cos(MASK_PI * 4.0 * t)), 2.6)) - side;
  if (style < 19.5) {
    vec2 hub = vec2(0.0, 0.56);
    float leaflets = 0.25 - length(q - hub - vec2(0.0, 0.2));
    leaflets = max(leaflets, 0.25 - length(vec2(side, q.y) - hub - vec2(0.2, -0.08)));
    return max(leaflets, petiole(q, 0.56));
  }
  if (style > 20.5) return pinnae(q, h, 32.0, 0.4, 6.0, 0.55, 1.0);
  vec2 centre = vec2(q.x, q.y - 0.5);
  float notch = atan(side, 0.5 - q.y) - 0.13;
  return min(0.5 - length(centre), q.y < 0.5 ? notch * length(centre) : 1.0);
}

struct Needle {
  float station;
  float across;
  float dice;
};

const float NEEDLES = 15.0;

Needle needleAt(vec2 uv) {
  float across = abs(uv.x - 0.5) * 2.0;
  float side = step(uv.x, 0.5);
  float station = uv.y * NEEDLES - across * 2.7 + side * 0.5 + 0.18 * sin(uv.y * 47.0 + side * 2.0) * across;
  return Needle(station, across, fract(sin(floor(station) * 12.9898 + side * 4.1) * 43758.5453));
}

float sprayCoverage(vec2 uv, float load) {
  Needle needle = needleAt(uv);
  float pitch = fwidth(uv.y) * NEEDLES + fwidth(uv.x) * 5.4;
  float edge = fwidth(uv.x) * 2.0 + 1e-4;
  float reach = (1.0 - 0.42 * smoothstep(0.7, 1.0, uv.y) - 0.3 * smoothstep(0.16, 0.0, uv.y)) * (0.76 + 0.24 * needle.dice);
  float along = needle.across / reach;
  float girth = 0.3 * (1.0 - 0.72 * along * along) + 0.1 * smoothstep(0.3, 0.0, along);
  float blade = clamp((girth - abs(fract(needle.station) - 0.5)) / max(pitch, 1e-4) + 0.5, 0.0, 1.0);
  blade = mix(blade, mix(1.0, 0.45, along), smoothstep(0.6, 1.3, pitch)) * clamp((reach - needle.across) / edge + 0.5, 0.0, 1.0);
  float stem = clamp((0.045 - needle.across) / edge + 0.5, 0.0, 1.0);
  float fill = clamp((load * (0.2 + 0.08 * sin(uv.y * 19.0)) - needle.across) / max(edge, 0.12) + 0.3, 0.0, 1.0) * smoothstep(0.1, 0.5, load);
  float ends = clamp(min(uv.y - 0.01, 0.99 - uv.y) / (fwidth(uv.y) + 1e-4) + 0.5, 0.0, 1.0);
  return max(max(blade, stem), fill) * ends;
}

float leafCoverage(vec2 uv, float load) {
  if (uLeafStyle > 21.5) return sprayCoverage(uv, load);
  bool shaped = (uLeafStyle > 4.5 && uLeafStyle < 5.5) || (uLeafStyle > 7.5 && uLeafStyle < 13.5) || uLeafStyle > 15.5;
  if (!shaped) return 1.0;
  float h = uLeafAspect * 0.5;
  float inside = bladeOutline(vec2((uv.x - 0.5) * uLeafAspect, uv.y), h, uLeafStyle);
  return clamp(inside / max(fwidth(inside), 1e-5) + 0.5, 0.0, 1.0);
}

float leafCoverage(vec2 uv) {
  return leafCoverage(uv, 0.0);
}

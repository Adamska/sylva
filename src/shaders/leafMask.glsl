uniform float uLeafStyle;
uniform float uLeafAspect;
uniform vec2 uSprig;

const float STALK = 0.13;

bool stalked(float style) {
  return (style > 4.5 && style < 5.5) || (style > 7.5 && style < 8.5) || (style > 12.5 && style < 13.5) || (style > 17.5 && style < 18.5);
}

vec2 onBlade(vec2 uv) {
  return stalked(uLeafStyle) ? vec2(uv.x, max(0.0, (uv.y - STALK) / (1.0 - STALK))) : uv;
}

bool leafStyleIs(float index) {
  return abs(uLeafStyle - index) < 0.5;
}

float cypressOutline(vec2 q, float h) {
  float side = abs(q.x);
  float reach = h * 0.98 * pow(max(0.0, sin(MASK_PI * pow(clamp(q.y, 0.0, 1.0), 0.7))), 0.6);
  float sway = step(0.0, q.x);
  float station = (q.y - side * 0.95) * 8.0 + 0.5 * sway;
  float row = abs(fract(station) - 0.5) / 8.0;
  float along = side / max(reach, 0.02);
  float twigs = fract((side + 0.6 * (fract(station) - 0.5) / 8.0 * sign(fract(station) - 0.5)) * 21.0);
  float limb = 0.016 * (1.0 - 0.5 * along) - row;
  float shoots = min(0.05 * (1.1 - along) - row, (0.3 - abs(twigs - 0.5)) / 21.0);
  return min(max(max(limb, shoots), 0.014 - side), reach - side);
}

float tuftCoverage(vec2 uv) {
  vec2 p = vec2((uv.x - 0.5) * uLeafAspect, uv.y - 0.06);
  float radius = length(p);
  float angle = atan(p.x, p.y);
  float turn = angle * 15.0 + 0.35 * sin(angle * 31.0);
  float cell = floor(turn);
  float chance = fract(sin(cell * 12.9898) * 43758.5453);
  float reach = mix(0.66, 0.93, chance) * (1.0 - 0.13 * abs(angle));
  float gap = abs(fract(turn) - 0.5) / 15.0 * radius;
  float width = 0.0125 * (1.0 - 0.4 * radius / reach);
  float pixel = fwidth(uv.y) + 1e-5;
  float needle = clamp((width - gap) / pixel + 0.5, 0.0, 1.0);
  float blur = smoothstep(0.012, 0.04, pixel);
  needle = mix(needle, clamp(0.34 / max(radius, 0.34), 0.0, 1.0) * 0.92, blur);
  return needle * clamp((reach - radius) / pixel + 0.5, 0.0, 1.0) * step(abs(angle), 1.75);
}

float fanCoverage(vec2 uv) {
  vec2 p = vec2((uv.x - 0.5) * uLeafAspect, uv.y - 0.3);
  float radius = length(p);
  float angle = atan(p.x, p.y);
  float turn = angle * 7.0;
  float reach = 0.69 * (1.0 - 0.05 * angle * angle) * (0.95 + 0.05 * sin(floor(turn) * 7.3));
  float gap = abs(fract(turn) - 0.5) / 7.0 * radius;
  float width = radius * 0.074 * (1.0 - smoothstep(0.45, 1.0, radius / reach));
  float blade = min(max(width - gap, 0.36 * reach - radius), reach - radius);
  float edge = step(abs(angle), 2.3);
  float stalk = min(0.018 - abs(p.x), 0.02 - p.y);
  float pixel = fwidth(uv.y) + 1e-5;
  return clamp(max(edge > 0.5 ? blade : -1.0, stalk) / pixel + 0.5, 0.0, 1.0);
}

float bladeOutline(vec2 q, float h, float style) {
  float t = clamp(q.y, 0.0, 1.0);
  float side = abs(q.x);
  if (style < 4.5) return h * (style < 0.5 ? pow(sin(MASK_PI * pow(t, 0.8)), 0.9) : pow(sin(MASK_PI * pow(t, 0.7)), 0.75)) - side;
  if (style > 5.5 && style < 6.5) return sqrt(max(0.0, 0.25 - (t - 0.5) * (t - 0.5))) * 0.96 - side;
  if (style > 6.5 && style < 7.5) return starOutline(q, 0.5, 6.0, 0.78, 1.5);
  if (style > 14.5 && style < 15.5) return h * pow(sin(MASK_PI * pow(0.04 + 0.94 * t, 0.8)), 0.42) - side;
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
  if (style > 23.5) return cypressOutline(q, h);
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

float dice(float seed) {
  return fract(sin(seed * 12.9898) * 43758.5453);
}

const float SPRIG_ANGLE = 0.9;

vec2 onTwig(vec2 uv, float seed) {
  float bend = 0.05 * sin(uv.y * 3.4 + seed * 6.3) * uv.y;
  return vec2((uv.x - 0.5) * uSprig.y - bend, uv.y);
}

vec3 leafletAt(vec2 uv, float seed) {
  if (uSprig.x <= 0.0) return vec3(uv, 0.0);
  vec2 p = onTwig(uv, seed);
  float share = uSprig.x;
  float top = 1.0 - share * 0.98;
  float side = step(0.0, p.x);
  vec2 lean = vec2(sin(SPRIG_ANGLE), cos(SPRIG_ANGLE));
  float gap = max(share * uLeafAspect * 0.8 / lean.x, share * 0.34);
  float count = floor(top / gap);
  float shift = (side - 0.5) * gap * 0.5 + 0.1 * gap;
  float station = clamp(floor((p.y - abs(p.x) * lean.y / lean.x - shift) / gap + 0.5), 1.0, count);
  float mark = station * 7.0 + side * 3.0 + seed * 91.0;
  vec2 q = vec2(abs(p.x), p.y - station * gap - shift);
  float tilt = 0.26 * (dice(mark + 1.7) - 0.5);
  q = vec2(q.x * cos(tilt) - q.y * sin(tilt), q.x * sin(tilt) + q.y * cos(tilt));
  float span = share * mix(0.72, 1.0, dice(mark)) * mix(1.0, 0.8, station * gap);
  vec3 lateral = vec3((q.x * lean.y - q.y * lean.x) / (span * uLeafAspect) + 0.5, dot(q, lean) / span, mark);
  vec2 last = vec2(p.x / (share * uLeafAspect) + 0.5, (p.y - top) / share);
  return last.y > 0.0 && abs(last.x - 0.5) < 0.5 ? vec3(last, seed * 91.0) : lateral;
}

float twigOf(vec2 uv, float seed, float pixel) {
  if (uSprig.x <= 0.0) return 0.0;
  vec2 p = onTwig(uv, seed);
  float width = 0.011 * (1.0 - 0.6 * uv.y);
  return clamp((width - abs(p.x)) / max(pixel, 1e-4) + 0.5, 0.0, 1.0) * step(uv.y, 1.0 - uSprig.x * 0.9) * min(1.0, width * 2.0 / max(pixel, 1e-4));
}

float sprigCoverage(vec3 leaflet, float pixel) {
  float h = uLeafAspect * 0.5;
  float scale = pixel / uSprig.x;
  vec2 q = vec2((leaflet.x - 0.5) * uLeafAspect, leaflet.y);
  float inside = bladeOutline(vec2(q.x, onBlade(leaflet.xy).y), h, uLeafStyle);
  if (stalked(uLeafStyle)) inside = max(leaflet.y < STALK ? -1.0 : inside, petiole(q, STALK + 0.03));
  inside = min(inside, min(leaflet.y, min(1.0 - leaflet.y, h - abs(q.x))));
  float crisp = clamp(inside / max(scale, 1e-4) + 0.5, 0.0, 1.0);
  float soft = clamp(0.62 + 2.0 * inside, 0.0, 1.0);
  return mix(crisp, soft, smoothstep(0.35, 0.9, scale));
}

float leafCoverage(vec2 uv, float load) {
  if (leafStyleIs(22.0)) return sprayCoverage(uv, load);
  if (leafStyleIs(23.0)) return tuftCoverage(uv);
  if (leafStyleIs(26.0)) return fanCoverage(uv);
  bool shaped = (uLeafStyle > 4.5 && uLeafStyle < 5.5) || (uLeafStyle > 7.5 && uLeafStyle < 13.5) || (uLeafStyle > 15.5 && uLeafStyle < 24.5);
  if (!shaped) return 1.0;
  float h = uLeafAspect * 0.5;
  vec2 q = vec2((uv.x - 0.5) * uLeafAspect, uv.y);
  float inside = bladeOutline(vec2(q.x, onBlade(uv).y), h, uLeafStyle);
  if (stalked(uLeafStyle)) inside = max(uv.y < STALK ? -1.0 : inside, petiole(q, STALK + 0.03));
  return clamp(inside / max(fwidth(inside), 1e-5) + 0.5, 0.0, 1.0);
}

float leafCoverage(vec2 uv) {
  return leafCoverage(uv, 0.0);
}

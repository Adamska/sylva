uniform vec3 uMoonDirection;

varying vec2 vUv;

const float TURN = 6.28318531;
const float NEAR = 4.0;
const float FAR = 46.0;
const float EYE = 0.05;

float ridges(vec2 p, int octaves) {
  float sum = 0.0;
  float amplitude = 0.5;
  float carried = 1.0;
  mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);
  for (int octave = 0; octave < octaves; octave++) {
    float crest = 1.0 - abs(2.0 * tileNoise(p, 4096.0) - 1.0);
    crest *= crest;
    sum += amplitude * crest * carried;
    carried = clamp(crest * 1.6, 0.0, 1.0);
    p = turn * p * 2.07 + 13.7;
    amplitude *= 0.5;
  }
  return sum;
}

float relief(vec2 p, int octaves) {
  float reach = length(p);
  float massif = 0.55 + 0.75 * tileNoise(p * 0.055 + 40.0, 4096.0);
  float rise = smoothstep(6.0, 17.0, reach);
  return rise * (0.12 + 3.1 * massif * ridges(p * 0.13 + 71.0, octaves)) + 0.1 * tileNoise(p * 0.6 + 9.0, 4096.0) * smoothstep(4.0, 8.0, reach);
}

vec3 slopeAt(vec2 p, float span) {
  float here = relief(p, 9);
  return normalize(vec3(here - relief(p + vec2(span, 0.0), 9), span, here - relief(p + vec2(0.0, span), 9)));
}

vec4 mountains(vec3 ray) {
  float travelled = NEAR;
  float before = NEAR;
  bool struck = false;
  for (int index = 0; index < 320; index++) {
    vec3 point = vec3(0.0, EYE, 0.0) + ray * travelled;
    float gap = point.y - relief(point.xz, 6);
    if (gap < 0.0008 * travelled) {
      struck = true;
      break;
    }
    before = travelled;
    travelled += max(0.018, gap * 0.42);
    if (travelled > FAR) break;
  }
  if (!struck) return vec4(0.0);
  for (int index = 0; index < 6; index++) {
    float middle = 0.5 * (before + travelled);
    vec3 point = vec3(0.0, EYE, 0.0) + ray * middle;
    if (point.y < relief(point.xz, 8)) travelled = middle;
    else before = middle;
  }
  vec3 site = vec3(0.0, EYE, 0.0) + ray * travelled;
  vec3 normal = slopeAt(site.xz, 0.0016 * travelled);
  float shadow = 1.0;
  float climb = 0.06;
  for (int index = 0; index < 36; index++) {
    vec3 point = site + uMoonDirection * climb;
    float gap = point.y - relief(point.xz, 6);
    shadow = min(shadow, 0.5 + 9.0 * gap / climb);
    if (shadow < 0.0) break;
    climb += max(0.05, gap * 0.6);
  }
  shadow = smoothstep(0.0, 1.0, shadow);
  float snow = smoothstep(0.5, 0.72, normal.y + 0.24 * (tileNoise(site.xz * 9.0, 4096.0) - 0.5));
  float albedo = mix(0.13, 0.92, snow);
  float woods = smoothstep(1.0, 0.35, site.y) * smoothstep(0.42, 0.6, tileNoise(site.xz * 1.6 + 5.0, 4096.0)) * smoothstep(0.5, 0.8, normal.y);
  albedo = mix(albedo, 0.09 + 0.2 * tileNoise(site.xz * 40.0, 4096.0), woods * 0.85);
  float direct = max(dot(normal, uMoonDirection), 0.0) * shadow;
  return vec4(albedo * direct, albedo * (0.35 + 0.65 * normal.y), 1.0 - exp(-travelled * 0.03), 1.0);
}

float foliageReach(vec2 local, float slot, float tiers, out float saw) {
  float down = 1.0 - local.y;
  float ragged = tileNoise(vec2(local.x * 30.0 + slot * 3.0, local.y * 38.0), 4096.0) - 0.5;
  saw = fract(down * tiers + abs(local.x) * 2.4 + ragged * 0.9 + 0.3 * sin(slot * 5.0 + sign(local.x)));
  return 0.21 * pow(down, 0.78) * (0.62 + 0.38 * saw) + 0.008 + ragged * 0.07 * down;
}

vec4 firs(vec2 spot, float layer) {
  float depth = layer / 7.0;
  float tall = mix(0.007, 0.046, pow(depth, 1.7));
  float pitch = TURN / floor(TURN / (tall * 0.2));
  float column = floor(spot.x / pitch);
  float total = floor(TURN / pitch + 0.5);
  vec4 result = vec4(0.0);
  for (int side = -3; side <= 3; side++) {
    float slot = mod(column + float(side), total);
    vec2 dice = cellHash(vec2(slot, 17.0 + layer * 31.0), 8192.0);
    vec2 more = cellHash(vec2(slot + 0.5, 91.0 + layer * 13.0), 8192.0);
    float middle = (column + float(side) + 0.5 + 0.9 * (dice.x - 0.5)) * pitch;
    float grove = tileNoise(vec2(middle * mix(4.0, 1.7, depth) + layer * 9.0, layer), 4096.0);
    float height = tall * mix(0.4, 1.12, dice.y * dice.y) * smoothstep(mix(0.05, 0.46, depth), mix(0.3, 0.74, depth), grove);
    float foot = mix(0.006, -0.009, depth) + 0.004 * (tileNoise(vec2(middle * 3.0, 3.0 + layer), 4096.0) - 0.5);
    if (height < 0.0008) continue;
    vec2 local = vec2((spot.x - middle) / height, (spot.y - foot) / height);
    if (local.y < 0.0 || local.y > 1.0) continue;
    float saw;
    float reach = foliageReach(local, slot, floor(mix(9.0, 16.0, more.x)), saw);
    if (abs(local.x) > reach) continue;
    float load = smoothstep(0.7, 0.2, saw) * smoothstep(0.36, 0.62, tileNoise(vec2(local.x * 13.0 + slot, local.y * 19.0), 4096.0) + 0.14);
    float lee = 0.5 + 0.5 * clamp(local.x / max(reach, 0.01), -1.0, 1.0);
    float albedo = mix(0.035, 0.6, load);
    result = vec4(albedo * (0.08 + 0.62 * lee), albedo * (0.4 + 0.4 * saw), mix(0.5, 0.05, depth), 1.0);
  }
  return result;
}

vec4 scene(vec2 uv) {
  float azimuth = uv.x * TURN;
  float elevation = mix(BAND_LOW, BAND_HIGH, uv.y);
  vec3 ray = vec3(cos(azimuth) * cos(elevation), sin(elevation), sin(azimuth) * cos(elevation));
  vec4 color = mountains(ray);
  float skyline = 0.026 + 0.012 * tileNoise(vec2(azimuth * 7.0, 61.0), 4096.0) + 0.003 * tileNoise(vec2(azimuth * 60.0, 67.0), 4096.0);
  if (color.a < 0.5 && elevation < skyline) color = vec4(0.16, 0.5, 0.78, 1.0);
  if (elevation < 0.004) {
    float near = clamp(-elevation / 0.03, 0.0, 1.0);
    float swell = tileNoise(vec2(azimuth * mix(60.0, 14.0, near), 30.0 / (0.02 - elevation)), 4096.0) * 0.6 + 0.4 * tileNoise(vec2(azimuth * 90.0, 90.0 / (0.02 - elevation)), 4096.0);
    color = vec4(0.12 + 0.3 * swell, 0.5 + 0.4 * swell, 0.42 - 0.2 * near, 1.0);
  }
  for (int layer = 0; layer <= 7; layer++) {
    vec4 stand = firs(vec2(azimuth, elevation), float(layer));
    color = mix(color, stand, stand.a);
  }
  return color * vec4(vec3(color.a), 1.0);
}

void main() {
  vec4 color = vec4(0.0);
  vec2 span = vec2(dFdx(vUv.x), dFdy(vUv.y));
  color += scene(vUv + span * vec2(-0.375, -0.125));
  color += scene(vUv + span * vec2(0.125, -0.375));
  color += scene(vUv + span * vec2(0.375, 0.125));
  color += scene(vUv + span * vec2(-0.125, 0.375));
  gl_FragColor = color * 0.25;
}

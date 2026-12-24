uniform vec3 uLeafDeep;
uniform vec3 uLeafBright;
uniform float uGround;
uniform float uTime;
uniform float uSnow;
uniform float uTrunkReach;

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying vec3 vSite;
varying float vKind;

const vec3 LOAM_DARK = vec3(0.035, 0.024, 0.017);
const vec3 LOAM_LIGHT = vec3(0.085, 0.06, 0.04);
const vec3 SAND_DARK = vec3(0.3, 0.22, 0.14);
const vec3 SAND_LIGHT = vec3(0.56, 0.46, 0.32);
const vec3 STONE_DARK = vec3(0.1, 0.098, 0.094);
const vec3 STONE_LIGHT = vec3(0.4, 0.38, 0.35);
const vec3 LITTER_DARK = vec3(0.06, 0.032, 0.016);
const vec3 LITTER_LIGHT = vec3(0.34, 0.17, 0.065);
const vec3 POND_DEEP = vec3(0.004, 0.012, 0.013);
const float SHORE = 0.5;

float settled(float pixel, float frequency) {
  return 1.0 - smoothstep(0.3, 0.9, pixel * frequency);
}

vec3 pondColor(vec3 site, vec3 viewDirection) {
  vec2 p = site.xz;
  float reach = length(p);
  float rings = sin(reach * 64.0 - uTime * 2.0) * exp(-reach * 5.0);
  float swell = valueNoise(vec3(p * 8.0 + vec2(uTime * 0.21, uTime * 0.15), uTime * 0.25));
  float chop = valueNoise(vec3(p * 21.0 - vec2(uTime * 0.27, -uTime * 0.19), uTime * 0.4 + 4.0));
  vec3 normal = bumpNormal(vec3(0.0, 1.0, 0.0), vWorldPosition, 0.35 * rings + swell + 0.5 * chop, 0.0045);
  float sun = castShadow(0);
  float rim = castShadow(1);
  float glance = 0.02 + 0.98 * fresnelTerm(normal, viewDirection, 5.0);
  vec3 mirrored = reflect(-viewDirection, normal);
  vec3 color = mix(POND_DEEP, uLeafDeep * 0.1, 0.4) * (0.4 + uSkyColor + uKeyColor * 0.25 * sun);
  color += (skyRadiance(mirrored) * 1.6 + uBackColor * 0.5 * pow(max(dot(mirrored, uBackDirection), 0.0), 24.0) * rim) * glance;
  color += uKeyColor * glossyLobe(normal, viewDirection, uKeyDirection, 0.14, 0.04) * sun;
  color += uBackColor * glossyLobe(normal, viewDirection, uBackDirection, 0.14, 0.04) * rim;
  return color * mix(0.55, 1.0, smoothstep(0.0, 0.07, SHORE - reach));
}

void main() {
  vec3 site = vSite;
  float dry = step(0.5, uGround) * step(uGround, 2.5);
  float scree = step(1.5, uGround) * step(uGround, 2.5);
  float pond = step(2.5, uGround) * step(uGround, 3.5);
  float litter = step(3.5, uGround);
  float pixel = max(length(dFdx(site)), length(dFdy(site)));
  float broad = valueNoise(site * 10.0 + 2.1);
  float mid = valueNoise(site * 34.0 + 9.4);
  float fine = mix(0.5, valueNoise(site * 90.0), settled(pixel, 90.0));
  float grit = mix(0.5, valueNoise(site * 260.0 + 3.3), settled(pixel, 260.0));
  vec2 crumb = plateCells(site * 70.0);
  float crumbs = settled(pixel, 70.0);
  float stone = step(0.5, vKind);

  vec2 gravel = plateCells(site * 34.0 + 7.0);
  float pebble = step(0.78, crumb.y) * smoothstep(0.02, 0.2, crumb.x) * crumbs;
  vec3 loam = mix(LOAM_DARK, LOAM_LIGHT, 0.55 * fine + 0.45 * grit) * mix(0.8, 1.15, mid);
  vec3 sand = mix(SAND_DARK, SAND_LIGHT, 0.5 * fine + 0.5 * grit) * mix(0.85, 1.1, broad);
  vec3 soil = mix(loam, sand, dry);
  soil = mix(soil, mix(STONE_DARK, STONE_LIGHT, crumb.y) * mix(0.8, 1.3, dry), pebble);
  float soilHeight = 0.45 * fine + 0.25 * grit + 0.5 * pebble + 0.2 * smoothstep(0.0, 0.25, crumb.x) * crumbs;
  float cobble = smoothstep(0.0, 0.16, gravel.x) * settled(pixel, 34.0);
  soil = mix(soil, mix(STONE_DARK, STONE_LIGHT, 0.25 + 0.75 * gravel.y) * mix(0.55, 1.2, cobble) * vec3(1.0, 0.96, 0.9), scree);
  soilHeight = mix(soilHeight, 0.9 * cobble + 0.2 * grit, scree);
  float strands = valueNoise(vec3(site.x * 240.0 + site.z * 46.0, site.z * 34.0, 1.0)) * valueNoise(vec3(site.z * 220.0 - site.x * 52.0, site.x * 30.0, 5.0));
  float thatch = mix(0.25, smoothstep(0.05, 0.5, strands), settled(pixel, 240.0));
  soil = mix(soil, mix(LITTER_DARK, LITTER_LIGHT, thatch) * mix(0.75, 1.15, mid), litter);
  soilHeight = mix(soilHeight, 0.7 * thatch + 0.2 * fine, litter);

  float cushion = mix(0.5, valueNoise(site * 48.0 + 6.0), settled(pixel, 48.0));
  float mossCover = smoothstep(0.22, 0.46, 0.55 * broad + 0.45 * mid + 0.14 * (fine - 0.5) - 0.2 * litter) * (1.0 - dry) * (1.0 - stone * 0.55) * smoothstep(0.6, 0.5, length(vSite.xz) + 0.05 * mid);
  vec3 mossDeep = mix(uLeafDeep, vec3(0.02, 0.05, 0.012), 0.7);
  vec3 mossBright = mix(uLeafBright, vec3(0.2, 0.27, 0.07), 0.7);
  vec3 moss = mix(mossDeep, mossBright, cushion * cushion * (0.55 + 0.6 * grit));
  float mossHeight = 0.85 * cushion + 0.25 * grit + 0.4;

  vec3 rock = mix(STONE_DARK, STONE_LIGHT, 0.45 * mid + 0.35 * fine + 0.2 * grit) * mix(1.0, 1.35, dry);
  rock = mix(rock, rock * vec3(0.78, 0.86, 0.7), smoothstep(0.55, 0.8, broad));
  float rockHeight = 0.5 * mid + 0.3 * fine + 0.2 * grit;

  vec3 ground = mix(soil, rock, stone);
  float groundHeight = mix(soilHeight, rockHeight, stone);
  vec3 albedo = mix(ground, moss, mossCover);
  float height = mix(groundHeight, mossHeight, mossCover);

  float snow = uSnow * smoothstep(0.2, 0.5, 0.5 * broad + 0.3 * mid + 0.2 * fine + 0.25 * normalize(vWorldNormal).y - 0.1);
  albedo = mix(albedo, vec3(0.82, 0.87, 0.94), snow);
  height = mix(height, 0.6 + 0.2 * grit, snow);

  vec3 geometric = normalize(vWorldNormal);
  vec3 normal = bumpNormal(geometric, vWorldPosition, height, mix(0.0035, 0.006, mossCover));
  vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
  float reach = length(site.xz);
  float foot = mix(0.3, 1.0, smoothstep(uTrunkReach * 0.8, uTrunkReach * 2.4 + 0.05, reach));
  float hollow = mix(0.6, 1.0, smoothstep(0.1, 0.7, height));

  float sun = castShadow(0);
  float rim = castShadow(1);
  vec3 light = ambientLight(normal, foot);
  light += uKeyColor * wrappedDiffuse(normal, uKeyDirection, mix(0.08, 0.4, mossCover)) * sun;
  light += uBackColor * wrappedDiffuse(normal, uBackDirection, 0.15) * rim;
  light += softbox(normal, viewDirection, foot) * 0.6;
  vec3 color = albedo * light * hollow * foot;

  float nap = fresnelTerm(normal, viewDirection, 3.0) * mossCover;
  color += mossBright * nap * 0.35 * (uKeyColor * sun * DIFFUSE_SCALE + uBackColor * rim * DIFFUSE_SCALE + uSkyColor * 0.5);
  float roughness = mix(mix(0.72, 0.5, stone), 0.9, mossCover);
  color += uKeyColor * glossyLobe(normal, viewDirection, uKeyDirection, roughness, 0.04) * sun * hollow * (1.0 - mossCover);
  color += uBackColor * glossyLobe(normal, viewDirection, uBackDirection, roughness, 0.04) * rim * hollow * (1.0 - mossCover) * 0.6;

  vec3 water = vec3(0.0);
  if (pond > 0.5) water = pondColor(site, viewDirection);
  bool wet = pond > 0.5 && vKind < 0.5 && reach < SHORE;
  gl_FragColor = vec4(wet ? water : color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}

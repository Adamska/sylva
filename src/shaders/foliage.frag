uniform vec3 uLeafDeep;
uniform vec3 uLeafBright;
uniform vec3 uSubsurface;
uniform vec3 uOrganColor;
uniform vec3 uOrganCore;
uniform float uTranslucency;
uniform float uGlow;
uniform float uTime;
uniform float uSeason;
uniform float uOrganStyle;
uniform float uRipeness;
uniform float uSnow;
uniform float uFrost;

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying vec2 vUv;
varying float vShade;
varying float vPhase;
varying float vRule;
varying float vOrgan;
varying float vCut;
varying float vNest;
varying float vInward;
varying float vTurn;

const vec3 AUTUMN_AMBER = vec3(0.78, 0.36, 0.04);
const vec3 AUTUMN_CRIMSON = vec3(0.5, 0.07, 0.03);
const vec3 SNOW = vec3(0.82, 0.87, 0.94);

float transmittedLight(vec3 normal, vec3 viewDirection, vec3 lightDirection) {
  float lit = clamp(dot(-normal, lightDirection) * 0.85 + 0.15, 0.0, 1.0);
  vec3 scattered = normalize(lightDirection + normal * 0.32);
  float forward = pow(clamp(dot(viewDirection, -scattered), 0.0, 1.0), 4.0);
  return DIFFUSE_SCALE * lit * (0.35 + 2.4 * forward);
}

void main() {
  vec3 slope = normalize(vWorldNormal) * (gl_FrontFacing ? 1.0 : -1.0);
  float burden = 0.0;
  if (uFrost > 0.0) burden = uFrost * smoothstep(-0.1, 0.5, slope.y) * smoothstep(0.22, 0.7, vShade) * smoothstep(0.14, 0.62, 0.86 * valueNoise(vWorldPosition * 1.9 + 3.0) + 0.14 * vPhase);
  float coverage = vOrgan < 0.5 ? leafCoverage(vUv, burden) : vCut > 0.5 ? petalCoverage(vUv, vCut, vPhase) : 1.0;
  if (coverage < 0.02) discard;
  float upper = gl_FrontFacing ? 1.0 : 0.0;
  vec3 facing = slope;
  vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
  float organness = min(vOrgan, 1.0);
  float stamen = step(1.5, vOrgan);
  float fruit = step(4.5, vOrgan);
  float inner = step(3.5, vOrgan) - fruit;
  float heart = step(2.5, vOrgan) - step(3.5, vOrgan);
  float leafness = 1.0 - organness;
  float petalness = organness * (1.0 - stamen);

  float across = abs(vUv.x - 0.5) * 2.0;
  float margin = smoothstep(0.55, 1.0, across);
  float detail = 1.0 - smoothstep(0.012, 0.05, max(fwidth(vUv.x), fwidth(vUv.y)));
  Surface surface = Surface(0.0, 0.0);
  if (leafness > 0.5) surface = leafSurface(vUv);
  else if (petalness > 0.5) surface = petalSurface(vUv, vPhase);
  float veins = surface.veins * detail;
  float grain = mix(uLeafScale * 0.014, uOrganSize * 0.04, organness) * mix(-1.0, 1.0, upper);
  vec3 normal = bumpNormal(facing, vWorldPosition, surface.height, grain * detail);

  float tone = clamp(vUv.y * 0.45 + (vPhase - 0.5) * 0.6 + 0.25, 0.0, 1.0);
  float warmth = fract(vPhase * 13.7) - 0.5;
  vec3 autumn = mix(AUTUMN_AMBER, AUTUMN_CRIMSON, vPhase);
  float spring = (1.0 - smoothstep(0.0, 0.25, uSeason)) * 0.6;
  vec3 leaf = mix(uLeafDeep, uLeafBright, tone) * vec3(1.0 + warmth * 0.18, 1.0, 1.0 - warmth * 0.24);
  leaf = mix(leaf, uLeafBright * 1.12, max(veins * 0.34 * leafness, spring));
  vec3 underside = mix(leaf, vec3(dot(leaf, LUMA)), 0.28) * 1.16 + uLeafBright * 0.04;
  leaf = mix(mix(underside, underside * 0.8, veins * leafness), leaf, upper);
  leaf = mix(leaf, autumn * mix(0.82, 1.0, upper), vTurn);
  float pad = 0.0;
  if (uLeafStyle > 21.5) {
    Needle needle = needleAt(vUv);
    float closeness = 1.0 - smoothstep(0.35, 0.9, fwidth(vUv.y) * NEEDLES);
    float ridge = 1.0 - 2.0 * abs(fract(needle.station) - 0.5);
    leaf *= mix(0.92, mix(0.5, 1.16, smoothstep(0.34, 0.9, ridge)) * mix(0.8, 1.2, needle.dice), closeness);
    leaf = mix(leaf, leaf * vec3(1.35, 1.2, 0.75), smoothstep(0.6, 1.0, vUv.y) * 0.55);
    float stripe = (1.0 - upper) * smoothstep(0.62, 0.8, ridge) * closeness;
    leaf = mix(leaf, vec3(0.34, 0.44, 0.42), stripe * 0.4);
    leaf = mix(vec3(0.075, 0.05, 0.03), leaf, smoothstep(0.03, 0.07, needle.across));
    pad = burden * mix(1.0, 0.3, smoothstep(0.06, 0.75, needle.across)) * mix(0.55, 1.0, needle.dice);
  }

  vec3 petal = uOrganColor * mix(0.58, 1.08, smoothstep(0.0, 0.7, vUv.y)) * mix(0.9, 1.1, vPhase);
  petal = mix(petal, petal * 0.78 + uOrganCore * 0.06, veins * petalness);
  petal = mix(petal, mix(petal, vec3(1.0), 0.16), margin * smoothstep(0.4, 1.0, vUv.y));
  vec3 filament = mix(petal, uOrganCore, smoothstep(0.5, 0.8, vUv.y));
  float florets = 0.5 + 0.5 * sin(vUv.y * 60.0);
  vec3 disc = uOrganCore * mix(0.62, 1.12, florets) * mix(0.7, 1.0, smoothstep(0.0, 0.3, vUv.y));
  disc = mix(disc, mix(uLeafDeep, uLeafBright, 0.35), smoothstep(0.52, 0.6, vUv.y));
  vec3 corona = uOrganCore * mix(0.7, 1.08, smoothstep(0.0, 0.7, vUv.y));
  float scales = uOrganStyle > 24.5 && uOrganStyle < 25.5 ? 13.0 : 7.0;
  float scaled = step(22.5, uOrganStyle) * step(uOrganStyle, 23.5) + step(24.5, uOrganStyle) * step(uOrganStyle, 25.5);
  float husk = mix(1.0, mix(0.5, 1.18, fract(vUv.y * scales + 0.5 * floor(vUv.x * scales))), scaled);
  vec3 rind = mix(uOrganColor, uOrganCore, clamp(0.55 * smoothstep(0.45, 1.0, vUv.y) + (vPhase - 0.5) * 0.7, 0.0, 1.0)) * husk;
  vec3 organ = mix(mix(petal, mix(mix(filament, disc, heart), corona, inner), stamen), rind, fruit);
  organ = mix(mix(uLeafBright, organ, 0.2) * 0.85, organ, uRipeness);
  float snow = uSnow * smoothstep(0.25, 0.65, facing.y + 0.3 * (vPhase - 0.5)) * (1.0 - fruit);
  snow = max(snow, pad);
  vec3 albedo = mix(mix(leaf, organ, organness), SNOW, snow);

  vec3 leafScatter = mix(leaf * leaf * 2.2, mix(uSubsurface, autumn * 1.7, vTurn), 0.55);
  vec3 scatterTint = mix(leafScatter, organ * mix(vec3(1.0), organ, 0.35) * 1.25, organness);

  float sky = vShade;
  float soft = 0.3 * petalness * (1.0 - fruit - heart);
  float sun = mix(soft, 1.0, castShadow(0)) * mix(0.45, 1.0, sky);
  float fill = mix(soft, 1.0, castShadow(1)) * mix(0.45, 1.0, sky);
  float inward = clamp(vInward * (gl_FrontFacing ? 1.0 : -1.0), 0.0, 1.0);
  float nested = 1.0 - vNest * (0.3 + 0.45 * inward) * petalness * (1.0 - fruit - heart);
  float seat = mix(mix(0.72, 1.0, smoothstep(0.0, 0.3, vUv.y)), 1.0, fruit + heart) * nested;
  vec3 light = ambientLight(normal, sky);
  light += (uKeyColor * 0.07 + uBackColor * 0.05) * mix(vec3(1.0), scatterTint * 1.6, 0.7) * (1.0 - 0.65 * sky);
  light += lampLight(vWorldPosition, sky) * (1.0 - 0.7 * pad);
  light += uKeyColor * wrappedDiffuse(normal, uKeyDirection, 0.3) * sun;
  light += uBackColor * wrappedDiffuse(normal, uBackDirection, 0.2) * fill;
  vec3 color = albedo * light * seat;

  float thinness = (1.0 - veins * 0.6) * mix(0.8, 1.15, margin);
  vec3 through = uKeyColor * transmittedLight(facing, viewDirection, uKeyDirection) * sun;
  through += uBackColor * transmittedLight(facing, viewDirection, uBackDirection) * fill;
  color += scatterTint * through * thinness * uTranslucency * (1.0 - heart - fruit) * (1.0 - snow);

  float waxy = mix(mix(0.2, 1.0, upper) * (1.0 - vTurn * 0.5), 0.35, organness);
  float roughness = clamp(mix(mix(0.62, 0.26, uLeafGloss), mix(0.55, 0.3, fruit * (1.0 - scaled)), organness) + (vPhase - 0.5) * 0.1, 0.16, 0.9);
  float reflectance = mix(0.045, 0.06, fruit);
  vec3 shine = uKeyColor * glossyLobe(normal, viewDirection, uKeyDirection, roughness, reflectance) * sun;
  shine += uBackColor * glossyLobe(normal, viewDirection, uBackDirection, roughness, reflectance) * fill * 0.5;
  float grazing = reflectance + (1.0 - reflectance) * fresnelTerm(normal, viewDirection, 5.0);
  shine += skyRadiance(reflect(-viewDirection, normal)) * grazing * sky * (1.0 - roughness);
  color += shine * waxy * mix(0.55, 1.8, fruit);

  float velvet = fresnelTerm(normal, viewDirection, 2.6) * petalness * (1.0 - fruit - heart);
  color += mix(organ, vec3(1.0), 0.25) * velvet * 0.22 * (light + uRimColor * 0.04);
  color += uRimColor * fresnelTerm(normal, viewDirection, 4.0) * 0.04 * fill;

  float breath = 0.5 + 0.5 * sin(uTime * 1.3 + vPhase * 6.28318530718);
  float core = 1.0 - smoothstep(0.0, 0.95, across);
  vec3 lumen = mix(mix(uLeafBright, uSubsurface, smoothstep(0.35, 1.0, across) * 0.85), organ, organness);
  color = mix(color, color * 0.3, uGlow);
  color += lumen * lumen * uGlow * (0.7 + 1.1 * breath) * (0.45 + 0.55 * core);

  gl_FragColor = vec4(highlightRule(color, vRule), coverage);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}

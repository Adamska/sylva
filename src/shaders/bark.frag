uniform vec3 uBarkDark;
uniform vec3 uBarkLight;
uniform float uShoot;
uniform float uRibs;
uniform float uTrunkRadius;
uniform vec3 uLeafBright;
uniform vec3 uLeafDeep;
uniform vec3 uGlowColor;
uniform float uGlow;
uniform float uBarkRelief;
uniform float uBarkStyle;
uniform sampler2D uBarkMap;
uniform vec3 uBarkScan;
uniform float uTime;
uniform float uSnow;

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying vec2 vUv;
varying float vBranchFactor;
varying float vBarkRoughness;
varying float vRule;
varying float vRadius;
varying float vShade;

const float TAU = 6.28318530718;

float resolved(float pixel, float frequency) {
  return 1.0 - smoothstep(0.28, 0.85, pixel * frequency);
}

float fibres(vec3 p) {
  return 1.0 - abs(2.0 * valueNoise(p) - 1.0);
}

bool styled(float index) {
  return abs(uBarkStyle - index) < 0.5;
}

vec2 scannedBark(vec3 site, float angle) {
  vec2 face = vec2(cos(angle), sin(angle));
  vec2 weight = pow(abs(face), vec2(8.0));
  vec2 east = texture2D(uBarkMap, (vec2(site.y, site.z) + 0.43 * step(0.0, face.x)) * uBarkScan.yz).rg;
  vec2 north = texture2D(uBarkMap, (vec2(site.x, site.z) + 0.71 + 0.29 * step(0.0, face.y)) * uBarkScan.yz).rg;
  return (east * weight.x + north * weight.y) / (weight.x + weight.y);
}

void main() {
  float angle = vUv.x * TAU;
  float girth = max(vRadius, 0.018);
  vec3 site = vec3(cos(angle) * girth, sin(angle) * girth, vUv.y);
  float pixel = max(length(dFdx(site)), length(dFdy(site)));
  float mottle = valueNoise(site * 6.0 + 7.3);
  float fibre = 0.6 * fibres(vec3(site.xy * 64.0, site.z * 17.0) + 3.1) + 0.4 * fibres(vec3(site.xy * 170.0, site.z * 40.0));
  fibre = mix(0.62, fibre, resolved(pixel, 80.0));

  bool plated = styled(1.0);
  bool flaky = styled(6.0);
  bool stringy = styled(7.0);
  bool cracked = styled(0.0) || plated || flaky || stringy;
  float slabFrequency = plated ? 8.0 : flaky ? 6.5 : stringy ? 26.0 : 13.0;
  float slabStretch = plated ? 0.5 : flaky ? 0.62 : stringy ? 0.05 : 0.22;
  float chipFrequency = plated ? 24.0 : 36.0;

  float sway = valueNoise(site * vec3(11.0, 11.0, 4.0) + 41.3);
  vec3 drift = site + vec3(sway - 0.5, mottle - 0.5, sway - mottle) * vec3(0.05, 0.05, 0.1) + (fibre - 0.62) * vec3(0.014, 0.014, 0.03);
  bool skinned = styled(2.0) || styled(3.0) || styled(4.0) || styled(5.0);
  float scan = cracked || skinned ? uBarkScan.x : 0.0;
  vec2 slab = vec2(1.0, 0.5);
  vec2 chip = vec2(1.0, 0.5);
  if (cracked && scan < 0.999) {
    slab = plateCells(vec3(drift.xy * slabFrequency, drift.z * slabFrequency * slabStretch));
    if (!stringy) chip = plateCells(vec3(drift.xy * chipFrequency, drift.z * chipFrequency * 0.42) + 19.7);
  }
  float slabs = resolved(pixel, slabFrequency);
  float chips = resolved(pixel, chipFrequency);
  float furrow = mix(0.82, smoothstep(0.0, flaky ? 0.05 : mix(0.1, 0.3, mottle), slab.x), slabs);
  float flake = mix(0.9, smoothstep(0.0, 0.09, chip.x), chips) * (flaky ? 0.0 : 1.0) + (flaky ? 1.0 : 0.0);
  float tone = mix(0.5, flaky ? slab.y : 0.6 * slab.y + 0.4 * chip.y, slabs);
  float height = furrow * (0.46 + 0.2 * slab.y + 0.12 * chip.y * chips) * mix(0.72, 1.0, flake) + 0.24 * fibre * furrow;
  float grain = 0.1 + 0.42 * tone + 0.28 * fibre + 0.2 * mottle;
  if (cracked && scan > 0.001) {
    vec2 photo = scannedBark(site, angle);
    tone = mix(tone, photo.x, scan);
    height = mix(height, 0.06 + 0.8 * photo.y + 0.14 * fibre, scan);
    grain = mix(grain, 0.04 + 0.68 * photo.x + 0.1 * fibre + 0.18 * mottle, scan);
  }

  float mark = 0.0;
  float fleck = 0.0;
  float relief = flaky ? 0.25 : 1.0;
  float sheen = 0.018;
  if (!cracked) {
    float streak = valueNoise(vec3(site.xy * 15.0, site.z * (styled(4.0) ? 70.0 : 110.0)) + 5.7) * resolved(pixel, 60.0);
    height = 0.6 + 0.16 * fibre;
    tone = 0.45 + 0.3 * mottle + 0.25 * fibre;
    relief = 0.35;
    sheen = 0.05;
    if (styled(3.0)) {
      float lenticel = valueNoise(vec3(site.xy * 9.0, site.z * 64.0) + 1.7);
      mark = 0.85 * max(smoothstep(0.72, 0.8, lenticel), smoothstep(0.78, 0.86, valueNoise(site * vec3(7.0, 7.0, 15.0) + 2.2)));
      tone = 0.78 + 0.22 * mottle;
    } else if (styled(4.0)) {
      mark = 0.75 * smoothstep(0.56, 0.7, streak);
      tone = 0.35 + 0.4 * valueNoise(vec3(site.xy * 3.0, site.z * 26.0));
      sheen = 0.16;
    } else if (styled(5.0)) {
      float ring = fract(site.z * 8.0 + 0.2 * mottle);
      mark = 1.0 - smoothstep(0.0, 0.14, ring);
      height = 0.35 + 0.5 * ring + 0.15 * fibre;
      relief = 0.9;
    } else if (styled(8.0)) {
      float rib = abs(sin(angle * uRibs * 0.5));
      float gap = 0.72 * TAU * uTrunkRadius / uRibs;
      vec2 seat = vec2((fract(angle * uRibs / TAU) - 0.5) * TAU / uRibs * girth, (fract(site.z / gap) - 0.5) * gap) / gap;
      float wool = smoothstep(0.17, 0.1, length(seat * vec2(1.0, 0.8)));
      float halo = smoothstep(0.42, 0.12, length(seat));
      height = 0.55 + 0.2 * halo + 0.12 * fibre;
      tone = 0.12 + 0.62 * rib * rib + 0.16 * mottle + 0.1 * halo;
      fleck = wool * resolved(pixel, 0.9 / gap);
      relief = 0.8;
    } else if (styled(9.0)) {
      float joint = abs(fract(site.z * 2.6) - 0.5) * 2.0;
      mark = smoothstep(0.95, 0.99, joint);
      fleck = 0.5 * smoothstep(0.86, 0.95, joint) * (1.0 - mark);
      height = 0.6 + 0.3 * smoothstep(0.85, 1.0, joint);
      sheen = 0.2;
    }
  }
  if (skinned && scan > 0.001) {
    vec2 photo = scannedBark(site, angle);
    float keep = styled(3.0) ? 0.55 : styled(5.0) ? 0.5 : 0.35;
    mark *= mix(1.0, keep, scan);
    tone = mix(tone, clamp((styled(3.0) ? 0.34 : 0.0) + 0.92 * photo.x + 0.2 * (mottle - 0.5), 0.0, 1.0), scan);
    height = mix(height, 0.08 + 0.78 * photo.y + 0.14 * fibre, scan);
    relief = mix(relief, 0.85, scan);
    sheen = mix(sheen, styled(4.0) ? 0.1 : 0.035, scan);
  }
  float raised = smoothstep(0.12, 0.62, height);

  float green = styled(0.0) ? smoothstep(0.01, 0.07, uBarkLight.g - max(uBarkLight.r, uBarkLight.b)) : 0.0;
  float age = cracked ? smoothstep(0.1, 0.7, vBarkRoughness) * (1.0 - green) : 1.0;
  vec3 geometricNormal = normalize(vWorldNormal);
  vec3 normal = bumpNormal(geometricNormal, vWorldPosition, height, uBarkRelief * relief * mix(0.001, 0.009, age));
  vec3 viewDirection = normalize(cameraPosition - vWorldPosition);

  vec3 youngWood = mix(uBarkLight, uBarkDark, 0.35) * (0.84 + 0.26 * fibre);
  vec3 ridge = mix(uBarkDark, uBarkLight, cracked ? grain : tone);
  if (flaky) ridge = tone < 0.34 ? uBarkLight * 1.06 : tone < 0.68 ? mix(uBarkDark, uBarkLight, 0.55) * vec3(0.92, 1.0, 0.8) : mix(uBarkDark, uBarkLight, 0.18);
  float weathering = smoothstep(0.5, 0.82, mottle) * raised * (cracked ? 1.0 : 0.4);
  ridge = mix(ridge, vec3(dot(ridge, LUMA)) * 1.2 + uBarkLight * 0.1, 0.4 * weathering);
  vec3 oldWood = mix(mix(uBarkDark, ridge, 0.3) * 0.82, ridge, cracked ? raised : 1.0);
  oldWood = mix(oldWood, uBarkDark * 0.55, mark) + (styled(8.0) ? mix(uBarkLight, vec3(0.62, 0.55, 0.4), 0.7) : uBarkLight) * fleck;
  vec3 albedo = mix(youngWood, oldWood, age);
  albedo = mix(albedo, mix(uLeafDeep, uLeafBright, 0.55) * (0.85 + 0.2 * fibre), uShoot * smoothstep(0.52, 0.4, vBarkRoughness));
  float damp = valueNoise(site * 3.3 + 11.0);
  float tuft = valueNoise(site * 46.0 + 5.0);
  float shelter = 0.4 * geometricNormal.y - 0.3 * dot(geometricNormal, uKeyDirection) + 0.45 * smoothstep(1.6, 0.0, vWorldPosition.y);
  float moss = smoothstep(0.62, 0.86, damp + shelter + 0.12 * tuft) * age * (cracked ? 1.0 : 0.62) * (1.0 - uGlow) * resolved(pixel, 12.0);
  float hearthside = uTrimmed * step(dot(vWorldPosition.xz, vWorldPosition.xz), 1.0);
  moss *= 1.0 - uTrimmed;
  moss *= styled(8.0) || styled(9.0) ? 0.0 : mix(0.6, 1.0, raised);
  albedo = mix(albedo, mix(uLeafDeep, vec3(0.16, 0.24, 0.06), 0.55) * (0.55 + 0.9 * tuft), moss * 0.85);
  float snow = uSnow * smoothstep(0.3, 0.62, geometricNormal.y + 0.35 * (damp - 0.5) + 0.1 * tuft);
  snow = max(snow, hearthside * smoothstep(0.13, 0.07, vWorldPosition.y + 0.12 * (damp - 0.5) + 0.05 * tuft));
  albedo = mix(albedo, vec3(0.82, 0.87, 0.94) * (0.9 + 0.15 * tuft), snow);
  float runnel = valueNoise(vec3(site.xy * 24.0, site.z * 1.6 + 3.0));
  float wet = uDamp * (0.7 + 0.3 * smoothstep(0.35, 0.7, runnel));
  albedo *= 1.0 - 0.46 * wet;
  float rime = uRime * clamp(0.15 + 0.5 * geometricNormal.y + 0.7 * smoothstep(0.35, 0.8, height) * (0.4 + tuft), 0.0, 1.0);
  albedo = mix(albedo, vec3(0.74, 0.81, 0.89), rime * 0.72);
  float cavity = cracked ? mix(1.0, mix(0.64, 1.0, smoothstep(0.05, 0.45, height)), age) : mix(0.72, 1.0, smoothstep(0.2, 0.7, height));
  cavity = mix(cavity, 1.0, max(moss * 0.6, snow));
  float grounding = mix(0.6, 1.0, smoothstep(0.0, 0.5, vWorldPosition.y));

  float sky = mix(mix(0.6, 0.35, uTrimmed), 1.0, vShade);
  float sun = castShadow(0) * mix(0.6, 1.0, sky);
  float fill = castShadow(1) * mix(0.6, 1.0, sky);
  vec3 light = ambientLight(normal, sky);
  vec4 trim = trimAt(vWorldPosition);
  light = light * refuge(trim) + uLamp * lampGlow(trim) * 0.5;
  light += (uLamp * 0.42 + uSkyColor * 1.1 + uKeyColor * 0.12) * hearthside * smoothstep(1.0, 0.0, vWorldPosition.y) * (0.75 - 0.25 * normal.y);
  light += uKeyColor * wrappedDiffuse(normal, uKeyDirection, 0.2) * sun;
  light += uBackColor * wrappedDiffuse(normal, uBackDirection, 0.15) * fill;
  light += softbox(normal, viewDirection, sky);
  vec3 color = albedo * light * cavity * grounding;

  float roughness = cracked ? mix(0.55, 0.8, age) : clamp(0.62 - sheen * 1.6, 0.25, 0.7);
  roughness = mix(roughness, 0.3, wet * mix(0.6, 1.0, smoothstep(0.45, 0.75, runnel)));
  vec3 shine = uKeyColor * glossyLobe(normal, viewDirection, uKeyDirection, roughness, 0.04) * sun;
  shine += uBackColor * glossyLobe(normal, viewDirection, uBackDirection, roughness, 0.04) * fill;
  color += shine * cavity * (1.0 - moss) * (1.0 + 1.6 * wet);
  color += skyRadiance(reflect(-viewDirection, normal)) * fresnelTerm(normal, viewDirection, 4.0) * wet * 0.55 * sky;

  float rim = fresnelTerm(normal, viewDirection, 3.0);
  float backFacing = wrappedDiffuse(geometricNormal, uBackDirection, 0.6) / DIFFUSE_SCALE;
  color += uRimColor * rim * (0.2 + 0.8 * backFacing) * mix(0.3, 0.14, age) * cavity * fill;

  float sapPulse = smoothstep(0.6, 1.0, sin(vUv.y * 3.2 - uTime * 1.5) * 0.5 + 0.5);
  float sapVeins = mix(smoothstep(0.6, 0.3, mottle), 1.0 - raised, age);
  float sap = sapVeins * (0.5 + 2.4 * sapPulse) + rim * 0.6;
  color += uGlowColor * uGlow * sap * mix(0.35, 1.0, vBranchFactor);

  gl_FragColor = vec4(highlightRule(color, vRule), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}

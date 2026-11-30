uniform vec3 uBarkDark;
uniform vec3 uBarkLight;
uniform vec3 uGlowColor;
uniform float uGlow;
uniform float uBarkRelief;
uniform float uBarkStyle;
uniform float uTime;

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying vec2 vUv;
varying float vBranchFactor;
varying float vBarkRoughness;
varying float vRule;
varying float vRadius;

const float TAU = 6.28318530718;
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);

float resolved(float pixel, float frequency) {
  return 1.0 - smoothstep(0.28, 0.85, pixel * frequency);
}

float fibres(vec3 p) {
  return 1.0 - abs(2.0 * valueNoise(p) - 1.0);
}

bool styled(float index) {
  return abs(uBarkStyle - index) < 0.5;
}

vec3 bumpNormal(vec3 normal, vec3 position, float height, float strength) {
  vec3 dpdx = dFdx(position);
  vec3 dpdy = dFdy(position);
  vec3 r1 = cross(dpdy, normal);
  vec3 r2 = cross(normal, dpdx);
  float determinant = dot(dpdx, r1);
  vec3 gradient = sign(determinant) * (dFdx(height) * r1 + dFdy(height) * r2);
  return normalize(abs(determinant) * normal - strength * gradient);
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
  vec2 slab = cracked ? plateCells(vec3(drift.xy * slabFrequency, drift.z * slabFrequency * slabStretch)) : vec2(1.0, 0.5);
  vec2 chip = cracked && !stringy ? plateCells(vec3(drift.xy * chipFrequency, drift.z * chipFrequency * 0.42) + 19.7) : vec2(1.0, 0.5);
  float slabs = resolved(pixel, slabFrequency);
  float chips = resolved(pixel, chipFrequency);
  float furrow = mix(0.82, smoothstep(0.0, flaky ? 0.05 : mix(0.1, 0.3, mottle), slab.x), slabs);
  float flake = mix(0.9, smoothstep(0.0, 0.09, chip.x), chips) * (flaky ? 0.0 : 1.0) + (flaky ? 1.0 : 0.0);
  float tone = mix(0.5, flaky ? slab.y : 0.6 * slab.y + 0.4 * chip.y, slabs);
  float height = furrow * (0.46 + 0.2 * slab.y + 0.12 * chip.y * chips) * mix(0.72, 1.0, flake) + 0.24 * fibre * furrow;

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
      float rib = abs(sin(angle * 5.0));
      float areole = step(0.93, rib) * step(0.82, fract(site.z * 9.0));
      height = pow(rib, 0.7);
      tone = 0.25 + 0.6 * rib;
      fleck = areole * resolved(pixel, 40.0);
      relief = 1.6;
    } else if (styled(9.0)) {
      float joint = abs(fract(site.z * 2.6) - 0.5) * 2.0;
      mark = smoothstep(0.95, 0.99, joint);
      fleck = 0.5 * smoothstep(0.86, 0.95, joint) * (1.0 - mark);
      height = 0.6 + 0.3 * smoothstep(0.85, 1.0, joint);
      sheen = 0.2;
    }
  }
  float raised = smoothstep(0.12, 0.62, height);

  float green = styled(0.0) ? smoothstep(0.01, 0.07, uBarkLight.g - max(uBarkLight.r, uBarkLight.b)) : 0.0;
  float age = cracked ? smoothstep(0.1, 0.7, vBarkRoughness) * (1.0 - green) : 1.0;
  vec3 geometricNormal = normalize(vWorldNormal);
  vec3 normal = bumpNormal(geometricNormal, vWorldPosition, height, uBarkRelief * relief * mix(0.001, 0.009, age));
  vec3 viewDirection = normalize(cameraPosition - vWorldPosition);

  vec3 youngWood = mix(uBarkLight, uBarkDark, 0.35) * (0.84 + 0.26 * fibre);
  vec3 ridge = mix(uBarkDark, uBarkLight, cracked ? 0.1 + 0.42 * tone + 0.28 * fibre + 0.2 * mottle : tone);
  if (flaky) ridge = tone < 0.34 ? uBarkLight * 1.06 : tone < 0.68 ? mix(uBarkDark, uBarkLight, 0.55) * vec3(0.92, 1.0, 0.8) : mix(uBarkDark, uBarkLight, 0.18);
  float weathering = smoothstep(0.5, 0.82, mottle) * raised * (cracked ? 1.0 : 0.4);
  ridge = mix(ridge, vec3(dot(ridge, LUMA)) * 1.2 + uBarkLight * 0.1, 0.4 * weathering);
  vec3 oldWood = mix(mix(uBarkDark, ridge, 0.3) * 0.82, ridge, cracked ? raised : 1.0);
  oldWood = mix(oldWood, uBarkDark * 0.55, mark) + uBarkLight * fleck;
  vec3 albedo = mix(youngWood, oldWood, age);
  float cavity = cracked ? mix(1.0, mix(0.64, 1.0, smoothstep(0.05, 0.45, height)), age) : mix(0.72, 1.0, smoothstep(0.2, 0.7, height));
  float grounding = mix(0.55, 1.0, smoothstep(0.0, 0.6, vWorldPosition.y));

  float sun = getShadowMask();
  vec3 light = hemisphereLight(normal);
  light += uKeyColor * wrappedDiffuse(normal, uKeyDirection, 0.2) * sun;
  light += uBackColor * wrappedDiffuse(normal, uBackDirection, 0.1);
  vec3 color = albedo * light * cavity * grounding;

  vec3 halfVector = normalize(uKeyDirection + viewDirection);
  float shine = pow(max(dot(normal, halfVector), 0.0), cracked ? mix(20.0, 7.0, age) : 26.0) * mix(0.1, sheen, age);
  color += uKeyColor * shine * cavity * DIFFUSE_SCALE * sun;

  float rim = fresnelTerm(normal, viewDirection, 3.0);
  float backFacing = wrappedDiffuse(geometricNormal, uBackDirection, 0.6) / DIFFUSE_SCALE;
  color += uRimColor * rim * (0.2 + 0.8 * backFacing) * mix(0.3, 0.14, age) * cavity;

  float sapPulse = smoothstep(0.6, 1.0, sin(vUv.y * 3.2 - uTime * 1.5) * 0.5 + 0.5);
  float sapVeins = mix(smoothstep(0.6, 0.3, mottle), 1.0 - raised, age);
  float sap = sapVeins * (0.5 + 2.4 * sapPulse) + rim * 0.6;
  color += uGlowColor * uGlow * sap * mix(0.35, 1.0, vBranchFactor);

  gl_FragColor = vec4(highlightRule(color, vRule), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}

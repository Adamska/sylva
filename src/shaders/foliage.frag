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

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying vec2 vUv;
varying float vShade;
varying float vPhase;
varying float vRule;
varying float vOrgan;
varying float vTurn;

const vec3 AUTUMN_AMBER = vec3(0.78, 0.36, 0.04);
const vec3 AUTUMN_CRIMSON = vec3(0.5, 0.07, 0.03);

float transmittedLight(vec3 normal, vec3 viewDirection, vec3 lightDirection) {
  float lit = clamp(dot(-normal, lightDirection) * 0.85 + 0.15, 0.0, 1.0);
  vec3 scattered = normalize(lightDirection + normal * 0.32);
  float forward = pow(clamp(dot(viewDirection, -scattered), 0.0, 1.0), 4.0);
  return DIFFUSE_SCALE * lit * (0.35 + 2.4 * forward);
}

void main() {
  float coverage = vOrgan < 0.5 ? leafCoverage(vUv) : 1.0;
  if (coverage < 0.02) discard;
  vec3 normal = normalize(vWorldNormal) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
  float organness = min(vOrgan, 1.0);
  float stamen = step(1.5, vOrgan);
  float fruit = step(4.5, vOrgan);
  float inner = step(3.5, vOrgan) - fruit;
  float heart = step(2.5, vOrgan) - step(3.5, vOrgan);
  float leafness = 1.0 - organness;

  float across = abs(vUv.x - 0.5) * 2.0;
  float midrib = 1.0 - smoothstep(0.0, 0.1, across);
  float branching = abs(fract(vUv.y * 6.0 - across * 1.4) - 0.5) * 2.0;
  float sideVeins = (1.0 - smoothstep(0.0, 0.16, branching)) * (1.0 - across * 0.7);
  float veins = clamp(max(midrib, sideVeins * 0.7) * smoothstep(1.0, 0.75, vUv.y), 0.0, 1.0) * leafness;
  float margin = smoothstep(0.55, 1.0, across);

  float tone = clamp(vUv.y * 0.55 + (vPhase - 0.5) * 0.5 + 0.2, 0.0, 1.0);
  vec3 autumn = mix(AUTUMN_AMBER, AUTUMN_CRIMSON, vPhase);
  float spring = (1.0 - smoothstep(0.0, 0.25, uSeason)) * 0.6;
  vec3 leaf = mix(uLeafDeep, uLeafBright, tone);
  leaf = mix(leaf, uLeafBright, max(veins * 0.3, spring));
  leaf = mix(leaf, autumn, vTurn);
  vec3 petal = uOrganColor * mix(0.62, 1.08, smoothstep(0.0, 0.7, vUv.y)) * mix(0.9, 1.1, vPhase);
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
  vec3 albedo = mix(leaf, organ, organness);

  float sun = getShadowMask();
  vec3 light = hemisphereLight(normal);
  light += uKeyColor * wrappedDiffuse(normal, uKeyDirection, 0.35) * sun;
  light += uBackColor * wrappedDiffuse(normal, uBackDirection, 0.2);
  vec3 color = albedo * light * vShade;

  float thinness = (1.0 - veins * 0.7) * mix(0.8, 1.15, margin);
  vec3 through = uKeyColor * transmittedLight(normal, viewDirection, uKeyDirection) * sun;
  through += uBackColor * transmittedLight(normal, viewDirection, uBackDirection);
  vec3 leafScatter = mix(leaf, mix(uSubsurface, autumn * 1.7, vTurn), 0.5);
  vec3 scatterTint = mix(leafScatter, mix(organ, vec3(1.0), 0.3), organness);
  color += scatterTint * through * thinness * uTranslucency * mix(0.55, 1.0, vShade) * (1.0 - heart - fruit);

  vec3 halfVector = normalize(uKeyDirection + viewDirection);
  float gloss = pow(max(dot(normal, halfVector), 0.0), 42.0);
  color += uKeyColor * gloss * mix(mix(0.12, 0.3, organness), 0.7 * (1.0 - scaled), fruit) * vShade * sun;
  color += uRimColor * fresnelTerm(normal, viewDirection, 4.0) * 0.05;

  float breath = 0.5 + 0.5 * sin(uTime * 1.3 + vPhase * 6.28318530718);
  float core = 1.0 - smoothstep(0.0, 0.95, across);
  vec3 lumen = mix(mix(uLeafBright, uSubsurface, smoothstep(0.35, 1.0, across) * 0.85), organ, organness);
  color = mix(color, color * 0.3, uGlow);
  color += lumen * lumen * uGlow * (0.7 + 1.1 * breath) * (0.45 + 0.55 * core);

  gl_FragColor = vec4(highlightRule(color, vRule), coverage);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}

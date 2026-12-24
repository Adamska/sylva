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
varying float vNear;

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
  if (uFrost > 0.0) burden = 0.8 * uFrost * smoothstep(-0.1, 0.5, slope.y) * smoothstep(0.22, 0.7, vShade) * smoothstep(0.14, 0.62, 0.86 * valueNoise(vWorldPosition * 1.9 + 3.0) + 0.14 * vPhase);
  float natural = 1.0 - step(21.5, uLeafStyle) * step(uLeafStyle, 24.5);
  bool twiggy = vOrgan < 0.5 && uSprig.x > 0.0;
  float grid = max(fwidth(vUv.x) * uSprig.y, fwidth(vUv.y));
  vec3 leaflet = twiggy ? leafletAt(vUv, vPhase) : vec3(vUv, 0.0);
  vec2 blade = leaflet.xy;
  float mark = twiggy ? dice(leaflet.z + 4.3) : vPhase;
  float twig = twiggy ? twigOf(vUv, vPhase, grid) : 0.0;
  Wear wear = Wear(0.0, 0.0, 0.0);
  if (vOrgan < 0.5 && natural > 0.5) wear = wearAt(blade, mark, uSeason);
  float coverage = twiggy ? max(twig, sprigCoverage(leaflet, grid) * (1.0 - wear.hole)) : vOrgan < 0.5 ? leafCoverage(vUv, burden) * (1.0 - wear.hole) : vCut > 0.5 ? petalCoverage(vUv, vCut, vPhase) : 1.0;
  float turnover = mix(0.42, 0.84, fract(vPhase * 7.31));
  coverage *= 1.0 - smoothstep(turnover, turnover + 0.1, vNear);
  if (coverage < 0.02) discard;
  float upper = gl_FrontFacing ? 1.0 : 0.0;
  vec3 facing = slope;
  if (twiggy) facing = normalize(slope + 0.62 * (vec3(mark, dice(leaflet.z + 8.1), dice(leaflet.z + 2.9)) - 0.5));
  vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
  float organness = min(vOrgan, 1.0);
  float corolla = step(8.5, vCut) * organness;
  float stalk = step(7.5, vCut) * organness - corolla;
  vec2 corollaSpot = corollaAt(vUv, vCut);
  vec2 petalUv = corolla > 0.5 ? vec2(0.5 + 0.5 * corollaSpot.x, corollaSpot.y) : vUv;
  float stamen = step(1.5, vOrgan);
  float fruit = step(4.5, vOrgan);
  float inner = step(3.5, vOrgan) - fruit;
  float heart = step(2.5, vOrgan) - step(3.5, vOrgan);
  float leafness = 1.0 - organness;
  float petalness = organness * (1.0 - stamen);

  float across = abs((corolla > 0.5 ? petalUv.x : blade.x) - 0.5) * 2.0;
  float margin = smoothstep(0.55, 1.0, across);
  float detail = 1.0 - smoothstep(0.012, 0.05, twiggy ? grid / uSprig.x : max(fwidth(vUv.x), fwidth(vUv.y)));
  Surface surface = Surface(0.0, 0.0);
  float pixel = twiggy ? grid / uSprig.x : max(fwidth(vUv.x) * uLeafAspect, fwidth(vUv.y));
  if (leafness > 0.5) surface = leafSurface(onBlade(blade));
  else if (petalness > 0.5) surface = petalSurface(petalUv, vPhase);
  float veins = surface.veins * detail;
  float leafSpan = uLeafScale * (uSprig.x > 0.0 ? uSprig.x : 1.0);
  float grain = mix(leafSpan * 0.014, uOrganSize * 0.04, organness) * mix(-1.0, 1.0, upper);
  float web = leafness * natural > 0.5 ? reticule(blade, pixel) : 0.0;
  float dewy = uDew * (1.0 - vNear) * smoothstep(-0.35, 0.3, facing.y);
  vec2 pane = vUv * vec2(mix(twiggy ? uSprig.y : uLeafAspect, 0.8, organness), 1.0) * mix(uLeafScale, uOrganSize * 0.5, organness) * mix(62.0, 40.0, uDamp);
  Beads beads = beadsAt(pane, max(fwidth(pane.x), fwidth(pane.y)), dewy, floor(vPhase * 91.0));
  vec3 normal = bumpNormal(facing, vWorldPosition, surface.height - 0.35 * web * min(1.0, 0.16 / leafSpan), grain * detail);
  normal = normalize(normal + vec3(beads.slope.x, 0.35 * beads.body, beads.slope.y) * 0.8 * beads.body);

  float tone = clamp(blade.y * 0.4 + (vPhase - 0.5) * 0.4 + (mark - 0.5) * 0.35 + 0.25, 0.0, 1.0);
  float warmth = fract(vPhase * 13.7) * 0.6 + mark * 0.4 - 0.5;
  vec3 autumn = mix(AUTUMN_AMBER, AUTUMN_CRIMSON, vPhase);
  float spring = (1.0 - smoothstep(0.0, 0.25, uSeason)) * 0.6;
  vec3 leaf = mix(uLeafDeep, uLeafBright, tone) * vec3(1.0 + warmth * 0.18, 1.0, 1.0 - warmth * 0.24);
  leaf = mix(leaf, uLeafBright * 1.12, max(veins * 0.34 * leafness, spring));
  vec3 underside = mix(leaf, vec3(dot(leaf, LUMA)), 0.28) * 1.16 + uLeafBright * 0.04;
  leaf = mix(mix(underside, underside * 0.8, veins * leafness), leaf, upper);
  leaf = mix(leaf, leaf * 1.22 + uLeafBright * 0.03, web * 0.45);
  leaf = mix(leaf, autumn * mix(0.82, 1.0, upper) * mix(0.8, 1.15, mark), vTurn);
  leaf = mix(leaf, vec3(0.62, 0.5, 0.08) * mix(0.7, 1.1, tone), wear.yellow * 0.8 * (1.0 - vTurn));
  leaf = mix(leaf, vec3(0.16, 0.085, 0.035), wear.brown * 0.85);
  leaf = mix(leaf, mix(uLeafBright, vec3(0.3, 0.16, 0.08), 0.45), stalked(uLeafStyle) ? 0.7 * step(blade.y, STALK) : 0.0);
  leaf = mix(leaf, vec3(0.13, 0.085, 0.05), twig * 0.85);
  leaf = mix(leaf, vec3(dot(leaf, LUMA)) * vec3(1.05, 1.0, 0.8), 0.16 * natural);
  float pad = 0.0;
  if (natural < 0.5 && uLeafStyle < 22.5) {
    Needle needle = needleAt(vUv);
    float closeness = 1.0 - smoothstep(0.35, 0.9, fwidth(vUv.y) * NEEDLES);
    float ridge = 1.0 - 2.0 * abs(fract(needle.station) - 0.5);
    leaf *= mix(0.92, mix(0.5, 1.16, smoothstep(0.34, 0.9, ridge)) * mix(0.8, 1.2, needle.dice), closeness);
    leaf = mix(leaf, leaf * vec3(1.35, 1.2, 0.75), smoothstep(0.6, 1.0, vUv.y) * 0.55);
    float stripe = (1.0 - upper) * smoothstep(0.62, 0.8, ridge) * closeness;
    leaf = mix(leaf, vec3(0.34, 0.44, 0.42), stripe * 0.4);
    leaf = mix(vec3(0.075, 0.05, 0.03), leaf, smoothstep(0.03, 0.07, needle.across));
    pad = burden * mix(0.7, 0.16, smoothstep(0.06, 0.75, needle.across)) * mix(0.55, 1.0, needle.dice);
  }

  vec3 organ = vec3(0.0);
  float scaled = 0.0;
  if (organness > 0.0) {
    vec3 petal = uOrganColor * mix(0.58, 1.08, smoothstep(0.0, 0.7, petalUv.y)) * mix(0.9, 1.1, vPhase);
    petal = mix(petal, petal * 0.78 + uOrganCore * 0.06, veins * petalness);
    petal = mix(petal, mix(petal, vec3(1.0), 0.16), margin * smoothstep(0.4, 1.0, petalUv.y));
    if (uOrganStyle < 0.5) {
      float base = smoothstep(0.42, 0.0, petalUv.y);
      petal = mix(petal, petal * vec3(0.86, 0.42, 0.5), base * 0.75);
    }
    if (corolla > 0.5) {
      float crease = smoothstep(0.62, 1.0, corollaSpot.x) * smoothstep(1.0, 0.3, corollaSpot.y);
      petal *= 1.0 - 0.3 * crease;
      float ray = abs(fract(atan(vUv.y - 0.5, vUv.x - 0.5) * 2.0690 + vPhase * 7.0) - 0.5) * corollaSpot.y;
      float anthers = smoothstep(0.05, 0.03, ray) * smoothstep(0.24, 0.3, corollaSpot.y) * smoothstep(0.46, 0.4, corollaSpot.y);
      petal = mix(petal, uOrganCore, max(0.75 * anthers, 0.9 * smoothstep(0.17, 0.1, corollaSpot.y)));
    }
    vec3 filament = mix(petal, uOrganCore, smoothstep(0.5, 0.8, vUv.y));
    filament = mix(filament, mix(uLeafBright, vec3(0.42, 0.16, 0.12), 0.45) * 0.8, stalk);
    float florets = 0.5 + 0.5 * sin(vUv.y * 60.0);
    vec3 disc = uOrganCore * mix(0.62, 1.12, florets) * mix(0.7, 1.0, smoothstep(0.0, 0.3, vUv.y));
    disc = mix(disc, mix(uLeafDeep, uLeafBright, 0.35), smoothstep(0.52, 0.6, vUv.y));
    vec3 corona = uOrganCore * mix(0.7, 1.08, smoothstep(0.0, 0.7, vUv.y));
    float scales = uOrganStyle > 24.5 && uOrganStyle < 25.5 ? 13.0 : 7.0;
    scaled = step(22.5, uOrganStyle) * step(uOrganStyle, 23.5) + step(24.5, uOrganStyle) * step(uOrganStyle, 25.5);
    float husk = mix(1.0, mix(0.5, 1.18, fract(vUv.y * scales + 0.5 * floor(vUv.x * scales))), scaled);
    vec3 rind = mix(uOrganColor, uOrganCore, clamp(0.55 * smoothstep(0.45, 1.0, vUv.y) + (vPhase - 0.5) * 0.7, 0.0, 1.0)) * husk;
    organ = mix(mix(petal, mix(mix(filament, disc, heart), corona, inner), stamen), rind, fruit);
    organ = mix(mix(uLeafBright, organ, 0.2) * 0.85, organ, uRipeness);
  }
  float snow = uSnow * smoothstep(0.25, 0.65, facing.y + 0.3 * (vPhase - 0.5)) * (1.0 - fruit);
  snow = max(snow, pad);
  float crystals = valueNoise(vWorldPosition * 90.0);
  float rime = uRime * natural * smoothstep(-0.5, 0.35, facing.y) * clamp(0.22 + 0.75 * margin + 0.6 * veins + 0.5 * (crystals - 0.5), 0.0, 1.0);
  snow = max(snow, rime * 0.88);
  vec3 albedo = mix(mix(leaf, organ, organness), SNOW, snow);
  albedo *= 1.0 - 0.2 * uDamp * (1.0 - snow);
  albedo *= 1.0 - 0.28 * beads.body * (1.0 - smoothstep(-0.6, 0.6, beads.slope.y));

  vec3 leafScatter = mix(leaf * leaf * 2.2, mix(uSubsurface, autumn * 1.7, vTurn), 0.55);
  vec3 scatterTint = mix(leafScatter, organ * mix(vec3(1.0), organ, 0.35) * 1.25, organness);

  float sky = mix(pow(vShade, 1.35), vShade, uTrimmed);
  vec4 trim = trimAt(vWorldPosition);
  float open = refuge(trim);
  float soft = 0.3 * petalness * (1.0 - fruit - heart);
  float sun = mix(soft, 1.0, castShadow(0)) * mix(0.45, 1.0, sky) * mix(0.5, 1.0, open);
  float fill = mix(soft, 1.0, castShadow(1)) * mix(0.45, 1.0, sky) * mix(0.5, 1.0, open);
  float inward = clamp(vInward * (gl_FrontFacing ? 1.0 : -1.0), 0.0, 1.0);
  float nested = 1.0 - vNest * (0.3 + 0.45 * inward) * petalness * (1.0 - fruit - heart);
  float seat = mix(mix(0.72, 1.0, smoothstep(0.0, 0.3, petalUv.y)), 1.0, fruit + heart) * nested;
  vec3 light = ambientLight(normal, sky) * open;
  light += (uKeyColor * 0.07 + uBackColor * 0.05) * mix(vec3(1.0), scatterTint * 1.6, 0.7) * (1.0 - 0.65 * sky) * open;
  light += uLamp * lampGlow(trim) * mix(0.8, 0.3, pad);
  light += uKeyColor * wrappedDiffuse(normal, uKeyDirection, 0.3) * sun;
  light += uBackColor * wrappedDiffuse(normal, uBackDirection, 0.2) * fill;
  light += softbox(normal, viewDirection, sky) * open;
  float pale = 1.0 - 0.5 * organness * smoothstep(0.25, 0.75, dot(albedo, LUMA));
  vec3 color = albedo * light * seat * pale;

  float thinness = (1.0 - veins * mix(0.6, 0.82, natural * leafness)) * (1.0 - 0.4 * web) * mix(0.8, 1.15, margin) * (1.0 - 0.85 * wear.brown) * (1.0 - 0.7 * stalk);
  vec3 through = uKeyColor * transmittedLight(facing, viewDirection, uKeyDirection) * sun;
  through += uBackColor * transmittedLight(facing, viewDirection, uBackDirection) * fill;
  color += scatterTint * through * thinness * uTranslucency * pale * (1.0 - heart - fruit) * (1.0 - snow);

  float waxy = mix(mix(0.2, 1.0, upper) * (1.0 - vTurn * 0.5), 0.35, organness);
  float roughness = clamp(mix(mix(0.62, 0.26, uLeafGloss), mix(0.55, 0.3, fruit * (1.0 - scaled)), organness) + (vPhase - 0.5) * 0.1 - 0.2 * uDamp - 0.4 * beads.body, 0.16, 0.9);
  float reflectance = mix(0.045, 0.06, fruit);
  vec3 shine = uKeyColor * glossyLobe(normal, viewDirection, uKeyDirection, roughness, reflectance) * sun;
  shine += uBackColor * glossyLobe(normal, viewDirection, uBackDirection, roughness, reflectance) * fill * 0.5;
  float grazing = reflectance + (1.0 - reflectance) * fresnelTerm(normal, viewDirection, 5.0);
  shine += skyRadiance(reflect(-viewDirection, normal)) * grazing * sky * (1.0 - roughness) * mix(mix(0.3, 1.0, uTrimmed), 1.0, max(natural, organness));
  color += shine * max(waxy, max(0.7 * uDamp, beads.body)) * mix(0.55, 1.8, fruit);
  color += (uSkyColor * 0.5 + uKeyColor * (0.2 + 0.9 * sun)) * beads.spark * 0.7 * (0.3 + 0.7 * sky);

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

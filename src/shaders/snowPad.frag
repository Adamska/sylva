varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying float vRim;
varying float vShade;
varying vec3 vLump;
varying vec2 vSheet;
varying vec2 vPlan;

const float NEEDLES = 15.0;

void main() {
  vec3 facing = normalize(vWorldNormal);
  vec3 site = vWorldPosition;
  vec3 viewDirection = normalize(cameraPosition - site);
  float footprint = length(fwidth(site));
  vec4 crust = texture2D(uSnowTile, site.xz * 1.7 + site.y * 0.9);
  vec4 grains = texture2D(uSnowTile, site.zx * 6.1 - site.y * 2.3);
  float crumb = 0.6 * grains.b + 0.4 * texture2D(uSnowTile, vLump.xz * 0.23 + vLump.y * 0.11).b;
  float row = (vSheet.x - abs(vSheet.y) * 0.82) * NEEDLES + 0.5 * step(vSheet.y, 0.0);
  float gutter = smoothstep(0.35, 0.95, abs(fract(row) - 0.5) * 2.0);
  float resolved = 1.0 - smoothstep(0.15, 0.5, footprint * NEEDLES * 2.5);
  float clump = 0.65 * texture2D(uSnowTile, vLump.xz * vec2(0.55, 0.42)).b + 0.35 * crumb;
  float dome = clamp(1.0 - dot(vPlan, vPlan), 0.0, 1.0);
  float body = 1.25 * dome - vRim * 0.35 + 3.4 * (clump - 0.5) - mix(0.75, 0.3, dome) * mix(0.45, gutter, resolved);
  float coverage = clamp((body - 0.1) / max(fwidth(body), 0.06) + 0.5, 0.0, 1.0);
  if (coverage < 0.05) discard;
  vec2 slope = (crust.rg - 0.5) * 1.2 + (grains.rg - 0.5) * 1.5;
  vec3 normal = normalize(facing + vec3(slope.x, 0.0, slope.y) * 0.75 - vec3(0.0, 0.35 * gutter * vRim * resolved, 0.0));
  vec4 trim = trimAt(site);
  float open = mix(0.4, 1.0, refuge(trim)) * mix(0.55, 1.0, vShade);
  float sun = castShadow(0);
  float rim = castShadow(1);

  vec3 light = ambientLight(normal, open);
  light = mix(light, vec3(dot(light, LUMA)), 0.45) * vec3(1.0, 1.04, 1.12) * 1.7;
  light += uKeyColor * wrappedDiffuse(normal, uKeyDirection, 0.45) * sun * 0.85;
  light += uBackColor * wrappedDiffuse(normal, uBackDirection, 0.55) * rim * 0.8;
  light += uLamp * lampGlow(trim) * 1.1;
  float through = pow(clamp(dot(-viewDirection, uBackDirection) * 0.5 + 0.5, 0.0, 1.0), 3.0) * (0.25 + 0.75 * vRim);
  light += uBackColor * through * rim * 0.16 * vec3(0.8, 0.95, 1.1);
  vec3 color = vec3(0.84, 0.89, 0.96) * light * mix(0.8, 1.06, crust.b) * mix(1.0, 0.7, vRim);
  color += uKeyColor * glitter(site.xz + site.y, footprint, normal, normalize(viewDirection + uKeyDirection)) * 2.4 * sun;
  color += uBackColor * glitter(site.zx - site.y, footprint, normal, normalize(viewDirection + uBackDirection)) * 2.4 * rim;

  gl_FragColor = vec4(color, coverage);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}

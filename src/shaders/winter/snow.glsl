uniform sampler2D uSnowTile;
uniform sampler2D uEnvMap;
uniform vec3 uHearth;

vec3 envAt(vec3 ray, float blur) {
  vec2 uv = vec2(fract(atan(ray.z, ray.x) / 6.28318531), asin(clamp(ray.y, -1.0, 1.0)) / 3.14159265 + 0.5);
  return textureLod(uEnvMap, uv, blur).rgb;
}

vec3 hearthLight(vec3 site, vec3 normal, float wrap) {
  float reach = max(length(site.xz), 1e-3);
  vec2 outward = site.xz / reach;
  float sum = 0.0;
  for (int tier = 0; tier < 4; tier++) {
    float height = 0.55 + 0.95 * float(tier);
    float ring = 1.3 * (1.0 - height / 4.4);
    vec3 toLamp = vec3(outward.x * min(reach, ring) - site.x, height - site.y, outward.y * min(reach, ring) - site.z);
    float gap = dot(toLamp, toLamp);
    float facing = max((dot(normal, toLamp * inversesqrt(gap)) + wrap) / (1.0 + wrap), 0.0);
    sum += facing / (0.3 + gap);
  }
  return uHearth * sum * 1.6 * exp(-max(reach - 1.0, 0.0) * 0.95);
}

vec3 grit(vec2 cell) {
  vec3 p = fract(vec3(cell.xyx) * vec3(0.1031, 0.103, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

float crystals(vec2 spot, float size, vec3 normal, vec3 halfway) {
  vec2 scaled = spot / size;
  vec3 dice = grit(floor(scaled));
  vec3 facet = normalize(normal + 1.1 * (dice - 0.5));
  float flash = smoothstep(0.975, 0.999, dot(facet, halfway));
  float seat = 1.0 - smoothstep(0.05, 0.34, length(fract(scaled) - 0.3 - 0.4 * dice.xy));
  return flash * seat * step(0.72, dice.z);
}

float glitter(vec2 spot, float footprint, vec3 normal, vec3 halfway) {
  float level = log2(max(footprint * 2.1, 0.004));
  float low = floor(level);
  return mix(crystals(spot, exp2(low), normal, halfway), crystals(spot + 7.3, exp2(low + 1.0), normal, halfway), level - low) * exp(-footprint * 14.0);
}

struct SnowPatch {
  vec3 normal;
  float height;
  float grain;
};

SnowPatch snowPatch(vec2 spot, vec3 normal, float depth) {
  vec4 wide = texture2D(uSnowTile, spot * 0.21);
  vec4 fine = texture2D(uSnowTile, spot * vec2(0.83, -0.83) + 0.37);
  vec2 slope = (wide.rg - 0.5) * 1.5 + (fine.rg - 0.5) * 0.9;
  return SnowPatch(normalize(normal - vec3(slope.x, 0.0, slope.y) * depth), 0.6 * wide.b + 0.4 * fine.b, fine.a);
}

vec3 shadeSnow(SnowPatch snow, vec3 site, vec3 viewDirection, float footprint, float sun, float rim, float open) {
  vec3 normal = snow.normal;
  vec3 light = ambientLight(normal, open) * vec3(0.92, 0.98, 1.12) + envAt(normal, 6.0) * 0.4 * open;
  light += uKeyColor * wrappedDiffuse(normal, uKeyDirection, 0.35) * sun;
  light += uBackColor * wrappedDiffuse(normal, uBackDirection, 0.4) * rim;
  light += hearthLight(site, normal, 0.35);
  vec3 color = vec3(0.86, 0.9, 0.96) * light * mix(0.72, 1.08, snow.height);
  float grazing = fresnelTerm(normal, viewDirection, 4.0);
  color += envAt(reflect(-viewDirection, normal), 5.0) * grazing * 0.3 * open;
  vec3 warmth = normalize(vec3(-site.x, 1.4 - site.y, -site.z));
  color += uBackColor * glitter(site.xz, footprint, normal, normalize(viewDirection + uBackDirection)) * 3.2 * rim;
  color += uKeyColor * glitter(site.xz + 3.1, footprint, normal, normalize(viewDirection + uKeyDirection)) * 3.2 * sun;
  color += uHearth * glitter(site.xz + 11.7, footprint, normal, normalize(viewDirection + warmth)) * 4.0 / (0.4 + dot(site.xz, site.xz) * 0.4);
  return color;
}

uniform vec4 uGifts[GIFTS];
uniform sampler2D uGroundMap;

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;

void main() {
  vec3 site = vWorldPosition;
  vec3 viewDirection = normalize(cameraPosition - site);
  float footprint = length(fwidth(site));
  float reach = length(site.xz);
  vec4 ground = texture2D(uGroundMap, site.xz / GROUND_SPAN + 0.5);
  vec2 border = abs(site.xz) / GROUND_SPAN;
  ground = mix(vec4(0.5, 0.5, 0.5, 1.0), ground, smoothstep(0.5, 0.4, max(border.x, border.y)));
  vec2 slope = (ground.rg - 0.5) * 2.0;
  vec3 shaped = normalize(normalize(vWorldNormal) - vec3(slope.x, 0.0, slope.y) * 0.95);
  SnowPatch snow = snowPatch(site.xz, shaped, 0.3);
  snow.height = clamp(mix(snow.height, ground.b, 0.5), 0.0, 1.0);
  float open = mix(0.34, 1.0, smoothstep(0.3, 2.1, reach)) * mix(0.42, 1.0, ground.a);
  open *= mix(1.0, 0.9, smoothstep(1.8, 2.9, reach));
  float seat = 1.0;
  for (int gift = 0; gift < GIFTS; gift++) {
    float gap = length(site.xz - uGifts[gift].xy) / uGifts[gift].z;
    seat *= 1.0 - 0.72 * exp(-max(gap - 0.62, 0.0) * 5.0);
  }
  seat *= mix(0.45, 1.0, smoothstep(0.1, 0.42, reach));
  vec3 color = shadeSnow(snow, site, viewDirection, footprint, broadShadow(0, site, uKeyDirection), broadShadow(1, site, uBackDirection), open);
  color *= mix(vec3(0.62, 0.78, 1.0), vec3(1.0), mix(ground.a, 1.0, 0.25));
  gl_FragColor = vec4(color * seat, 1.0);
}

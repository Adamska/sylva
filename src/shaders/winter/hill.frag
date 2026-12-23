uniform vec4 uGifts[GIFTS];

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;

void main() {
  vec3 site = vWorldPosition;
  vec3 viewDirection = normalize(cameraPosition - site);
  float footprint = length(fwidth(site));
  SnowPatch snow = snowPatch(site.xz, normalize(vWorldNormal), 0.42);
  float reach = length(site.xz);
  float open = mix(0.34, 1.0, smoothstep(0.3, 2.1, reach));
  float seat = 1.0;
  for (int gift = 0; gift < GIFTS; gift++) {
    float gap = length(site.xz - uGifts[gift].xy) / uGifts[gift].z;
    seat *= 1.0 - 0.72 * exp(-max(gap - 0.62, 0.0) * 5.0);
  }
  seat *= mix(0.45, 1.0, smoothstep(0.1, 0.42, reach));
  vec3 color = shadeSnow(snow, site, viewDirection, footprint, castShadow(0), castShadow(1), open);
  gl_FragColor = vec4(color * seat, 1.0);
}

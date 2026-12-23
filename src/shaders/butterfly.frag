uniform vec3 uKeyDirection;
uniform vec3 uKeyColor;
uniform vec3 uBackDirection;
uniform vec3 uBackColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;

varying vec2 vUv;
varying vec3 vTint;
varying vec3 vNormal;

const vec3 EDGE = vec3(0.035, 0.028, 0.024);

void main() {
  float fore = 1.0 - length((vUv - vec2(0.46, 0.68)) / vec2(0.5, 0.3));
  float hind = 1.0 - length((vUv - vec2(0.36, 0.3)) / vec2(0.38, 0.27));
  float inside = max(fore, hind);
  if (inside < 0.0) discard;

  float veins = abs(sin(atan(vUv.y - 0.5, vUv.x + 0.05) * 11.0));
  float spots = smoothstep(0.045, 0.02, length(vUv - vec2(0.78, 0.7))) + smoothstep(0.04, 0.02, length(vUv - vec2(0.56, 0.22)));
  vec3 albedo = mix(EDGE, vTint * mix(0.8, 1.05, veins), smoothstep(0.1, 0.32, inside) * (1.0 - 0.55 * smoothstep(0.9, 1.0, veins)));
  albedo = mix(albedo, vec3(0.95), spots * 0.8 * (1.0 - smoothstep(0.1, 0.32, inside)));

  vec3 normal = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 light = mix(uGroundColor, uSkyColor, normal.y * 0.5 + 0.5);
  light += uKeyColor * 0.3183 * (0.35 + 0.65 * abs(dot(normal, uKeyDirection)));
  light += uBackColor * 0.3183 * (0.3 + 0.7 * abs(dot(normal, uBackDirection)));
  gl_FragColor = vec4(albedo * light, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}

uniform vec3 uKeyDirection;
uniform vec3 uKeyColor;
uniform vec3 uBackDirection;
uniform vec3 uBackColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uTint;
uniform vec3 uTintAlt;
uniform float uSlim;

varying vec2 vUv;
varying vec3 vNormal;
varying float vTone;
varying float vFade;

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float outline = 1.0 - length(vec2(p.x / (uSlim * sqrt(max(0.0, 1.0 - p.y * p.y * 0.7)) + 1e-3), p.y));
  float coverage = clamp(outline / max(fwidth(outline), 1e-5) + 0.5, 0.0, 1.0);
  if (coverage * vFade < 0.02) discard;

  vec3 normal = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 albedo = mix(uTint, uTintAlt, vTone) * mix(0.75, 1.05, vUv.y);
  vec3 light = mix(uGroundColor, uSkyColor, normal.y * 0.5 + 0.5);
  light += uKeyColor * 0.3183 * (0.3 + 0.7 * abs(dot(normal, uKeyDirection)));
  light += uBackColor * 0.3183 * (0.25 + 0.75 * abs(dot(normal, uBackDirection)));
  gl_FragColor = vec4(albedo * light, coverage);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}

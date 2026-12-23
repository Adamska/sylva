attribute vec3 aSeed;

uniform float uTime;
uniform float uActive;
uniform vec3 uCrown;
uniform float uScale;

varying float vGlow;

void main() {
  float t = uTime * mix(0.12, 0.3, aSeed.x);
  float angle = aSeed.y * 6.2831853 + sin(t * 1.3 + aSeed.z * 9.0) * 1.4 + t * (aSeed.x - 0.5);
  float reach = uCrown.x * (0.45 + 0.7 * aSeed.z + 0.22 * sin(t * 2.1 + aSeed.x * 20.0));
  float lift = mix(uCrown.y, uCrown.z, fract(aSeed.x * 7.7 + aSeed.y)) + 0.25 * sin(t * 2.7 + aSeed.y * 30.0);
  float blink = pow(max(0.0, sin(uTime * mix(1.1, 2.4, aSeed.z) + aSeed.x * 40.0)), 5.0);
  vec4 view = viewMatrix * vec4(cos(angle) * reach, lift, sin(angle) * reach, 1.0);

  vGlow = blink * uActive;
  gl_PointSize = uScale * (0.6 + 0.8 * blink) / max(0.1, -view.z);
  gl_Position = projectionMatrix * view;
}

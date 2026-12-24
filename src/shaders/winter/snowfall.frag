varying vec4 vTone;
varying vec4 vPose;

float ray(vec2 spot, float reach, float slim) {
  return smoothstep(slim, slim * 0.35, abs(spot.y)) * step(0.0, spot.x) * smoothstep(reach, reach * 0.86, spot.x);
}

float crystal(vec2 spot, float dice) {
  float turn = atan(spot.y, spot.x);
  float sector = 1.04719755;
  turn = abs(mod(turn + sector * 0.5, sector) - sector * 0.5);
  vec2 arm = length(spot) * vec2(cos(turn), sin(turn));
  float shape = ray(arm, 0.94, 0.085);
  for (int twig = 0; twig < 3; twig++) {
    float root = 0.3 + 0.2 * float(twig) + 0.06 * dice;
    vec2 local = arm - vec2(root, 0.0);
    shape = max(shape, ray(vec2(0.5 * local.x + 0.866 * local.y, -0.866 * local.x + 0.5 * local.y), 0.3 - 0.07 * float(twig) + 0.1 * dice, 0.065));
  }
  float heart = smoothstep(0.24, 0.17, arm.x) * (0.55 + 0.45 * smoothstep(0.08, 0.15, arm.x));
  return max(shape, heart);
}

void main() {
  vec2 spot = (gl_PointCoord - 0.5) * 2.0;
  float away = length(spot);
  float puff = exp(-away * away * 3.4) * (1.0 - smoothstep(0.75, 1.0, away));
  float flake = puff;
  if (vPose.w > 0.0) {
    vec2 turned = vec2(vPose.x * spot.x + vPose.y * spot.y, -vPose.y * spot.x + vPose.x * spot.y);
    turned.y /= vPose.z;
    flake = mix(puff, crystal(turned, fract(vPose.z * 17.0)) * 0.8 + puff * 0.1, vPose.w);
  }
  gl_FragColor = vec4(vTone.rgb * flake * vTone.a, 1.0);
}

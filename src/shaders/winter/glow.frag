uniform vec3 uLamp;

varying vec2 vSpot;
varying float vLevel;
varying float vStar;

float streak(vec2 p, float slim, float reach) {
  return exp(-abs(p.y) * slim) * exp(-abs(p.x) * reach);
}

void main() {
  float away = length(vSpot);
  float rim = 1.0 - smoothstep(0.4, 1.0, away);
  float halo = 0.32 * exp(-away * away * 15.0) + 0.06 * exp(-away * 3.6);
  vec2 leaning = vec2(vSpot.x + vSpot.y, vSpot.y - vSpot.x) * 0.7071;
  float rays = streak(vSpot, 90.0, 4.2) + streak(vSpot.yx, 90.0, 3.2) + 0.35 * (streak(leaning, 110.0, 7.0) + streak(leaning.yx, 110.0, 7.0));
  float flare = 0.42 * exp(-away * away * 18.0) + 0.13 * exp(-away * 3.6) + 0.6 * rays;
  vec3 light = uLamp * mix(halo, flare, vStar) * vLevel * rim;
  gl_FragColor = vec4(light, clamp(max(light.r, max(light.g, light.b)), 0.0, 1.0));
}

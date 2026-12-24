uniform vec3 uLamp;
uniform vec3 uSnowLight;

varying vec2 vUv;

const int TAPS = 10;

void main() {
  float azimuth = vUv.x * SKY_TURN;
  float elevation = (vUv.y - 0.5) * 3.14159265;
  vec3 ray = vec3(cos(azimuth) * cos(elevation), sin(elevation), sin(azimuth) * cos(elevation));
  vec3 curtains = vec3(0.0);
  for (int tap = 0; tap < TAPS; tap++) {
    float share = (float(tap) + 0.5) / float(TAPS);
    float turn = float(tap) * 2.39996;
    vec2 stray = vec2(cos(turn), sin(turn)) * sqrt(share) * 0.34;
    float height = clamp(elevation + stray.y * 0.8, 0.0, 1.5);
    float side = azimuth + stray.x;
    curtains += auroraAt(vec3(cos(side) * cos(height), sin(height), sin(side) * cos(height)));
  }
  vec3 color = firmament(ray) + curtains / float(TAPS) * (1.0 - 0.8 * smoothstep(0.5, 1.1, elevation));
  vec4 terrain = landscapeAt(ray, 2.0);
  color = mix(color, paintLandscape(terrain / max(terrain.a, 1e-3), ray), terrain.a);
  float down = smoothstep(0.0, -0.12, elevation);
  float under = smoothstep(-0.15, -1.1, elevation);
  vec3 snow = uSnowLight * (0.5 + 0.5 * under) + uLamp * (0.05 + 0.6 * under);
  color = mix(color, snow, down);
  gl_FragColor = vec4(color, 1.0);
}

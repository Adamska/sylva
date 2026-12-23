uniform vec3 uLamp;
uniform vec3 uSnowLight;

varying vec2 vUv;

void main() {
  float azimuth = vUv.x * SKY_TURN;
  float elevation = (vUv.y - 0.5) * 3.14159265;
  vec3 ray = vec3(cos(azimuth) * cos(elevation), sin(elevation), sin(azimuth) * cos(elevation));
  vec3 color = firmament(ray) + auroraAt(ray);
  vec4 terrain = landscapeAt(ray, 2.0);
  color = mix(color, paintLandscape(terrain / max(terrain.a, 1e-3), ray), terrain.a);
  float down = smoothstep(0.0, -0.12, elevation);
  float under = smoothstep(-0.15, -1.1, elevation);
  vec3 snow = uSnowLight * (0.5 + 0.5 * under) + uLamp * (0.05 + 0.6 * under);
  color = mix(color, snow, down);
  gl_FragColor = vec4(color, 1.0);
}

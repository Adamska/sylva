uniform float uTime;
uniform vec3 uGale;
uniform sampler2D uSnowTile;

varying vec3 vWorldPosition;
varying float vHeight;

void main() {
  vec3 ray = normalize(vWorldPosition - cameraPosition);
  float reach = length(vWorldPosition.xz);
  float turn = atan(vWorldPosition.z, vWorldPosition.x) / SKY_TURN;
  vec2 drift = vec2(turn * floor(reach * 0.32 + 0.5) + uTime * 0.0035, vHeight * 0.1 + reach * 0.37 - uTime * 0.002);
  float broad = texture2D(uSnowTile, drift).b;
  float fine = texture2D(uSnowTile, drift * vec2(2.0, 3.1) + vec2(-uTime * 0.005, 0.31)).b;
  float bank = smoothstep(0.32, 0.66, 0.62 * broad + 0.38 * fine);
  float profile = smoothstep(0.0, 0.18, vHeight) * pow(1.0 - vHeight, 1.6) * 1.5;
  float beyond = smoothstep(-0.1, 0.35, dot(normalize(vWorldPosition.xz), normalize(ray.xz)));
  float level = 1.0 - smoothstep(0.1, 0.3, -ray.y);
  float density = bank * profile * beyond * level * 0.8;
  vec3 tone = firmament(normalize(vec3(ray.x, 0.03, ray.z))) * 1.5 + vec3(0.03, 0.16, 0.11) * uAurora * 0.4 + uMoonColor * 0.045;
  gl_FragColor = vec4(tone, clamp(density, 0.0, 1.0));
}

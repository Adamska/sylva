uniform sampler2D uAuroraMap;
uniform sampler2D uLandscapeMap;
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uMoonColor;
uniform vec3 uMoonDirection;
uniform float uAurora;
uniform float uUnveil;

const float SKY_TURN = 6.28318531;

float azimuthOf(vec3 ray) {
  return fract(atan(ray.z, ray.x) / SKY_TURN);
}

vec3 firmament(vec3 ray) {
  float height = clamp(ray.y, 0.0, 1.0);
  float toMoon = max(dot(ray, uMoonDirection), 0.0);
  vec3 sky = mix(uHorizon, uZenith, 1.0 - exp(-height * 5.5));
  sky += uHorizon * exp(-height * 17.0) * (0.45 + 0.8 * toMoon * toMoon);
  sky += uMoonColor * (0.035 * pow(toMoon, 9.0) + 0.1 * pow(toMoon, 90.0));
  return sky;
}

vec3 auroraAt(vec3 ray) {
  float elevation = asin(clamp(ray.y, 0.0, 1.0));
  return textureLod(uAuroraMap, vec2(azimuthOf(ray), elevation / 1.5707963), 0.0).rgb * uAurora;
}

vec4 landscapeAt(vec3 ray, float blur) {
  float elevation = asin(clamp(ray.y, -1.0, 1.0));
  float level = (elevation - BAND_LOW) / (BAND_HIGH - BAND_LOW);
  if (level > 1.0) return vec4(0.0);
  return textureLod(uLandscapeMap, vec2(azimuthOf(ray), max(level, 0.012)), blur) * uUnveil;
}

vec3 paintLandscape(vec4 terrain, vec3 ray) {
  vec3 dome = uZenith * 1.6 + uHorizon * 0.7 + vec3(0.03, 0.2, 0.13) * uAurora * 0.55;
  vec3 color = uMoonColor * terrain.r * 0.24 + dome * terrain.g * 0.55;
  vec3 veil = firmament(vec3(ray.x, 0.015, ray.z)) * 0.72;
  return mix(color, veil, terrain.b * 0.62);
}

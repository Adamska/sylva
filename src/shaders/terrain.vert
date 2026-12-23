attribute float aKind;

uniform float uGround;

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying vec3 vSite;
varying float vKind;

const float WATER_LEVEL = 0.03;
const float SHORE = 0.5;
const float BANK = 0.1;
const float BANK_RISE = 0.02;
const float HALF_TURN = 3.14159265;

void main() {
  float pond = step(2.5, uGround) * step(uGround, 3.5) * (1.0 - step(0.5, aKind));
  float reach = length(position.xz);
  float t = clamp((reach - SHORE) / BANK, 0.0, 1.0);
  float level = WATER_LEVEL * (1.0 - t * t) + BANK_RISE * sin(HALF_TURN * t);
  float slope = (BANK_RISE * HALF_TURN * cos(HALF_TURN * t) - 2.0 * WATER_LEVEL * t) / BANK * step(0.0001, t);
  vec2 outward = position.xz / max(reach, 0.0001);
  vec3 banked = normalize(vec3(-slope * outward.x, 1.0, -slope * outward.y));
  vec3 site = vec3(position.x, mix(position.y, level, pond), position.z);
  vec4 world = modelMatrix * vec4(site, 1.0);
  vec3 worldNormal = normalize(mat3(modelMatrix) * mix(normal, banked, pond));

  vWorldPosition = world.xyz;
  vWorldNormal = worldNormal;
  vSite = site;
  vKind = aKind;

  castShadowCoords(world, worldNormal, worldNormal);

  gl_Position = projectionMatrix * viewMatrix * world;
}

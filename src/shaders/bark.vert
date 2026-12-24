attribute float aBranchFactor;
attribute float aBarkRoughness;
attribute float aRule;
attribute float aLimb;
attribute float aShade;

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying vec2 vUv;
varying float vBranchFactor;
varying float vBarkRoughness;
varying float vRule;
varying float vRadius;
varying float vShade;

void main() {
  float reveal = smoothstep(0.0, 0.12, uGrowth * 1.12 - aBranchFactor);
  float radius = aBarkRoughness * aBarkRoughness * uTrunkRadius;
  vec3 grown = position - normal * radius * (1.0 - reveal);
  vec3 facing = normal;
  vec3 spare = normal;
  carry(grown, facing, spare, aBranchFactor, aLimb);
  vec4 world = modelMatrix * vec4(grown, 1.0);
  vec3 worldNormal = normalize(mat3(modelMatrix) * facing);

  vWorldPosition = world.xyz;
  vWorldNormal = worldNormal;
  vUv = uv;
  vBranchFactor = aBranchFactor;
  vBarkRoughness = aBarkRoughness;
  vRule = aRule;
  vRadius = radius;
  vShade = aShade;

  castShadowCoords(world, worldNormal, worldNormal);

  gl_Position = projectionMatrix * viewMatrix * world;
}
